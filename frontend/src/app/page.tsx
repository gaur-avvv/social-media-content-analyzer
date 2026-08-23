'use client';

import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { Header } from '../components/Header';
import { ClipboardUploader } from '../components/ClipboardUploader';
import { PredictiveTelemetry } from '../components/PredictiveTelemetry';
import { PrescriptiveInsights } from '../components/PrescriptiveInsights';
import { RetrievalTraceView } from '../components/RetrievalTraceView';
import { EvaluationGallery } from '../components/EvaluationGallery';
import { JsonViewerModal } from '../components/JsonViewerModal';
import { 
  analyzePayload, 
  checkBackendHealth, 
  AnalysisResponse 
} from '../lib/api';

export default function Home() {
  const [backendStatus, setBackendStatus] = useState<{
    status: string;
    champion_model_loaded: boolean;
    fallback_model_loaded: boolean;
  }>({
    status: 'checking',
    champion_model_loaded: false,
    fallback_model_loaded: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Modals
  const [isEvalOpen, setIsEvalOpen] = useState(false);
  const [isJsonOpen, setIsJsonOpen] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      const res = await checkBackendHealth();
      setBackendStatus(res);
    };
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRunAnalysis = async (payload: {
    files: File[];
    text: string;
    hour: number;
    dayOfWeek: number;
  }) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await analyzePayload(payload);
      setAnalysisResult(data);
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.message || 'Analysis failed. Please verify API service connectivity.';
      setErrorMessage(detail);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <Header
        backendStatus={backendStatus}
        onOpenEvalGallery={() => setIsEvalOpen(true)}
        onOpenJsonModal={() => setIsJsonOpen(true)}
        hasData={!!analysisResult}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-slate-100 tracking-tight">
            Social Media Content Analyzer
          </h1>
          <p className="text-xs text-slate-400">
            Predict engagement rates and generate copy improvements using LightGBM and Gemini 2.5 Flash.
          </p>
        </div>

        {/* Ingestion Section */}
        <section>
          <ClipboardUploader onAnalyze={handleRunAnalysis} isLoading={isLoading} />
        </section>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-rose-400 hover:text-rose-200 text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Telemetry and Insights Workspace */}
        {analysisResult && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PredictiveTelemetry
                mlOutput={analysisResult.ml_engine_output}
                ingestion={analysisResult.ingestion_metadata}
              />
              <PrescriptiveInsights
                prescriptions={analysisResult.prescriptive_ai_output}
              />
            </div>

            <div>
              <RetrievalTraceView
                ragTrace={analysisResult.rag_retrieval_trace}
                evalMetrics={analysisResult.evaluation_metrics}
              />
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <EvaluationGallery
        isOpen={isEvalOpen}
        onClose={() => setIsEvalOpen(false)}
      />

      <JsonViewerModal
        data={analysisResult}
        isOpen={isJsonOpen}
        onClose={() => setIsJsonOpen(false)}
      />

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/60 py-4 text-center text-xs text-slate-500 bg-[#0b0f17] mt-auto">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between text-[11px]">
          <span>Social Media Content Analyzer</span>
          <span className="font-mono text-slate-500">LightGBM • Hybrid RAG • Gemini 2.5 Flash</span>
        </div>
      </footer>
    </div>
  );
}
