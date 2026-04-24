"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PredictionsChart from '@/components/charts/predictions-chart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LineChart as LineChartIcon } from 'lucide-react';

export default function PredictionsPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [splitType, setSplitType] = useState('test');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showLSTM, setShowLSTM] = useState(true);
  const [showXGBoost, setShowXGBoost] = useState(true);
  const [showEnsemble, setShowEnsemble] = useState(true);
  const [limit, setLimit] = useState(500);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params?.set('splitType', splitType);
      params?.set('limit', String(limit));
      if (startDate) params?.set('startDate', startDate);
      if (endDate) params?.set('endDate', endDate);
      const res = await fetch(`/api/predictions?${params.toString()}`);
      const json = await res.json();
      setData(json?.predictions ?? []);
    } catch (err: any) {
      console.error(err);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <LineChartIcon className="w-6 h-6 text-primary" /> Predictions
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Compare model predictions against actual load readings</p>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 items-end">
          <div>
            <Label className="text-xs">Split</Label>
            <select
              value={splitType}
              onChange={(e: any) => setSplitType(e?.target?.value ?? 'test')}
              className="w-full mt-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All</option>
              <option value="train">Train</option>
              <option value="validation">Validation</option>
              <option value="test">Test</option>
            </select>
          </div>
          <div>
            <Label className="text-xs">Start Date</Label>
            <Input type="date" value={startDate} onChange={(e: any) => setStartDate(e?.target?.value ?? '')} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">End Date</Label>
            <Input type="date" value={endDate} onChange={(e: any) => setEndDate(e?.target?.value ?? '')} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Max Points</Label>
            <Input type="number" value={limit} onChange={(e: any) => setLimit(parseInt(e?.target?.value ?? '500', 10))} className="mt-1" min={50} max={2000} />
          </div>
          <div className="col-span-2 md:col-span-2">
            <Button onClick={fetchData} className="w-full">Apply Filters</Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showLSTM} onChange={() => setShowLSTM(!showLSTM)} className="accent-[#FF9149]" />
            <span style={{ color: '#FF9149' }}>●</span> LSTM
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showXGBoost} onChange={() => setShowXGBoost(!showXGBoost)} className="accent-[#FF90BB]" />
            <span style={{ color: '#FF90BB' }}>●</span> XGBoost
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={showEnsemble} onChange={() => setShowEnsemble(!showEnsemble)} className="accent-[#80D8C3]" />
            <span style={{ color: '#80D8C3' }}>●</span> Ensemble
          </label>
        </div>
      </motion.div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Predicted vs Actual Load</h3>
          <span className="text-xs text-muted-foreground font-mono">{data?.length ?? 0} points</span>
        </div>
        <div className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <PredictionsChart data={data} showLSTM={showLSTM} showXGBoost={showXGBoost} showEnsemble={showEnsemble} />
          )}
        </div>
      </motion.div>

      {/* Data Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-xl p-5 overflow-x-auto"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <h3 className="font-display font-semibold mb-3">Prediction Data</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-xs text-muted-foreground">Timestamp</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Actual (A)</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">LSTM</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">XGBoost</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Ensemble</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Error</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? [])?.slice?.(0, 50)?.map?.((d: any, i: number) => {
              const err = Math.abs((d?.actualLoad ?? 0) - (d?.ensemblePred ?? 0));
              return (
                <tr key={d?.id ?? i} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-mono text-xs">{d?.timestamp ? new Date(d.timestamp).toLocaleString() : ''}</td>
                  <td className="text-right py-2 px-3 font-mono">{(d?.actualLoad ?? 0)?.toFixed?.(1)}</td>
                  <td className="text-right py-2 px-3 font-mono">{(d?.lstmPred ?? 0)?.toFixed?.(1)}</td>
                  <td className="text-right py-2 px-3 font-mono">{(d?.xgboostPred ?? 0)?.toFixed?.(1)}</td>
                  <td className="text-right py-2 px-3 font-mono font-semibold">{(d?.ensemblePred ?? 0)?.toFixed?.(1)}</td>
                  <td className="text-right py-2 px-3 font-mono" style={{ color: err > 5 ? '#FF6363' : '#80D8C3' }}>{err?.toFixed?.(2)}</td>
                </tr>
              );
            }) ?? []}
          </tbody>
        </table>
        {(data?.length ?? 0) > 50 && (
          <p className="text-xs text-muted-foreground mt-2">Showing 50 of {data?.length} records</p>
        )}
      </motion.div>
    </div>
  );
}
