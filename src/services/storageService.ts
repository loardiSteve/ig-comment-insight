import { MAX_HISTORY_ITEMS } from '../constants/geminiConfig';
import type { ResearchHistoryItem } from '../types';

const STORAGE_KEYS = {
  API_KEY: 'ig_comment_insight_gemini_api_key',
  HISTORY: 'ig_comment_insight_research_history',
} as const;

export function getStoredApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.API_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function saveStoredApiKey(apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      localStorage.removeItem(STORAGE_KEYS.API_KEY);
    } else {
      localStorage.setItem(STORAGE_KEYS.API_KEY, trimmed);
    }
  } catch (error) {
    console.error('Gagal menyimpan API Key ke localStorage:', error);
  }
}

export function clearStoredApiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
  } catch (error) {
    console.error('Gagal menghapus API Key dari localStorage:', error);
  }
}

export function getStoredHistory(): ResearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ResearchHistoryItem[]) : [];
  } catch {
    return [];
  }
}

function writeHistory(items: ResearchHistoryItem[]): ResearchHistoryItem[] {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(items));
    return items;
  } catch (error) {
    console.error('Gagal memperbarui riwayat di localStorage:', error);
    return getStoredHistory();
  }
}

export function saveHistoryItem(item: ResearchHistoryItem): ResearchHistoryItem[] {
  const updated = [item, ...getStoredHistory()].slice(0, MAX_HISTORY_ITEMS);
  return writeHistory(updated);
}

export function deleteHistoryItem(id: string): ResearchHistoryItem[] {
  const updated = getStoredHistory().filter((item) => item.id !== id);
  return writeHistory(updated);
}

export function clearAllHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (error) {
    console.error('Gagal mengosongkan riwayat dari localStorage:', error);
  }
}
