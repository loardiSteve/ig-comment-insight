import Papa from 'papaparse';
import type { CsvParsedData } from '../types';

const EXACT_COMMENT_HEADERS = [
  'comment',
  'comment_text',
  'text',
  'content',
  'komentar',
  'isi_komentar',
  'teks_komentar',
  'message',
  'body',
  'comments',
  'isi',
  'teks',
];

const PARTIAL_COMMENT_KEYWORDS = ['comment', 'komentar', 'text', 'content', 'message', 'body'];

const EXCLUDED_HEADER_KEYWORDS = [
  'id',
  'count',
  'date',
  'time',
  'timestamp',
  'url',
  'link',
  'like',
  'user',
  'author',
  'owner',
  'avatar',
  'pic',
  'photo',
  'status',
  'parent',
  'reply_count',
];

function normalizeHeader(header: string): string {
  return header
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Automatically detects the most likely comment text column from CSV headers.
 * Returns null if no confident match is found so the user can select manually.
 */
export function detectCommentColumn(headers: string[]): string | null {
  if (!headers || headers.length === 0) return null;

  // Tier 1: Exact match against common comment column names in priority order
  for (const candidate of EXACT_COMMENT_HEADERS) {
    const found = headers.find((h) => normalizeHeader(h) === candidate);
    if (found) return found;
  }

  // Tier 2: Partial keyword match while avoiding metadata columns (like comment_id, comment_count)
  for (const header of headers) {
    const norm = normalizeHeader(header);
    const hasKeyword = PARTIAL_COMMENT_KEYWORDS.some((kw) => norm.includes(kw));
    const hasExcluded = EXCLUDED_HEADER_KEYWORDS.some(
      (ex) => norm === ex || norm.endsWith(`_${ex}`) || norm.startsWith(`${ex}_`)
    );
    if (hasKeyword && !hasExcluded) {
      return header;
    }
  }

  return null;
}

/**
 * Parses an uploaded CSV File using PapaParse.
 * Handles both standard header CSVs and single-column / headerless fallback.
 */
export function parseCsvFile(file: File): Promise<CsvParsedData> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
      complete: (results) => {
        const headers = (results.meta.fields ?? []).filter((h) => h.length > 0);
        const rows = results.data ?? [];

        if (headers.length === 0 || rows.length === 0) {
          reject(
            new Error(
              'File CSV kosong atau format kolom tidak terbaca. Pastikan file CSV memiliki baris judul kolom dan data komentar.'
            )
          );
          return;
        }

        const detectedColumn = detectCommentColumn(headers);

        resolve({
          fileName: file.name,
          headers,
          rows,
          detectedColumn,
        });
      },
      error: (err) => {
        reject(new Error(`Gagal membaca file CSV: ${err.message}`));
      },
    });
  });
}

/**
 * Extracts raw comments string array from parsed CSV rows for a given column name.
 */
export function extractCommentsFromCsv(
  rows: Record<string, string>[],
  columnName: string
): string[] {
  if (!columnName) return [];
  return rows.map((row) => (row[columnName] != null ? String(row[columnName]) : ''));
}
