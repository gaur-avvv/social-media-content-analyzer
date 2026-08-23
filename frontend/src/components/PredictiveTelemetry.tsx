'use client';

import React from 'react';
import { TrendingUp, BarChart2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';
import { MLEngineOutput, IngestionSummary } from '../lib/api';

interface PredictiveTelemetryProps {
  mlOutput: MLEngineOutput;
  ingestion: IngestionSummary;
}

export const PredictiveTelemetry: React.FC<PredictiveTelemetryProps> = ({
  mlOutput,
  ingestion,
}) => {
  const shapData = Object.entries(mlOutput.shap_attributions).map(([feature, impact]) => ({
    feature: feature.replace(/_/g, ' '),
    impact: impact,
  }));

  const engPercent = (mlOutput.predicted_engagement_score * 100).toFixed(2);
  const ciLow = (mlOutput.confidence_interval[0] * 100).toFixed(1);
  const ciHigh = (mlOutput.confidence_interval[1] * 100).toFixed(1);

  return (
    <div className="clean-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-semibold text-slate-100 text-sm">Engagement Prediction</h3>
          <p className="text-[11px] text-slate-400">LightGBM Regressor • Causal Expanding-Window Cross-Validation</p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
          {mlOutput.model_version}
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 mb-1">Predicted Rate</div>
          <div className="text-xl font-bold text-slate-100 font-mono">
            {engPercent}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            95% CI: [{ciLow}% – {ciHigh}%]
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] text-slate-400 mb-1">Ingestion Scope</div>
          <div className="text-xs font-semibold text-slate-200">
            {ingestion.total_files > 0 ? (
              <span>{ingestion.total_files} file(s) • {ingestion.total_pages} page(s)</span>
            ) : (
              <span>Direct text</span>
            )}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {ingestion.total_characters} characters
          </div>
        </div>
      </div>

      {/* SHAP Chart */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
            TreeSHAP Feature Contributions
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Local Shapley Values</span>
        </div>

        <div className="h-44 w-full bg-slate-950/60 rounded-lg p-2 border border-slate-800/80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shapData} layout="vertical" margin={{ top: 5, right: 20, left: 75, bottom: 5 }}>
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis dataKey="feature" type="category" tick={{ fill: '#94a3b8', fontSize: 10 }} width={80} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#334155', 
                  borderRadius: '0.25rem', 
                  fontSize: '11px',
                  color: '#f8fafc' 
                }}
                formatter={(val: any) => [Number(val).toFixed(4), 'Contribution']}
              />
              <ReferenceLine x={0} stroke="#334155" />
              <Bar dataKey="impact" radius={[0, 3, 3, 0]}>
                {shapData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.impact >= 0 ? '#38bdf8' : '#f43f5e'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-500 px-1">
          <span>Blue: Positive Lift</span>
          <span>Red: Negative Drag</span>
        </div>
      </div>
    </div>
  );
};
