"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import HistoricalChart from '@/components/charts/historical-chart';

const feeders = ['LN01', 'LN02', 'LN03', 'LN04', 'LN05', 'LN06', 'LN07', 'LN08'];

export default function HistoricalPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feeder, setFeeder] = useState('LN01');
  const [startDate, setStartDate] = useState('2025-03-01');
  const [endDate, setEndDate] = useState('2025-04-01');
  const [limit, setLimit] = useState(750);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params?.set('feeder', feeder);
      params?.set('limit', String(limit));
      if (startDate) params?.set('startDate', startDate);
      if (endDate) params?.set('endDate', endDate);
      const res = await fetch(`/api/historical?${params.toString()}`);
      const json = await res.json();
      setData(json?.data ?? []);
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
          <Activity className="w-6 h-6 text-primary" /> Historical Data
        </h1>
        <p className="text-sm text-muted-foreground mt-1">SCADA readings from Al Humbar 11kV substation (8 feeders)</p>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-5"
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 items-end">
          <div>
            <Label className="text-xs">Feeder</Label>
            <select
              value={feeder}
              onChange={(e: any) => setFeeder(e?.target?.value ?? 'LN01')}
              className="w-full mt-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              {feeders?.map?.((f: string) => <option key={f} value={f}>{f}</option>) ?? []}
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
            <Input type="number" value={limit} onChange={(e: any) => setLimit(parseInt(e?.target?.value ?? '750', 10))} className="mt-1" min={50} max={2000} />
          </div>
          <div>
            <Button onClick={fetchData} className="w-full">Load Data</Button>
          </div>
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
          <h3 className="font-display font-semibold">Load, Temperature & Humidity — {feeder}</h3>
          <span className="text-xs text-muted-foreground font-mono">{data?.length ?? 0} records</span>
        </div>
        <div className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <HistoricalChart data={data} feeder={feeder} />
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
        <h3 className="font-display font-semibold mb-3">Raw Data</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-xs text-muted-foreground">Timestamp</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">LN01 (A)</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">LN02 (A)</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Temp (°C)</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Humidity (%)</th>
              <th className="text-right py-2 px-3 text-xs text-muted-foreground">Maintenance</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? [])?.slice?.(0, 50)?.map?.((d: any, i: number) => (
              <tr key={d?.id ?? i} className="border-b border-border/50 hover:bg-accent/30">
                <td className="py-2 px-3 font-mono text-xs">{d?.timestamp ? new Date(d.timestamp).toLocaleString() : ''}</td>
                <td className="text-right py-2 px-3 font-mono">{(d?.feederLN01 ?? 0)?.toFixed?.(1)}</td>
                <td className="text-right py-2 px-3 font-mono">{(d?.feederLN02 ?? 0)?.toFixed?.(1)}</td>
                <td className="text-right py-2 px-3 font-mono">{(d?.temperatureC ?? 0)?.toFixed?.(1)}</td>
                <td className="text-right py-2 px-3 font-mono">{(d?.humidityPct ?? 0)?.toFixed?.(1)}</td>
                <td className="text-right py-2 px-3">
                  <span className={`inline-block w-2 h-2 rounded-full ${d?.maintenanceLN01 ? 'bg-destructive' : 'bg-green-500'}`} />
                </td>
              </tr>
            )) ?? []}
          </tbody>
        </table>
        {(data?.length ?? 0) > 50 && (
          <p className="text-xs text-muted-foreground mt-2">Showing 50 of {data?.length} records</p>
        )}
      </motion.div>
    </div>
  );
}
