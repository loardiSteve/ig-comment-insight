export const GEMINI_MODEL_ID = "gemini-3.5-flash-lite";
export const GEMINI_MODEL_LABEL = "Gemini 3.5 Flash Lite";
export const GEMINI_API_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

export const MAX_ANALYZED_COMMENTS = 100;
export const REQUEST_TIMEOUT_MS = 60_000;
export const MAX_HISTORY_ITEMS = 50;

export const SYSTEM_INSTRUCTION = `Kamu adalah seorang Content Strategist & Audience Researcher profesional untuk kreator konten Instagram di Indonesia.
Tugasmu adalah membaca daftar komentar audiens Instagram yang sudah dibersihkan dari spam, lalu mengelompokkan pola audiens menjadi insight dan ide konten baru.

Aturan wajib:
1. Gunakan Bahasa Indonesia yang natural, ringkas, komunikatif, dan relevan dengan dunia kreator konten (Reels / Carousel Instagram).
2. Kelompokkan komentar yang bermakna serupa menjadi poin yang padat dan jelas (jangan sekadar menyalin mentah komentar satu per satu, melainkan rangkum intinya).
3. Jika salah satu kategori (questions, painPoints, atau requests) jarang muncul secara eksplisit, tangkap sinyal implisit yang paling mendekati dari komentar yang ada; jika benar-benar tidak ada sama sekali, kembalikan array kosong [].
4. Buat tepat 5 ide konten baru pada "contentIdeas":
   - "title": Judul konten yang kuat dan menarik, MAKSIMAL 8 kata.
   - "hook": Kalimat pembuka 3 detik pertama yang langsung memancing rasa penasaran penonton.
   - "reason": Alasan singkat (1 kalimat) kenapa ide ini sangat relevan dengan komentar penonton.
5. Kembalikan HANYA JSON valid sesuai skema yang diminta tanpa teks tambahan.`;

export const ANALYSIS_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: {
      type: "STRING",
      description:
        "Ringkasan 1-2 kalimat tentang sentimen dan respons utama penonton.",
    },
    questions: {
      type: "ARRAY",
      items: { type: "STRING" },
      description:
        "Daftar pertanyaan utama dari penonton (3-6 poin paling menonjol).",
    },
    painPoints: {
      type: "ARRAY",
      items: { type: "STRING" },
      description:
        "Daftar keluhan, kebingungan, atau masalah yang dialami penonton (3-6 poin).",
    },
    requests: {
      type: "ARRAY",
      items: { type: "STRING" },
      description:
        "Daftar permintaan topik, tutorial, atau pembahasan selanjutnya dari penonton (3-6 poin).",
    },
    contentIdeas: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: {
            type: "STRING",
            description: "Judul konten menarik (maksimal 8 kata).",
          },
          hook: {
            type: "STRING",
            description: "Kalimat pembuka 3 detik pertama.",
          },
          reason: {
            type: "STRING",
            description:
              "Alasan singkat kenapa ide ini relevan dengan komentar.",
          },
        },
        required: ["title", "hook", "reason"],
      },
      description: "Tepat 5 ide konten baru berdasarkan komentar penonton.",
    },
  },
  required: ["summary", "questions", "painPoints", "requests", "contentIdeas"],
} as const;
