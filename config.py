import os
from datetime import timedelta

class Config:
    # ─── Security ────────────────────────────────────────────────────────────
    SECRET_KEY = os.environ.get("SECRET_KEY")
    if not SECRET_KEY:
        import secrets
        SECRET_KEY = secrets.token_hex(32)

    JWT_SECRET = os.environ.get("JWT_SECRET", SECRET_KEY)
    SESSION_COOKIE_SECURE   = os.environ.get("SESSION_SECURE", "false").lower() == "true"
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    PERMANENT_SESSION_LIFETIME = timedelta(hours=8)

    # ─── Paths ────────────────────────────────────────────────────────────────
    BASE_DIR     = os.path.dirname(os.path.abspath(__file__))
    POLICY_DIR   = os.environ.get("POLICY_DIR", BASE_DIR)
    DATABASE_PATH = os.environ.get("DATABASE_PATH", os.path.join(BASE_DIR, "advisor_users.db"))
    UPLOAD_FOLDER = os.environ.get("UPLOAD_FOLDER", os.path.join(BASE_DIR, "uploads"))

    # ─── Upload Security ─────────────────────────────────────────────────────
    MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024           # 20 MB
    ALLOWED_EXTENSIONS    = {"pdf", "docx", "xlsx", "png", "jpg", "jpeg"}
    BLOCKED_EXTENSIONS    = {"exe", "bat", "sh", "js", "php", "jar", "py", "rb", "cmd", "ps1", "vbs"}
    ALLOWED_MIME_TYPES    = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "image/png",
        "image/jpeg",
    }

    # ─── Rate Limiting ────────────────────────────────────────────────────────
    RATELIMIT_DEFAULT          = "200 per day;50 per hour"
    RATELIMIT_ANALYZE_ENDPOINT = "10 per minute"
    RATELIMIT_UPLOAD_ENDPOINT  = "20 per hour"

    # ─── CORS ─────────────────────────────────────────────────────────────────
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "http://127.0.0.1:5001,http://localhost:5001")

    # ─── Ensure directories exist ─────────────────────────────────────────────
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(os.path.join(BASE_DIR, "backups"), exist_ok=True)

class DevelopmentConfig(Config):
    DEBUG = True
    SESSION_COOKIE_SECURE = False

class ProductionConfig(Config):
    DEBUG = False
    SESSION_COOKIE_SECURE = True

config_map = {
    "development": DevelopmentConfig,
    "production":  ProductionConfig,
    "default":     DevelopmentConfig,
}

def get_config():
    env = os.environ.get("FLASK_ENV", "development")
    return config_map.get(env, DevelopmentConfig)
