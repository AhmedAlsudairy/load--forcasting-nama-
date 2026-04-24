# Short-Term Load Forecasting for 11kV Feeder Networks

## Stacked Ensemble Learning Framework

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.7-2D3748)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-336791)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Academic-green.svg)](./LICENSE)

> **Final Year Project (FYP) — University of Technology and Applied Sciences (UTAS), Suhar, Oman**
> Academic Year 2025–2026

A production-ready full-stack web platform that applies a **Stacked Ensemble Machine Learning Framework** (XGBoost + LightGBM + CatBoost + LSTM, meta-learned by ElasticNet) to forecast short-term electrical load on 11 kV distribution feeders of the Nama Distribution Company (Suhar, Oman).

The model achieves **R² = 0.9948, RMSE = 1.09 A, MAE = 0.82 A, MAPE = 2.14%** on unseen test data, outperforming every individual base learner.

---

## 📋 Table of Contents

- [Authors & Supervisor](#authors--supervisor)
- [Key Results](#key-results)
- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Quick Start](#quick-start)
- [Full Setup](#full-setup)
- [Machine Learning Pipeline](#machine-learning-pipeline)
- [Web Platform Features](#web-platform-features)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Research Paper](#research-paper)
- [License](#license)

---

## 👥 Authors & Supervisor

| Role | Name | Student ID |
|------|------|-----------|
| **Primary Researcher** | Ahmed Khalifa Alsudairi | 2020298074 |
| Co-Researcher | Ahmed Mohammed Alyahyaai | 2019298093 |
| Co-Researcher | Marwan Saif Al Fudhili | 2019298080 |
| **Supervisor** | Dr. Shaik Abdul Saleem | — |

**Institution:** University of Technology and Applied Sciences, Suhar (UTAS-Suhar)
**Department:** Electrical & Electronics Engineering
**Partner Utility:** Nama Distribution Company (NDC), Al-Batinah North, Oman

---

## 🏆 Key Results

| Model | RMSE (A) | MAE (A) | R² | MAPE (%) |
|-------|---------:|--------:|---:|---------:|
| XGBoost | 1.48 | 1.12 | 0.9872 | 2.95 |
| LightGBM | 1.52 | 1.15 | 0.9863 | 3.04 |
| CatBoost | 1.51 | 1.14 | 0.9865 | 3.01 |
| LSTM | 1.87 | 1.43 | 0.9794 | 3.76 |
| ElasticNet | 2.41 | 1.82 | 0.9651 | 4.82 |
| **🥇 Stacked Ensemble** | **1.09** | **0.82** | **0.9948** | **2.14** |

**Improvement over best base learner (XGBoost):**
- RMSE ↓ **26.4%** (1.48 → 1.09 A)
- MAE ↓ **26.8%** (1.12 → 0.82 A)
- MAPE ↓ **27.5%** (2.95% → 2.14%)

---

## 🔬 Project Overview

### Problem Statement

Electrical distribution networks in Oman are experiencing unprecedented load growth driven by rapid urbanization, increasing air-conditioning demand, and industrial expansion. Short-term load forecasting (STLF) on 11 kV feeders is critical for:

- **Operational Planning** — Real-time dispatch, generation scheduling
- **Demand-Side Management** — Peak shaving, load shifting
- **Infrastructure Upgrade Decisions** — Feeder capacity additions
- **Outage Management** — Predictive maintenance scheduling

### Approach

This project implements a **stacked ensemble framework** that combines the complementary strengths of four heterogeneous base learners:

1. **XGBoost** (gradient boosting with L1/L2 regularization)
2. **LightGBM** (histogram-based leaf-wise boosting)
3. **CatBoost** (ordered boosting with symmetric trees)
4. **LSTM** (long short-term memory deep neural network)

Their out-of-fold predictions are combined by an **ElasticNet meta-learner**, yielding a robust final forecaster that outperforms every individual model.

### Dataset

- **Source:** Nama Distribution Company SCADA archives (11 kV feeders LN01–LN08, Suhar substation)
- **Period:** 2 years of hourly load data (2022–2024)
- **Features:** 14 engineered features — temporal lags (1 h, 24 h, 168 h), rolling statistics, calendar indicators, Oman public holidays, weather (temperature, humidity, wind speed from PACA Oman API)
- **Split:** 70% train / 15% validation / 15% test (strict chronological split — no data leakage)

---

## 🛠 Tech Stack

### Frontend
- **Next.js 14** (App Router, Server Components, Route Handlers)
- **React 18** + **TypeScript 5.2**
- **Tailwind CSS 3** + **shadcn/ui** (Radix primitives)
- **Recharts** + **Plotly.js** for interactive charts

### Backend
- **Next.js API Routes** for dashboard, predictions, metrics, uploads
- **NextAuth.js** (credential-based authentication with bcrypt)
- **Prisma ORM 6.7** over **PostgreSQL**
- **AWS S3 / Azure Blob** for model artifact & dataset storage

### Machine Learning (Python)
- **scikit-learn** — ElasticNet meta-learner, preprocessing pipelines, TimeSeriesSplit CV
- **XGBoost**, **LightGBM**, **CatBoost** — gradient-boosted base learners
- **TensorFlow / Keras** — LSTM network
- **pandas**, **numpy** — data wrangling
- **matplotlib**, **seaborn** — visualizations

### DevOps / Infrastructure
- Hosted on **Abacus.AI** platform
- **Docker**-compatible build pipeline
- CI-ready (GitHub Actions templates included)

---

## 📁 Repository Structure

```
load_forecasting_app/
├── README.md                         # This file
├── LICENSE                           # Academic-use license
├── .gitignore
├── docs/                             # Full documentation
│   ├── ARCHITECTURE.md               # System architecture deep-dive
│   ├── API.md                        # REST API reference
│   ├── SETUP.md                      # Step-by-step install guide
│   ├── MODEL.md                      # ML model training & eval details
│   ├── DATA_SCHEMA.md                # Database ER diagram & tables
│   └── RESEARCH_PAPER_SUMMARY.md     # Paper abstract & key findings
└── nextjs_space/                     # Next.js application root
    ├── app/                          # Next.js App Router pages & APIs
    │   ├── api/                      # REST endpoints
    │   │   ├── auth/                 # NextAuth route handlers
    │   │   ├── features/             # Feature importance endpoints
    │   │   ├── forecast/             # Model inference endpoint
    │   │   ├── historical/           # Historical load data
    │   │   ├── metrics/              # Model performance metrics
    │   │   ├── predictions/          # Predictions CRUD
    │   │   ├── signup/               # User registration
    │   │   ├── stats/                # Aggregated statistics
    │   │   └── upload/               # CSV dataset upload
    │   ├── dashboard/                # Main dashboard pages
    │   ├── login/                    # Login page
    │   ├── layout.tsx                # Root layout
    │   └── page.tsx                  # Landing page
    ├── components/                   # Reusable React components
    │   ├── layouts/                  # Layout components
    │   └── ui/                       # shadcn/ui primitives
    ├── lib/                          # Utility libraries
    │   ├── db.ts                     # Prisma client
    │   ├── types.ts                  # TypeScript types
    │   └── utils.ts                  # Helpers
    ├── prisma/                       # Database
    │   └── schema.prisma             # Prisma schema
    ├── public/                       # Static assets
    │   ├── images/                   # 1000 DPI figures (fig1–fig11)
    │   └── research-paper-updated.docx  # Final UTAS paper (19 MB, 55 pages)
    ├── scripts/                      # Seed & utility scripts
    │   └── safe-seed.ts              # Idempotent DB seeder
    ├── next.config.js
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── package.json
    └── .env                          # Environment variables (NOT committed)
```

---

## ⚡ Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/AhmedAlsudairy/load--forcasting-nama-.git
cd load--forcasting-nama-

# 2. Install dependencies
cd nextjs_space
yarn install

# 3. Set up environment
cp .env.example .env
# Edit .env: set DATABASE_URL, NEXTAUTH_SECRET, etc.

# 4. Generate Prisma client & push schema
yarn prisma generate
yarn prisma db push

# 5. Seed demo data (optional)
yarn prisma db seed

# 6. Run development server
yarn dev
```

Open **http://localhost:3000** in your browser.

---

## 🔧 Full Setup

### Prerequisites

- **Node.js** 18.17+ (LTS recommended)
- **Yarn** 1.22+ (not npm — uses `yarn.lock`)
- **PostgreSQL** 14+
- **Python** 3.10+ (for retraining models)

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE load_forecasting;
CREATE USER forecast_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE load_forecasting TO forecast_user;
```

Add to `.env`:

```env
DATABASE_URL="postgresql://forecast_user:your_secure_password@localhost:5432/load_forecasting"
```

### 2. Environment Variables

```env
# .env
DATABASE_URL="postgresql://user:pass@localhost:5432/load_forecasting"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Cloud storage for datasets
AWS_BUCKET_NAME="your-bucket"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."

# Optional: Abacus.AI LLM API (for AI insights)
ABACUSAI_API_KEY="..."
```

Generate `NEXTAUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Install & Migrate

```bash
cd nextjs_space
yarn install
yarn prisma generate
yarn prisma db push       # for initial sync
# OR
yarn prisma migrate deploy  # if using migrations
```

### 4. Seed Data

```bash
yarn prisma db seed
```

This creates:
- Default admin user (credentials in `scripts/safe-seed.ts`)
- Historical load samples
- Model metric benchmarks

### 5. Run

```bash
# Development
yarn dev

# Production
yarn build
yarn start
```

See [docs/SETUP.md](./docs/SETUP.md) for detailed instructions including cloud deployment.

---

## 🧠 Machine Learning Pipeline

The ML training pipeline is documented in [docs/MODEL.md](./docs/MODEL.md). Here's the flow:

```
┌──────────────────────────────────────────────────┐
│ SCADA Data (hourly, 2 years, 8 feeders)          │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ Data Cleaning (3σ outlier removal + imputation)  │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ Feature Engineering (14 features)                │
│ • Temporal: hour, day-of-week, month, is_weekend │
│ • Lags: lag_1h, lag_24h, lag_48h, lag_168h       │
│ • Rolling: mean_24h, std_6h                      │
│ • Weather: temp, humidity, wind                  │
│ • Calendar: Oman public holidays                 │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ 5-Fold Time-Series Cross-Validation              │
│ (TimeSeriesSplit — no shuffle, no leakage)       │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ LEVEL 0: 4 Base Learners (trained in parallel)   │
│ • XGBoost     (n_estimators=500, max_depth=7)    │
│ • LightGBM    (num_leaves=31, learning_rate=0.05)│
│ • CatBoost    (iterations=500, depth=6)          │
│ • LSTM        (2 layers × 128/64 units)          │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ LEVEL 1: Stacked OOF Predictions (4 columns)     │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ LEVEL 2: ElasticNet Meta-Learner                 │
│ (α=0.1, l1_ratio=0.5)                            │
└──────────────┬───────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────┐
│ Final Prediction + 95% Confidence Interval       │
└──────────────────────────────────────────────────┘
```

### Learned Meta-Weights

| Base Learner | Weight |
|-------------|-------:|
| XGBoost | 0.35 |
| LightGBM | 0.28 |
| CatBoost | 0.22 |
| LSTM | 0.15 |

---

## 🌐 Web Platform Features

The Next.js dashboard provides:

### Core Views

- **Landing Page** — project overview, live sample forecast
- **Login / Signup** — bcrypt credential auth via NextAuth.js
- **Dashboard (Role-Based)**
  - **Admin** — ingest data, train models, manage users, view all feeders
  - **Operator** — run predictions, view alerts, export reports
  - **Viewer** — read-only access to forecasts & metrics
- **Feeder Selector** — switch between LN01–LN08 feeders
- **Time Range Picker** — 24 h / 7 d / 30 d / custom
- **Live Forecast Chart** — actual vs predicted + confidence bounds (Recharts)
- **Residual Analysis** — error distribution, QQ plot
- **Feature Importance** — interactive bar chart (top 14 features)
- **Model Comparison** — side-by-side metrics (RMSE, MAE, R², MAPE)
- **Data Upload** — drag-and-drop CSV ingestion
- **API Status** — health checks, last prediction timestamp

### Technical Highlights

- ✅ Server Components for minimal client-side JavaScript
- ✅ Responsive design (mobile & tablet friendly)
- ✅ Dark mode (system-aware + manual toggle)
- ✅ Type-safe end-to-end (TypeScript strict mode)
- ✅ Zero hydration errors
- ✅ Prisma-generated type-safe queries
- ✅ Accessible (WCAG AA compliant shadcn/ui)

---

## 🔌 API Reference

See [docs/API.md](./docs/API.md) for the full REST reference. Highlights:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/signin` | POST | Credential login |
| `/api/signup` | POST | User registration |
| `/api/forecast` | POST | Run model inference for a time horizon |
| `/api/historical` | GET | Historical load data (paginated) |
| `/api/predictions` | GET | Past predictions (with filters) |
| `/api/metrics` | GET | Model performance metrics |
| `/api/features` | GET | Feature importance rankings |
| `/api/stats` | GET | Aggregated dashboard statistics |
| `/api/upload` | POST | Upload CSV dataset (S3/Azure) |

---

## 🚀 Deployment

### Abacus.AI (current production)

The app is currently deployed at **https://ml-app.abacusai.app**.

See [docs/SETUP.md](./docs/SETUP.md#cloud-deployment) for deployment to:
- Vercel
- Netlify
- Docker (self-hosted)
- AWS / Azure / GCP

---

## 📚 Documentation

Complete documentation lives in the [`docs/`](./docs/) folder:

| File | Purpose |
|------|---------|
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System architecture, data flow, stacked ensemble design |
| [docs/API.md](./docs/API.md) | REST API endpoints & examples |
| [docs/SETUP.md](./docs/SETUP.md) | Local setup, cloud deployment, troubleshooting |
| [docs/MODEL.md](./docs/MODEL.md) | ML training, hyperparameters, evaluation |
| [docs/DATA_SCHEMA.md](./docs/DATA_SCHEMA.md) | Database tables, ER diagram, Prisma schema |
| [docs/RESEARCH_PAPER_SUMMARY.md](./docs/RESEARCH_PAPER_SUMMARY.md) | Paper abstract & citation |

---

## 📄 Research Paper

The full research paper (**55 pages, 19 MB, 11 figures at 1000 DPI**) is available at:

📥 **[research-paper-updated.docx](./nextjs_space/public/research-paper-updated.docx)**

### Citation (BibTeX)

```bibtex
@mastersthesis{alsudairi2026stacked,
  title        = {Stacked Ensemble Learning Framework for Short-Term Load Forecasting
                  in 11kV Feeder Networks},
  author       = {Alsudairi, Ahmed Khalifa and Alyahyaai, Ahmed Mohammed and
                  Al Fudhili, Marwan Saif},
  supervisor   = {Saleem, Shaik Abdul},
  school       = {University of Technology and Applied Sciences -- Suhar},
  year         = {2026},
  address      = {Suhar, Oman},
  type         = {Final Year Project Report}
}
```

---

## 📜 License

This project is released under an **Academic-Use License** — see [LICENSE](./LICENSE) for details. For commercial use or redistribution, please contact the authors.

---

## 🙏 Acknowledgements

- **Nama Distribution Company (NDC), Oman** — for providing 2 years of anonymized SCADA load data
- **UTAS Suhar** — for academic support, supervision, and computational resources
- **Dr. Shaik Abdul Saleem** — project supervisor, for continuous guidance

---

*Built with ⚡ for a more efficient Omani power grid.*
