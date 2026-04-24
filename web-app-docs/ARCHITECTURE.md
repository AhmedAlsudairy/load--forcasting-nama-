# System Architecture

This document describes the end-to-end architecture of the **Stacked Ensemble Load Forecasting** platform.

---

## 1. High-Level Architecture

```
┌──────────────────────────────────────────────┐
│              CLIENT LAYER (Browser)                    │
│  React / Next.js 14 • Tailwind CSS • shadcn/ui         │
│  Recharts • Plotly.js • TanStack Query                │
└───────────────────────┬──────────────────────────┘
                         ▼ (HTTPS / TLS 1.3)
┌──────────────────────────────────────────────┐
│              APPLICATION LAYER (Next.js Server)        │
│  App Router RSC • Route Handlers • Middleware         │
│  NextAuth.js (JWT sessions) • bcrypt                  │
└───────────────────────┬──────────────────────────┘
                         ▼
┌──────────────────────────────────────────────┐
│              SERVICE LAYER (ML Inference)              │
│  Python FastAPI • scikit-learn • TensorFlow           │
│  XGBoost • LightGBM • CatBoost • LSTM                 │
└───────────────────────┬──────────────────────────┘
                         ▼
┌──────────────────────────────────────────────┐
│              DATA LAYER                                │
│  PostgreSQL (Prisma ORM) • S3 / Azure Blob             │
└───────────────────────┬──────────────────────────┘
                         ▼
┌──────────────────────────────────────────────┐
│              EXTERNAL APIs                             │
│  SCADA Historian • PACA Weather API • Holidays API    │
└──────────────────────────────────────────────┘
```

---

## 2. Stacked Ensemble Design

The core innovation of this system is a **two-level stacking architecture**:

### Level 0 — Base Learners (heterogeneous)

| Model | Strength | Hyperparameters |
|-------|----------|-----------------|
| **XGBoost** | Handles non-linear interactions; L1/L2 regularization | `n_estimators=500, max_depth=7, learning_rate=0.05` |
| **LightGBM** | Fastest gradient boosting; histogram-based | `num_leaves=31, n_estimators=500, learning_rate=0.05` |
| **CatBoost** | Ordered boosting eliminates target leakage | `iterations=500, depth=6, learning_rate=0.05` |
| **LSTM** | Captures long-term temporal dependencies | `2 layers, 128→64 units, dropout=0.2` |

### Level 1 — Meta-Learner

- **ElasticNet Regression** (`α = 0.1, l1_ratio = 0.5`)
- Inputs: 4 out-of-fold predictions from base learners
- Output: Final weighted prediction

### Why Stacking Works

1. **Bias–Variance Trade-off**: Gradient boosters have low bias but high variance; LSTM has low variance but higher bias. Stacking reduces both.
2. **Heterogeneous Errors**: Different models make uncorrelated mistakes on different parts of the input space.
3. **Meta-learned Weights**: ElasticNet automatically discovers optimal combinations (no manual tuning).

Empirical result: **26%+ RMSE reduction** vs the best individual base learner.

---

## 3. Data Flow

### Training Pipeline (offline, periodic retraining)

1. **Ingest** raw SCADA CSV from Nama Distribution Company
2. **Clean**: 3σ outlier removal, forward-fill imputation for gaps ≤ 3 h
3. **Engineer** 14 features (temporal, lag, rolling, weather, calendar)
4. **Split** chronologically: 70% train / 15% val / 15% test
5. **Train** 4 base learners with 5-fold `TimeSeriesSplit` CV
6. **Collect** out-of-fold predictions (prevents data leakage)
7. **Fit** ElasticNet meta-learner on stacked predictions
8. **Serialize** all 5 models + preprocessor to S3 (`.joblib` for boosters, `.h5` for LSTM)

### Inference Pipeline (online, per request)

1. Client posts horizon (e.g., next 24 h) + feeder ID
2. Next.js API route calls Python FastAPI microservice
3. FastAPI loads cached models from memory (warm-started at boot)
4. For each horizon step:
   - Assemble feature vector from latest data + forecast-ahead
   - Get predictions from all 4 base learners
   - Pass to meta-learner for final prediction
   - Compute 95% confidence interval from residual quantiles
5. Return JSON array of predictions to Next.js
6. Next.js writes to `Prediction` table + returns to client

---

## 4. Authentication & Authorization

- **NextAuth.js** with Credentials Provider
- **bcrypt** for password hashing (12 rounds)
- **JWT sessions** (signed with `NEXTAUTH_SECRET`)
- **Roles**: `admin`, `operator`, `viewer` (stored on `User.role`)
- **Middleware** guards `/dashboard/*` routes based on session
- **API Route Guards** use `getServerSession(authOptions)` to verify

---

## 5. Scalability Considerations

| Component | Bottleneck | Mitigation |
|-----------|-----------|------------|
| Prisma connections | ~25 max on Abacus DB | Singleton client, short-lived queries |
| ML inference | ~200 ms per forecast | Cache warm models in memory; batch requests |
| Static charts | Image size at 1000 DPI | Serve lazily, use Next.js `<Image>` optimizer |
| Dataset ingestion | Large CSVs (>100 MB) | S3 multipart upload; stream parse |

---

## 6. Security

- HTTPS/TLS enforced at all layers
- CSRF protected via NextAuth's built-in token
- SQL injection protected via Prisma (parameterized queries only)
- XSS mitigated by React's default escaping
- Rate limiting on `/api/forecast` (10 req/min per user)
- Secrets in `.env` only, never committed
- S3 presigned URLs for dataset downloads (15 min TTL)
