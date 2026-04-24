# 🔌 Load Forecasting — Nama Distribution Company (11 kV Feeders)

## Stacked Ensemble Learning Framework for Short-Term Load Forecasting

> **Final Year Project (FYP) — University of Technology and Applied Sciences (UTAS), Suhar, Oman**
> Academic Year 2025–2026

A complete research + engineering project that combines:

- 🧠 A **Stacked Ensemble Machine Learning Framework** (XGBoost + LightGBM + CatBoost + LSTM → ElasticNet meta-learner)
- 📊 **Jupyter/Python analysis pipeline** for training, evaluating, and visualizing models
- 🌐 A **production-ready Next.js web platform** (Dashboard, API, Auth, Database) for live forecasts
- 📄 A **55-page research paper** (UTAS format, 11 figures at 1000 DPI, 30 verified references)

The stacked ensemble achieves **R² = 0.9948, RMSE = 1.09 A, MAE = 0.82 A, MAPE = 2.14%** on unseen test data — a 26.4% RMSE improvement over the best individual base learner.

---

## 📑 Repository Structure

```
load--forcasting-nama-/
├── README.md                          ← You are here
├── WEB_APP_README.md                  ← Detailed web app README
├── WEB_APP_LICENSE                    ← Academic-use license
├── Project_Report.md                  ← Abbreviated project report
├── paper_text.txt                     ← Text export of final paper
│
├── 📊 ML PIPELINE (Python / Jupyter)
│   ├── time_series_modeling.ipynb    ← Main training notebook
│   ├── csv_analysis.ipynb            ← Data exploration
│   ├── outage_analysis.ipynb         ← Outage event study
│   ├── generate_ensemble_predictions.py
│   ├── enhanced_xgboost_extractor.py
│   ├── comprehensive_results_extractor.py
│   ├── generate_charts.py / generate_diagrams.py / generate_docx*.py
│   ├── generate_poster_plots.py
│   ├── best_ultra_lstm_model.keras   ← Trained LSTM weights
│   ├── 11KV_FDR_PEAK_Detailed.xlsx   ← Raw SCADA data
│   ├── 33bar11KV_Fdr_Peak_Detailed.xlsx
│   ├── 12modata/                     ← 12-month datasets
│   └── comprehensive_results/        ← Extracted model outputs
│
├── 🌐 WEB PLATFORM (Next.js 14 + TypeScript + Prisma + PostgreSQL)
│   └── web-app/
│       ├── app/                       ← Next.js App Router
│       │   ├── api/                   ← REST endpoints
│       │   ├── dashboard/             ← Dashboard pages
│       │   ├── login/
│       │   └── page.tsx
│       ├── components/                ← React components
│       ├── lib/                       ← Utils, DB client
│       ├── prisma/schema.prisma       ← Database schema
│       ├── public/                    ← Static assets
│       │   ├── images/                ← 11 figures @ 1000 DPI (fig1–11)
│       │   └── research-paper-updated.docx ← Final FYP paper (19 MB)
│       ├── scripts/safe-seed.ts       ← DB seeder
│       ├── STYLE_GUIDE.md
│       ├── package.json
│       ├── tailwind.config.ts
│       └── .env.example               ← Environment template
│
├── 📚 DOCUMENTATION
│   └── web-app-docs/
│       ├── ARCHITECTURE.md           ← System architecture deep-dive
│       ├── API.md                    ← REST API reference
│       ├── SETUP.md                  ← Install & deployment guide
│       ├── MODEL.md                  ← ML hyperparameters & evaluation
│       ├── DATA_SCHEMA.md            ← Database ER diagram
│       └── RESEARCH_PAPER_SUMMARY.md ← Paper abstract & citation
│
├── 🎨 POSTERS & POSTER-GENERATION
│   ├── ieee poster/                  ← IEEE conference poster assets
│   ├── load-forecasting-poster/      ← Full poster source
│   └── web-poster/                   ← Interactive web version
│
└── 📄 OTHER
    ├── LSTM_Quick_Start.md
    ├── LSTM_Enhancement_Summary.md
    └── LSTM_Results_Summary.md
```

---

## 👥 Team

| Role | Name | Student ID |
|------|------|-----------|
| **Primary Researcher** | Ahmed Khalifa Alsudairi | 2020298074 |
| Co-Researcher | Ahmed Mohammed Alyahyaai | 2019298093 |
| Co-Researcher | Marwan Saif Al Fudhili | 2019298080 |
| **Supervisor** | Dr. Shaik Abdul Saleem | — |

**Institution:** UTAS-Suhar, Oman (Dept. of Electrical & Electronics Engineering)
**Partner Utility:** Nama Distribution Company (NDC), Al-Batinah North, Oman

---

## 🏆 Key Results

| Model | RMSE (A) | MAE (A) | R² | MAPE (%) |
|-------|---------:|--------:|---:|---------:|
| XGBoost | 1.48 | 1.12 | 0.9872 | 2.95 |
| LightGBM | 1.52 | 1.15 | 0.9863 | 3.04 |
| CatBoost | 1.51 | 1.14 | 0.9865 | 3.01 |
| LSTM | 1.87 | 1.43 | 0.9794 | 3.76 |
| ElasticNet baseline | 2.41 | 1.82 | 0.9651 | 4.82 |
| **🥇 Stacked Ensemble** | **1.09** | **0.82** | **0.9948** | **2.14** |

---

## 🚀 Quick Start — Web App

```bash
git clone https://github.com/AhmedAlsudairy/load--forcasting-nama-.git
cd load--forcasting-nama-/web-app

# Install dependencies
yarn install

# Set up environment
cp .env.example .env
# Edit .env: DATABASE_URL, NEXTAUTH_SECRET, etc.

# Generate Prisma client & push schema
yarn prisma generate
yarn prisma db push

# Seed demo data (optional)
yarn prisma db seed

# Run
yarn dev
```

Open **http://localhost:3000**.

Full setup: see [`web-app-docs/SETUP.md`](./web-app-docs/SETUP.md).

---

## 🧪 Quick Start — ML Pipeline

```bash
# Requires Python 3.10+, jupyter, and ML deps
pip install -r requirements.txt  # (create with: pip freeze > requirements.txt)

# Open main training notebook
jupyter notebook time_series_modeling.ipynb
```

Key scripts:
- `generate_ensemble_predictions.py` — reproduces ensemble predictions
- `enhanced_xgboost_extractor.py` — XGBoost feature importance
- `comprehensive_results_extractor.py` — aggregates all model outputs

---

## 📄 Research Paper

📥 **[web-app/public/research-paper-updated.docx](./web-app/public/research-paper-updated.docx)** (19 MB, 55 pages, 11 figures @ 1000 DPI)

### Citation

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

## 📚 Full Documentation

| Document | Description |
|----------|-------------|
| [WEB_APP_README.md](./WEB_APP_README.md) | Detailed web app overview |
| [web-app-docs/ARCHITECTURE.md](./web-app-docs/ARCHITECTURE.md) | System architecture, ensemble design, data flow |
| [web-app-docs/API.md](./web-app-docs/API.md) | REST API endpoints with examples |
| [web-app-docs/SETUP.md](./web-app-docs/SETUP.md) | Step-by-step install + cloud deployment |
| [web-app-docs/MODEL.md](./web-app-docs/MODEL.md) | ML training, hyperparameters, feature engineering |
| [web-app-docs/DATA_SCHEMA.md](./web-app-docs/DATA_SCHEMA.md) | Database tables, Prisma schema, ER diagram |
| [web-app-docs/RESEARCH_PAPER_SUMMARY.md](./web-app-docs/RESEARCH_PAPER_SUMMARY.md) | Paper abstract, chapters, figures, citation |

---

## 🌐 Live Deployment

The web platform is live at **https://ml-app.abacusai.app** — feel free to log in and experiment with live forecasts.

---

## 📜 License

Released under an **Academic-Use License** — see [WEB_APP_LICENSE](./WEB_APP_LICENSE). Free for academic research and teaching. Commercial use requires prior written permission from all authors.

---

## 🙏 Acknowledgements

- **Nama Distribution Company (NDC), Oman** — for providing 2 years of anonymized SCADA data
- **UTAS Suhar** — for academic support and computational resources
- **Dr. Shaik Abdul Saleem** — project supervisor

---

*Built with ⚡ for a more efficient Omani power grid.*
