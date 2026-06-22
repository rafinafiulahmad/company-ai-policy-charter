import sys, os, json, time, threading
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from flask import Flask, request, jsonify, send_file, redirect, session
from flask_cors import CORS
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
import hashlib
import uuid
import pyotp
import qrcode
import io
import datetime

from analyzer import PolicyAnalyzer
from models import GRCManager, UserManager, User
from config import get_config
from upload_security import validate_and_hash_upload

# ─── App bootstrap ────────────────────────────────────────────────────────────
Cfg = get_config()
app = Flask(__name__, static_folder="../public", static_url_path="")
app.config.from_object(Cfg)

# CORS — whitelist only known origins
CORS(app, supports_credentials=True,
     origins=Cfg.CORS_ORIGINS.split(",") if isinstance(Cfg.CORS_ORIGINS, str) else Cfg.CORS_ORIGINS)

# Initialize Flask-Login Manager
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = "login_page"

@login_manager.unauthorized_handler
def unauthorized():
    """Return JSON 401 for API routes; redirect to login for browser routes."""
    if request.path.startswith('/api/'):
        return jsonify({"status": "error", "error": "Authentication required."}), 401
    return redirect('/login.html')

# ─── Rate Limiting ────────────────────────────────────────────────────────────
try:
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address
    limiter = Limiter(
        app=app,
        key_func=get_remote_address,
        default_limits=["500 per day", "100 per hour"],
        storage_uri="memory://"
    )
    LIMITER_ENABLED = True
except ImportError:
    limiter = None
    LIMITER_ENABLED = False

def rate_limit(limit_str):
    """Decorator factory: apply limit only when flask_limiter is installed."""
    def decorator(f):
        if LIMITER_ENABLED and limiter:
            return limiter.limit(limit_str)(f)
        return f
    return decorator

# ─── Brute-Force Lockout Tracker ─────────────────────────────────────────────
_FAILED_LOGINS = {}  # ip -> {count, locked_until}
_BF_LOCK = threading.Lock()
MAX_ATTEMPTS = 10
LOCKOUT_SECONDS = 300  # 5 minutes

def _check_brute_force(ip):
    """Returns True if IP is currently locked out."""
    with _BF_LOCK:
        entry = _FAILED_LOGINS.get(ip)
        if not entry:
            return False
        if entry.get('locked_until', 0) > time.time():
            return True
        if entry.get('count', 0) >= MAX_ATTEMPTS:
            _FAILED_LOGINS[ip]['locked_until'] = time.time() + LOCKOUT_SECONDS
            return True
        return False

def _record_failure(ip):
    with _BF_LOCK:
        if ip not in _FAILED_LOGINS:
            _FAILED_LOGINS[ip] = {'count': 0}
        _FAILED_LOGINS[ip]['count'] = _FAILED_LOGINS[ip].get('count', 0) + 1
        if _FAILED_LOGINS[ip]['count'] >= MAX_ATTEMPTS:
            _FAILED_LOGINS[ip]['locked_until'] = time.time() + LOCKOUT_SECONDS

def _clear_failures(ip):
    with _BF_LOCK:
        _FAILED_LOGINS.pop(ip, None)

# ─── Enterprise Monitoring Metrics (Phase 4) ──────────────────────────────────
METRICS = {
    "login_failures": 0,
    "login_success": 0,
    "api_abuse_attempts": 0,
    "audit_generation_failures": 0,
    "file_upload_failures": 0,
    "audit_success": 0,
}

# ─── Helpers ──────────────────────────────────────────────────────────────────
def get_analyzer():
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return PolicyAnalyzer(base)

def get_grc():
    return GRCManager(Cfg.DATABASE_PATH)

def get_user_manager():
    return UserManager(Cfg.DATABASE_PATH)

def json_error(msg, code=400):
    return jsonify({"status": "error", "error": str(msg)}), code

@login_manager.user_loader
def load_user(user_id):
    um = get_user_manager()
    return um.get_user_by_id(user_id)

def admin_required(f):
    from functools import wraps
    @wraps(f)
    @login_required
    def decorated_function(*args, **kwargs):
        if not current_user.is_admin():
            METRICS["api_abuse_attempts"] += 1
            # Log the privilege escalation attempt
            ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
            grc = get_grc()
            grc.log_action(current_user.username, current_user.role, "PREVENTED_PRIVILEGE_ESCALATION on admin endpoint", ip, current_user.org_id)
            return json_error("Access denied: Administrator privileges required.", 403)
        return f(*args, **kwargs)
    return decorated_function

# ─── Static routes ────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return app.send_static_file("index.html")

@app.route("/login.html")
def login_page():
    return app.send_static_file("login.html")

# ─── Health check (Phase 4) ───────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
@app.route("/api/health", methods=["GET"])
def health():
    # Verify database connectivity
    try:
        grc = get_grc()
        grc.list_organizations()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    return jsonify({
        "status": "healthy",
        "database": db_status,
        "platform": "Atlas AI Enterprise GRC",
        "version": "3.0.0",
        "rate_limiting": LIMITER_ENABLED,
        "timestamp": datetime.datetime.utcnow().isoformat()
    })

# ─── Prometheus Metrics Endpoint (Phase 4) ────────────────────────────────────
@app.route("/metrics", methods=["GET"])
def prometheus_metrics():
    lines = [
        "# HELP login_failures_total Total failed login attempts",
        "# TYPE login_failures_total counter",
        f"login_failures_total {METRICS['login_failures']}",
        "# HELP login_success_total Total successful login attempts",
        "# TYPE login_success_total counter",
        f"login_success_total {METRICS['login_success']}",
        "# HELP api_abuse_attempts_total Total blocked unauthorized attempts",
        "# TYPE api_abuse_attempts_total counter",
        f"api_abuse_attempts_total {METRICS['api_abuse_attempts']}",
        "# HELP audit_generation_failures_total Total audit creation errors",
        "# TYPE audit_generation_failures_total counter",
        f"audit_generation_failures_total {METRICS['audit_generation_failures']}",
        "# HELP file_upload_failures_total Total file upload validation blocks",
        "# TYPE file_upload_failures_total counter",
        f"file_upload_failures_total {METRICS['file_upload_failures']}",
        "# HELP audit_success_total Total successful compliance audits",
        "# TYPE audit_success_total counter",
        f"audit_success_total {METRICS['audit_success']}"
    ]
    return "\n".join(lines), 200, {"Content-Type": "text/plain; version=0.0.4"}

# ─── PHASE 2: Authentication & Advanced Security Endpoints ────────────────────
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(force=True, silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    role = str(data.get("role", "Consultant"))
    org_id = str(data.get("org_id", "ORG-DEFAULT"))

    if not username or not password:
        return json_error("Username and password are required.")

    # Username validation
    import re
    if not re.match(r'^[a-zA-Z0-9_.-]{3,64}$', username):
        return json_error("Username must be 3-64 alphanumeric characters (_, ., - allowed).")

    # Password strength enforcement
    if len(password) < 8:
        return json_error("Password must be at least 8 characters.")
    if not re.search(r'[A-Z]', password) or not re.search(r'[0-9]', password):
        return json_error("Password must contain at least one uppercase letter and one digit.")

    if role not in ('Admin', 'Consultant'):
        role = 'Consultant'

    um = get_user_manager()
    success = um.register_user(username, password, role, org_id)
    if success:
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc = get_grc()
        grc.log_action(username, role, f"NEW_USER_REGISTERED in org {org_id}", ip, org_id)
        return jsonify({"status": "success", "message": "User registered successfully."}), 201
    return json_error("Username is already taken.", 400)

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(force=True, silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    mfa_code = str(data.get("mfa_code", "")).strip()

    ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
    ua = request.headers.get("User-Agent", "Unknown")

    # Brute-force protection
    if _check_brute_force(ip):
        METRICS["api_abuse_attempts"] += 1
        return json_error("Too many failed attempts. Account temporarily locked (5 min).", 429)

    if not username or not password:
        return json_error("Username and password are required.")

    um = get_user_manager()
    user = um.authenticate_user(username, password)

    if not user:
        METRICS["login_failures"] += 1
        _record_failure(ip)
        um.log_login_attempt(username, ip, ua, "Failed_Password")
        return json_error("Invalid credentials.", 401)

    # If MFA is enabled, verify the challenge
    if user.mfa_enabled:
        if not mfa_code:
            return jsonify({
                "status": "mfa_required",
                "message": "MFA code required for this account."
            }), 202

        # Check backup code
        is_backup = False
        if user.backup_codes:
            codes = json.loads(user.backup_codes)
            if mfa_code in codes:
                is_backup = True
                codes.remove(mfa_code)
                um.update_mfa(user.id, user.mfa_secret, user.mfa_enabled, json.dumps(codes))

        if not is_backup:
            totp = pyotp.TOTP(user.mfa_secret)
            if not totp.verify(mfa_code):
                METRICS["login_failures"] += 1
                _record_failure(ip)
                um.log_login_attempt(username, ip, ua, "Failed_MFA")
                return json_error("Invalid MFA code.", 401)

    # Complete Login — clear brute-force counter
    _clear_failures(ip)
    login_user(user, remember=False)
    um.update_last_login(username)
    um.log_login_attempt(username, ip, ua, "Success")
    METRICS["login_success"] += 1

    grc = get_grc()
    grc.log_action(user.username, user.role, "USER_LOGIN", ip, user.org_id)

    return jsonify({
        "status": "success",
        "user": {
            "username": user.username,
            "role": user.role,
            "org_id": user.org_id,
            "mfa_enabled": bool(user.mfa_enabled)
        }
    })

@app.route("/api/auth/logout", methods=["POST"])
@login_required
def logout():
    ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
    grc = get_grc()
    grc.log_action(current_user.username, current_user.role, "USER_LOGOUT", ip, current_user.org_id)
    logout_user()
    return jsonify({"status": "success", "message": "Successfully logged out."})

@app.route("/api/auth/status", methods=["GET"])
def auth_status():
    if current_user.is_authenticated:
        return jsonify({
            "authenticated": True,
            "user": {
                "username": current_user.username,
                "role": current_user.role,
                "org_id": current_user.org_id,
                "mfa_enabled": bool(current_user.mfa_enabled)
            }
        })
    return jsonify({"authenticated": False})

@app.route("/api/auth/mfa/setup", methods=["POST"])
@login_required
def mfa_setup():
    secret = pyotp.random_base32()
    totp = pyotp.TOTP(secret)
    provisioning_uri = totp.provisioning_uri(name=current_user.username, issuer_name="Atlas AI Enterprise")

    # Generate QR Code image
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    img_io = io.BytesIO()
    img.save(img_io, 'PNG')
    img_io.seek(0)
    
    # Store secret in session temporarily until verification
    session["mfa_temp_secret"] = secret
    
    # Generate 8 backup codes
    import secrets
    backup_codes = [secrets.token_hex(4).upper() for _ in range(8)]
    session["mfa_temp_backups"] = backup_codes

    import base64
    qr_base64 = base64.b64encode(img_io.getvalue()).decode('utf-8')

    return jsonify({
        "secret": secret,
        "qr_code_base64": qr_base64,
        "backup_codes": backup_codes
    })

@app.route("/api/auth/mfa/verify", methods=["POST"])
@login_required
def mfa_verify():
    data = request.get_json(force=True, silent=True) or {}
    code = str(data.get("code", "")).strip()
    temp_secret = session.get("mfa_temp_secret")
    temp_backups = session.get("mfa_temp_backups")

    if not temp_secret or not code:
        return json_error("MFA verification session expired or missing.")

    totp = pyotp.TOTP(temp_secret)
    if totp.verify(code):
        um = get_user_manager()
        um.update_mfa(current_user.id, temp_secret, enabled=1, backup_codes_json=json.dumps(temp_backups))
        # clean session
        session.pop("mfa_temp_secret", None)
        session.pop("mfa_temp_backups", None)
        
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc = get_grc()
        grc.log_action(current_user.username, current_user.role, "MFA_ENABLED", ip, current_user.org_id)
        return jsonify({"status": "success", "message": "MFA enabled successfully."})
    return json_error("Invalid code.")

@app.route("/api/auth/password-reset/request", methods=["POST"])
def password_reset_request():
    data = request.get_json(force=True, silent=True) or {}
    username = str(data.get("username", "")).strip()
    if not username:
        return json_error("Username is required.")
    um = get_user_manager()
    user = um.get_user_by_username(username)
    if user:
        token = um.generate_reset_token(username)
        # In a real system, we'd email this. Here we simulate a security notification log
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc = get_grc()
        grc.log_action(username, "System", f"Password reset request token generated: {token[:6]}...", ip, user.org_id)
        return jsonify({"status": "success", "message": "Reset token generated successfully.", "reset_token_sim": token})
    return jsonify({"status": "success", "message": "If the username exists, a recovery code has been initialized."})

@app.route("/api/auth/password-reset/reset", methods=["POST"])
def password_reset_apply():
    data = request.get_json(force=True, silent=True) or {}
    token = str(data.get("token", "")).strip()
    new_password = str(data.get("new_password", ""))
    if not token or not new_password:
        return json_error("Token and new_password are required.")
    um = get_user_manager()
    username = um.verify_reset_token(token)
    if username:
        um.reset_password(username, new_password)
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc = get_grc()
        user = um.get_user_by_username(username)
        grc.log_action(username, user.role if user else "Consultant", "PASSWORD_RESET_SUCCESS", ip, user.org_id if user else "ORG-DEFAULT")
        return jsonify({"status": "success", "message": "Password updated successfully."})
    return json_error("Invalid or expired reset token.")

@app.route("/api/auth/login-history", methods=["GET"])
@login_required
def login_history():
    um = get_user_manager()
    history = um.get_login_history(current_user.username if not current_user.is_admin() else None)
    return jsonify({"history": history})

# ─── PHASE 3: Single Sign-On (SSO) Simulation ───────────────────────────────
@app.route("/api/auth/sso/config", methods=["GET", "POST"])
@login_required
@admin_required
def sso_config():
    grc = get_grc()
    if request.method == "POST":
        data = request.get_json(force=True, silent=True) or {}
        enabled = int(data.get("enabled", 0))
        provider = str(data.get("provider", "OIDC"))
        config_dict = data.get("config", {})
        grc.update_sso_config(current_user.org_id, enabled, provider, config_dict)
        return jsonify({"status": "success", "message": "SSO configuration saved."})
    else:
        org = grc.get_organization(current_user.org_id)
        if org:
            return jsonify({
                "sso_enabled": bool(org.get("sso_enabled")),
                "sso_provider": org.get("sso_provider"),
                "sso_config": json.loads(org.get("sso_config") or "{}")
            })
        return json_error("Organization not found.")

@app.route("/api/auth/sso/login", methods=["GET"])
def sso_login():
    # Simulate initiating SSO federation flow
    provider = request.args.get("provider", "Google")
    org_id = request.args.get("org_id", "ORG-DEFAULT")
    
    # State parameter to prevent CSRF in OAuth
    state = str(uuid.uuid4())
    session["sso_state"] = state
    session["sso_org_id"] = org_id
    session["sso_provider"] = provider
    
    # Redirect to callback simulation directly in testing context
    return redirect(f"/api/auth/sso/callback?code=sim_auth_code_98721&state={state}")

@app.route("/api/auth/sso/callback", methods=["GET"])
def sso_callback():
    code = request.args.get("code")
    state = request.args.get("state")
    saved_state = session.get("sso_state")
    org_id = session.get("sso_org_id", "ORG-DEFAULT")
    provider = session.get("sso_provider", "Google Workspace")

    if not code or not state or state != saved_state:
        METRICS["login_failures"] += 1
        return json_error("SSO Callback State Mismatch / Auth Error.", 400)

    # Clean session SSO states
    session.pop("sso_state", None)

    # Mock user provisioning via federated identity assertions
    # In enterprise SSO, payload contains email, roles, department, org alignment
    email = f"sso_user_{provider.lower().replace(' ', '_')}@company.com"
    username = email.split("@")[0]
    
    um = get_user_manager()
    user = um.get_user_by_username(username)
    if not user:
        # Auto-provision user dynamically (Phase 3 User Provisioning requirement)
        import secrets
        temp_pwd = secrets.token_hex(16)
        um.register_user(username, temp_pwd, "Consultant", org_id)
        user = um.get_user_by_username(username)
    
    login_user(user)
    ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
    um.update_last_login(username)
    um.log_login_attempt(username, ip, request.headers.get("User-Agent", "SSO"), "Success")
    METRICS["login_success"] += 1

    grc = get_grc()
    grc.log_action(user.username, user.role, f"USER_LOGIN_SSO_FEDERATED via {provider}", ip, user.org_id)

    return redirect("/dashboard.html")

# ─── PHASE 1 & Module 1: Analyze policy with Tenant isolation ──────────────
@app.route("/api/analyze", methods=["POST"])
@rate_limit("10 per minute")
@login_required
def analyze():
    data        = request.get_json(force=True, silent=True) or {}
    policy_text = str(data.get("policy_text", ""))[:50_000]   # clamp length
    industry    = str(data.get("industry",    "General"))[:200]
    benchmark   = str(data.get("benchmark",   "EU AI Act"))[:200]
    entity_name = str(data.get("entity_name", "Unknown Entity"))[:300]

    if not policy_text.strip():
        METRICS["audit_generation_failures"] += 1
        return json_error("policy_text is required")

    try:
        az     = get_analyzer()
        result = az.analyze_company(entity_name, industry, policy_text)

        policy_hash = "0x" + hashlib.sha256(policy_text.encode("utf-8")).hexdigest()
        audit_id    = "AUD-" + str(uuid.uuid4())[:8].upper()

        grc = get_grc()
        grc.save_audit(
            audit_id=audit_id,
            org=entity_name,
            framework=benchmark,
            comp_score=result["score"],
            risk_score=result["risk_matrix"]["score"],
            p_hash=policy_hash,
            p_text=policy_text,
            report_dict=result,
            org_id=current_user.org_id
        )
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc.log_action(current_user.username, current_user.role, f"GRC Audit completed for '{entity_name}' [{benchmark}]", ip, current_user.org_id)

        result["entity"]          = entity_name
        result["overall_score"]   = result["score"]
        result["framework_scores"] = {
            "iso_42001":     result["iso_42001_score"],
            "eu_enterprise": result["eu_enterprise_score"],
            "nist_rmf":      result["nist_rmf_score"],
            "human_centric": result["human_centric_score"],
            "sovereignty":   result["sovereignty_score"],
        }
        result["audit_id"]    = audit_id
        result["policy_hash"] = policy_hash

        METRICS["audit_success"] += 1
        return jsonify(result)
    except Exception as e:
        METRICS["audit_generation_failures"] += 1
        return json_error(str(e), 500)

@app.route("/api/remediate", methods=["POST"])
@rate_limit("30 per hour")
@login_required
def remediate():
    data     = request.get_json(force=True, silent=True) or {}
    gap_name = str(data.get("gap_name", ""))[:500]
    if not gap_name:
        return json_error("gap_name required")
    try:
        az   = get_analyzer()
        code = az.get_remediation_code(gap_name)
        return jsonify({"gap": gap_name, "code": code})
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/threat-model", methods=["POST"])
@login_required
def threat_model():
    data       = request.get_json(force=True, silent=True) or {}
    components = data.get("components", [])
    industry   = str(data.get("industry", "General"))[:200]
    try:
        az     = get_analyzer()
        result = az.map_architecture_to_atlas(components, industry)
        return jsonify(result)
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/report", methods=["POST"])
@login_required
def report():
    data        = request.get_json(force=True, silent=True) or {}
    policy_text = str(data.get("policy_text", ""))[:50_000]
    industry    = str(data.get("industry",    "General"))[:200]
    benchmark   = str(data.get("benchmark",   "EU AI Act"))[:200]
    try:
        az    = get_analyzer()
        audit = az.run_gap_analysis(industry, policy_text, benchmark)
        md    = az.generate_markdown_report(audit)
        return jsonify({"report": md, "score": audit.get("score", 0)})
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/report/download", methods=["POST"])
@rate_limit("5 per minute")
@login_required
def download_pdf():
    data        = request.get_json(force=True, silent=True) or {}
    policy_text = str(data.get("policy_text", ""))[:50_000]
    industry    = str(data.get("industry",    "Fintech"))[:200]
    benchmark   = str(data.get("benchmark",   "ISO 42001"))[:200]
    entity_name = str(data.get("entity_name", "Corporate Entity"))[:300]
    try:
        az              = get_analyzer()
        analysis_result = az.analyze_company(entity_name, industry, policy_text)
        pdf_buffer      = az.generate_pdf_report(analysis_result)
        safe_name       = "".join(c if c.isalnum() or c in "-_ " else "_" for c in entity_name)
        
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc = get_grc()
        grc.log_action(current_user.username, current_user.role, f"PDF_DOWNLOAD: {entity_name} audit compliance report", ip, current_user.org_id)
        
        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=f"{safe_name.lower().replace(' ', '_')}_compliance_report.pdf",
            mimetype="application/pdf"
        )
    except Exception as e:
        return json_error(str(e), 500)

# ─── MODULE 4: Versioned audit history with Tenant isolation ──────────────
@app.route("/api/audits/history", methods=["GET"])
@login_required
def audits_history():
    try:
        grc     = get_grc()
        # Query isolation: fetch audits strictly belonging to current tenant org_id
        history = grc.get_audit_history(current_user.org_id)
        return jsonify({"history": history})
    except Exception as e:
        return json_error(str(e), 500)

# ─── MODULE 4b: All-org audit history (Admin only across organizations) ──────
@app.route("/api/audits/all", methods=["GET"])
@login_required
@admin_required
def all_audits():
    try:
        grc  = get_grc()
        rows = grc.get_all_audits()
        return jsonify({"audits": rows})
    except Exception as e:
        return json_error(str(e), 500)

# ─── MODULE 5: Evidence upload with Tenant isolation ────────────────────────
@app.route("/api/evidence/upload", methods=["POST"])
@rate_limit("20 per hour")
@login_required
def upload_evidence():
    category    = str(request.form.get("category",    "Governance Record"))[:200]
    control_id  = str(request.form.get("control_id",  "A.2"))[:50]

    if "file" not in request.files:
        METRICS["file_upload_failures"] += 1
        return json_error("No file uploaded")
    file = request.files["file"]
    if not file or file.filename == "":
        METRICS["file_upload_failures"] += 1
        return json_error("No selected file")

    try:
        validated = validate_and_hash_upload(file)
    except ValueError as ve:
        METRICS["file_upload_failures"] += 1
        return json_error(str(ve), 422)

    try:
        evidence_id = "EVI-" + str(uuid.uuid4())[:8].upper()
        upload_dir  = Cfg.UPLOAD_FOLDER
        os.makedirs(upload_dir, exist_ok=True)
        file_path   = os.path.join(upload_dir, f"{evidence_id}_{validated['filename']}")

        with open(file_path, "wb") as f:
            f.write(validated["file_bytes"])

        grc = get_grc()
        grc.add_evidence(
            evidence_id=evidence_id,
            filename=validated["filename"],
            file_hash=validated["file_hash"],
            file_size=validated["file_size"],
            mime_type=validated["mime_type"],
            category=category,
            control_id=control_id,
            uploaded_by=current_user.username,
            org_id=current_user.org_id
        )
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc.log_action(
            current_user.username, current_user.role,
            f"Evidence uploaded: {validated['filename']} | SHA256: {validated['file_hash'][:12]}...",
            ip,
            current_user.org_id
        )
        return jsonify({
            "status":      "success",
            "evidence_id": evidence_id,
            "filename":    validated["filename"],
            "hash":        validated["file_hash"],
            "size":        validated["file_size"],
            "mime_type":   validated["mime_type"],
        })
    except Exception as e:
        METRICS["file_upload_failures"] += 1
        return json_error(str(e), 500)

@app.route("/api/evidence/list", methods=["GET"])
@login_required
def list_evidence():
    try:
        grc   = get_grc()
        # Tenant isolation: return evidence linked to this user's organization
        files = grc.list_evidence(current_user.org_id)
        return jsonify({"evidence": files})
    except Exception as e:
        return json_error(str(e), 500)

# ─── MODULE 10: Model Governance Registry with Tenant Isolation ─────────────
@app.route("/api/governance/models", methods=["GET"])
@login_required
def list_governance_models():
    try:
        grc = get_grc()
        records = grc.list_governance_records(current_user.org_id)
        return jsonify({"records": records})
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/governance/models", methods=["POST"])
@login_required
def add_governance_model():
    data = request.get_json(force=True, silent=True) or {}
    model_name = str(data.get("model_name", "")).strip()
    version = str(data.get("version", "1.0.0")).strip()
    status = str(data.get("status", "In Production")).strip()
    bias_score = data.get("bias_score", 0.0)
    risk_level = str(data.get("risk_level", "Medium")).strip()

    if not model_name:
        return json_error("model_name is required")

    record_id = "REG-" + str(uuid.uuid4())[:8].upper()
    grc = get_grc()
    ok = grc.save_governance_record(record_id, current_user.org_id, model_name, version, status, bias_score, risk_level)
    if ok:
        ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
        grc.log_action(current_user.username, current_user.role, f"Registered AI Model in Registry: {model_name} v{version}", ip, current_user.org_id)
        return jsonify({"status": "success", "record_id": record_id})
    return json_error("Failed to save governance record.")

# ─── MODULE 6: Organization management (Multi-Tenant) ────────────────────────
@app.route("/api/organizations", methods=["GET"])
@login_required
@admin_required
def list_orgs():
    try:
        grc  = get_grc()
        orgs = grc.list_organizations()
        return jsonify({"organizations": orgs})
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/organizations", methods=["POST"])
@login_required
@admin_required
def create_org():
    data     = request.get_json(force=True, silent=True) or {}
    name     = str(data.get("name",     ""))[:300].strip()
    industry = str(data.get("industry", "General"))[:200]
    admin    = str(data.get("admin_username", "admin"))[:200]
    if not name:
        return json_error("Organization name is required")
    org_id = "ORG-" + str(uuid.uuid4())[:8].upper()
    try:
        grc = get_grc()
        ok  = grc.create_organization(org_id, name, industry, admin)
        if ok:
            # log organization creation action
            ip = request.headers.get("X-Forwarded-For", request.remote_addr or "127.0.0.1").split(",")[0].strip()
            grc.log_action(current_user.username, current_user.role, f"Created new tenant organization: {name} ({org_id})", ip, current_user.org_id)
            return jsonify({"status": "success", "org_id": org_id, "name": name})
        return json_error("Organization name or ID already exists", 409)
    except Exception as e:
        return json_error(str(e), 500)

# ─── MODULE 8: Audit Logs & Trail Integrity Check ────────────────────────────
@app.route("/api/logs", methods=["GET"])
@login_required
def get_logs():
    try:
        grc  = get_grc()
        # Tenant isolation: regular user sees only org logs; admin sees all
        if current_user.is_admin():
            logs = grc.get_audit_logs()
        else:
            logs = grc.get_audit_logs(current_user.org_id)
        return jsonify({"logs": logs})
    except Exception as e:
        return json_error(str(e), 500)

@app.route("/api/logs/verify", methods=["GET"])
@login_required
@admin_required
def verify_logs():
    try:
        grc = get_grc()
        valid, errors = grc.verify_audit_trail_integrity()
        return jsonify({
            "status": "success",
            "integrity_valid": valid,
            "errors": errors,
            "timestamp": datetime.datetime.utcnow().isoformat()
        })
    except Exception as e:
        return json_error(str(e), 500)

# ─── Global GRC Compliance Evaluation Route ────────────────────────────────────
@app.route("/api/v1/compliance/evaluate", methods=["POST"])
@login_required
def evaluate_policy():
    data = request.get_json(force=True, silent=True) or {}
    content = str(data.get("content", "")).strip()
    policy_name = str(data.get("policy_name", "Unnamed Policy")).strip()

    if not content:
        return json_error("Policy text content cannot be empty.", 400)

    try:
        from grc_engine import GlobalGRCEngine
        grc_engine = GlobalGRCEngine()
        report = grc_engine.analyze_policy_text(content)
        return jsonify({
            "status": "success",
            "policy_name": policy_name,
            "compliance_report": report
        })
    except Exception as e:
        return json_error(f"GRC Analysis failed: {str(e)}", 500)


# ─── Global security headers (Phase 7) ────────────────────────────────────────
@app.after_request
def add_security_headers(response):
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' fonts.googleapis.com; "
        "font-src fonts.gstatic.com; "
        "img-src 'self' data:;"
    )
    response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# ─── Global error handlers ────────────────────────────────────────────────────
@app.errorhandler(404)
def not_found(e):
    return json_error("Resource not found", 404)

@app.errorhandler(405)
def method_not_allowed(e):
    return json_error("Method not allowed", 405)

@app.errorhandler(413)
def request_entity_too_large(e):
    METRICS["file_upload_failures"] += 1
    return json_error("File too large. Maximum allowed size is 20 MB.", 413)

@app.errorhandler(429)
def ratelimit_handler(e):
    METRICS["api_abuse_attempts"] += 1
    return json_error("Rate limit exceeded. Please slow down your requests.", 429)

@app.errorhandler(500)
def internal_error(e):
    return json_error("An internal server error occurred.", 500)

# ─── Vercel / Production entrypoint ──────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    debug = os.environ.get("FLASK_ENV", "development") == "development"
    app.run(debug=debug, port=port)
