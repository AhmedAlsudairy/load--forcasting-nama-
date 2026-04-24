"use client";
import { useEffect, useState } from 'react';
import { Activity, Database, LineChart, Upload, TrendingUp, Clock, Thermometer, Droplets } from 'lucide-react';
import { motion } from 'framer-motion';
import OverviewChart from '@/components/charts/overview-chart';
import MetricCards from '@/components/charts/metric-cards';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [recentPreds, setRecentPreds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, metricsRes, predsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/metrics?splitType=test'),
          fetch('/api/predictions?splitType=test&limit=200'),
        ]);
        const statsData = await statsRes.json();
        const metricsData = await metricsRes.json();
        const predsData = await predsRes.json();
        setStats(statsData);
        setMetrics(metricsData?.metrics ?? []);
        setRecentPreds(predsData?.predictions ?? []);
      } catch (err: any) {
        console.error('Failed to load dashboard:', err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const ensembleMetrics = metrics?.find?.((m: any) => m?.modelName === 'Ensemble') ?? {};

  const statCards = [
    { label: 'Data Points', value: stats?.totalRecords ?? 0, icon: Database, color: 'text-[#60B5FF]' },
    { label: 'Predictions', value: stats?.totalPredictions ?? 0, icon: LineChart, color: 'text-[#80D8C3]' },
    { label: 'Best R\u00b2', value: (ensembleMetrics?.R2 ?? 0)?.toFixed?.(4) ?? '0', icon: TrendingUp, color: 'text-[#FF9149]' },
    { label: 'RMSE (A)', value: (ensembleMetrics?.RMSE ?? 0)?.toFixed?.(2) ?? '0', icon: Activity, color: 'text-[#FF90BB]' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Al Humbar 11kV Substation — Load Forecasting Analytics
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards?.map?.((card: any, i: number) => {
          const Icon = card?.icon;
          return (
            <motion.div
              key={card?.label ?? i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{card?.label}</span>
                {Icon && <Icon className={`w-4 h-4 ${card?.color ?? ''}`} />}
              </div>
              <p className="font-mono text-xl font-bold">{typeof card?.value === 'number' ? card?.value?.toLocaleString?.() : card?.value}</p>
            </motion.div>
          );
        }) ?? []}
      </div>

      {/* Metrics Cards */}
      <MetricCards metrics={metrics} />

      {/* Overview Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-4">Recent Test Predictions vs Actual Load</h3>
        <div className="h-[350px]">
          <OverviewChart data={recentPreds} />
        </div>
      </motion.div>

      {/* Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Data Coverage
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Start Date</span><span className="font-mono">{stats?.dateRange?.start ? new Date(stats.dateRange.start).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">End Date</span><span className="font-mono">{stats?.dateRange?.end ? new Date(stats.dateRange.end).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Resolution</span><span className="font-mono">Hourly</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Substation</span><span className="font-mono">KHB01 PSS</span></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Model Architecture
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Base Learner 1</span><span className="font-mono">Bi-LSTM + Attention</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Base Learner 2</span><span className="font-mono">Enhanced XGBoost</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Meta-Learner</span><span className="font-mono">Ridge Regression</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Features</span><span className="font-mono">100+ engineered</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
