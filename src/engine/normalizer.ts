/**
 * Input normalization and lightweight entity extraction utilities.
 * Ensures consistent lowercase matching, whitespace trimming, and punctuation handling.
 */

export interface NormalizedInput {
  raw: string;
  trimmed: string;
  normalized: string;
  tokens: string[];
}

/**
 * Normalizes user input by trimming whitespace, converting to lowercase,
 * removing redundant punctuation, and collapsing multiple spaces.
 */
export function normalizeInput(rawInput: string): NormalizedInput {
  const raw = typeof rawInput === 'string' ? rawInput : '';
  const trimmed = raw.trim();

  const normalized = trimmed
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[?!.,;:"'()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = normalized.length > 0 ? normalized.split(' ') : [];

  return {
    raw,
    trimmed,
    normalized,
    tokens,
  };
}

/**
 * Checks whether the input contains no meaningful characters.
 */
export function isBlankInput(rawInput: string): boolean {
  return typeof rawInput !== 'string' || rawInput.trim().length === 0;
}

/**
 * Extracts an order identifier such as ORD-1042, ord 1042, or #1042.
 */
export function extractOrderId(rawInput: string): string | null {
  const explicitMatch = rawInput.match(/\b(?:ord[-_\s]?)(\d{4})\b/i);
  if (explicitMatch) {
    return `ORD-${explicitMatch[1]}`;
  }

  const hashMatch = rawInput.match(/(?:#|\border\s+)(\d{4})\b/i);
  if (hashMatch) {
    return `ORD-${hashMatch[1]}`;
  }

  const bareDigits = rawInput.trim().match(/^(\d{4})$/);
  if (bareDigits) {
    return `ORD-${bareDigits[1]}`;
  }

  return null;
}

/**
 * Extracts a valid email address if present in the user's message.
 */
export function extractEmail(rawInput: string): string | null {
  const match = rawInput.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0].toLowerCase() : null;
}

/**
 * Extracts a 1-5 numeric rating from digits or common words.
 */
export function extractRating(rawInput: string): number | null {
  const normalized = normalizeInput(rawInput).normalized;
  const digitMatch = normalized.match(/\b([1-5])\b/);
  if (digitMatch) {
    return Number(digitMatch[1]);
  }

  const wordRatings: Record<string, number> = {
    one: 1,
    poor: 1,
    two: 2,
    fair: 2,
    three: 3,
    good: 3,
    four: 4,
    great: 4,
    five: 5,
    excellent: 5,
  };

  for (const token of normalized.split(' ')) {
    if (token in wordRatings) {
      return wordRatings[token];
    }
  }

  return null;
}

/**
 * Extracts a user's first name when introduced naturally (e.g. "my name is Maya").
 */
export function extractUserName(rawInput: string): string | null {
  const match = rawInput.match(
    /\b(?:my name is|call me|i am|i'm)\s+([a-zA-Z][a-zA-Z'-]{1,20})\b/i,
  );
  if (!match) {
    return null;
  }

  const candidate = match[1].toLowerCase();
  const blockedWords = new Set([
    'here',
    'looking',
    'trying',
    'asking',
    'good',
    'fine',
    'great',
    'back',
    'ready',
    'confused',
    'interested',
    'checking',
    'done',
  ]);

  if (blockedWords.has(candidate)) {
    return null;
  }

  return candidate.charAt(0).toUpperCase() + candidate.slice(1);
}
