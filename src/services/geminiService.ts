import {
  ANALYSIS_RESPONSE_SCHEMA,
  GEMINI_API_BASE_URL,
  GEMINI_MODEL_ID,
  MAX_ANALYZED_COMMENTS,
  REQUEST_TIMEOUT_MS,
  SYSTEM_INSTRUCTION,
} from '../constants/geminiConfig';
import type { AnalysisResult, ContentIdea } from '../types';

interface GeminiApiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiApiPart[];
    };
    finishReason?: string;
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
}

function sanitizeContentIdeas(value: unknown): ContentIdea[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): ContentIdea | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.trim() : '';
      const hook = typeof obj.hook === 'string' ? obj.hook.trim() : '';
      const reason = typeof obj.reason === 'string' ? obj.reason.trim() : '';
      if (!title && !hook) return null;

      return {
        title: title || 'Ide Konten Baru',
        hook: hook || '-',
        reason: reason || '-',
      };
    })
    .filter((item): item is ContentIdea => item !== null)
    .slice(0, 5);
}

function mapFriendlyError(status: number, rawMessage: string, errorStatus?: string): string {
  const lower = rawMessage.toLowerCase();
  const isInvalidKey =
    status === 401 ||
    status === 403 ||
    (status === 400 &&
      (lower.includes('api key') ||
        lower.includes('api_key') ||
        errorStatus === 'INVALID_ARGUMENT') &&
      (lower.includes('api key') || lower.includes('api_key')));

  if (isInvalidKey) {
    return 'API Key Gemini tidak valid atau tidak memiliki izin akses. Periksa kembali API Key Anda di menu Pengaturan (pastikan disalin lengkap dari Google AI Studio).';
  }

  if (status === 429 || errorStatus === 'RESOURCE_EXHAUSTED' || lower.includes('quota')) {
    return 'Kuota Gemini API Anda sedang habis atau batas permintaan per menit telah tercapai. Tunggu sekitar 1 menit lalu coba lagi, atau cek kuota di Google AI Studio.';
  }

  if (status === 404) {
    return `Model AI (${GEMINI_MODEL_ID}) tidak ditemukan pada endpoint Gemini API.`;
  }

  if (status >= 500) {
    return 'Server Google Gemini sedang sibuk saat ini. Silakan tunggu beberapa detik lalu coba analisis kembali.';
  }

  return `Terjadi kendala dari Gemini API (${status}): ${rawMessage || 'Permintaan tidak dapat diproses.'}`;
}

function buildUserPrompt(comments: string[], topic?: string): string {
  const numberedComments = comments.map((comment, idx) => `${idx + 1}. ${comment}`).join('\n');
  const topicContext = topic?.trim()
    ? `Konteks / Topik Postingan Instagram: "${topic.trim()}"\n\n`
    : '';

  return `${topicContext}Berikut adalah ${comments.length} komentar bersih dari postingan Instagram:\n\n${numberedComments}\n\nAnalisis seluruh komentar di atas dan hasilkan insight audiens beserta 5 ide konten baru dalam format JSON yang diminta.`;
}

async function postGenerateContent(apiKey: string, userPrompt: string): Promise<GeminiApiResponse> {
  const endpoint = `${GEMINI_API_BASE_URL}/${GEMINI_MODEL_ID}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        },
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Waktu tunggu analisis habis (timeout 60 detik). Koneksi internet mungkin sedang lambat, silakan coba lagi.'
      );
    }
    throw new Error(
      'Gagal terhubung ke layanan Google Gemini. Pastikan perangkat Anda terhubung ke internet lalu coba lagi.'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }

  let payload: GeminiApiResponse;
  try {
    payload = (await response.json()) as GeminiApiResponse;
  } catch {
    throw new Error(
      `Gagal membaca respons dari server Gemini (HTTP ${response.status}). Silakan coba beberapa saat lagi.`
    );
  }

  if (!response.ok) {
    const errMsg = payload.error?.message ?? 'Terjadi kesalahan saat menghubungi Gemini API.';
    throw new Error(mapFriendlyError(response.status, errMsg, payload.error?.status));
  }

  return payload;
}

function parseGeminiResponse(payload: GeminiApiResponse): AnalysisResult {
  const candidate = payload.candidates?.[0];
  if (!candidate) {
    throw new Error(
      'AI tidak mengembalikan hasil analisis (kemungkinan terhalang filter keamanan konten). Coba tinjau kembali komentar yang dianalisis.'
    );
  }

  const rawText = (candidate.content?.parts ?? [])
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!rawText) {
    throw new Error('Respons dari AI kosong. Silakan klik tombol Analisis kembali.');
  }

  const cleanedJsonText = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(cleanedJsonText) as Record<string, unknown>;
  } catch {
    throw new Error('Format JSON yang dikembalikan AI tidak valid. Silakan ulangi proses analisis.');
  }

  return {
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : 'Penonton menunjukkan antusiasme dan ketertarikan terhadap topik yang dibahas.',
    questions: sanitizeStringArray(parsed.questions),
    painPoints: sanitizeStringArray(parsed.painPoints),
    requests: sanitizeStringArray(parsed.requests),
    contentIdeas: sanitizeContentIdeas(parsed.contentIdeas),
  };
}

export async function analyzeCommentsWithGemini(params: {
  apiKey: string;
  comments: string[];
  topic?: string;
}): Promise<AnalysisResult> {
  const trimmedKey = params.apiKey.trim();
  if (!trimmedKey) {
    throw new Error(
      'API Key Gemini belum diatur. Silakan masukkan API Key terlebih dahulu melalui tombol Pengaturan API Key di pojok kanan atas.'
    );
  }

  const targetComments = params.comments.slice(0, MAX_ANALYZED_COMMENTS);
  if (targetComments.length === 0) {
    throw new Error(
      'Tidak ada komentar bersih yang siap dianalisis. Pastikan terdapat komentar dengan minimal 3 kata.'
    );
  }

  const userPrompt = buildUserPrompt(targetComments, params.topic);
  const payload = await postGenerateContent(trimmedKey, userPrompt);
  return parseGeminiResponse(payload);
}
