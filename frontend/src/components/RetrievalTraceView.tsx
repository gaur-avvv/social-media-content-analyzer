'use client';

import React from 'react';
import { Network } from 'lucide-react';
import { RAGTrace, EvaluationMetrics } from '../lib/api';

interface Props {
  ragTrace: RAGTrace;
  evalMetrics: EvaluationMetrics;
}

const MetricCell = ({ label, value }: { label: string; value: number }) => (
  <div className="card-raised p-2.5 text-center">
    <div className="label mb-1">{label}</div>
    <div className="mono text-sm font-bold text-slate-100">{(value * 100).toFixed(0)}%</div>
  </div>
);

export const RetrievalTraceView: React.FC<Props> = ({ ragTrace, evalMetrics }) => {
  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded bg-slate-800 border border-white/[0.08] flex items-center justify-center">
            <Network className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Hybrid Retrieval Trace</h3>
            <p className="text-[11px] text-slate-500">Dense Cosine + BM25 Okapi → RRF (k=60) → Cross-Encoder Rerank</p>
          </div>
        </div>
        <span className="mono px-2 py-0.5 rounded bg-slate-900 border border-white/[0.06] text-slate-400 text-[10px]">
          {ragTrace.top_k_fused} chunks retained
        </span>
      </div>

      {/* RAGAS Metrics */}
      <div>
        <span className="label block mb-2">RAGAS Benchmark</span>
        <div className="grid grid-cols-4 gap-2">
          <MetricCell label="Faithfulness" value={evalMetrics.ragas_faithfulness} />
          <MetricCell label="Precision" value={evalMetrics.ragas_context_precision} />
          <MetricCell label="Recall" value={evalMetrics.ragas_context_recall} />
          <MetricCell label="Relevance" value={evalMetrics.ragas_answer_relevance} />
        </div>
      </div>

      {/* Retrieved Chunks */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="label">Retrieved Playbook Chunks</span>
          <span className="label">Corpus: {ragTrace.total_candidates} docs</span>
        </div>

        {ragTrace.chunks.map((chunk, i) => (
          <div key={chunk.chunk_id} className="card-raised p-3.5 space-y-2">
            {/* Chunk header */}
            <div className="flex items-center justify-between flex-wrap gap-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 border border-white/[0.06] text-slate-300">
                  #{i + 1}
                </span>
                <span className="font-medium text-slate-200">{chunk.category}</span>
                <span className="text-slate-500">— {chunk.source}</span>
              </div>
              <span className="mono text-slate-600 text-[10px]">{chunk.chunk_id}</span>
            </div>

            {/* Chunk text */}
            <p className="text-xs text-slate-300 leading-relaxed border-l-2 border-slate-700 pl-3">
              &ldquo;{chunk.text}&rdquo;
            </p>

            {/* Score row */}
            <div className="flex items-center gap-4 pt-1 border-t border-white/[0.04]">
              {[
                { label: 'Dense', value: chunk.dense_score.toFixed(3), color: 'text-sky-400' },
                { label: 'BM25', value: chunk.bm25_score.toFixed(2), color: 'text-indigo-400' },
                { label: 'RRF', value: chunk.rrf_score.toFixed(4), color: 'text-teal-400' },
                { label: 'Rerank', value: chunk.rerank_score.toFixed(3), color: 'text-emerald-400' },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-1">
                  <span className="label">{s.label}</span>
                  <span className={`mono text-[11px] ${s.color}`}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
