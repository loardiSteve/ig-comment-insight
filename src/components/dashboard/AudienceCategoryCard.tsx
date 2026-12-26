import type { LucideIcon } from 'lucide-react';
import { formatCategoryCopyText } from '../../utils/formatters';
import { CopyButton } from '../CopyButton';

export interface AudienceCategoryConfig {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
  icon: LucideIcon;
  iconBgClass: string;
  bulletColorClass: string;
}

interface AudienceCategoryCardProps {
  category: AudienceCategoryConfig;
}

export function AudienceCategoryCard({ category }: AudienceCategoryCardProps) {
  const { title, subtitle, items, icon: Icon, iconBgClass, bulletColorClass } = category;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${iconBgClass}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <CopyButton text={formatCategoryCopyText(title, items)} label="Salin" />
      </div>

      <div className="mt-5 flex-1">
        {items.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500 italic">
            Tidak ditemukan poin spesifik pada kategori ini dari daftar komentar.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
              >
                <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${bulletColorClass}`} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
