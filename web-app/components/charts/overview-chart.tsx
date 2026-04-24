"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function OverviewChart({ data }: { data: any[] }) {
  const chartData = (data ?? [])?.map?.((d: any) => ({
    time: d?.timestamp ? new Date(d.timestamp).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '',
    Actual: d?.actualLoad ?? 0,
    Ensemble: d?.ensemblePred ?? 0,
  })) ?? [];

  if ((chartData?.length ?? 0) === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
        <XAxis
          dataKey="time"
          tickLine={false}
          tick={{ fontSize: 10 }}
          interval="preserveStartEnd"
          label={{ value: 'Date', position: 'insideBottom', offset: -15, style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Load (A)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        <Line type="monotone" dataKey="Actual" stroke="#60B5FF" dot={false} strokeWidth={2} />
        <Line type="monotone" dataKey="Ensemble" stroke="#80D8C3" dot={false} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
