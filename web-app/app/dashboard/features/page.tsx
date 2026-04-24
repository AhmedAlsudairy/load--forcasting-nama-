"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';
import FeatureChart from '@/components/charts/feature-chart';

export default function FeaturesPage() {
  const [features, setFeatures] = useState<any[]>([]);
  const [model, setModel] = useState('XGBoost');
  const [loading, setLoading] = useState(true);

  async function fetchFeatures() {
    setLoading(true);
    try {
      const res = await fetch(`/api/features?model=${model}`);
      const json = await res.json();
      setFeatures(json?.features ?? []);
    } catch (err: any) {
      console.error(err);
    }
    setLoading(false);
  }

  useEffect(() => { fetchFeatures(); }, [model]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" /> Feature Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Feature importance rankings from the trained models</p>
      </div>

      {/* Model Selector */}
      <div className="flex gap-2">
        {['XGBoost', 'Ensemble']?.map?.((m: string) => (
          <button
            key={m}
            onClick={() => setModel(m)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              model === m ? 'bg-primary text-primary-foreground' : 'bg-card border border-border hover:bg-accent'
            }`}
          >
            {m}
          </button>
        )) ?? []}
      </div>

      {/* Feature Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-4">{model} Feature Importance</h3>
        <div className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <FeatureChart features={features} />
          )}
        </div>
      </motion.div>

      {/* Feature Details Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-3">Feature Details</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-xs text-muted-foreground">Rank</th>
              <th className="text-left py-2 px-3 text-xs text-muted-foreground">Feature</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Importance</th>
              <th className="text-left py-2 px-3 text-xs text-muted-foreground">Bar</th>
            </tr>
          </thead>
          <tbody>
            {(features ?? [])?.map?.((f: any, i: number) => {
              const maxImp = features?.[0]?.importance ?? 1;
              const pct = ((f?.importance ?? 0) / maxImp) * 100;
              return (
                <tr key={f?.id ?? i} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-mono">{f?.rank ?? i + 1}</td>
                  <td className="py-2 px-3 font-medium">{f?.featureName ?? 'Unknown'}</td>
                  <td className="text-right py-2 px-3 font-mono">{((f?.importance ?? 0) * 100)?.toFixed?.(1)}%</td>
                  <td className="py-2 px-3">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </td>
                </tr>
              );
            }) ?? []}
          </tbody>
        </table>
      </motion.div>

      {/* Feature Engineering Info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-4">Feature Engineering Pipeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Cyclical Temporal', count: '8 features', desc: 'Sin/cos for hour, day, month, day-of-year' },
            { title: 'Lag Features', count: '12+ features', desc: '1h to 168h lookback windows' },
            { title: 'Rolling Stats', count: '20+ features', desc: 'Mean, std, min, max over 3h–168h' },
            { title: 'Interactions', count: '10+ features', desc: 'Temp×Load, Humidity×Load, Temp²' },
          ]?.map?.((cat: any, i: number) => (
            <div key={i} className="bg-background/50 rounded-lg p-4">
              <h4 className="font-semibold text-sm">{cat?.title}</h4>
              <p className="text-xs text-primary font-mono mt-1">{cat?.count}</p>
              <p className="text-xs text-muted-foreground mt-1">{cat?.desc}</p>
            </div>
          )) ?? []}
        </div>
      </motion.div>
    </div>
  );
}
