# Research Paper Summary

## Title
**Stacked Ensemble Learning Framework for Short-Term Load Forecasting in 11kV Feeder Networks**

## Authors
- Ahmed Khalifa Alsudairi (2020298074)
- Ahmed Mohammed Alyahyaai (2019298093)
- Marwan Saif Al Fudhili (2019298080)

## Supervisor
Dr. Shaik Abdul Saleem

## Institution
University of Technology and Applied Sciences — Suhar (UTAS-Suhar), Oman
Department of Electrical & Electronics Engineering

## Academic Year
2025–2026

---

## Abstract

Electrical distribution networks in Oman, particularly those operated by Nama Distribution Company (NDC) in the Al-Batinah North region, are experiencing rapid load growth driven by urbanization, industrial expansion, and intensifying air-conditioning demand. Accurate short-term load forecasting (STLF) on 11 kV feeders is essential for real-time dispatch, peak-shaving demand-side management, and infrastructure upgrade planning. This work proposes a **Stacked Ensemble Learning Framework** that combines four heterogeneous base learners — XGBoost, LightGBM, CatBoost and a two-layer LSTM — through an ElasticNet meta-learner to produce robust hourly forecasts. We collected 2 years of SCADA load data from the Suhar substation together with weather measurements and Oman-specific calendar features, engineered 14 predictors, and evaluated six models under strict time-series cross-validation. The stacked ensemble achieves **RMSE = 1.09 A, MAE = 0.82 A, R² = 0.9948, and MAPE = 2.14%** on a held-out test set, improving RMSE by 26.4% relative to the best individual model. The trained framework is deployed in a production Next.js web platform that lets operators run live forecasts, inspect feature importance, and ingest new datasets.

**Keywords**: short-term load forecasting, stacked ensemble, XGBoost, LSTM, meta-learning, ElasticNet, distribution networks, 11kV feeder, Oman

---

## Chapters

| Ch. | Title | Approx. Pages |
|----:|-------|--------------:|
| 1 | Introduction | 6 |
| 2 | Literature Review | 10 |
| 3 | Methodology (Data, Models, Web Platform Architecture) | 14 |
| 4 | Results & Analysis (+ Web Platform) | 15 |
| 5 | Conclusion & Future Work | 6 |
| — | References (30 entries) | 4 |

Total ≈ **55 pages** (19 MB docx with 11 embedded 1000 DPI figures).

---

## Key Figures (all 1000 DPI)

| # | Fig. Label | Description |
|--:|------------|-------------|
| 1 | Figure 3.1 | Stacked Ensemble Architecture |
| 2 | Figure 3.2 | Data Processing Pipeline |
| 3 | Figure 3.3 | Web Platform System Architecture |
| 4 | Figure 3.4 | PostgreSQL Database ER Diagram |
| 5 | Figure 3.5 | LSTM Deep Learning Network Architecture |
| 6 | Figure 4.1 | Model Performance Comparison (RMSE / MAE / R² / MAPE) |
| 7 | Figure 4.2 | Stacked Ensemble Predictions on 7-Day Test Set |
| 8 | Figure 4.3 | Top 14 Feature Importance Rankings (XGBoost Gain) |
| 9 | Figure 4.4 | 5-Fold Time-Series Cross-Validation Results |
| 10 | Figure 4.5 | Prediction Quality Analysis (Scatter + Residuals) |
| 11 | Figure 4.6 | Meta-Learner Weight Distribution & Ensemble Gain |

---

## Citation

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

## Location of Paper

📥 Downloadable: [`nextjs_space/public/research-paper-updated.docx`](../nextjs_space/public/research-paper-updated.docx)
