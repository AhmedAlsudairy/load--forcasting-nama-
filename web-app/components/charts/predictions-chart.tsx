"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface PredictionsChartProps {
  data: any[];
  showLSTM?: boolean;
  showXGBoost?: boolean;
  showEnsemble?: boolean;
}

export default function PredictionsChart({ data, showLSTM = true, showXGBoost = true, showEnsemble = true }: PredictionsChartProps) {
  const chartData = (data ?? [])?.map?.((d: any) => {
    const ts = d?.timestamp ? new Date(d.timestamp) : new Date();
    return {
      time: `${ts?.getMonth?.() + 1}/${ts?.getDate?.()}`,
      hour: ts?.toLocaleTimeString?.('en-GB', { hour: '2-digit', minute: '2-digit' }) ?? '',
      Actual: d?.actualLoad ?? 0,
      ...(showLSTM ? { LSTM: d?.lstmPred ?? 0 } : {}),
      ...(showXGBoost ? { XGBoost: d?.xgboostPred ?? 0 } : {}),
      ...(showEnsemble ? { Ensemble: d?.ensemblePred ?? 0 } : {}),
    };
  }) ?? [];

  if ((chartData?.length ?? 0) === 0) {
    return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">No predictions match the selected criteria</div>;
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
        {showLSTM && <Line type="monotone" dataKey="LSTM" stroke="#FF9149" dot={false} strokeWidth={1.5} strokeDasharray="4 2" />}
        {showXGBoost && <Line type="monotone" dataKey="XGBoost" stroke="#FF90BB" dot={false} strokeWidth={1.5} />}
        {showEnsemble && <Line type="monotone" dataKey="Ensemble" stroke="#80D8C3" dot={false} strokeWidth={2} />}
      </LineChart>
    </ResponsiveContainer>
  );
}
