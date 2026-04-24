"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import ComparisonBarChart from '@/components/charts/comparison-bar-chart';

const modelColors: Record<string, string> = {
  Ensemble: '#80D8C3',
  XGBoost: '#60B5FF',
  LSTM: '#FF9149',
  SARIMA: '#FF90BB',
  ARIMA: '#A19AD3',
};

export default function ComparisonPage() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/metrics?splitType=test');
        const json = await res.json();
        setMetrics(json?.metrics ?? []);
      } catch (err: any) {
        console.error(err);
      }
      setLoading(false);
    }
    load();
  }, []);

  // Sort by R2 descending
  const sorted = [...(metrics ?? [])]?.sort?.((a: any, b: any) => (b?.R2 ?? 0) - (a?.R2 ?? 0)) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" /> Model Comparison
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Performance comparison across all models on the test set</p>
      </div>

      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-4">Performance Metrics Comparison</h3>
        <div className="h-[350px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ComparisonBarChart metrics={metrics} />
          )}
        </div>
      </motion.div>

      {/* Detailed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sorted?.map?.((m: any, i: number) => {
          const color = modelColors?.[m?.modelName ?? ''] ?? '#80D8C3';
          const isTop = i === 0;
          return (
            <motion.div
              key={m?.modelName ?? i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className={`bg-card border rounded-xl p-5 ${isTop ? 'border-primary ring-1 ring-primary/20' : 'border-border'}`}
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                </div>
                <div>
                  <h4 className="font-semibold">{m?.modelName ?? 'Model'}</h4>
                  {isTop && <span className="text-[10px] text-primary font-medium bg-primary/10 px-2 py-0.5 rounded-full">Best Model</span>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background/50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">R\u00b2 Score</p>
                  <p className="font-mono text-xl font-bold" style={{ color }}>{(m?.R2 ?? 0)?.toFixed?.(4)}</p>
                </div>
                <div className="bg-background/50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">RMSE (A)</p>
                  <p className="font-mono text-xl font-bold">{(m?.RMSE ?? 0)?.toFixed?.(2)}</p>
                </div>
                <div className="bg-background/50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">MAE (A)</p>
                  <p className="font-mono text-xl font-bold">{(m?.MAE ?? 0)?.toFixed?.(2)}</p>
                </div>
                <div className="bg-background/50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">MAPE (%)</p>
                  <p className="font-mono text-xl font-bold">{(m?.MAPE ?? 0)?.toFixed?.(2)}</p>
                </div>
              </div>
            </motion.div>
          );
        }) ?? []}
      </div>

      {/* Architecture Info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-4">Stacked Ensemble Architecture</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-background/50 rounded-lg p-4">
            <h4 className="font-semibold text-[#FF9149] mb-2">Bi-LSTM + Attention</h4>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>• Bidirectional LSTM (96 units)</li>
              <li>• MultiHead Attention (4 heads)</li>
              <li>• LayerNorm + Residual connections</li>
              <li>• 72-hour sequence lookback</li>
              <li>• Dropout 0.3 + L2 regularization</li>
            </ul>
          </div>
          <div className="bg-background/50 rounded-lg p-4">
            <h4 className="font-semibold text-[#60B5FF] mb-2">Enhanced XGBoost</h4>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>• 200 estimators, max depth 6</li>
              <li>• Learning rate: 0.05</li>
              <li>• Subsample: 0.8, ColSample: 0.8</li>
              <li>• GridSearchCV optimized</li>
              <li>• 50 selected features</li>
            </ul>
          </div>
          <div className="bg-background/50 rounded-lg p-4">
            <h4 className="font-semibold text-[#80D8C3] mb-2">Ridge Meta-Learner</h4>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>• Alpha = 1.0</li>
              <li>• XGBoost weight: ~65%</li>
              <li>• LSTM weight: ~35%</li>
              <li>• Trained on validation predictions</li>
              <li>• Optimal linear combination</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
