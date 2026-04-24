# Database Schema

The application uses **PostgreSQL** with **Prisma ORM**. All tables are defined in `nextjs_space/prisma/schema.prisma`.

---

## Entity-Relationship Overview

```
           User ----has-many---> DataUpload

         HistoricalLoad  (time-series, indexed on timestamp)

         Prediction      (time-series, indexed on timestamp)

         ModelMetric     (unique on [modelName, metricName, splitType])

         FeatureImportance  (unique on [modelName, featureName])
```

---

## Tables

### `User`

Authenticated app users (admins, operators, viewers).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String | PK, cuid | Unique user identifier |
| name | String? | — | Display name |
| email | String | UNIQUE | Login identifier |
| password | String | NOT NULL | bcrypt hash |
| role | String | DEFAULT 'viewer' | One of: `admin`, `operator`, `viewer` |
| createdAt | DateTime | DEFAULT now() | |
| updatedAt | DateTime | @updatedAt | |

**Relations:** `uploads: DataUpload[]`

---

### `HistoricalLoad`

Time-series load measurements ingested from SCADA.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String | PK, cuid | |
| timestamp | DateTime | INDEXED (BTree) | Reading time |
| feederLN01 | Float | NOT NULL | Load on feeder LN01 (A) |
| feederLN02 | Float? | — | Load on feeder LN02 |
| feederLN03 | Float? | — | |
| feederLN04 | Float? | — | |
| feederLN05 | Float? | — | |
| feederLN06 | Float? | — | |
| feederLN07 | Float? | — | |
| feederLN08 | Float? | — | |
| temperatureC | Float? | — | Ambient temperature |
| humidityPct | Float? | — | Relative humidity |
| maintenanceLN01 | Boolean | DEFAULT false | Maintenance window flag |

**Typical size:** 17,520 rows per feeder-year (hourly).

---

### `Prediction`

Model predictions across all algorithms.

| Column | Type | Description |
|--------|------|-------------|
| id | String | PK, cuid |
| timestamp | DateTime | INDEXED |
| actualLoad | Float? | Ground truth (if known) |
| lstmPred | Float? | LSTM prediction |
| xgboostPred | Float? | XGBoost prediction |
| ensemblePred | Float? | Stacked ensemble prediction |
| splitType | String | One of: `train`, `val`, `test`, `live` |

**Indexes:** `timestamp`, `splitType`

---

### `ModelMetric`

Performance metrics per model/split.

| Column | Type | Description |
|--------|------|-------------|
| id | String | PK |
| modelName | String | e.g., "Stacked Ensemble" |
| metricName | String | e.g., "RMSE", "MAE", "R2", "MAPE" |
| metricValue | Float | |
| splitType | String | `train` \| `val` \| `test` |
| updatedAt | DateTime | |

**Unique constraint:** `(modelName, metricName, splitType)`

---

### `FeatureImportance`

Feature contribution scores per model.

| Column | Type | Description |
|--------|------|-------------|
| id | String | PK |
| modelName | String | e.g., "XGBoost" |
| featureName | String | e.g., "lag_1h" |
| importance | Float | 0.0–1.0 relative importance |
| rank | Int | 1 = most important |

**Unique constraint:** `(modelName, featureName)`

---

### `DataUpload`

User-uploaded CSV datasets.

| Column | Type | Description |
|--------|------|-------------|
| id | String | PK |
| fileName | String | Original filename |
| cloudStoragePath | String | S3/Azure object key |
| isPublic | Boolean | Public vs presigned access |
| status | String | `pending`, `processing`, `processed`, `failed` |
| userId | String | FK → User |

---

## Migrations

Initial schema is created by:
```bash
yarn prisma migrate dev --name init
```

Subsequent changes are versioned in `prisma/migrations/`. Each migration is a timestamped folder with `migration.sql`.

**WARNING**: Never run `yarn prisma db push --accept-data-loss` in production. It can wipe data.

---

## Query Examples

### Prisma (TypeScript)

```ts
// Latest 24 hours of load
const data = await prisma.historicalLoad.findMany({
  orderBy: { timestamp: 'desc' },
  take: 24,
});

// All test predictions
const test = await prisma.prediction.findMany({
  where: { splitType: 'test' },
  orderBy: { timestamp: 'asc' },
});

// Best model by RMSE
const best = await prisma.modelMetric.findFirst({
  where: { metricName: 'RMSE', splitType: 'test' },
  orderBy: { metricValue: 'asc' },
});
```

### Raw SQL

```sql
-- Hourly averages for a day
SELECT
  date_trunc('hour', timestamp) AS hour,
  AVG("feederLN01") AS mean_load
FROM "HistoricalLoad"
WHERE timestamp >= '2024-01-01' AND timestamp < '2024-01-02'
GROUP BY 1
ORDER BY 1;
```
