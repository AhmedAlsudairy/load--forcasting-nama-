# REST API Reference

All endpoints are under the base URL `/api/`. Authentication is required for every endpoint except `/api/auth/*`, `/api/signup`, and public metric read endpoints.

**Authentication Header:**
```
Cookie: next-auth.session-token=...  (automatically managed by NextAuth)
```

---

## Authentication

### `POST /api/auth/signin`

Login with email + password (handled by NextAuth).

**Request:**
```json
{
  "email": "admin@utas.edu.om",
  "password": "your_password"
}
```

**Response (200):**
```json
{
  "user": { "id": "...", "email": "...", "role": "admin" },
  "expires": "2025-05-01T12:00:00Z"
}
```

### `POST /api/signup`

Create a new user account.

**Request:**
```json
{
  "name": "Ahmed",
  "email": "user@example.com",
  "password": "securePass123!"
}
```

**Response (201):** user record without the password hash.

---

## Forecasting

### `POST /api/forecast`

Run the stacked ensemble to generate a forecast.

**Request:**
```json
{
  "feederId": "LN01",
  "horizonHours": 24,
  "startAt": "2025-05-01T00:00:00Z"
}
```

**Response (200):**
```json
{
  "forecasts": [
    {
      "timestamp": "2025-05-01T00:00:00Z",
      "predicted": 52.3,
      "lower95": 50.1,
      "upper95": 54.5,
      "modelVersion": "stacked-v1.2"
    }
  ],
  "modelName": "Stacked Ensemble",
  "metrics": { "rmse": 1.09, "r2": 0.9948 }
}
```

---

## Historical Data

### `GET /api/historical?feeder=LN01&from=2024-01-01&to=2024-12-31&page=1&pageSize=100`

Paginated historical load data.

**Response (200):**
```json
{
  "data": [
    {
      "timestamp": "2024-01-01T00:00:00Z",
      "feederLN01": 48.5,
      "temperatureC": 24.1,
      "humidityPct": 42.0
    }
  ],
  "page": 1,
  "pageSize": 100,
  "total": 17520
}
```

---

## Predictions

### `GET /api/predictions?splitType=test&limit=500`

Fetch stored predictions from the database.

**Response (200):**
```json
{
  "predictions": [
    {
      "timestamp": "...",
      "actualLoad": 52.8,
      "lstmPred": 53.2,
      "xgboostPred": 52.6,
      "ensemblePred": 52.7,
      "splitType": "test"
    }
  ]
}
```

---

## Metrics

### `GET /api/metrics?model=Stacked%20Ensemble`

Model performance metrics.

**Response (200):**
```json
{
  "metrics": [
    { "modelName": "Stacked Ensemble", "metricName": "RMSE", "metricValue": 1.09 },
    { "modelName": "Stacked Ensemble", "metricName": "R2", "metricValue": 0.9948 }
  ]
}
```

---

## Feature Importance

### `GET /api/features?model=XGBoost&top=14`

**Response (200):**
```json
{
  "features": [
    { "featureName": "lag_1h", "importance": 0.185, "rank": 1 },
    { "featureName": "hour_of_day", "importance": 0.161, "rank": 2 }
  ]
}
```

---

## Stats

### `GET /api/stats`

Dashboard summary stats.

**Response (200):**
```json
{
  "totalRecords": 17520,
  "totalPredictions": 2628,
  "activeFeeder": "LN01",
  "lastUpdate": "2025-04-24T10:20:00Z",
  "bestModel": "Stacked Ensemble",
  "bestRMSE": 1.09
}
```

---

## Data Upload

### `POST /api/upload`

Upload a CSV dataset for retraining/backfill. Multipart/form-data with a `file` field.

**Response (201):**
```json
{
  "uploadId": "...",
  "fileName": "suhar_ln01_2024.csv",
  "cloudStoragePath": "uploads/xyz/suhar_ln01_2024.csv",
  "status": "pending",
  "rowCount": null
}
```

A background job processes the file and updates `status` to `processed` or `failed`.

---

## Error Responses

All error responses follow this shape:

```json
{
  "error": "Human-readable message",
  "code": "VALIDATION_ERROR",
  "details": { "field": "horizonHours", "reason": "must be <= 168" }
}
```

| HTTP | Code | Meaning |
|------|------|---------|
| 400 | VALIDATION_ERROR | Request body invalid |
| 401 | UNAUTHENTICATED | Missing/invalid session |
| 403 | FORBIDDEN | Role lacks permission |
| 404 | NOT_FOUND | Resource missing |
| 429 | RATE_LIMIT | Too many requests |
| 500 | INTERNAL_ERROR | Unhandled server error |
