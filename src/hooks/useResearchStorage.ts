import { useCallback, useState } from 'react';
import type { ResearchHistoryItem } from '../types';
import {
  clearAllHistory,
  clearStoredApiKey,
  deleteHistoryItem,
  getStoredApiKey,
  getStoredHistory,
  saveHistoryItem,
  saveStoredApiKey,
} from '../services/storageService';

export function useResearchStorage() {
  const [apiKey, setApiKey] = useState<string>(() => getStoredApiKey());
  const [history, setHistory] = useState<ResearchHistoryItem[]>(() => getStoredHistory());

  const saveApiKey = useCallback((newKey: string) => {
    const trimmed = newKey.trim();
    saveStoredApiKey(trimmed);
    setApiKey(trimmed);
  }, []);

  const removeApiKey = useCallback(() => {
    clearStoredApiKey();
    setApiKey('');
  }, []);

  const addHistoryItem = useCallback((item: ResearchHistoryItem) => {
    const updated = saveHistoryItem(item);
    setHistory(updated);
  }, []);

  const removeHistoryItem = useCallback((id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  }, []);

  const clearHistory = useCallback(() => {
    clearAllHistory();
    setHistory([]);
  }, []);

  return {
    apiKey,
    hasApiKey: apiKey.length > 0,
    history,
    saveApiKey,
    removeApiKey,
    addHistoryItem,
    removeHistoryItem,
    clearHistory,
  };
}
