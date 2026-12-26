import type { AnalysisResult, ContentIdea } from '../types';

const ID_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Formats an ISO timestamp string into readable Indonesian date/time (e.g. "26 Des 2026, 23.35").
 */
export function formatIndonesianDate(isoString?: string): string | null {
  if (!isoString) return null;
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return null;
    return ID_DATE_FORMATTER.format(date);
  } catch {
    return null;
  }
}

/**
 * Converts a CSV filename into a clean readable topic label.
 */
export function formatTopicFromFileName(fileName: string): string {
  return fileName.replace(/\.csv$/i, '').replace(/[_-]+/g, ' ').trim();
}

/**
 * Formats a category list into copyable plain text.
 */
export function formatCategoryCopyText(title: string, items: string[]): string {
  if (items.length === 0) {
    return `${title}:\n- (Tidak ada data)`;
  }
  return `${title}:\n${items.map((item, idx) => `${idx + 1}. ${item}`).join('\n')}`;
}

/**
 * Formats a single content idea into copyable plain text.
 */
export function formatIdeaCopyText(idea: ContentIdea, index: number): string {
  return [
    `Ide Konten #${index + 1}: ${idea.title}`,
    `Hook (3 Detik Pertama): "${idea.hook}"`,
    `Alasan: ${idea.reason}`,
  ].join('\n');
}

/**
 * Formats all content ideas into a single copyable block.
 */
export function formatAllIdeasCopyText(ideas: ContentIdea[]): string {
  return ideas.map((idea, idx) => formatIdeaCopyText(idea, idx)).join('\n\n');
}

/**
 * Formats the entire analysis report into structured plain text for clipboard export.
 */
export function formatFullReportCopyText(
  topic: string,
  result: AnalysisResult,
  analyzedCount: number
): string {
  return [
    'HASIL RISET KOMENTAR INSTAGRAM',
    `Topik: ${topic || 'Postingan Tanpa Judul'} (${analyzedCount} komentar bersih)`,
    '',
    'RINGKASAN SENTIMEN:',
    result.summary,
    '',
    formatCategoryCopyText('PERTANYAAN PENONTON', result.questions),
    '',
    formatCategoryCopyText('KELUHAN / MASALAH', result.painPoints),
    '',
    formatCategoryCopyText('PERMINTAAN TOPIK', result.requests),
    '',
    '5 IDE KONTEN BARU:',
    formatAllIdeasCopyText(result.contentIdeas),
  ].join('\n');
}
