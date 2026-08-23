'use client';

import React from 'react';
import { RAGTrace, EvaluationMetrics } from '../lib/api';

interface RetrievalTraceViewProps {
  ragTrace: RAGTrace;
  evalMetrics: EvaluationMetrics;
}

export const RetrievalTraceView: React.FC<RetrievalTraceViewProps> = ({
  ragTrace,
  evalMetrics,
}) => {
  return (
    <div className="clean-card p-5 space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-semibold text-slate-100 text-sm">Hybrid Retrieval Trace</h3>
          <p className="text-[11px] text-slate-400">Dense Semantic (Cosine) + Sparse Lexical (BM25) ➔ RRF (k=60) ➔ Cross-Encoder Rerank</p>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
          {ragTrace.top_k_fused} Chunks
        </span>
      </div>

      {/* RAGAS Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Faithfulness</div>
          <div className="text-sm font-semibold font-mono text-slate-200 mt-0.5">{(evalMetrics.ragas_faithfulness * 100).toFixed(0)}%</div>
        </div>
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Precision</div>
          <div className="text-sm font-semibold font-mono text-slate-200 mt-0.5">{(evalMetrics.ragas_context_precision * 100).toFixed(0)}%</div>
        </div>
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Recall</div>
          <div className="text-sm font-semibold font-mono text-slate-200 mt-0.5">{(evalMetrics.ragas_context_recall * 100).toFixed(0)}%</div>
        </div>
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Relevance</div>
          <div className="text-sm font-semibold font-mono text-slate-200 mt-0.5">{(evalMetrics.ragas_answer_relevance * 100).toFixed(0)}%</div>
        </div>
      </div>

      {/* Retrieved Chunks */}
      <div className="space-y-2.5">
        <span className="text-xs font-medium text-slate-300 block">Retrieved Playbook Chunks</span>

        {ragTrace.chunks.map((chunk, idx) => (
          <div
            key={chunk.chunk_id}
            className="p-3.5 rounded bg-slate-900/40 border border-slate-800/80 space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">
                {idx + 1}. {chunk.category} <span className="text-slate-500 font-normal">({chunk.source})</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">{chunk.chunk_id}</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              &ldquo;{chunk.text}&rdquo;
            </p>

            <div className="flex items-center gap-3 pt-1 text-[10px] font-mono text-slate-400 border-t border-slate-800/60">
              <span>Dense: {chunk.dense_score.toFixed(3)}</span>
              <span>BM25: {chunk.bm25_score.toFixed(2)}</span>
              <span>RRF: {chunk.rrf_score.toFixed(4)}</span>
              <span>Rerank: {chunk.rerank_score.toFixed(3)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
