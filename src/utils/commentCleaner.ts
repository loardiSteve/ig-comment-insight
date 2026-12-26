import type { CleaningOutcome, CleaningStats } from '../types';

// Matches keycap emojis (e.g. 1️⃣), pictographic emojis, modifiers, variation selectors, ZWJ, and flags
const EMOJI_REGEX =
  /(?:[0-9#*]\uFE0F?\u20E3|[\u{1F1E6}-\u{1F1FF}]|\p{Extended_Pictographic}|\p{Emoji_Presentation}|\p{Emoji_Modifier}|\uFE0F|\u200D)/gu;

// Matches punctuation, symbols, and whitespace
const PUNCT_SYMBOL_SPACE_REGEX = /[\p{P}\p{S}\s]+/gu;

// Matches standalone @username mentions (Instagram username rules: letters, numbers, periods, underscores)
const MENTION_TOKEN_REGEX = /^@[a-zA-Z0-9._]+$/;
const MENTION_GLOBAL_REGEX = /(?:^|\s)@[a-zA-Z0-9._]+(?=\s|$|[.,!?])/g;

/**
 * Strips all emojis, punctuation, symbols, and whitespace to check if any alphanumeric characters remain.
 */
function isOnlyEmojiOrPunctuation(text: string): boolean {
  const stripped = text
    .replace(EMOJI_REGEX, '')
    .replace(PUNCT_SYMBOL_SPACE_REGEX, '');
  return stripped.length === 0;
}

/**
 * Checks whether a comment consists solely of @username mention(s) (optionally accompanied by emojis/punctuation).
 */
function isOnlyMentions(text: string): boolean {
  const tokens = text.trim().split(/\s+/);
  const hasAtLeastOneMention = tokens.some((token) =>
    MENTION_TOKEN_REGEX.test(token.replace(/^[.,!?()]+|[.,!?()]+$/g, ''))
  );
  if (!hasAtLeastOneMention) {
    return false;
  }

  const withoutMentions = text.replace(MENTION_GLOBAL_REGEX, ' ').trim();
  if (withoutMentions.length === 0) {
    return true;
  }

  return isOnlyEmojiOrPunctuation(withoutMentions);
}

/**
 * Counts meaningful words in a comment (excluding pure emoji/punctuation tokens and @username tags).
 */
function countMeaningfulWords(text: string): number {
  const withoutEmojis = text.replace(EMOJI_REGEX, ' ').trim();
  if (!withoutEmojis) return 0;

  const tokens = withoutEmojis.split(/\s+/);
  let count = 0;

  for (const rawToken of tokens) {
    const cleanedEdge = rawToken.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '');
    // Exclude @username tokens so tagging friends doesn't bypass the 3-word threshold
    if (MENTION_TOKEN_REGEX.test(rawToken.replace(/[.,!?]+$/g, ''))) {
      continue;
    }
    if (/[\p{L}\p{N}]/u.test(cleanedEdge)) {
      count += 1;
    }
  }

  return count;
}

/**
 * Converts multiline pasted text into raw comment array.
 */
export function parsePastedComments(rawText: string): string[] {
  if (!rawText || rawText.trim().length === 0) {
    return [];
  }
  // Remove leading/trailing blank lines while preserving internal lines for accurate stats
  return rawText.trim().split(/\r?\n/);
}

/**
 * Client-side automatic comment cleaner:
 * 1. Removes empty lines and duplicates
 * 2. Removes emoji-only or punctuation-only comments
 * 3. Removes @mention-only comments
 * 4. Removes comments shorter than 3 meaningful words
 */
export function cleanComments(rawComments: string[]): CleaningOutcome {
  const stats: CleaningStats = {
    totalRead: rawComments.length,
    cleanCount: 0,
    removedEmpty: 0,
    removedDuplicate: 0,
    removedEmojiOrPunct: 0,
    removedMentionOnly: 0,
    removedTooShort: 0,
  };

  const seen = new Set<string>();
  const cleanList: string[] = [];

  for (const item of rawComments) {
    const normalized = (item ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

    // 1a. Empty line check
    if (normalized.length === 0) {
      stats.removedEmpty += 1;
      continue;
    }

    // 1b. Duplicate check (case-insensitive)
    const dedupeKey = normalized.toLowerCase();
    if (seen.has(dedupeKey)) {
      stats.removedDuplicate += 1;
      continue;
    }
    seen.add(dedupeKey);

    // 2. Emoji-only or punctuation-only check
    if (isOnlyEmojiOrPunctuation(normalized)) {
      stats.removedEmojiOrPunct += 1;
      continue;
    }

    // 3. Mention-only check (@username)
    if (isOnlyMentions(normalized)) {
      stats.removedMentionOnly += 1;
      continue;
    }

    // 4. Too short (< 3 words)
    if (countMeaningfulWords(normalized) < 3) {
      stats.removedTooShort += 1;
      continue;
    }

    cleanList.push(normalized);
  }

  stats.cleanCount = cleanList.length;

  return {
    cleanComments: cleanList,
    stats,
  };
}
