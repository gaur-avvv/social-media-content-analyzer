'use client';

import React, { useState, useEffect } from 'react';
import { AlertCircle, FileText } from 'lucide-react';
import { Header } from '../components/Header';
import { ClipboardUploader } from '../components/ClipboardUploader';
import { PredictiveTelemetry } from '../components/PredictiveTelemetry';
import { PrescriptiveInsights } from '../components/PrescriptiveInsights';
import { RetrievalTraceView } from '../components/RetrievalTraceView';
import { EvaluationGallery } from '../components/EvaluationGallery';
import { JsonViewerModal } from '../components/JsonViewerModal';
import { analyzePayload, checkBackendHealth, AnalysisResponse } from '../lib/api';

// ── Skeleton Loader ────────────────────────────────────────────
const Skeleton = ({ h = 'h-4', w = 'w-full', className = '' }: { h?: string; w?: string; className?: string }) => (
  <div className={`skeleton ${h} ${w} ${className}`} />
);

const ResultsSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[0, 1].map(i => (
        <div key={i} className="card p-5 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/[0.06]">
            <Skeleton h="h-7" w="w-7" className="rounded" />
            <div className="space-y-1.5 flex-1">
              <Skeleton h="h-4" w="w-32" />
              <Skeleton h="h-3" w="w-48" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Skeleton h="h-20" className="rounded-lg" />
            <Skeleton h="h-20" className="rounded-lg" />
          </div>
          <Skeleton h="h-44" className="rounded-lg" />
        </div>
      ))}
    </div>
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-white/[0.06]">
        <Skeleton h="h-7" w="w-7" className="rounded" />
        <div className="space-y-1.5 flex-1">
          <Skeleton h="h-4" w="w-40" />
          <Skeleton h="h-3" w="w-56" />
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[0,1,2,3].map(i => <Skeleton key={i} h="h-16" className="rounded-lg" />)}
      </div>
      {[0,1,2].map(i => <Skeleton key={i} h="h-28" className="rounded-lg" />)}
    </div>
  </div>
);

// ── Main Page ──────────────────────────────────────────────────
export default function Home() {
  const [backendStatus, setBackendStatus] = useState({
    status: 'checking',
    champion_model_loaded: false,
    fallback_model_loaded: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEvalOpen, setIsEvalOpen] = useState(false);
  const [isJsonOpen, setIsJsonOpen] = useState(false);

  useEffect(() => {
    const poll = async () => setBackendStatus(await checkBackendHealth());
    poll();
    const id = setInterval(poll, 10000);
    return () => clearInterval(id);
  }, []);

  const handleAnalyze = async (payload: {
    files: File[]; text: string; hour: number; dayOfWeek: number;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyzePayload(payload);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Analysis failed. Please verify the API service is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090e1a]">
      <Header
        backendStatus={backendStatus}
        onOpenEvalGallery={() => setIsEvalOpen(true)}
        onOpenJsonModal={() => setIsJsonOpen(true)}
        hasData={!!result}
        runtimeMs={result?.runtime_ms ?? null}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Page title */}
        <div className="space-y-1 pb-2">
          <h1 className="text-xl font-semibold text-slate-100 tracking-tight">
            Social Media Content Analyzer
          </h1>
          <p className="text-xs text-slate-500 max-w-2xl">
            Submit a post draft, PDF, or image to predict engagement rate, receive structured copy improvements, and inspect the retrieval pipeline — powered by LightGBM and Gemini 2.5 Flash.
          </p>
        </div>

        {/* Ingestion */}
        <ClipboardUploader onAnalyze={handleAnalyze} isLoading={isLoading} />

        {/* Error */}
        {error && (
          <div className="flex items-start justify-between gap-3 p-3.5 rounded-lg bg-rose-950/50 border border-rose-800/60 text-rose-200 text-xs">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-200 shrink-0 text-[11px]">
              Dismiss
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && <ResultsSkeleton />}

        {/* Results */}
        {!isLoading && result && (
          <div className="space-y-6">
            {/* Extracted text preview */}
            {result.extracted_text_preview && (
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span className="label">Extracted Content Preview</span>
                  <span className="mono text-slate-600 ml-auto text-[10px]">
                    trace: {result.trace_id}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-slate-700 pl-3">
                  {result.extracted_text_preview}
                </p>
              </div>
            )}

            {/* ML + GenAI side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PredictiveTelemetry
                mlOutput={result.ml_engine_output}
                ingestion={result.ingestion_metadata}
              />
              <PrescriptiveInsights prescriptions={result.prescriptive_ai_output} />
            </div>

            {/* RAG Trace */}
            <RetrievalTraceView
              ragTrace={result.rag_retrieval_trace}
              evalMetrics={result.evaluation_metrics}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <EvaluationGallery isOpen={isEvalOpen} onClose={() => setIsEvalOpen(false)} />
      <JsonViewerModal data={result} isOpen={isJsonOpen} onClose={() => setIsJsonOpen(false)} />

      {/* Footer */}
      <footer className="w-full border-t border-white/[0.05] py-4 bg-[#090e1a]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between text-[11px] text-slate-600">
          <span>Social Media Content Analyzer</span>
          <span className="mono">LightGBM · Hybrid RAG · Gemini 2.5 Flash</span>
        </div>
      </footer>
    </div>
  );
}
