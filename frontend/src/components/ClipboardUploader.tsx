'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  Clock, 
  Calendar,
  SendHorizontal
} from 'lucide-react';

interface ClipboardUploaderProps {
  onAnalyze: (payload: { files: File[]; text: string; hour: number; dayOfWeek: number }) => void;
  isLoading: boolean;
}

const SAMPLE_PRESETS = [
  {
    title: 'Product Launch Case Study',
    text: 'Most early-stage software companies spend 6 months in private development only to encounter high initial drop-off.\n\nHere is the 3-step validation methodology deployed to acquire 14,200 qualified waitlist registrations prior to release:\n\n1. Built interactive prototypes and recorded targeted 45-second architectural walkthroughs.\n2. Published analytical breakdowns identifying specific latency bottlenecks in legacy tools.\n3. Extended early production access to the initial 100 enterprise contributors.\n\nWhich stage of product validation introduces the highest operational friction? #SoftwareEngineering #CloudArchitecture #ProductManagement #SaaS',
    hour: 14,
    dayOfWeek: 2
  },
  {
    title: 'Enterprise Technical Teardown',
    text: 'Why do many Enterprise technical posts fail to generate qualified pipeline interest?\n\nTechnical decision-makers evaluate measurable operational outcomes rather than generic feature announcements.\n\nContrast these two approaches:\n- "Announcing our new distributed caching module."\n- "How query latency was reduced by 84%, decreasing monthly cloud compute expenditure by $32,000."\n\nLead with quantifiable performance deltas. Technical implementation details belong in the body.\n\n#EnterpriseSoftware #CloudOptimization #EngineeringLeadership',
    hour: 11,
    dayOfWeek: 3
  }
];

export const ClipboardUploader: React.FC<ClipboardUploaderProps> = ({
  onAnalyze,
  isLoading,
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [rawText, setRawText] = useState('');
  const [hour, setHour] = useState(14);
  const [dayOfWeek, setDayOfWeek] = useState(2);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Global Clipboard Paste Listener (Ctrl+V / Cmd+V)
  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        const blob = item.getAsFile();
        if (blob) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const file = new File([blob], `screenshot_${timestamp}.png`, { type: blob.type });
          pastedFiles.push(file);
        }
      }
    }

    if (pastedFiles.length > 0) {
      setFiles((prev) => [...prev, ...pastedFiles]);
      setStatusNotice(`Pasted ${pastedFiles.length} image(s) from clipboard.`);
      setTimeout(() => setStatusNotice(null), 3000);
      e.preventDefault();
    }
  }, []);

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles((prev) => [...prev, ...droppedFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const loadPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setRawText(preset.text);
    setHour(preset.hour);
    setDayOfWeek(preset.dayOfWeek);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 && !rawText.trim()) return;
    onAnalyze({ files, text: rawText, hour, dayOfWeek });
  };

  const hasPayload = files.length > 0 || rawText.trim().length > 0;

  return (
    <div className="clean-card p-5 space-y-4">
      {/* Top Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Document & Post Ingestion</h2>
          <p className="text-xs text-slate-400">
            Upload PDF/Image files, paste screenshots (<kbd className="px-1 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 font-mono text-[10px]">Ctrl+V</kbd>), or type draft copy below.
          </p>
        </div>

        {/* Sample Presets */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-500 font-medium mr-1">Sample:</span>
          {SAMPLE_PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadPreset(p)}
              className="text-[11px] px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition"
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {statusNotice && (
        <div className="p-2.5 rounded bg-sky-950/40 border border-sky-800/40 text-sky-300 text-xs">
          {statusNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Upload Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border border-dashed border-slate-700 hover:border-slate-500 rounded-lg p-5 text-center bg-slate-900/30 hover:bg-slate-900/50 transition cursor-pointer relative"
        >
          <input
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center gap-1.5">
            <UploadCloud className="w-5 h-5 text-slate-400" />
            <span className="text-xs font-medium text-slate-300">
              Drag and drop PDF or Image files here, or click to browse
            </span>
            <span className="text-[11px] text-slate-500">
              PDF (digital or scanned), PNG, JPG, WEBP • Multiple files supported
            </span>
          </div>
        </div>

        {/* Queued Files List */}
        {files.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>Attached Documents ({files.length})</span>
              <button
                type="button"
                onClick={() => setFiles([])}
                className="text-rose-400 hover:text-rose-300 text-[11px]"
              >
                Clear all
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {files.map((file, idx) => {
                const isPdf = file.name.endsWith('.pdf');
                return (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center gap-2 text-xs"
                  >
                    <div className="h-7 w-7 rounded bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      {isPdf ? <FileText className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-200 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Text Area */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-300">
              Post Copy / Supplementary Context
            </label>
            <span className="text-[10px] text-slate-500 font-mono">
              {rawText.length} characters • {rawText.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <textarea
            rows={3}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste your post text or draft copy here..."
            className="w-full rounded-lg bg-slate-950/70 border border-slate-800 focus:border-slate-600 focus:ring-0 p-3 text-xs text-slate-200 placeholder-slate-500 transition resize-y"
          />
        </div>

        {/* Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="block text-[11px] text-slate-400 font-medium">Scheduled Time</label>
              <input
                type="range"
                min="0"
                max="23"
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value))}
                className="w-full accent-slate-400 h-1 bg-slate-700 rounded cursor-pointer"
              />
            </div>
            <span className="font-mono text-slate-300 font-medium w-10 text-right">
              {hour.toString().padStart(2, '0')}:00
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="block text-[11px] text-slate-400 font-medium">Publication Day</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded py-0.5 px-2 text-slate-200 text-xs"
              >
                <option value={0}>Monday</option>
                <option value={1}>Tuesday</option>
                <option value={2}>Wednesday</option>
                <option value={3}>Thursday</option>
                <option value={4}>Friday</option>
                <option value={5}>Saturday</option>
                <option value={6}>Sunday</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={!hasPayload || isLoading}
          className={`w-full py-2.5 px-4 rounded-lg font-medium text-xs flex items-center justify-center gap-2 transition ${
            !hasPayload || isLoading
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              : 'bg-slate-100 hover:bg-white text-slate-950 shadow-sm active:scale-[0.99]'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-900 rounded-full animate-spin" />
              <span>Analyzing content...</span>
            </>
          ) : (
            <>
              <SendHorizontal className="w-3.5 h-3.5" />
              <span>Analyze Content</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
