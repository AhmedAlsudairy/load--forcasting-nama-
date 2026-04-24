"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const colors = ['#80D8C3', '#60B5FF', '#FF9149', '#FF90BB', '#FF9898', '#A19AD3', '#72BF78', '#FF6363', '#FF9149', '#60B5FF'];

export default function FeatureChart({ features }: { features: any[] }) {
  const chartData = (features ?? [])?.map?.((f: any, i: number) => ({
    name: f?.featureName ?? 'Unknown',
    importance: parseFloat(((f?.importance ?? 0) * 100)?.toFixed?.(2) ?? '0'),
  })) ?? [];

  if ((chartData?.length ?? 0) === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No feature data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 100, bottom: 5 }}>
        <XAxis
          type="number"
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Importance (%)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          tick={{ fontSize: 10 }}
          width={95}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
          {chartData?.map?.((entry: any, i: number) => (
            <Cell key={i} fill={colors?.[i % (colors?.length ?? 1)] ?? '#80D8C3'} />
          )) ?? []}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
