import axios from 'axios';

// When running in browser and NEXT_PUBLIC_API_URL is unset, default to relative path or localhost
const API_BASE = process.env.NEXT_PUBLIC_API_URL !== undefined
  ? process.env.NEXT_PUBLIC_API_URL
  : (typeof window !== 'undefined' ? '' : 'http://localhost:8000');

export interface DocumentMetadata {
  filename: string;
  file_type: string;
  size_bytes: number;
  page_count: number;
  char_count: number;
  extraction_method: string;
  pages: Array<{
    page_number: number;
    char_count: number;
    method: string;
  }>;
}

export interface IngestionSummary {
  total_files: number;
  total_pages: number;
  total_characters: number;
  documents: DocumentMetadata[];
}

export interface MLEngineOutput {
  model_version: string;
  predicted_engagement_score: number;
  confidence_interval: [number, number];
  shap_attributions: Record<string, number>;
}

export interface ChunkTrace {
  chunk_id: string;
  category: string;
  source: string;
  text: string;
  dense_score: number;
  bm25_score: number;
  rrf_score: number;
  rerank_score: number;
}

export interface RAGTrace {
  retrieval_strategy: string;
  total_candidates: number;
  top_k_fused: number;
  chunks: ChunkTrace[];
}

export interface PrescriptiveAIOutput {
  content_quality_score: number;
  predicted_sentiment_alignment: string;
  optimized_hook: string;
  alternative_variations: string[];
  actionable_recommendations: string[];
  suggested_hashtags: string[];
  emotional_resonance_score: number;
  key_strengths: string[];
}

export interface EvaluationMetrics {
  ragas_faithfulness: number;
  ragas_context_precision: number;
  ragas_context_recall: number;
  ragas_answer_relevance: number;
  ml_cv_rmse_baseline: number;
}

export interface AnalysisResponse {
  trace_id: string;
  runtime_ms: number;
  ingestion_metadata: IngestionSummary;
  extracted_text_preview: string;
  ml_engine_output: MLEngineOutput;
  rag_retrieval_trace: RAGTrace;
  prescriptive_ai_output: PrescriptiveAIOutput;
  evaluation_metrics: EvaluationMetrics;
}

export async function analyzePayload(params: {
  files?: File[];
  text?: string;
  hour?: number;
  dayOfWeek?: number;
}): Promise<AnalysisResponse> {
  const formData = new FormData();
  
  if (params.files && params.files.length > 0) {
    params.files.forEach((file) => {
      formData.append('files', file);
    });
  }
  
  if (params.text) {
    formData.append('text', params.text);
  }
  
  if (params.hour !== undefined) {
    formData.append('hour', params.hour.toString());
  }
  
  if (params.dayOfWeek !== undefined) {
    formData.append('day_of_week', params.dayOfWeek.toString());
  }

  const endpoint = `${API_BASE}/api/v1/analyze`;
  const response = await axios.post<AnalysisResponse>(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 45000,
  });

  return response.data;
}

export async function checkBackendHealth(): Promise<{ status: string; champion_model_loaded: boolean; fallback_model_loaded: boolean }> {
  try {
    const res = await axios.get(`${API_BASE}/api/v1/health`, { timeout: 5000 });
    return res.data;
  } catch {
    return { status: 'offline', champion_model_loaded: false, fallback_model_loaded: false };
  }
}

export function getAssetUrl(assetName: string): string {
  // Static assets are served from Next.js public directory across Vercel CDN and locally
  return `/assets/${assetName}`;
}
