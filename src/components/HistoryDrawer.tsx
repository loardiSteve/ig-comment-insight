import { Calendar, ClipboardPaste, Clock, FileSpreadsheet, Trash2, X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import type { ResearchHistoryItem } from '../types';
import { formatIndonesianDate } from '../utils/formatters';

interface HistoryDrawerProps {
  isOpen: boolean;
  history: ResearchHistoryItem[];
  activeId: string | null;
  onClose: () => void;
  onSelect: (item: ResearchHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  isOpen,
  history,
  activeId,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Riwayat Riset Komentar"
    >
      <div className="flex-1" onClick={onClose} />

      <aside className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Riwayat Riset</h2>
            <p className="text-xs text-slate-500">
              Tersimpan otomatis di browser ({history.length} sesi)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Tutup Riwayat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {history.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
              <Clock className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">Belum ada riwayat riset</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Setiap analisis komentar yang selesai akan otomatis tersimpan di sini.
              </p>
            </div>
          ) : (
            history.map((item) => {
              const isActive = item.id === activeId;
              const SourceIcon = item.sourceMode === 'csv' ? FileSpreadsheet : ClipboardPaste;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className={`group relative rounded-xl border p-4 transition cursor-pointer ${
                    isActive
                      ? 'border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {isActive && (
                          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        )}
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          {item.topic || 'Postingan Tanpa Judul'}
                        </h3>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatIndonesianDate(item.createdAt) ?? item.createdAt}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <SourceIcon className="h-3.5 w-3.5 text-slate-400" />
                          {item.analyzedCount} komentar
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {item.result.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      title="Hapus riwayat ini"
                      className="rounded-lg p-1.5 text-slate-400 opacity-80 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-3.5">
            <button
              type="button"
              onClick={onClearAll}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Semua Riwayat</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
