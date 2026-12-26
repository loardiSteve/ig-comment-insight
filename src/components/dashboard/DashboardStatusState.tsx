import { AlertCircle, KeyRound, Loader2 } from 'lucide-react';

interface DashboardErrorStateProps {
  error: string;
  onOpenSettings: () => void;
}

export function DashboardErrorState({ error, onOpenSettings }: DashboardErrorStateProps) {
  const isApiKeyRelated =
    error.toLowerCase().includes('api key') || error.toLowerCase().includes('izin akses');

  return (
    <section className="rounded-2xl border border-rose-200 bg-rose-50/60 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-rose-900">Analisis Belum Berhasil</h3>
            <p className="mt-1 text-sm leading-relaxed text-rose-800">{error}</p>
          </div>
        </div>

        {isApiKeyRelated && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 shadow-2xs transition hover:bg-rose-50 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Cek API Key</span>
          </button>
        )}
      </div>
    </section>
  );
}

interface DashboardLoadingStateProps {
  analyzedCount: number;
}

export function DashboardLoadingState({ analyzedCount }: DashboardLoadingStateProps) {
  return (
    <section className="space-y-6" aria-live="polite" aria-busy="true">
      <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Sedang menganalisis {analyzedCount} komentar bersih dengan AI...
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Mengelompokkan pertanyaan, keluhan, permintaan topik, dan menyusun 5 ide konten baru
              dalam Bahasa Indonesia.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6"
          >
            <div className="h-4 w-36 rounded bg-slate-200" />
            <div className="space-y-2.5">
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-5/6 rounded bg-slate-100" />
              <div className="h-3 w-4/6 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
