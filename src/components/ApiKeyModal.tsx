import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { GEMINI_MODEL_LABEL } from '../constants/geminiConfig';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface ApiKeyModalProps {
  isOpen: boolean;
  currentApiKey: string;
  onClose: () => void;
  onSave: (apiKey: string) => void;
  onClear: () => void;
}

export function ApiKeyModal({
  isOpen,
  currentApiKey,
  onClose,
  onSave,
  onClear,
}: ApiKeyModalProps) {
  const [inputValue, setInputValue] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);

  useEscapeKey(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setInputValue(currentApiKey);
      setShowKey(false);
    }
  }, [isOpen, currentApiKey]);

  if (!isOpen) return null;

  const isConfigured = currentApiKey.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSave(trimmed);
    onClose();
  };

  const handleRemove = () => {
    onClear();
    setInputValue('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 id="api-key-modal-title" className="text-base font-semibold text-slate-900">
                Pengaturan Gemini API Key
              </h2>
              <p className="text-xs text-slate-500">Model: {GEMINI_MODEL_LABEL}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`mt-4 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
            isConfigured
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
              : 'border-amber-200 bg-amber-50/70 text-amber-800'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2
              className={`h-4 w-4 ${isConfigured ? 'text-emerald-600' : 'text-amber-600'}`}
            />
            <span>
              Status: {isConfigured ? 'API Key sudah terpasang' : 'API Key belum terpasang'}
            </span>
          </div>
          {isConfigured && (
            <span className="font-mono text-[11px] opacity-80">
              ••••••••{currentApiKey.slice(-4)}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="block text-xs font-medium text-slate-700"
            >
              Google Gemini API Key
            </label>
            <div className="relative mt-1.5">
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="AIzaSy..."
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <p>
                API Key Anda disimpan <strong>hanya di browser ini</strong> (
                <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px]">
                  localStorage
                </code>
                ) dan dikirim langsung ke server Google Gemini tanpa perantara backend.
              </p>
            </div>
            <p className="pl-6">
              Belum punya kunci?{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Dapatkan gratis di Google AI Studio
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {isConfigured ? (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-3.5 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100/70 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus Key</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 sm:text-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm cursor-pointer"
              >
                Simpan API Key
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
