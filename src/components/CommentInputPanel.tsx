import {
  ClipboardPaste,
  FileSpreadsheet,
  FlaskConical,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { GEMINI_MODEL_LABEL, MAX_ANALYZED_COMMENTS } from '../constants/geminiConfig';
import type { CommentInputController } from '../hooks/useCommentInput';
import type { InputMode } from '../types';
import { CleaningSummaryBanner } from './input/CleaningSummaryBanner';
import { CsvUploader } from './input/CsvUploader';

interface CommentInputPanelProps {
  input: CommentInputController;
  isAnalyzing: boolean;
  hasApiKey: boolean;
  onOpenSettings: () => void;
  onAnalyze: () => void;
  onClearError: () => void;
}

const INPUT_TABS: Array<{ mode: InputMode; label: string; icon: typeof FileSpreadsheet }> = [
  { mode: 'csv', label: 'Upload CSV', icon: FileSpreadsheet },
  { mode: 'paste', label: 'Paste Manual', icon: ClipboardPaste },
];

export function CommentInputPanel({
  input,
  isAnalyzing,
  hasApiKey,
  onOpenSettings,
  onAnalyze,
  onClearError,
}: CommentInputPanelProps) {
  const { stats } = input.cleaningOutcome;
  const targetCount = Math.min(stats.cleanCount, MAX_ANALYZED_COMMENTS);

  const handleLoadSample = () => {
    input.loadSample();
    onClearError();
  };

  const handleResetAll = () => {
    input.clearAll();
    onClearError();
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
      {/* Header + Quick Sample / Reset Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Input Komentar Instagram</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Unggah file CSV dari IG Comment Exporter atau tempel komentar secara manual.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-medium text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100/70 disabled:opacity-50 cursor-pointer"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Coba Data Contoh</span>
          </button>

          {input.hasAnyInput && (
            <button
              type="button"
              onClick={handleResetAll}
              disabled={isAnalyzing}
              title="Kosongkan input"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Post Topic */}
      <div className="mt-5">
        <label htmlFor="post-topic-input" className="block text-xs font-medium text-slate-700">
          Nama / Topik Postingan{' '}
          <span className="font-normal text-slate-400">(Opsional — untuk label riwayat)</span>
        </label>
        <input
          id="post-topic-input"
          type="text"
          value={input.topic}
          onChange={(e) => input.setTopic(e.target.value)}
          disabled={isAnalyzing}
          placeholder="Contoh: Reels Tips Editing CapCut untuk Pemula"
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
        />
      </div>

      {/* Segmented Mode Tabs */}
      <div className="mt-5">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
          {INPUT_TABS.map(({ mode, label, icon: TabIcon }) => (
            <button
              key={mode}
              type="button"
              onClick={() => input.setMode(mode)}
              disabled={isAnalyzing}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition sm:text-sm cursor-pointer ${
                input.mode === mode
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <TabIcon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Active Tab View */}
        <div className="mt-4">
          {input.mode === 'csv' ? (
            <CsvUploader
              csvData={input.csvData}
              selectedColumn={input.selectedColumn}
              csvError={input.csvError}
              disabled={isAnalyzing}
              onFileSelect={input.selectCsvFile}
              onColumnChange={input.setSelectedColumn}
              onReset={input.resetCsv}
            />
          ) : (
            <div>
              <textarea
                rows={7}
                value={input.pastedText}
                onChange={(e) => input.setPastedText(e.target.value)}
                disabled={isAnalyzing}
                placeholder={
                  'Tempel banyak komentar Instagram di sini (satu komentar per baris)...\n\nContoh:\nKak kalau rekam di kamar lampunya satu mending beli ringlight atau softbox?\nBahas cara setting kamera HP Android biar nggak patah-patah dong kak!'
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Pisahkan setiap komentar dengan baris baru (Enter). Komentar spam, emoji saja, dan
                mention akun akan disaring otomatis.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Spam Cleaning Summary */}
      <CleaningSummaryBanner outcome={input.cleaningOutcome} />

      {/* Action Footer */}
      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-slate-500">
          {!hasApiKey ? (
            <span>
              API Key belum dipasang.{' '}
              <button
                type="button"
                onClick={onOpenSettings}
                className="font-medium text-indigo-600 underline hover:text-indigo-700 cursor-pointer"
              >
                Pasang Gemini API Key
              </button>{' '}
              sebelum memulai analisis.
            </span>
          ) : (
            <span>
              Menggunakan {GEMINI_MODEL_LABEL} • Data diproses langsung dari browser Anda.
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing || stats.cleanCount === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menganalisis Komentar...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Analisis {targetCount > 0 ? `${targetCount} Komentar` : 'Komentar'}</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
