'use client';

import React, { useState } from 'react';
import { Copy, Check, CheckCircle2 } from 'lucide-react';
import { PrescriptiveAIOutput } from '../lib/api';

interface PrescriptiveInsightsProps {
  prescriptions: PrescriptiveAIOutput;
}

export const PrescriptiveInsights: React.FC<PrescriptiveInsightsProps> = ({
  prescriptions,
}) => {
  const [copiedHook, setCopiedHook] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: 'hook' | 'tag', tagVal?: string) => {
    navigator.clipboard.writeText(text);
    if (type === 'hook') {
      setCopiedHook(true);
      setTimeout(() => setCopiedHook(false), 2000);
    } else if (tagVal) {
      setCopiedTag(tagVal);
      setTimeout(() => setCopiedTag(null), 2000);
    }
  };

  const score = prescriptions.content_quality_score;

  return (
    <div className="clean-card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-semibold text-slate-100 text-sm">Optimization Synthesis</h3>
          <p className="text-[11px] text-slate-400">Gemini 2.5 Flash • Structured Pydantic Output</p>
        </div>

        <div className="px-2.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200">
          Score: {score}/100
        </div>
      </div>

      {/* Opening Hook Card */}
      <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Optimized Opening Hook</span>
          <button
            onClick={() => copyToClipboard(prescriptions.optimized_hook, 'hook')}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition"
          >
            {copiedHook ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedHook ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <p className="text-xs font-normal text-slate-100 leading-relaxed">
          &ldquo;{prescriptions.optimized_hook}&rdquo;
        </p>
      </div>

      {/* Alternative Variations */}
      {prescriptions.alternative_variations.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-300 block">Alternative Variations</span>
          <div className="space-y-1.5">
            {prescriptions.alternative_variations.map((alt, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded bg-slate-900/40 border border-slate-800/80 text-xs text-slate-300 flex items-start justify-between gap-2 group"
              >
                <span className="leading-relaxed">&bull; {alt}</span>
                <button
                  onClick={() => copyToClipboard(alt, 'hook')}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-slate-200 transition shrink-0"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-slate-300 block">Actionable Revisions</span>
        <div className="space-y-1.5">
          {prescriptions.actionable_recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded bg-slate-900/30 border border-slate-800/60 flex items-start gap-2 text-xs text-slate-300"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hashtags */}
      {prescriptions.suggested_hashtags.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <span className="text-xs font-medium text-slate-400 block">Suggested Tags</span>
          <div className="flex flex-wrap gap-1">
            {prescriptions.suggested_hashtags.map((tag) => (
              <button
                key={tag}
                onClick={() => copyToClipboard(tag, 'tag', tag)}
                className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition flex items-center gap-1"
              >
                <span>{tag}</span>
                {copiedTag === tag ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : null}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
