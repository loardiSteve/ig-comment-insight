import { useCallback, useState } from 'react';
import { MAX_ANALYZED_COMMENTS } from '../constants/geminiConfig';
import { analyzeCommentsWithGemini } from '../services/geminiService';
import type {
  ActiveAnalysisSession,
  CleaningOutcome,
  InputMode,
  ResearchHistoryItem,
} from '../types';

function createSessionId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `res_${Date.now()}`;
}

export function useCommentAnalysis(onHistorySaved: (item: ResearchHistoryItem) => void) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveAnalysisSession | null>(null);

  const clearError = useCallback(() => {
    setAnalysisError(null);
  }, []);

  const runAnalysis = useCallback(
    async (params: {
      apiKey: string;
      topic: string;
      sourceMode: InputMode;
      cleaningOutcome: CleaningOutcome;
      onMissingApiKey: () => void;
    }): Promise<boolean> => {
      const { apiKey, topic, sourceMode, cleaningOutcome, onMissingApiKey } = params;

      if (!apiKey.trim()) {
        onMissingApiKey();
        setAnalysisError(
          'Silakan masukkan Gemini API Key Anda terlebih dahulu agar AI dapat memproses komentar.'
        );
        return false;
      }

      if (cleaningOutcome.cleanComments.length === 0) {
        return false;
      }

      const commentsToSend = cleaningOutcome.cleanComments.slice(0, MAX_ANALYZED_COMMENTS);
      setIsAnalyzing(true);
      setAnalysisError(null);

      try {
        const result = await analyzeCommentsWithGemini({
          apiKey,
          comments: commentsToSend,
          topic,
        });

        const createdAt = new Date().toISOString();
        const historyItem: ResearchHistoryItem = {
          id: createSessionId(),
          topic,
          createdAt,
          rawCount: cleaningOutcome.stats.totalRead,
          cleanCount: cleaningOutcome.stats.cleanCount,
          analyzedCount: commentsToSend.length,
          sourceMode,
          result,
        };

        onHistorySaved(historyItem);
        setActiveSession({
          id: historyItem.id,
          topic,
          createdAt,
          analyzedCount: commentsToSend.length,
          result,
        });
        return true;
      } catch (err) {
        setAnalysisError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan tak terduga saat menganalisis komentar.'
        );
        return false;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [onHistorySaved]
  );

  const loadFromHistory = useCallback((item: ResearchHistoryItem) => {
    setAnalysisError(null);
    setActiveSession({
      id: item.id,
      topic: item.topic,
      createdAt: item.createdAt,
      analyzedCount: item.analyzedCount,
      result: item.result,
    });
  }, []);

  const clearActiveIfMatches = useCallback((deletedId: string) => {
    setActiveSession((prev) => (prev?.id === deletedId ? null : prev));
  }, []);

  return {
    isAnalyzing,
    analysisError,
    activeSession,
    clearError,
    runAnalysis,
    loadFromHistory,
    clearActiveIfMatches,
  };
}
