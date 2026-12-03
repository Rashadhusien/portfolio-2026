export type ContributionDay = { date: string; level: number; count: number };

/**
 * The public contributions calendar of a GitHub user (no token needed), refreshed once a day.
 * Returns null when GitHub can't be reached, so the page simply leaves the grid out.
 */
export async function getContributions(user: string): Promise<ContributionDay[] | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (portfolio build)' },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const html = await res.text();

    // "3 contributions on November 30th." tooltips point at each day's cell id.
    const counts = new Map<string, number>();
    for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(No|\d+) contributions?/g)) {
      counts.set(m[1], m[2] === 'No' ? 0 : Number(m[2]));
    }
    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/<td\b[^>]*\bdata-date="([\d-]+)"[^>]*>/g)) {
      const tag = m[0];
      const id = /\bid="([^"]+)"/.exec(tag)?.[1] ?? '';
      const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
      days.push({ date: m[1], level, count: counts.get(id) ?? 0 });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));
    return days.length ? days : null;
  } catch {
    return null;
  }
}
