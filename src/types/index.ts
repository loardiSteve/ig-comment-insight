export type InputMode = 'csv' | 'paste';

export interface ContentIdea {
  title: string;
  hook: string;
  reason: string;
}

export interface AnalysisResult {
  summary: string;
  questions: string[];
  painPoints: string[];
  requests: string[];
  contentIdeas: ContentIdea[];
}

export interface CleaningStats {
  totalRead: number;
  cleanCount: number;
  removedEmpty: number;
  removedDuplicate: number;
  removedEmojiOrPunct: number;
  removedMentionOnly: number;
  removedTooShort: number;
}

export interface CleaningOutcome {
  cleanComments: string[];
  stats: CleaningStats;
}

export interface ResearchHistoryItem {
  id: string;
  topic: string;
  createdAt: string;
  rawCount: number;
  cleanCount: number;
  analyzedCount: number;
  sourceMode: InputMode;
  result: AnalysisResult;
}

export interface ActiveAnalysisSession {
  id: string | null;
  topic: string;
  createdAt?: string;
  analyzedCount: number;
  result: AnalysisResult;
}

export interface CsvParsedData {
  fileName: string;
  headers: string[];
  rows: Record<string, string>[];
  detectedColumn: string | null;
}
