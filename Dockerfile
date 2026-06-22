# ─────────────────────────────────────────────────────────────────────────────
# Atlas AI Enterprise — Production Dockerfile
# Phase 6: Deployment Readiness
# ─────────────────────────────────────────────────────────────────────────────
FROM python:3.11-slim

# Security: Run as non-root user
RUN groupadd -r atlasai && useradd -r -g atlasai atlasai

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libpango-1.0-0 \
    libcairo2 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create required directories and set permissions
RUN mkdir -p /app/uploads /app/backups /app/data \
    && chown -R atlasai:atlasai /app

# Switch to non-root user
USER atlasai

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5001/api/health')"

# Expose port
EXPOSE 5001

# Start with Gunicorn (production WSGI server)
CMD ["gunicorn", \
     "--bind", "0.0.0.0:5001", \
     "--workers", "2", \
     "--threads", "4", \
     "--timeout", "120", \
     "--access-logfile", "-", \
     "--error-logfile", "-", \
     "--log-level", "info", \
     "api.index:app"]
