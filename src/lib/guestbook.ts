/**
 * Guestbook rules shared by the page (client) and the server action: the board size and what a
 * name may be. Each visitor leaves one living cell with their name on a Game of Life board.
 */

export const COLS = 36;
export const ROWS = 20;

export type GuestCell = { x: number; y: number; name: string; at: number };

export const NAME_MIN = 2;
export const NAME_MAX = 24;

/** Same text however it was typed: no control or zero-width characters, single spaces. */
export function cleanName(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Words that never go on the board (checked without spaces, so "b a d" counts too).
// Short on purpose: anything that slips through is removed by hand in the Upstash console.
const BLOCKED = [
  // No short roots that hide inside real names (Dickens, Essex, Zubaida, Nicole…).
  'fuck', 'shit', 'bitch', 'pussy', 'nigg', 'whore', 'slut', 'porn',
  'شرموط', 'متناك', 'عرص', 'منيوك', 'قحب', 'لبوه',
];

export type NameProblem = 'short' | 'long' | 'chars' | 'blocked';

/** Why a (cleaned) name can't be used, or null when it's fine. */
export function nameProblem(name: string): NameProblem | null {
  const letters = [...name].length;
  if (letters < NAME_MIN) return 'short';
  if (letters > NAME_MAX) return 'long';
  // Letters (any language), numbers, spaces, ' _ - only, and at least one letter. No links.
  if (!/^[\p{L}\p{M}\p{N} '_-]+$/u.test(name) || !/\p{L}/u.test(name)) return 'chars';
  const flat = name.toLowerCase().replace(/[\s'_-]/g, '');
  if (BLOCKED.some((w) => flat.includes(w))) return 'blocked';
  return null;
}
