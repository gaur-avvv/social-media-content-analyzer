'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, Trash2, Clock, Calendar, SendHorizontal, ClipboardPaste } from 'lucide-react';

interface ClipboardUploaderProps {
  onAnalyze: (payload: { files: File[]; text: string; hour: number; dayOfWeek: number }) => void;
  isLoading: boolean;
}

const SAMPLE_PRESETS = [
  {
    title: 'Product Launch',
    text: 'Most early-stage software companies spend 6 months in private development only to encounter high initial drop-off.\n\nHere is the 3-step validation methodology deployed to acquire 14,200 qualified waitlist registrations prior to release:\n\n1. Built interactive prototypes and recorded targeted 45-second architectural walkthroughs.\n2. Published analytical breakdowns identifying specific latency bottlenecks in legacy tools.\n3. Extended early production access to the initial 100 enterprise contributors.\n\nWhich stage of product validation introduces the highest operational friction? #SoftwareEngineering #CloudArchitecture #ProductManagement #SaaS',
    hour: 14, dayOfWeek: 2
  },
  {
    title: 'Enterprise Teardown',
    text: 'Why do many Enterprise technical posts fail to generate qualified pipeline interest?\n\nTechnical decision-makers evaluate measurable operational outcomes rather than generic feature announcements.\n\nContrast these two approaches:\n- "Announcing our new distributed caching module."\n- "How query latency was reduced by 84%, decreasing monthly cloud compute expenditure by $32,000."\n\nLead with quantifiable performance deltas. Technical implementation details belong in the body.\n\n#EnterpriseSoftware #CloudOptimization #EngineeringLeadership',
    hour: 11, dayOfWeek: 3
  }
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ClipboardUploader: React.FC<ClipboardUploaderProps> = ({ onAnalyze, isLoading }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [rawText, setRawText] = useState('');
  const [hour, setHour] = useState(14);
  const [dayOfWeek, setDayOfWeek] = useState(2);
  const [notice, setNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const pasted: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          const ts = Date.now();
          pasted.push(new File([blob], `screenshot_${ts}.png`, { type: blob.type }));
        }
      }
    }
    if (pasted.length > 0) {
      setFiles(p => [...p, ...pasted]);
      setNotice(`${pasted.length} image(s) captured from clipboard.`);
      setTimeout(() => setNotice(null), 3000);
      e.preventDefault();
    }
  }, []);

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  const addFiles = (incoming: File[]) => setFiles(p => [...p, ...incoming]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) addFiles(Array.from(e.dataTransfer.files));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.length && !rawText.trim()) return;
    onAnalyze({ files, text: rawText, hour, dayOfWeek });
  };

  const hasPayload = files.length > 0 || rawText.trim().length > 0;
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Content Ingestion</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload PDF / image files, paste a screenshot with{' '}
            <kbd className="px-1 py-0.5 bg-slate-800 border border-white/10 rounded text-[10px] font-mono text-slate-300">Ctrl+V</kbd>,
            or type post text below.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] text-slate-500 mr-1">Sample:</span>
          {SAMPLE_PRESETS.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setRawText(p.text); setHour(p.hour); setDayOfWeek(p.dayOfWeek); }}
              className="text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-white/[0.06] text-slate-300 transition-colors"
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Clipboard Notice */}
      {notice && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-sky-950/40 border border-sky-700/40 text-sky-300 text-xs">
          <ClipboardPaste className="w-3.5 h-3.5 shrink-0" />
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer
            ${isDragging
              ? 'border-sky-500/60 bg-sky-950/20'
              : 'border-white/10 hover:border-white/20 bg-slate-900/20 hover:bg-slate-900/40'
            }`}
        >
          <input
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-1.5 pointer-events-none">
            <UploadCloud className="w-5 h-5 text-slate-500" />
            <p className="text-xs font-medium text-slate-300">
              Drop files here or click to browse
            </p>
            <p className="text-[11px] text-slate-500">
              PDF (digital or OCR), PNG, JPG, WEBP — multiple files supported
            </p>
          </div>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="label">Attached ({files.length})</span>
              <button type="button" onClick={() => setFiles([])} className="text-[11px] text-rose-400 hover:text-rose-300">
                Remove all
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
              {files.map((file, i) => (
                <div key={i} className="card-raised p-2 flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                    {file.name.endsWith('.pdf') ? <FileText className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-200 truncate">{file.name}</p>
                    <p className="mono text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button type="button" onClick={() => setFiles(p => p.filter((_, j) => j !== i))}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors shrink-0">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Text area */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label">Post Copy or Context</label>
            <span className="mono text-slate-500">{rawText.length} chars • {wordCount} words</span>
          </div>
          <textarea
            rows={3}
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            placeholder="Paste post text, caption draft, or supplementary context here..."
            className="w-full card-raised border-0 ring-1 ring-white/[0.06] focus:ring-sky-500/50 focus:outline-none rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 transition-all resize-y"
          />
        </div>

        {/* Temporal parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-900/40 border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-slate-500 shrink-0" />
            <div className="flex-1">
              <div className="label mb-1">Scheduled Hour (UTC)</div>
              <input
                type="range" min="0" max="23" value={hour}
                onChange={e => setHour(+e.target.value)}
                className="w-full accent-sky-500 h-1 rounded cursor-pointer"
              />
            </div>
            <span className="mono text-slate-300 w-10 text-right shrink-0">
              {String(hour).padStart(2, '0')}:00
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <div className="flex-1">
              <div className="label mb-1">Publication Day</div>
              <select
                value={dayOfWeek}
                onChange={e => setDayOfWeek(+e.target.value)}
                className="w-full bg-slate-950 border border-white/[0.06] rounded py-1 px-2 text-slate-200 text-xs focus:outline-none"
              >
                {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!hasPayload || isLoading}
          className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all
            ${!hasPayload || isLoading
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/[0.04]'
              : 'bg-slate-100 hover:bg-white text-slate-950 shadow-sm active:scale-[0.99]'
            }`}
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-800 rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <SendHorizontal className="w-3.5 h-3.5" />
              Analyze Content
            </>
          )}
        </button>
      </form>
    </div>
  );
};
