'use client';

import React from 'react';
import { BarChart3, FileCode, Activity } from 'lucide-react';

interface HeaderProps {
  backendStatus: { status: string; champion_model_loaded: boolean; fallback_model_loaded: boolean };
  onOpenEvalGallery: () => void;
  onOpenJsonModal: () => void;
  hasData: boolean;
  runtimeMs?: number | null;
}

export const Header: React.FC<HeaderProps> = ({
  backendStatus,
  onOpenEvalGallery,
  onOpenJsonModal,
  hasData,
  runtimeMs,
}) => {
  const isOnline = backendStatus.status === 'healthy';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#090e1a]/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">

        {/* Branding */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="h-7 w-7 rounded-md bg-slate-800 border border-white/10 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <span className="font-semibold text-sm text-slate-100 tracking-tight">
            Social Media Content Analyzer
          </span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Runtime badge */}
          {runtimeMs != null && (
            <div className="hidden sm:flex items-center px-2.5 py-1 rounded-md bg-surface border border-white/[0.06] mono text-slate-400">
              {runtimeMs}ms
            </div>
          )}

          {/* Status pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-white/[0.06]">
            <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
              {isOnline ? 'API Online' : 'Connecting'}
            </span>
          </div>

          {/* Diagnostics */}
          <button
            onClick={onOpenEvalGallery}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/[0.06] text-xs text-slate-300 transition-colors font-medium"
          >
            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Diagnostics</span>
          </button>

          {/* JSON Trace */}
          {hasData && (
            <button
              onClick={onOpenJsonModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/[0.06] text-xs text-slate-300 transition-colors font-medium"
            >
              <FileCode className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">JSON Trace</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
