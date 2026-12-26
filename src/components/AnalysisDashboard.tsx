import {
  AlertCircle,
  Calendar,
  HelpCircle,
  Lightbulb,
  MessageSquarePlus,
  Sparkles,
} from 'lucide-react';
import type { ActiveAnalysisSession } from '../types';
import {
  formatAllIdeasCopyText,
  formatFullReportCopyText,
  formatIndonesianDate,
} from '../utils/formatters';
import { CopyButton } from './CopyButton';
import {
  AudienceCategoryCard,
  type AudienceCategoryConfig,
} from './dashboard/AudienceCategoryCard';
import { ContentIdeaCard } from './dashboard/ContentIdeaCard';
import {
  DashboardErrorState,
  DashboardLoadingState,
} from './dashboard/DashboardStatusState';

interface AnalysisDashboardProps {
  session: ActiveAnalysisSession | null;
  pendingCount: number;
  isLoading: boolean;
  error: string | null;
  onOpenSettings: () => void;
}

export function AnalysisDashboard({
  session,
  pendingCount,
  isLoading,
  error,
  onOpenSettings,
}: AnalysisDashboardProps) {
  if (error) {
    return <DashboardErrorState error={error} onOpenSettings={onOpenSettings} />;
  }

  if (isLoading) {
    return <DashboardLoadingState analyzedCount={pendingCount} />;
  }

  if (!session) {
    return null;
  }

  const { result, topic, createdAt, analyzedCount } = session;
  const formattedDate = formatIndonesianDate(createdAt);

  const categories: AudienceCategoryConfig[] = [
    {
      id: 'questions',
      title: 'Pertanyaan Penonton',
      subtitle: 'Hal yang paling sering ditanyakan',
      items: result.questions,
      icon: HelpCircle,
      iconBgClass: 'bg-sky-50 text-sky-600 ring-sky-100',
      bulletColorClass: 'bg-sky-500',
    },
    {
      id: 'painPoints',
      title: 'Keluhan / Masalah',
      subtitle: 'Hambatan nyata yang dialami audiens',
      items: result.painPoints,
      icon: AlertCircle,
      iconBgClass: 'bg-amber-50 text-amber-600 ring-amber-100',
      bulletColorClass: 'bg-amber-500',
    },
    {
      id: 'requests',
      title: 'Permintaan Topik',
      subtitle: 'Pembahasan yang diminta penonton',
      items: result.requests,
      icon: MessageSquarePlus,
      iconBgClass: 'bg-teal-50 text-teal-600 ring-teal-100',
      bulletColorClass: 'bg-teal-500',
    },
  ];

  const isOddIdeaCount = result.contentIdeas.length % 2 === 1;

  return (
    <section className="space-y-7">
      {/* Top Metadata & Full Report Copy */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {topic || 'Hasil Analisis Komentar'}
            </h2>
            <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {analyzedCount} komentar dianalisis
            </span>
          </div>
          {formattedDate && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Disimpan pada {formattedDate}</span>
            </p>
          )}
        </div>

        <CopyButton
          text={formatFullReportCopyText(topic, result, analyzedCount)}
          label="Salin Semua Hasil"
          className="self-start sm:self-auto"
        />
      </div>

      {/* 1. Sentiment Summary Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <Sparkles className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">Ringkasan Sentimen Penonton</h3>
          </div>
          <CopyButton text={`Ringkasan Sentimen:\n${result.summary}`} label="Salin" />
        </div>
        <p className="mt-3.5 text-base leading-relaxed text-slate-700">{result.summary}</p>
      </div>

      {/* 2. Three Audience Category Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {categories.map((category) => (
          <AudienceCategoryCard key={category.id} category={category} />
        ))}
      </div>

      {/* 3. Five New Content Ideas */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-2xs">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">Ide Konten Baru</h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {result.contentIdeas.length} Ide
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Rekomendasi judul, kalimat pembuka 3 detik pertama (hook), dan alasan relevansinya
              </p>
            </div>
          </div>

          <CopyButton
            text={formatAllIdeasCopyText(result.contentIdeas)}
            label="Salin Semua Ide"
            className="self-start sm:self-auto"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {result.contentIdeas.map((idea, idx) => (
            <ContentIdeaCard
              key={idx}
              idea={idea}
              index={idx}
              spanFullOnDesktop={isOddIdeaCount && idx === result.contentIdeas.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
