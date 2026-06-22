# =============================================================================
# Atlas AI — FastAPI Autopilot Backend
# Multi-Stage Production Dockerfile
# Security: Non-root user, minimal attack surface, pinned base image
# =============================================================================

# ── Stage 1: Builder ──────────────────────────────────────────────────────────
# Uses full image with build tools to compile C extensions (psycopg2, argon2)
FROM python:3.11-slim-bookworm AS builder

# Prevent .pyc files and enable unbuffered logs
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build

# Install ONLY the build-time system deps (NOT copied to final stage)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies into an isolated prefix
COPY requirements.txt .
RUN pip install --prefix=/install --no-cache-dir -r requirements.txt


# ── Stage 2: Production Runtime ───────────────────────────────────────────────
# Lean image — build tools are NOT present here, reducing attack surface
FROM python:3.11-slim-bookworm AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app \
    PORT=8080

# Install ONLY runtime system libraries (no gcc, no build-essential)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# ── Security: create non-root user with no shell and no home ──────────────────
RUN groupadd --gid 1001 appgroup \
    && useradd --uid 1001 --gid appgroup \
               --no-create-home --shell /usr/sbin/nologin \
               appuser

WORKDIR /app

# Copy compiled Python packages from builder stage (no build tools follow)
COPY --from=builder /install /usr/local

# Copy application source code
COPY --chown=appuser:appgroup . .

# Ensure no world-writable files (hardened filesystem permissions)
RUN find /app -type f -name "*.py" -exec chmod 640 {} \; \
    && find /app -type d -exec chmod 750 {} \;

# Switch to non-root user — all subsequent commands run as appuser
USER appuser

# ── Healthcheck ───────────────────────────────────────────────────────────────
HEALTHCHECK --interval=20s --timeout=8s --start-period=15s --retries=3 \
    CMD curl -sf http://localhost:${PORT}/health || exit 1

EXPOSE 8080

# ── Production entrypoint: Uvicorn with Gunicorn process manager ──────────────
# --workers 4         → 4 Uvicorn worker processes (tune: 2 × CPU cores + 1)
# --worker-class      → uvicorn.workers.UvicornWorker for async FastAPI
# --timeout 120       → long-running compliance scans may take time
# --graceful-timeout  → allows in-flight requests to complete on SIGTERM
# --access-logfile -  → structured logs to stdout (captured by container runtime)
CMD ["gunicorn", \
     "app.main:app", \
     "--bind", "0.0.0.0:8080", \
     "--workers", "4", \
     "--worker-class", "uvicorn.workers.UvicornWorker", \
     "--timeout", "120", \
     "--graceful-timeout", "30", \
     "--keep-alive", "5", \
     "--access-logfile", "-", \
     "--error-logfile", "-", \
     "--log-level", "info"]
