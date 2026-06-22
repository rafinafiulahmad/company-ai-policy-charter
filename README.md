<div align="center">

<img src="https://img.shields.io/badge/Atlas%20AI%20Institute-Global%20AI%20Charter-0f172a?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyBmaWxsPSJ3aGl0ZSIgdmlld0JveD0iMCAwIDI0IDI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0xMiAyTDIgN3YyaDIwVjdMMTIgMnptMCAyLjQ0bDYuMTIgMy4wNkg1Ljg4TDEyIDQuNDR6TTQgMTF2OGgzdi04SDR6bTUgMHY4aDN2LThIOXptNSAwdjhoM3YtOGgtM3ptNSAwdjhoM3YtOGgtM3pNMiAyMHYyaDIwdi0ySDJ6Ii8+PC9zdmc+" alt="Global AI Charter"/>

# 🌐 Global AI Charter
### Enterprise AI Governance & Compliance Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.x-000000?style=flat-square&logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Production-326CE5?style=flat-square&logo=kubernetes&logoColor=white)](https://kubernetes.io)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Author](https://img.shields.io/badge/Dev-Nafiul%20Ahmad%20Rafi-6366f1?style=flat-square&logo=github)](https://github.com/NafiulAhmadRafi)

> **Bridging technical AI capabilities and national regulatory frameworks.**  
> A production-grade GRC (Governance, Risk & Compliance) intelligence suite for enterprises deploying AI systems globally.

</div>

---

## 🎯 What This Is

**Global AI Charter** is a full-stack AI governance platform built for enterprise-grade compliance management. It enables organizations to assess, monitor, and audit their AI systems against major international regulatory frameworks — from a single unified dashboard.

Built by the **Atlas AI Institute**, this tool suite covers real-time policy intelligence across **15+ jurisdictions** and maps AI architectures against **MITRE ATLAS threat techniques**.

---

## ✨ Key Features

### 🔍 Automated Compliance Gap Analysis
- Deep-scan company AI policy documents against NIST AI RMF, EU AI Act, ISO 42001
- Industry-specific analysis for **Fintech**, **Healthcare**, **Legal**, **SME**, and more
- Instant risk scoring with remediation roadmaps
- Batch processing for multi-entity enterprise portfolios

### 🌍 Global Policy Intelligence Engine
- Live regulatory databases for **15+ countries**: USA, EU, UK, India, China, Canada, Singapore, Japan, South Korea, Germany, Israel, Australia, and more
- Coverage of G7/G20 AI declarations, OECD guidelines, UN resolutions, IEEE standards
- Tech giant policy monitoring: Google, Microsoft, Meta, OpenAI, Anthropic, Apple, IBM, Amazon, NVIDIA

### 🛡️ MITRE ATLAS Threat Modeling
- Map AI architecture components to adversarial ML threat techniques
- Auto-generate security controls based on industry profile
- Coverage of inference endpoint attacks, training data poisoning, model extraction

### 📊 PDF Compliance Reports
- One-click ReportLab-generated audit reports per company
- Formatted for boardroom and regulatory submission
- Includes gap scores, risk matrices, remediation timelines

### 👥 Role-Based Access Control
- `Admin` and `Consultant` role tiers
- Session-based authentication with Flask-Login
- Audit trail for all analytical operations

### 🤖 Career Autopilot (Sub-System)
- Separate FastAPI backend (`autopilot-backend/`)
- Job market intelligence and career trajectory modeling
- Repository pattern architecture with PostgreSQL + Redis support

---

## 🏗️ Architecture

```
global-ai-charter/
├── 📁 templates/               # Jinja2 HTML frontend (Tailwind + Alpine.js)
│   ├── base.html               # Master layout with nav & footer
│   ├── home.html               # Interactive homepage
│   ├── tools.html              # Compliance tools workspace
│   ├── about.html              # Institute overview
│   ├── methodology.html        # Framework methodology
│   └── contact.html            # Partnership inquiry
│
├── 📁 public/                  # Static assets & standards reference
│   └── standards.html          # Public compliance standards reference
│
├── 📁 autopilot-backend/       # FastAPI Career Intelligence Sub-System
│   ├── app/
│   │   ├── api/                # Route handlers & dependency injection
│   │   ├── core/               # Config, security, middleware
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── repositories/       # Data access layer (Repository Pattern)
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   └── services/           # Business logic layer
│   ├── migrations/             # Alembic DB migrations
│   ├── Dockerfile
│   └── requirements.txt
│
├── 📁 autopilot-frontend/      # React/Next.js Career Dashboard
│
├── main.py                     # Flask application entry point
├── config.py                   # Environment configuration
├── app.py                      # Extended Flask app (GRC endpoints)
├── .env.example                # Environment variables template
├── Dockerfile                  # Production container definition
├── docker-compose.yml          # Local development stack
├── docker-compose.prod.yml     # Production stack (Nginx + SSL)
├── kubernetes-deployment.yaml  # K8s production deployment
├── nginx.conf                  # Reverse proxy configuration
├── requirements.txt            # Python dependencies
└── alembic.ini                 # Database migration config
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Docker & Docker Compose
- (Optional) Kubernetes cluster for production

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/global-ai-charter.git
cd global-ai-charter
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your values:
#   SECRET_KEY, JWT_SECRET, DATABASE_PATH, CORS_ORIGINS
```

### 3. Run with Docker (Recommended)
```bash
# Development stack
docker-compose up --build

# Production stack (with Nginx + SSL)
docker-compose -f docker-compose.prod.yml up -d
```

### 4. Run Locally (without Docker)
```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start GRC Platform (Flask)
python main.py

# Start Autopilot Backend (FastAPI) — separate terminal
cd autopilot-backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The platform will be available at:
- **GRC Platform**: `http://localhost:5000`
- **Autopilot API**: `http://localhost:8000`
- **API Docs**: `http://localhost:8000/docs`

---

## 📡 API Reference

### GRC Platform (Flask — Port 5000)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and create session |
| `POST` | `/api/auth/logout` | Required | Invalidate current session |
| `GET` | `/api/auth/status` | Public | Check session status |
| `POST` | `/api/analyze` | Required | Run compliance gap analysis |
| `POST` | `/api/analyze/industry` | Required | Industry-specific analysis |
| `POST` | `/api/analyze/batch` | Required | Batch multi-company analysis |
| `POST` | `/api/threat-model` | Required | MITRE ATLAS threat mapping |
| `GET` | `/api/reports/download/<company>` | Required | Download PDF report |
| `GET` | `/api/policies/list` | Required | List policy database |
| `GET` | `/api/policies/search?q=` | Required | Full-text policy search |
| `POST` | `/api/policies/upload` | Admin | Upload new policy document |
| `PUT` | `/api/policies/update/<file>` | Admin | Update existing policy |
| `DELETE` | `/api/policies/delete/<file>` | Admin | Delete policy document |

### Example: Run Gap Analysis
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "HealthTech Corp",
    "niche": "Healthcare",
    "policy_text": "Our AI system processes patient data..."
  }'
```

### Example: MITRE ATLAS Threat Modeling
```bash
curl -X POST http://localhost:5000/api/threat-model \
  -H "Content-Type: application/json" \
  -d '{
    "architecture_components": ["inference_endpoint", "training_database", "model_registry"],
    "industry_type": "Fintech"
  }'
```

---

## 📋 Compliance Framework Coverage

| Framework | Coverage | Region |
|-----------|----------|--------|
| **NIST AI RMF** | Full (Govern, Map, Measure, Manage) | USA |
| **EU AI Act** | Full (Risk Classification + Article 50) | European Union |
| **ISO/IEC 42001** | Full AI Management System | Global |
| **OECD AI Principles** | Full | Global |
| **India DPDP Act** | Core provisions | India |
| **UK AI Regulatory Framework** | Full | United Kingdom |
| **China AI Regulations** | Core provisions | China |
| **Singapore AI Governance** | Full PDPC framework | Singapore |
| **GDPR / CCPA** | Data privacy overlay | EU / California |
| **MITRE ATLAS** | ML threat matrix v2 | Global |
| **OWASP Gen AI Top 10** | Core risk categories | Global |
| **IEEE Ethically Aligned Design** | Key principles | Global |

---

## 🐳 Production Deployment

### Docker Compose (Production)
```bash
# Build and launch with Nginx reverse proxy
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Kubernetes
```bash
# Apply full production deployment
kubectl apply -f kubernetes-deployment.yaml

# Check deployment status
kubectl get pods -n grc-platform
kubectl get services -n grc-platform
```

The Kubernetes manifest includes:
- Flask GRC deployment (replicas: 3)
- FastAPI Autopilot deployment (replicas: 2)
- PostgreSQL StatefulSet with PersistentVolumes
- Redis cluster for session caching
- Nginx Ingress with TLS termination
- HorizontalPodAutoscaler for both backends
- NetworkPolicy for zero-trust pod isolation
- CronJob for WORM-compliant immutable backups

---

## 🔒 Security Architecture

- **Authentication**: Flask-Login session-based with PBKDF2 password hashing
- **Authorization**: Role-based (`Admin` / `Consultant`) with decorator guards
- **File Security**: Upload sanitization with MIME-type validation and size limits
- **CORS**: Configurable origin allowlist via environment variable
- **Secrets**: All credentials externalized to environment — never hardcoded
- **Container**: Non-root user, minimal base image, read-only filesystem where possible
- **Network**: Kubernetes NetworkPolicy for pod-to-pod zero-trust isolation

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **GRC Backend** | Python 3.11, Flask 3.x |
| **Autopilot Backend** | Python 3.11, FastAPI 0.110 |
| **Frontend** | Jinja2, Tailwind CSS, Alpine.js |
| **Database** | SQLite (dev) / PostgreSQL (prod) |
| **Cache** | Redis |
| **PDF Engine** | ReportLab |
| **Containerization** | Docker, Docker Compose |
| **Orchestration** | Kubernetes (K8s) |
| **Proxy** | Nginx |
| **DB Migrations** | Alembic |
| **ORM** | SQLAlchemy |
| **Validation** | Pydantic v2 |

---

## 📁 Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Flask Security
SECRET_KEY=<generate: python -c "import secrets; print(secrets.token_hex(32))">
JWT_SECRET=<generate separately>

# Flask Environment
FLASK_ENV=production
PORT=5001

# Database
DATABASE_PATH=/app/data/advisor_users.db

# File Uploads
UPLOAD_FOLDER=/app/uploads

# CORS
CORS_ORIGINS=https://your-domain.com

# Session
SESSION_SECURE=true

# Policy Data Directory
POLICY_DIR=/app
```

---

## 🤝 Contributing

This is a research and enterprise tool. Contributions to the public-facing layers (templates, configuration, documentation) are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push and open a Pull Request

**Note:** The core analytical engine (policy analysis, GRC scoring, threat modeling) is proprietary and not included in this public repository.

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

The compliance intelligence data, policy analysis engine, and GRC scoring algorithms are proprietary assets of the **Atlas AI Institute** and are not covered by this license.

---

## 🏛️ About Atlas AI Institute

The **Atlas AI Institute** is dedicated to establishing global structures for safe, sovereign, and context-aware artificial intelligence. We bridge technical AI capabilities and national regulatory frameworks to help organizations deploy AI responsibly.

**Coverage**: NIST AI RMF • ISO 42001 • EU AI Act • India DPDP • OECD Guidelines • MITRE ATLAS

---

## 👨‍💻 Developer

<table>
  <tr>
    <td align="center">
      <b>Nafiul Ahmad Rafi</b><br/>
      <sub>Founder & Lead Engineer</sub><br/>
      <sub>Atlas AI Institute</sub><br/>
      <a href="https://github.com/NafiulAhmadRafi">GitHub</a>
    </td>
  </tr>
</table>

> *"Bridging the gap between AI innovation and global regulatory compliance."*
> — Nafiul Ahmad Rafi

---

<div align="center">

**© 2026 Atlas AI Institute. All rights reserved.**

*Built with ❤️ by **Nafiul Ahmad Rafi** — Atlas AI Institute*

[![GitHub](https://img.shields.io/badge/GitHub-Atlas%20AI%20Institute-0f172a?style=flat-square&logo=github)](https://github.com/AtlasAIInstitute)

</div>
