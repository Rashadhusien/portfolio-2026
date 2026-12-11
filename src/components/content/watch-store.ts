/** What a visitor watched, kept on their device only (localStorage). */
const WATCHED = 'content:watched';
const LAST = 'content:last';

export type LastSeen = { href: string; title: string; roadmap: string };

export function readWatched(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(WATCHED) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

export function setWatched(id: string, on: boolean) {
  const s = readWatched();
  if (on) s.add(id);
  else s.delete(id);
  try {
    localStorage.setItem(WATCHED, JSON.stringify([...s].slice(-500)));
  } catch {}
}

export function readLast(): LastSeen | null {
  try {
    return JSON.parse(localStorage.getItem(LAST) ?? 'null') as LastSeen | null;
  } catch {
    return null;
  }
}

export function setLast(v: LastSeen) {
  try {
    localStorage.setItem(LAST, JSON.stringify(v));
  } catch {}
}
