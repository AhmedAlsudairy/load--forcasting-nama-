"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function ComparisonBarChart({ metrics }: { metrics: any[] }) {
  const testMetrics = (metrics ?? [])?.filter?.((m: any) => m?.splitType === 'test') ?? [];

  if ((testMetrics?.length ?? 0) === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No metrics data available</div>;
  }

  const chartData = testMetrics?.map?.((m: any) => ({
    model: m?.modelName ?? 'Unknown',
    'R\u00b2': parseFloat(((m?.R2 ?? 0) * 100)?.toFixed?.(2) ?? '0'),
    RMSE: m?.RMSE ?? 0,
    MAE: m?.MAE ?? 0,
  })) ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
        <XAxis dataKey="model" tickLine={false} tick={{ fontSize: 10 }} />
        <YAxis tickLine={false} tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="R\u00b2" fill="#80D8C3" radius={[4, 4, 0, 0]} />
        <Bar dataKey="RMSE" fill="#FF9149" radius={[4, 4, 0, 0]} />
        <Bar dataKey="MAE" fill="#60B5FF" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
