'use client';

import React from 'react';
import { TrendingUp, BarChart2, Cpu } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';
import { MLEngineOutput, IngestionSummary } from '../lib/api';

interface Props {
  mlOutput: MLEngineOutput;
  ingestion: IngestionSummary;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-[#0f1623] border border-white/[0.08] rounded-md px-2.5 py-2 text-xs shadow-lg">
      <p className="text-slate-400 mb-0.5">{payload[0].payload.feature}</p>
      <p className={`font-semibold mono ${v >= 0 ? 'text-sky-300' : 'text-rose-300'}`}>
        {v >= 0 ? '+' : ''}{v.toFixed(4)}
      </p>
    </div>
  );
};

export const PredictiveTelemetry: React.FC<Props> = ({ mlOutput, ingestion }) => {
  const shapData = Object.entries(mlOutput.shap_attributions)
    .map(([feature, impact]) => ({ feature: feature.replace(/_/g, ' '), impact }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const eng = mlOutput.predicted_engagement_score;
  const ciLow = (mlOutput.confidence_interval[0] * 100).toFixed(1);
  const ciHigh = (mlOutput.confidence_interval[1] * 100).toFixed(1);

  // Colour-code engagement rate
  const engColor = eng >= 0.5 ? 'text-emerald-400' : eng >= 0.3 ? 'text-sky-400' : 'text-amber-400';

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded bg-slate-800 border border-white/[0.08] flex items-center justify-center">
            <Cpu className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Engagement Prediction</h3>
            <p className="text-[11px] text-slate-500">LightGBM · Optuna · 5-Fold Causal TSplit</p>
          </div>
        </div>
        <span className="mono px-2 py-0.5 rounded bg-slate-900 border border-white/[0.06] text-slate-400 text-[10px]">
          {mlOutput.model_version}
        </span>
      </div>

      {/* Primary Metric */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card-raised p-3">
          <div className="label mb-1.5">Predicted Rate</div>
          <div className={`text-2xl font-bold font-mono tracking-tight ${engColor}`}>
            {(eng * 100).toFixed(2)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1 mono">
            95% CI [{ciLow}% – {ciHigh}%]
          </div>
        </div>

        <div className="card-raised p-3">
          <div className="label mb-1.5">Ingestion Scope</div>
          <div className="text-xs font-semibold text-slate-200">
            {ingestion.total_files > 0
              ? `${ingestion.total_files} file(s) · ${ingestion.total_pages} page(s)`
              : 'Direct text input'
            }
          </div>
          <div className="text-[10px] text-slate-500 mt-1 mono">
            {ingestion.total_characters.toLocaleString()} characters
          </div>
        </div>
      </div>

      {/* SHAP Attribution Chart */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-slate-500" />
            TreeSHAP Local Attributions
          </span>
          <span className="mono text-slate-500 text-[10px]">Additive Shapley Values</span>
        </div>

        <div className="h-44 bg-slate-950/60 rounded-lg p-2 border border-white/[0.05]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shapData} layout="vertical" margin={{ top: 4, right: 16, left: 80, bottom: 4 }}>
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="feature" type="category" tick={{ fill: '#94a3b8', fontSize: 10 }} width={85} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <ReferenceLine x={0} stroke="#1e293b" />
              <Bar dataKey="impact" radius={[0, 3, 3, 0]}>
                {shapData.map((entry, i) => (
                  <Cell key={i} fill={entry.impact >= 0 ? '#38bdf8' : '#f87171'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex justify-between mt-1.5 text-[10px] text-slate-500 px-1">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 inline-block" /> Positive lift
          </span>
          <span className="flex items-center gap-1">
            Negative drag <span className="h-1.5 w-1.5 rounded-full bg-rose-400 inline-block" />
          </span>
        </div>
      </div>
    </div>
  );
};
