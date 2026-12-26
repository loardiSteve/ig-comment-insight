import { History, KeyRound, MessageSquareText } from 'lucide-react';

interface HeaderProps {
  hasApiKey: boolean;
  historyCount: number;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
}

export function Header({
  hasApiKey,
  historyCount,
  onOpenSettings,
  onOpenHistory,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                IG Comment Insight
              </h1>
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
                MVP
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              Ubah komentar audiens Instagram menjadi ide konten baru
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {/* History Button */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm cursor-pointer"
          >
            <History className="h-4 w-4 text-slate-500" />
            <span>Riwayat</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                {historyCount}
              </span>
            )}
          </button>

          {/* API Key Status & Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium shadow-2xs transition sm:text-sm cursor-pointer ${
              hasApiKey
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/80'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                hasApiKey ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
            />
            <KeyRound className="h-3.5 w-3.5 opacity-80" />
            <span className="hidden sm:inline">
              {hasApiKey ? 'API Key Terpasang' : 'API Key Belum Diatur'}
            </span>
            <span className="sm:hidden">{hasApiKey ? 'API Aktif' : 'Atur API'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
