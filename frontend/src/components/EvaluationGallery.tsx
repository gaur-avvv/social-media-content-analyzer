'use client';

import React, { useState } from 'react';
import { 
  X, 
  BarChart3, 
  Maximize2, 
  CheckCircle2,
  Info
} from 'lucide-react';
import { getAssetUrl } from '../lib/api';

interface EvaluationGalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

const EVALUATION_MATRICES = [
  {
    id: 'eda_platform',
    title: '1. Pre-Training EDA: Platform Engagement Distribution',
    filename: 'eda_platform_distribution.png',
    category: 'Pre-Training EDA',
    description: 'Exploratory boxplot distribution of engagement rates segmented across platforms (Twitter, Instagram, LinkedIn, Reddit, YouTube).'
  },
  {
    id: 'eda_temporal',
    title: '2. Pre-Training EDA: Temporal Dynamics (Hour & Day)',
    filename: 'eda_temporal_dynamics.png',
    category: 'Pre-Training EDA',
    description: 'Mean engagement rate curve across the 24-hour cycle and day-of-week distribution.'
  },
  {
    id: 'eda_sentiment',
    title: '3. Pre-Training EDA: Sentiment vs. Toxicity vs. Engagement',
    filename: 'eda_sentiment_toxicity_density.png',
    category: 'Pre-Training EDA',
    description: 'Scatter density mapping sentiment polarity and toxicity score interaction against engagement lift.'
  },
  {
    id: 'eda_features',
    title: '4. Pre-Training EDA: Content & Interaction Feature Distributions',
    filename: 'eda_feature_distributions.png',
    category: 'Pre-Training EDA',
    description: 'Histograms with KDE distributions for character count, word count, log-likes, and target engagement rate.'
  },
  {
    id: 'eda_correlation',
    title: '5. Feature Inter-Correlation Matrix',
    filename: 'eda_correlation_matrix.png',
    category: 'Exploratory Analysis',
    description: 'Collinearity diagnostics mapping temporal lags, rolling statistics, interaction terms, and target engagement rates.'
  },
  {
    id: 'time_series_split',
    title: '6. TimeSeriesSplit: Expanding Window Protocol (Zero Leakage)',
    filename: 'time_series_split.png',
    category: 'Validation Protocol',
    description: 'Enforces strict temporal forward-chaining across 5 expanding folds to eliminate lookahead leakage.'
  },
  {
    id: 'shap_summary',
    title: '7. Global TreeSHAP Attribution Analysis',
    filename: 'shap_feature_importance.png',
    category: 'Model Interpretability',
    description: 'Additive Shapley values quantifying the directional marginal contribution of engineered features.'
  },
  {
    id: 'cv_metrics',
    title: '8. 5-Fold Cross-Validation Performance Benchmark',
    filename: 'cv_metrics_comparison.png',
    category: 'Model Evaluation',
    description: 'Fold-by-fold RMSE, MAE, and R² scores demonstrating low generalization variance across temporal splits.'
  },
  {
    id: 'residuals',
    title: '9. Residual Error Distribution & Homoscedasticity',
    filename: 'residuals_vs_predicted.png',
    category: 'Error Diagnostics',
    description: 'Residual error distribution verifying unbiased model calibration and normality of errors.'
  },
  {
    id: 'ragas_radar',
    title: '10. RAGAS Multi-Metric Evaluation Benchmark',
    filename: 'ragas_metrics_radar.png',
    category: 'RAG Quality Assurance',
    description: 'Faithfulness, Answer Relevance, Context Precision, and Context Recall benchmarking with threshold >= 0.90.'
  }
];

export const EvaluationGallery: React.FC<EvaluationGalleryProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedAsset, setSelectedAsset] = useState<typeof EVALUATION_MATRICES[0] | null>(EVALUATION_MATRICES[0]);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="card w-full max-w-6xl max-h-[90vh] rounded-2xl border border-slate-700 flex flex-col overflow-hidden shadow-2xl bg-[#090e1a]">
        {/* Modal Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-slate-800 border border-white/[0.08] flex items-center justify-center text-cyan-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Data Visualizations & Diagnostics Gallery</h3>
              <p className="text-xs text-slate-400">Pre-Training EDA, Time-Series CV, TreeSHAP, Residuals and RAGAS Benchmarks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Selector */}
          <div className="lg:col-span-4 space-y-1.5 overflow-y-auto max-h-[60vh] pr-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Available Visualizations ({EVALUATION_MATRICES.length})
            </span>
            {EVALUATION_MATRICES.map((matrix) => {
              const isSelected = selectedAsset?.id === matrix.id;
              return (
                <button
                  key={matrix.id}
                  onClick={() => setSelectedAsset(matrix)}
                  className={`w-full text-left p-2.5 rounded-xl border transition flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-sky-950/40 border-sky-500/50 text-sky-200 shadow-sm'
                      : 'bg-slate-900/40 border-white/[0.06] hover:bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <div className={`h-4 w-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'bg-sky-900 text-sky-300' : 'bg-slate-800 text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-medium block truncate">{matrix.title}</span>
                    <span className="mono text-[10px] text-slate-500 block">{matrix.category}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Preview Pane */}
          <div className="lg:col-span-8 flex flex-col space-y-3">
            {selectedAsset && (
              <div className="p-4 rounded-xl bg-slate-950/80 border border-white/[0.08] flex-1 flex flex-col">
                <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.06] mb-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-100">{selectedAsset.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{selectedAsset.description}</p>
                  </div>
                  <button
                    onClick={() => setLightboxImg(getAssetUrl(selectedAsset.filename))}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-white/[0.08] transition shrink-0"
                  >
                    <Maximize2 className="w-3 h-3 text-sky-400" />
                    <span>Enlarge</span>
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center bg-slate-900/40 rounded-xl p-3 border border-white/[0.06] min-h-[360px]">
                  <img
                    src={getAssetUrl(selectedAsset.filename)}
                    alt={selectedAsset.title}
                    className="max-h-[420px] w-auto object-contain rounded-lg shadow-sm cursor-pointer hover:opacity-95 transition"
                    onClick={() => setLightboxImg(getAssetUrl(selectedAsset.filename))}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes('/api/v1/assets/')) {
                        target.src = `/api/v1/assets/${selectedAsset.filename}`;
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-white/[0.08] bg-slate-950/70 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-[11px]">
            <Info className="w-3.5 h-3.5 text-sky-400" />
            Pre-training EDA distributions and causal expanding-window cross-validation verified.
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs font-medium"
          >
            Close
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-60 bg-black/95 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxImg(null)}
        >
          <img src={lightboxImg} alt="Enlarged visualization" className="max-w-full max-h-full object-contain rounded-lg" />
          <button
            className="absolute top-4 right-4 p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700"
            onClick={() => setLightboxImg(null)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
