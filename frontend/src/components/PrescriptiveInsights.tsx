'use client';

import React, { useState } from 'react';
import { Copy, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { PrescriptiveAIOutput } from '../lib/api';

interface Props {
  prescriptions: PrescriptiveAIOutput;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded text-slate-500 hover:text-slate-200 transition-colors shrink-0"
    >
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

const SCORE_COLOR = (s: number) =>
  s >= 80 ? 'text-emerald-400' : s >= 60 ? 'text-amber-400' : 'text-rose-400';

export const PrescriptiveInsights: React.FC<Props> = ({ prescriptions }) => {
  const [copiedHook, setCopiedHook] = useState(false);
  const score = prescriptions.content_quality_score;

  const copyHook = () => {
    navigator.clipboard.writeText(prescriptions.optimized_hook);
    setCopiedHook(true);
    setTimeout(() => setCopiedHook(false), 2000);
  };

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded bg-slate-800 border border-white/[0.08] flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">AI Optimization</h3>
            <p className="text-[11px] text-slate-500">Gemini 2.5 Flash · Domain-aware synthesis</p>
          </div>
        </div>

        {/* Quality Score */}
        <div className="card-raised px-2.5 py-1 flex items-center gap-1.5">
          <span className="label">Quality</span>
          <span className={`mono font-bold text-xs ${SCORE_COLOR(score)}`}>{score}/100</span>
        </div>
      </div>

      {/* Sentiment Alignment Badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="label">Sentiment</span>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-800 border border-white/[0.06] text-xs text-slate-200 font-medium">
          {prescriptions.predicted_sentiment_alignment}
        </span>
        <span className="label ml-auto">Resonance</span>
        <span className="mono text-slate-300 text-xs">{(prescriptions.emotional_resonance_score * 100).toFixed(0)}%</span>
      </div>

      {/* Optimized Hook */}
      <div className="card-raised p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="label">Optimized Opening Hook</span>
          <button
            onClick={copyHook}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-[11px] text-slate-200 transition-colors"
          >
            {copiedHook ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copiedHook ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="text-xs text-slate-100 leading-relaxed">
          &ldquo;{prescriptions.optimized_hook}&rdquo;
        </p>
      </div>

      {/* Alternatives */}
      {prescriptions.alternative_variations.length > 0 && (
        <div className="space-y-1.5">
          <span className="label block">Alternative Variations</span>
          {prescriptions.alternative_variations.map((alt, i) => (
            <div key={i} className="card-raised p-2.5 flex items-start justify-between gap-2 group">
              <p className="text-xs text-slate-300 leading-relaxed">{alt}</p>
              <CopyButton text={alt} />
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      <div className="space-y-1.5">
        <span className="label block">Actionable Revisions</span>
        {prescriptions.actionable_recommendations.map((rec, i) => (
          <div key={i} className="card-raised p-2.5 flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">{rec}</p>
          </div>
        ))}
      </div>

      {/* Key Strengths */}
      {prescriptions.key_strengths.length > 0 && (
        <div className="space-y-1.5">
          <span className="label block">Content Strengths</span>
          <div className="flex flex-wrap gap-1.5">
            {prescriptions.key_strengths.map((s, i) => (
              <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Hashtags */}
      {prescriptions.suggested_hashtags.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-white/[0.05]">
          <span className="label block">Suggested Tags</span>
          <div className="flex flex-wrap gap-1">
            {prescriptions.suggested_hashtags.map((tag) => (
              <button
                key={tag}
                onClick={() => navigator.clipboard.writeText(tag)}
                className="text-[11px] mono px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-white/[0.06] text-slate-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
