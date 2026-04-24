"use client";
import { motion } from 'framer-motion';

const modelColors: Record<string, string> = {
  Ensemble: '#80D8C3',
  XGBoost: '#60B5FF',
  LSTM: '#FF9149',
  SARIMA: '#FF90BB',
  ARIMA: '#A19AD3',
};

export default function MetricCards({ metrics }: { metrics: any[] }) {
  const testMetrics = (metrics ?? [])?.filter?.((m: any) => m?.splitType === 'test') ?? [];
  const mainModels = testMetrics?.filter?.((m: any) => ['Ensemble', 'XGBoost', 'LSTM']?.includes?.(m?.modelName ?? '')) ?? [];

  if ((mainModels?.length ?? 0) === 0) return null;

  return (
    <div>
      <h3 className="font-display font-semibold mb-3">Model Performance (Test Set)</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mainModels?.map?.((m: any, i: number) => {
          const color = modelColors?.[m?.modelName ?? ''] ?? '#80D8C3';
          return (
            <motion.div
              key={m?.modelName ?? i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-card border border-border rounded-xl p-4"
              style={{ boxShadow: 'var(--shadow-sm)', borderLeftColor: color, borderLeftWidth: 3 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="font-semibold text-sm">{m?.modelName ?? 'Model'}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">R\u00b2</p>
                  <p className="font-mono text-lg font-bold">{(m?.R2 ?? 0)?.toFixed?.(4)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">RMSE</p>
                  <p className="font-mono text-lg font-bold">{(m?.RMSE ?? 0)?.toFixed?.(2)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">MAE</p>
                  <p className="font-mono text-lg font-bold">{(m?.MAE ?? 0)?.toFixed?.(2)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">MAPE</p>
                  <p className="font-mono text-lg font-bold">{(m?.MAPE ?? 0)?.toFixed?.(2)}%</p>
                </div>
              </div>
            </motion.div>
          );
        }) ?? []}
      </div>
    </div>
  );
}
