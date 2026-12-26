import type { ContentIdea } from '../../types';
import { formatIdeaCopyText } from '../../utils/formatters';
import { CopyButton } from '../CopyButton';

interface ContentIdeaCardProps {
  idea: ContentIdea;
  index: number;
  spanFullOnDesktop?: boolean;
}

export function ContentIdeaCard({
  idea,
  index,
  spanFullOnDesktop = false,
}: ContentIdeaCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/40 p-5 transition hover:border-slate-300 hover:bg-white ${
        spanFullOnDesktop ? 'lg:col-span-2' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/60">
            Ide #{index + 1}
          </span>
          <CopyButton text={formatIdeaCopyText(idea, index)} label="Salin Ide" />
        </div>

        <h4 className="mt-3.5 text-base font-semibold leading-snug text-slate-900">{idea.title}</h4>

        <div className="mt-3.5 rounded-r-xl border-l-3 border-indigo-500 bg-white px-4 py-3 shadow-2xs ring-1 ring-slate-200/70">
          <p className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
            Hook 3 Detik Pertama
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-slate-800">
            &ldquo;{idea.hook}&rdquo;
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-200/70 pt-3">
        <p className="text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-700">Alasan relevan: </span>
          {idea.reason}
        </p>
      </div>
    </article>
  );
}
