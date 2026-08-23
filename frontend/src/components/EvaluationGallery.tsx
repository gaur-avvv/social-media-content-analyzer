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
    id: 'time_series_split',
    title: '1. TimeSeriesSplit: Expanding Window Protocol (Zero Leakage)',
    filename: 'time_series_split.png',
    category: 'Validation Protocol',
    description: 'Enforces strict temporal forward-chaining across 5 expanding folds to eliminate lookahead leakage.'
  },
  {
    id: 'eda_correlation',
    title: '2. Feature Inter-Correlation Matrix',
    filename: 'eda_correlation_matrix.png',
    category: 'Exploratory Analysis',
    description: 'Collinearity diagnostics mapping temporal lags, rolling statistics, interaction terms, and target engagement rates.'
  },
  {
    id: 'shap_summary',
    title: '3. Global TreeSHAP Attribution Analysis',
    filename: 'shap_feature_importance.png',
    category: 'Model Interpretability',
    description: 'Additive Shapley values quantifying the directional marginal contribution of all 26 features.'
  },
  {
    id: 'cv_metrics',
    title: '4. 5-Fold Cross-Validation Performance Benchmark',
    filename: 'cv_metrics_comparison.png',
    category: 'Model Evaluation',
    description: 'Fold-by-fold RMSE, MAE, and R² scores demonstrating low generalization variance across temporal splits.'
  },
  {
    id: 'residuals',
    title: '5. Residual Error Distribution & Homoscedasticity',
    filename: 'residuals_vs_predicted.png',
    category: 'Error Diagnostics',
    description: 'Residual error distribution verifying unbiased model calibration and normality of errors.'
  },
  {
    id: 'ragas_radar',
    title: '6. RAGAS Multi-Metric Evaluation Benchmark',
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
      <div className="glass-panel w-full max-w-6xl max-h-[90vh] rounded-2xl border border-slate-700 flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Model and RAG Evaluation Gallery</h3>
              <p className="text-xs text-slate-400">Diagnostic matrices: Time-Series CV, TreeSHAP, Residuals and RAGAS Benchmarks</p>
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
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Selector */}
          <div className="lg:col-span-4 space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Available Matrices ({EVALUATION_MATRICES.length})
            </span>
            {EVALUATION_MATRICES.map((matrix) => {
              const isSelected = selectedAsset?.id === matrix.id;
              return (
                <button
                  key={matrix.id}
                  onClick={() => setSelectedAsset(matrix)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200 shadow-sm'
                      : 'bg-slate-900/40 border-slate-800 hover:bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <div className={`h-5 w-5 rounded flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'bg-cyan-900 text-cyan-300' : 'bg-slate-800 text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold block">{matrix.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{matrix.category}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Preview Pane */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            {selectedAsset && (
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex-1 flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-100">{selectedAsset.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{selectedAsset.description}</p>
                  </div>
                  <button
                    onClick={() => setLightboxImg(getAssetUrl(selectedAsset.filename))}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
                  >
                    <Maximize2 className="w-3 h-3 text-cyan-400" />
                    <span>Enlarge</span>
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center bg-slate-900/40 rounded-xl p-3 border border-slate-800 min-h-[350px]">
                  <img
                    src={getAssetUrl(selectedAsset.filename)}
                    alt={selectedAsset.title}
                    className="max-h-[420px] w-auto object-contain rounded-lg shadow-sm cursor-pointer hover:opacity-95 transition"
                    onClick={() => setLightboxImg(getAssetUrl(selectedAsset.filename))}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-cyan-400" />
            Causal expanding-window cross-validation protocol verified.
          </span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs font-medium"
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
