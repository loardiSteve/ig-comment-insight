import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Filter } from 'lucide-react';
import { MAX_ANALYZED_COMMENTS } from '../../constants/geminiConfig';
import type { CleaningOutcome, CleaningStats } from '../../types';

interface CleaningSummaryBannerProps {
  outcome: CleaningOutcome;
}

function getRemovedBadges(stats: CleaningStats): string[] {
  const entries: Array<{ count: number; label: string }> = [
    { count: stats.removedDuplicate, label: 'duplikat' },
    { count: stats.removedEmojiOrPunct, label: 'hanya emoji/tanda baca' },
    { count: stats.removedMentionOnly, label: 'hanya @mention' },
    { count: stats.removedTooShort, label: '< 3 kata' },
    { count: stats.removedEmpty, label: 'baris kosong' },
  ];

  return entries
    .filter((entry) => entry.count > 0)
    .map((entry) => `${entry.count} ${entry.label}`);
}

export function CleaningSummaryBanner({ outcome }: CleaningSummaryBannerProps) {
  const [showPreview, setShowPreview] = useState(false);
  const { stats, cleanComments } = outcome;

  if (stats.totalRead === 0) return null;

  const totalRemoved = stats.totalRead - stats.cleanCount;
  const removedBadges = getRemovedBadges(stats);

  return (
    <div className="mt-5 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <Filter className="h-4 w-4" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-800">
              <span>{stats.totalRead} komentar dibaca</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              <span className={stats.cleanCount > 0 ? 'text-indigo-600' : 'text-rose-600'}>
                {stats.cleanCount} komentar bersih siap dianalisis
              </span>
            </div>

            {totalRemoved > 0 ? (
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span>Disaring otomatis ({totalRemoved}):</span>
                {removedBadges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md bg-white px-2 py-0.5 text-[11px] text-slate-600 ring-1 ring-slate-200"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-0.5 text-xs text-slate-500">
                Seluruh komentar lolos filter pembersihan spam.
              </p>
            )}
          </div>
        </div>

        {cleanComments.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex items-center gap-1 self-start rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 sm:self-auto cursor-pointer"
          >
            <span>{showPreview ? 'Tutup Preview' : 'Lihat Komentar Bersih'}</span>
            {showPreview ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {stats.cleanCount > MAX_ANALYZED_COMMENTS && (
        <p className="mt-2.5 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-1.5 text-xs text-indigo-700">
          Catatan: Mengambil <strong>{MAX_ANALYZED_COMMENTS} komentar bersih pertama</strong> untuk
          dianalisis AI agar respons tetap cepat dan hemat kuota API.
        </p>
      )}

      {showPreview && cleanComments.length > 0 && (
        <div className="mt-3 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
          <ol className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {cleanComments.slice(0, MAX_ANALYZED_COMMENTS).map((comment, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="w-5 shrink-0 font-mono text-[11px] text-slate-400">
                  {idx + 1}.
                </span>
                <span>{comment}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
