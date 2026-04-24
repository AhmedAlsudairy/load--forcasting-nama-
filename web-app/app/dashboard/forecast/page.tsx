"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, ThermometerSun, Droplets, Clock, CalendarDays, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForecastPage() {
  const [formData, setFormData] = useState({
    temperature: '38',
    humidity: '35',
    hour: '14',
    month: '7',
    dayOfWeek: '1',
    previousLoad: '140',
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...(prev ?? {}), [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault?.();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? 'Forecast failed');
      setResult(json);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to generate forecast');
    }
    setLoading(false);
  };

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Zap className="w-6 h-6 text-primary" /> New Forecast
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Generate load predictions using the stacked ensemble model</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card border border-border rounded-xl p-6"
          style={{ boxShadow: 'var(--shadow-sm)' }}
        >
          <h3 className="font-display font-semibold mb-5">Input Parameters</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs flex items-center gap-1"><ThermometerSun className="w-3 h-3" /> Temperature (°C)</Label>
                <Input type="number" value={formData?.temperature ?? ''} onChange={(e: any) => handleChange('temperature', e?.target?.value ?? '')} className="mt-1" min={15} max={55} step={0.5} />
              </div>
              <div>
                <Label className="text-xs flex items-center gap-1"><Droplets className="w-3 h-3" /> Humidity (%)</Label>
                <Input type="number" value={formData?.humidity ?? ''} onChange={(e: any) => handleChange('humidity', e?.target?.value ?? '')} className="mt-1" min={5} max={100} />
              </div>
              <div>
                <Label className="text-xs flex items-center gap-1"><Clock className="w-3 h-3" /> Hour (0-23)</Label>
                <Input type="number" value={formData?.hour ?? ''} onChange={(e: any) => handleChange('hour', e?.target?.value ?? '')} className="mt-1" min={0} max={23} />
              </div>
              <div>
                <Label className="text-xs flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Month (1-12)</Label>
                <Input type="number" value={formData?.month ?? ''} onChange={(e: any) => handleChange('month', e?.target?.value ?? '')} className="mt-1" min={1} max={12} />
              </div>
              <div>
                <Label className="text-xs">Day of Week</Label>
                <select
                  value={formData?.dayOfWeek ?? '1'}
                  onChange={(e: any) => handleChange('dayOfWeek', e?.target?.value ?? '1')}
                  className="w-full mt-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {dayNames?.map?.((d: string, i: number) => <option key={i} value={i}>{d}</option>) ?? []}
                </select>
              </div>
              <div>
                <Label className="text-xs flex items-center gap-1"><Activity className="w-3 h-3" /> Previous Load (A)</Label>
                <Input type="number" value={formData?.previousLoad ?? ''} onChange={(e: any) => handleChange('previousLoad', e?.target?.value ?? '')} className="mt-1" min={0} max={300} step={0.5} />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Generating...' : 'Generate Forecast'}
            </Button>
          </form>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card border border-border rounded-xl p-6"
          style={{ boxShadow: 'var(--shadow-sm)' }}
        >
          <h3 className="font-display font-semibold mb-5">Forecast Results</h3>
          {!result && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Zap className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">Enter parameters and click Generate</p>
            </div>
          )}
          {loading && (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {result && (
            <div className="space-y-4">
              {/* Ensemble (main) */}
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-5">
                <p className="text-xs text-primary font-medium uppercase tracking-wider">Ensemble Prediction (Best)</p>
                <p className="font-mono text-4xl font-bold mt-2 text-primary">{(result?.predictions?.ensemble ?? 0)?.toFixed?.(1)} A</p>
                <p className="text-xs text-muted-foreground mt-1">Confidence: {((result?.confidence?.ensemble ?? 0) * 100)?.toFixed?.(0)}%</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">LSTM Prediction</p>
                  <p className="font-mono text-2xl font-bold mt-1" style={{ color: '#FF9149' }}>{(result?.predictions?.lstm ?? 0)?.toFixed?.(1)} A</p>
                  <p className="text-xs text-muted-foreground mt-1">Conf: {((result?.confidence?.lstm ?? 0) * 100)?.toFixed?.(0)}%</p>
                </div>
                <div className="bg-background/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">XGBoost Prediction</p>
                  <p className="font-mono text-2xl font-bold mt-1" style={{ color: '#60B5FF' }}>{(result?.predictions?.xgboost ?? 0)?.toFixed?.(1)} A</p>
                  <p className="text-xs text-muted-foreground mt-1">Conf: {((result?.confidence?.xgboost ?? 0) * 100)?.toFixed?.(0)}%</p>
                </div>
              </div>

              {/* Input Summary */}
              <div className="bg-background/50 rounded-lg p-4">
                <p className="text-xs text-muted-foreground mb-2">Input Summary</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div><span className="text-muted-foreground">Temp:</span> <span className="font-mono">{result?.inputs?.temperature ?? 0}°C</span></div>
                  <div><span className="text-muted-foreground">Humidity:</span> <span className="font-mono">{result?.inputs?.humidity ?? 0}%</span></div>
                  <div><span className="text-muted-foreground">Hour:</span> <span className="font-mono">{result?.inputs?.hour ?? 0}:00</span></div>
                  <div><span className="text-muted-foreground">Month:</span> <span className="font-mono">{monthNames?.[result?.inputs?.month ?? 0] ?? ''}</span></div>
                  <div><span className="text-muted-foreground">Day:</span> <span className="font-mono">{dayNames?.[result?.inputs?.dayOfWeek ?? 0] ?? ''}</span></div>
                  <div><span className="text-muted-foreground">Prev Load:</span> <span className="font-mono">{result?.inputs?.previousLoad ?? 0}A</span></div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
