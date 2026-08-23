'use client';

import React from 'react';
import { BarChart3, FileCode } from 'lucide-react';

interface HeaderProps {
  backendStatus: { status: string; champion_model_loaded: boolean; fallback_model_loaded: boolean };
  onOpenEvalGallery: () => void;
  onOpenJsonModal: () => void;
  hasData: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  backendStatus,
  onOpenEvalGallery,
  onOpenJsonModal,
  hasData,
}) => {
  const isOnline = backendStatus.status === 'healthy';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#0b0f17]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Left Branding */}
        <div className="flex items-center gap-3">
          <div className="h-7 w-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200">
            <span className="font-semibold text-xs text-sky-400">SM</span>
          </div>
          <div>
            <span className="font-semibold text-sm text-slate-100 tracking-tight">Social Media Content Analyzer</span>
          </div>
        </div>

        {/* Right Status & Navigation */}
        <div className="flex items-center gap-2.5">
          {/* Status Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px]">
            <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            <span className="text-slate-400 font-medium hidden sm:inline">
              {isOnline ? 'Online' : 'Connecting'}
            </span>
          </div>

          {/* Diagnostic Matrices Button */}
          <button
            onClick={onOpenEvalGallery}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs text-slate-300 transition font-medium"
          >
            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
            <span>Diagnostics</span>
          </button>

          {/* JSON Modal Trigger */}
          {hasData && (
            <button
              onClick={onOpenJsonModal}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs text-slate-300 transition font-medium"
            >
              <FileCode className="w-3.5 h-3.5 text-slate-400" />
              <span>JSON Trace</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
