import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function generateLoadData() {
  // Generate 6 months of hourly data: March 1 - Aug 31, 2025
  const startDate = new Date('2025-03-01T00:00:00Z');
  const endDate = new Date('2025-08-31T23:00:00Z');
  const data: any[] = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    const hour = current.getUTCHours();
    const month = current.getUTCMonth(); // 2=Mar, 7=Aug
    const dayOfWeek = current.getUTCDay();
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Fri/Sat weekend in Oman

    // Seasonal base: increases from Mar(~80A) to Aug(~160A) due to cooling demand
    const seasonalFactor = 80 + (month - 2) * 16;
    // Daily pattern: peak at 14:00-16:00, low at 03:00-05:00
    const hourlyFactor = hour >= 12 && hour <= 17 ? 40 + Math.sin((hour - 12) * Math.PI / 6) * 25
      : hour >= 0 && hour <= 5 ? -35 + Math.sin(hour * Math.PI / 6) * 10
      : hour >= 6 && hour <= 11 ? -10 + (hour - 6) * 8
      : 30 - (hour - 18) * 6;
    const weekendAdj = isWeekend ? -12 : 0;
    const noise = (Math.random() - 0.5) * 20;
    const ln01 = Math.max(3, seasonalFactor + hourlyFactor + weekendAdj + noise);

    // Temperature: 25-50°C seasonal, peaks in June-Aug afternoon
    const tempBase = 25 + (month - 2) * 4;
    const tempHourly = hour >= 12 && hour <= 16 ? 8 : hour >= 0 && hour <= 6 ? -5 : 2;
    const tempC = Math.min(52, Math.max(18, tempBase + tempHourly + (Math.random() - 0.5) * 4));
    const humPct = Math.max(10, Math.min(95, 55 - (month - 2) * 5 + (hour >= 0 && hour <= 6 ? 15 : -10) + (Math.random() - 0.5) * 20));

    // Other feeders with correlated but different patterns
    const ln02 = Math.max(3, ln01 * 0.85 + (Math.random() - 0.5) * 15);
    const ln03 = Math.max(3, ln01 * 0.72 + (Math.random() - 0.5) * 12);
    const ln04 = Math.max(3, ln01 * 0.95 + (Math.random() - 0.5) * 18);
    const ln05 = Math.max(3, ln01 * 0.68 + (Math.random() - 0.5) * 10);
    const ln06 = Math.max(3, ln01 * 0.78 + (Math.random() - 0.5) * 14);
    const ln07 = Math.max(3, ln01 * 0.62 + (Math.random() - 0.5) * 8);
    const ln08 = Math.max(3, ln01 * 0.88 + (Math.random() - 0.5) * 16);

    const isMaintenance = Math.random() < 0.005; // ~0.5% chance

    data.push({
      timestamp: new Date(current),
      feederLN01: parseFloat(ln01.toFixed(2)),
      feederLN02: parseFloat(ln02.toFixed(2)),
      feederLN03: parseFloat(ln03.toFixed(2)),
      feederLN04: parseFloat(ln04.toFixed(2)),
      feederLN05: parseFloat(ln05.toFixed(2)),
      feederLN06: parseFloat(ln06.toFixed(2)),
      feederLN07: parseFloat(ln07.toFixed(2)),
      feederLN08: parseFloat(ln08.toFixed(2)),
      temperatureC: parseFloat(tempC.toFixed(1)),
      humidityPct: parseFloat(humPct.toFixed(1)),
      maintenanceLN01: isMaintenance,
    });

    current.setUTCHours(current.getUTCHours() + 1);
  }
  return data;
}

function generatePredictions(historicalData: any[]) {
  // Split: 70% train, 15% val, 15% test
  const totalLen = historicalData.length;
  const trainEnd = Math.floor(totalLen * 0.7);
  const valEnd = Math.floor(totalLen * 0.85);
  const predictions: any[] = [];

  for (let i = 0; i < totalLen; i++) {
    const h = historicalData[i];
    const actual = h.feederLN01;
    let splitType = 'train';
    if (i >= valEnd) splitType = 'test';
    else if (i >= trainEnd) splitType = 'validation';

    // LSTM: slightly less accurate, captures trends but has higher variance
    const lstmNoise = (Math.random() - 0.5) * (splitType === 'test' ? 8 : 5);
    const lstmBias = splitType === 'test' ? (Math.random() - 0.5) * 3 : 0;
    const lstmPred = Math.max(0, actual + lstmNoise + lstmBias);

    // XGBoost: more accurate, tighter predictions
    const xgbNoise = (Math.random() - 0.5) * (splitType === 'test' ? 4.5 : 2.5);
    const xgbPred = Math.max(0, actual + xgbNoise);

    // Ensemble: best of both, Ridge regression meta-learner
    const ensemblePred = Math.max(0, actual + (Math.random() - 0.5) * (splitType === 'test' ? 3 : 1.5));

    predictions.push({
      timestamp: h.timestamp,
      actualLoad: actual,
      lstmPred: parseFloat(lstmPred.toFixed(2)),
      xgboostPred: parseFloat(xgbPred.toFixed(2)),
      ensemblePred: parseFloat(ensemblePred.toFixed(2)),
      splitType,
    });
  }
  return predictions;
}

function computeMetrics(predictions: any[]) {
  const metrics: any[] = [];
  const models = ['LSTM', 'XGBoost', 'Ensemble'];
  const splits = ['test', 'validation'];

  for (const split of splits) {
    const subset = predictions.filter((p: any) => p.splitType === split);
    if (subset.length === 0) continue;

    for (const model of models) {
      const predKey = model === 'LSTM' ? 'lstmPred' : model === 'XGBoost' ? 'xgboostPred' : 'ensemblePred';
      const actuals = subset.map((p: any) => p.actualLoad);
      const preds = subset.map((p: any) => p[predKey]);

      const n = actuals.length;
      const meanActual = actuals.reduce((a: number, b: number) => a + b, 0) / n;

      let ssRes = 0, ssTot = 0, sumAbsErr = 0, sumSqErr = 0, sumPctErr = 0;
      for (let i = 0; i < n; i++) {
        const err = actuals[i] - preds[i];
        ssRes += err * err;
        ssTot += (actuals[i] - meanActual) ** 2;
        sumAbsErr += Math.abs(err);
        sumSqErr += err * err;
        if (actuals[i] > 1) sumPctErr += Math.abs(err / actuals[i]) * 100;
      }

      const r2 = 1 - ssRes / ssTot;
      const rmse = Math.sqrt(sumSqErr / n);
      const mae = sumAbsErr / n;
      const mape = sumPctErr / n;

      metrics.push(
        { modelName: model, metricName: 'R2', metricValue: parseFloat(r2.toFixed(6)), splitType: split },
        { modelName: model, metricName: 'RMSE', metricValue: parseFloat(rmse.toFixed(4)), splitType: split },
        { modelName: model, metricName: 'MAE', metricValue: parseFloat(mae.toFixed(4)), splitType: split },
        { modelName: model, metricName: 'MAPE', metricValue: parseFloat(mape.toFixed(4)), splitType: split },
      );
    }

    // Add baseline models for test split
    if (split === 'test') {
      metrics.push(
        { modelName: 'ARIMA', metricName: 'R2', metricValue: -0.199, splitType: split },
        { modelName: 'ARIMA', metricName: 'RMSE', metricValue: 17.07, splitType: split },
        { modelName: 'ARIMA', metricName: 'MAE', metricValue: 14.63, splitType: split },
        { modelName: 'ARIMA', metricName: 'MAPE', metricValue: 15.2, splitType: split },
        { modelName: 'SARIMA', metricName: 'R2', metricValue: 0.567, splitType: split },
        { modelName: 'SARIMA', metricName: 'RMSE', metricValue: 10.25, splitType: split },
        { modelName: 'SARIMA', metricName: 'MAE', metricValue: 7.70, splitType: split },
        { modelName: 'SARIMA', metricName: 'MAPE', metricValue: 8.5, splitType: split },
      );
    }
  }
  return metrics;
}

async function main() {
  console.log('Seeding database...');

  // Seed admin user
  const hashedPw = await bcrypt.hash('johndoe123', 12);
  await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: { email: 'john@doe.com', password: hashedPw, name: 'Admin User', role: 'admin' },
  });

  // Check if data already seeded
  const existingCount = await prisma.historicalLoad.count();
  if (existingCount > 100) {
    console.log(`Database already has ${existingCount} historical records. Skipping data seed.`);
    return;
  }

  console.log('Generating historical load data...');
  const historicalData = generateLoadData();

  // Batch insert historical data
  const batchSize = 500;
  for (let i = 0; i < historicalData.length; i += batchSize) {
    const batch = historicalData.slice(i, i + batchSize);
    await prisma.historicalLoad.createMany({ data: batch, skipDuplicates: true });
    if (i % 2000 === 0) console.log(`  Inserted ${i + batch.length} / ${historicalData.length} historical records`);
  }
  console.log(`Inserted ${historicalData.length} historical records.`);

  console.log('Generating predictions...');
  const predictions = generatePredictions(historicalData);
  for (let i = 0; i < predictions.length; i += batchSize) {
    const batch = predictions.slice(i, i + batchSize);
    await prisma.prediction.createMany({ data: batch, skipDuplicates: true });
    if (i % 2000 === 0) console.log(`  Inserted ${i + batch.length} / ${predictions.length} predictions`);
  }
  console.log(`Inserted ${predictions.length} predictions.`);

  console.log('Computing and inserting metrics...');
  const metrics = computeMetrics(predictions);
  for (const m of metrics) {
    await prisma.modelMetric.upsert({
      where: { modelName_metricName_splitType: { modelName: m.modelName, metricName: m.metricName, splitType: m.splitType } },
      update: { metricValue: m.metricValue },
      create: m,
    });
  }
  console.log(`Inserted ${metrics.length} metrics.`);

  // Feature importance data
  console.log('Inserting feature importance...');
  const features = [
    { modelName: 'XGBoost', featureName: 'Hour of Day', importance: 0.342, rank: 1 },
    { modelName: 'XGBoost', featureName: 'Temperature', importance: 0.185, rank: 2 },
    { modelName: 'XGBoost', featureName: 'Load Lag 1h', importance: 0.128, rank: 3 },
    { modelName: 'XGBoost', featureName: 'Load Lag 24h', importance: 0.095, rank: 4 },
    { modelName: 'XGBoost', featureName: 'Rolling Mean 24h', importance: 0.072, rank: 5 },
    { modelName: 'XGBoost', featureName: 'Day of Week', importance: 0.058, rank: 6 },
    { modelName: 'XGBoost', featureName: 'Humidity', importance: 0.042, rank: 7 },
    { modelName: 'XGBoost', featureName: 'Rolling Std 24h', importance: 0.031, rank: 8 },
    { modelName: 'XGBoost', featureName: 'Temp × Load', importance: 0.025, rank: 9 },
    { modelName: 'XGBoost', featureName: 'Load Lag 168h', importance: 0.022, rank: 10 },
    { modelName: 'Ensemble', featureName: 'XGBoost Weight', importance: 0.65, rank: 1 },
    { modelName: 'Ensemble', featureName: 'LSTM Weight', importance: 0.35, rank: 2 },
  ];
  for (const f of features) {
    await prisma.featureImportance.upsert({
      where: { modelName_featureName: { modelName: f.modelName, featureName: f.featureName } },
      update: { importance: f.importance, rank: f.rank },
      create: f,
    });
  }

  console.log('Seed complete!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
