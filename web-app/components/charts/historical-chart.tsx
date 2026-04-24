"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export default function HistoricalChart({ data, feeder }: { data: any[]; feeder: string }) {
  const chartData = (data ?? [])?.map?.((d: any) => {
    const ts = d?.timestamp ? new Date(d.timestamp) : new Date();
    return {
      time: `${ts?.getMonth?.() + 1}/${ts?.getDate?.()}`,
      Load: d?.[`feeder${feeder}`] ?? d?.feederLN01 ?? 0,
      Temperature: d?.temperatureC ?? 0,
      Humidity: d?.humidityPct ?? 0,
    };
  }) ?? [];

  if ((chartData?.length ?? 0) === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No historical data available for selected range</div>;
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
          label={{ value: 'Value', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        <Line type="monotone" dataKey="Load" stroke="#60B5FF" dot={false} strokeWidth={2} />
        <Line type="monotone" dataKey="Temperature" stroke="#FF9149" dot={false} strokeWidth={1.5} />
        <Line type="monotone" dataKey="Humidity" stroke="#A19AD3" dot={false} strokeWidth={1.5} />
      </LineChart>
    </ResponsiveContainer>
  );
}
