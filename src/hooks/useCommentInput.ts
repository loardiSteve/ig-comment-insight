import { useCallback, useMemo, useState } from 'react';
import type { CleaningOutcome, CsvParsedData, InputMode } from '../types';
import { cleanComments, parsePastedComments } from '../utils/commentCleaner';
import { extractCommentsFromCsv, parseCsvFile } from '../utils/csvHelper';
import { formatTopicFromFileName } from '../utils/formatters';
import { SAMPLE_COMMENTS, SAMPLE_TOPIC } from '../utils/sampleData';

export interface CommentInputController {
  mode: InputMode;
  topic: string;
  resolvedTopic: string;
  pastedText: string;
  csvData: CsvParsedData | null;
  selectedColumn: string;
  csvError: string | null;
  hasAnyInput: boolean;
  cleaningOutcome: CleaningOutcome;
  setMode: (mode: InputMode) => void;
  setTopic: (topic: string) => void;
  setPastedText: (text: string) => void;
  setSelectedColumn: (column: string) => void;
  selectCsvFile: (file: File) => Promise<void>;
  resetCsv: () => void;
  loadSample: () => void;
  clearAll: () => void;
}

export function useCommentInput(): CommentInputController {
  const [mode, setMode] = useState<InputMode>('paste');
  const [topic, setTopic] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [csvData, setCsvData] = useState<CsvParsedData | null>(null);
  const [selectedColumn, setSelectedColumn] = useState('');
  const [csvError, setCsvError] = useState<string | null>(null);

  const rawComments = useMemo<string[]>(() => {
    if (mode === 'csv') {
      if (!csvData || !selectedColumn) return [];
      return extractCommentsFromCsv(csvData.rows, selectedColumn);
    }
    return parsePastedComments(pastedText);
  }, [mode, csvData, selectedColumn, pastedText]);

  const cleaningOutcome = useMemo(() => cleanComments(rawComments), [rawComments]);

  const hasAnyInput =
    (mode === 'paste' && pastedText.trim().length > 0) ||
    (mode === 'csv' && csvData !== null);

  const resolvedTopic = useMemo(() => {
    if (topic.trim()) return topic.trim();
    if (mode === 'csv' && csvData) return formatTopicFromFileName(csvData.fileName);
    return 'Riset Komentar Instagram';
  }, [topic, mode, csvData]);

  const selectCsvFile = useCallback(async (file: File) => {
    setCsvError(null);
    try {
      const parsed = await parseCsvFile(file);
      setCsvData(parsed);
      setSelectedColumn(parsed.detectedColumn ?? '');
      setTopic((prev) => (prev.trim() ? prev : formatTopicFromFileName(file.name)));
    } catch (err) {
      setCsvData(null);
      setSelectedColumn('');
      setCsvError(err instanceof Error ? err.message : 'Gagal membaca file CSV.');
    }
  }, []);

  const resetCsv = useCallback(() => {
    setCsvData(null);
    setSelectedColumn('');
    setCsvError(null);
  }, []);

  const loadSample = useCallback(() => {
    setMode('paste');
    setTopic(SAMPLE_TOPIC);
    setPastedText(SAMPLE_COMMENTS.join('\n'));
  }, []);

  const clearAll = useCallback(() => {
    setPastedText('');
    setCsvData(null);
    setSelectedColumn('');
    setCsvError(null);
    setTopic('');
  }, []);

  return {
    mode,
    topic,
    resolvedTopic,
    pastedText,
    csvData,
    selectedColumn,
    csvError,
    hasAnyInput,
    cleaningOutcome,
    setMode,
    setTopic,
    setPastedText,
    setSelectedColumn,
    selectCsvFile,
    resetCsv,
    loadSample,
    clearAll,
  };
}
