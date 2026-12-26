import { useRef, useState } from 'react';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { ApiKeyModal } from './components/ApiKeyModal';
import { CommentInputPanel } from './components/CommentInputPanel';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { MAX_ANALYZED_COMMENTS } from './constants/geminiConfig';
import { useCommentAnalysis } from './hooks/useCommentAnalysis';
import { useCommentInput } from './hooks/useCommentInput';
import { useResearchStorage } from './hooks/useResearchStorage';
import type { ResearchHistoryItem } from './types';

export function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  const storage = useResearchStorage();
  const input = useCommentInput();
  const analysis = useCommentAnalysis(storage.addHistoryItem);

  const scrollToDashboard = (delayMs = 90) => {
    window.setTimeout(() => {
      dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, delayMs);
  };

  const handleSaveApiKey = (newKey: string) => {
    storage.saveApiKey(newKey);
    if (analysis.analysisError?.toLowerCase().includes('api key')) {
      analysis.clearError();
    }
  };

  const handleAnalyze = async () => {
    scrollToDashboard(100);
    await analysis.runAnalysis({
      apiKey: storage.apiKey,
      topic: input.resolvedTopic,
      sourceMode: input.mode,
      cleaningOutcome: input.cleaningOutcome,
      onMissingApiKey: () => setIsSettingsOpen(true),
    });
  };

  const handleSelectHistory = (item: ResearchHistoryItem) => {
    analysis.loadFromHistory(item);
    scrollToDashboard(80);
  };

  const handleDeleteHistory = (id: string) => {
    storage.removeHistoryItem(id);
    analysis.clearActiveIfMatches(id);
  };

  const pendingAnalyzeCount = Math.min(
    input.cleaningOutcome.stats.cleanCount,
    MAX_ANALYZED_COMMENTS
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <Header
        hasApiKey={storage.hasApiKey}
        historyCount={storage.history.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <CommentInputPanel
          input={input}
          isAnalyzing={analysis.isAnalyzing}
          hasApiKey={storage.hasApiKey}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onAnalyze={handleAnalyze}
          onClearError={analysis.clearError}
        />

        <div ref={dashboardRef} className="scroll-mt-20">
          <AnalysisDashboard
            session={analysis.activeSession}
            pendingCount={pendingAnalyzeCount}
            isLoading={analysis.isAnalyzing}
            error={analysis.analysisError}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/60 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>IG Comment Insight — Alat Riset Komentar Instagram untuk Content Creator</p>
          <p>Tanpa backend • Data &amp; riwayat tersimpan lokal di browser Anda</p>
        </div>
      </footer>

      <ApiKeyModal
        isOpen={isSettingsOpen}
        currentApiKey={storage.apiKey}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveApiKey}
        onClear={storage.removeApiKey}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        history={storage.history}
        activeId={analysis.activeSession?.id ?? null}
        onClose={() => setIsHistoryOpen(false)}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
        onClearAll={storage.clearHistory}
      />
    </div>
  );
}

export default App;
