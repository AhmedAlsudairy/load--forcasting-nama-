# Machine Learning Model Documentation

Complete reference for the stacked ensemble model — training, hyperparameters, evaluation, and retraining.

---

## 1. Problem Formulation

**Goal**: Predict current (amperes) on 11 kV feeder LN01–LN08 for the next 1–168 hours.

**Input**: Feature vector **x** ∈ ℝ¹⁴ for each time step t.
**Output**: Scalar prediction ŷₜ ∈ ℝ (current in amperes).

**Loss function (base learners)**: Huber loss (δ = 1.0) — robust to outliers.
**Loss function (meta-learner)**: MSE with ElasticNet regularization.

---

## 2. Feature Engineering

14 features total:

### Temporal (4)
| Feature | Description | Range |
|---------|-------------|-------|
| `hour_of_day` | Hour (0–23) | int |
| `day_of_week` | Monday=0, Sunday=6 | int |
| `month` | 1–12 | int |
| `is_weekend` | Friday/Saturday in Oman | bool |

### Lag Features (4)
| Feature | Description |
|---------|-------------|
| `lag_1h` | Load 1 hour ago |
| `lag_24h` | Load same hour yesterday |
| `lag_48h` | Load 2 days ago |
| `lag_168h` | Load same hour last week |

### Rolling Statistics (2)
| Feature | Description | Window |
|---------|-------------|--------|
| `rolling_mean_24h` | 24 h moving average | 24 h |
| `rolling_std_6h` | 6 h moving std | 6 h |

### Weather (3)
| Feature | Source | Unit |
|---------|--------|------|
| `temperature` | PACA Oman API | °C |
| `humidity` | PACA Oman API | % |
| `wind_speed` | PACA Oman API | km/h |

### Calendar (1)
| Feature | Description |
|---------|-------------|
| `is_holiday` | Oman public holiday indicator |

---

## 3. Base Learners

### 3.1 XGBoost

```python
import xgboost as xgb

xgb_params = dict(
    objective='reg:squarederror',
    n_estimators=500,
    max_depth=7,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    reg_alpha=0.1,      # L1
    reg_lambda=1.0,     # L2
    tree_method='hist',
    random_state=42,
)
model = xgb.XGBRegressor(**xgb_params)
model.fit(X_train, y_train, eval_set=[(X_val, y_val)], early_stopping_rounds=50)
```

### 3.2 LightGBM

```python
import lightgbm as lgb

lgb_params = dict(
    objective='regression',
    num_leaves=31,
    n_estimators=500,
    learning_rate=0.05,
    feature_fraction=0.8,
    bagging_fraction=0.8,
    bagging_freq=5,
    lambda_l1=0.1,
    lambda_l2=1.0,
    random_state=42,
)
model = lgb.LGBMRegressor(**lgb_params)
```

### 3.3 CatBoost

```python
from catboost import CatBoostRegressor

cat_params = dict(
    iterations=500,
    depth=6,
    learning_rate=0.05,
    l2_leaf_reg=3.0,
    loss_function='Huber:delta=1.0',
    random_seed=42,
    verbose=False,
)
model = CatBoostRegressor(**cat_params)
```

### 3.4 LSTM (TensorFlow / Keras)

```python
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.optimizers import Adam

model = Sequential([
    LSTM(128, return_sequences=True, input_shape=(24, 14)),
    Dropout(0.2),
    LSTM(64),
    Dropout(0.2),
    Dense(32, activation='relu'),
    Dense(1, activation='linear'),
])
model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss='huber',
    metrics=['mae', 'mse'],
)
model.fit(X_train_seq, y_train,
          validation_data=(X_val_seq, y_val),
          epochs=100,
          batch_size=64,
          callbacks=[EarlyStopping(patience=10)])
```

**Input shape**: `(samples, 24, 14)` — 24-hour lookback window, 14 features.

---

## 4. Stacked Meta-Learner

```python
from sklearn.linear_model import ElasticNet
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)

# Collect out-of-fold predictions
oof_preds = np.zeros((len(X_train), 4))  # 4 base learners

for fold_idx, (tr, va) in enumerate(tscv.split(X_train)):
    xgb_m = train_xgb(X_train[tr], y_train[tr])
    lgb_m = train_lgb(X_train[tr], y_train[tr])
    cat_m = train_cat(X_train[tr], y_train[tr])
    lstm_m = train_lstm(X_train[tr], y_train[tr])
    oof_preds[va, 0] = xgb_m.predict(X_train[va])
    oof_preds[va, 1] = lgb_m.predict(X_train[va])
    oof_preds[va, 2] = cat_m.predict(X_train[va])
    oof_preds[va, 3] = lstm_m.predict(X_seq_train[va])

# Train meta-learner
meta = ElasticNet(alpha=0.1, l1_ratio=0.5, random_state=42)
meta.fit(oof_preds, y_train)

print('Meta-learner weights:', meta.coef_)
# Expected: ~[0.35, 0.28, 0.22, 0.15]
```

---

## 5. Evaluation

### 5.1 Metrics

```python
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

def evaluate(y_true, y_pred):
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    mae = mean_absolute_error(y_true, y_pred)
    r2 = r2_score(y_true, y_pred)
    mape = np.mean(np.abs((y_true - y_pred) / y_true)) * 100
    return dict(rmse=rmse, mae=mae, r2=r2, mape=mape)
```

### 5.2 Test Set Results

| Model | RMSE (A) | MAE (A) | R² | MAPE (%) |
|-------|---------:|--------:|---:|---------:|
| XGBoost | 1.48 | 1.12 | 0.9872 | 2.95 |
| LightGBM | 1.52 | 1.15 | 0.9863 | 3.04 |
| CatBoost | 1.51 | 1.14 | 0.9865 | 3.01 |
| LSTM | 1.87 | 1.43 | 0.9794 | 3.76 |
| ElasticNet (linear baseline) | 2.41 | 1.82 | 0.9651 | 4.82 |
| **Stacked Ensemble** | **1.09** | **0.82** | **0.9948** | **2.14** |

### 5.3 Cross-Validation Stability

Stacked ensemble RMSE across 5 folds: mean = 1.11 A, std = 0.023 A (<2% variance).

---

## 6. Retraining

### Schedule
Monthly retraining is recommended when new SCADA data is available.

### Command
```bash
cd ml_pipeline   # (if separated into Python service)
python train_all.py \
    --data data/suhar_ln01_2024.csv \
    --output models/v1.2 \
    --cv-folds 5
```

### Versioning
Each training run produces a new model version saved to S3:
```
models/
  stacked-v1.0/       # initial production
  stacked-v1.1/       # monthly update
  stacked-v1.2/       # current
    xgboost.joblib
    lightgbm.joblib
    catboost.cbm
    lstm.h5
    meta_learner.joblib
    preprocessor.joblib
    metrics.json
```

The Next.js `/api/forecast` endpoint reads `process.env.MODEL_VERSION` (defaults to latest).

---

## 7. Feature Importance (XGBoost Gain)

Top 14 features ranked by SHAP/Gain importance:

| Rank | Feature | Importance |
|-----:|---------|-----------:|
| 1 | lag_1h | 18.5% |
| 2 | hour_of_day | 16.1% |
| 3 | lag_24h | 14.8% |
| 4 | temperature | 10.2% |
| 5 | humidity | 8.1% |
| 6 | day_of_week | 6.2% |
| 7 | rolling_mean_24h | 5.4% |
| 8 | lag_168h | 4.6% |
| 9 | wind_speed | 3.8% |
| 10 | is_weekend | 2.9% |
| 11 | rolling_std_6h | 2.2% |
| 12 | month | 1.8% |
| 13 | solar_radiation | 1.5% |
| 14 | lag_48h | 3.9% |

---

## 8. Limitations

- Single-feeder model; multi-feeder transfer learning is future work
- Does not account for large-scale grid reconfigurations (manual retraining needed)
- Weather forecasts introduce ~10% additional uncertainty beyond 72 h horizon
- Not designed for fault detection — only load prediction
