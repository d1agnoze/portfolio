export type Day = { date: string; level: number; count: number };

let cache: Promise<Day[] | null> | undefined;

/**
 * The last year of GitHub contributions, read at build time from the public calendar
 * that github.com/<user> renders. Null when GitHub can't be reached; the graph then hides.
 */
export function contributions(user: string): Promise<Day[] | null> {
  return (cache ??= load(user));
}

async function load(user: string): Promise<Day[] | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const html = await res.text();
    const counts = new Map<string, number>();
    for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      counts.set(id, Number(/^([\d,]+) contribution/.exec(text)?.[1].replace(/,/g, "") ?? 0));
    }
    const days: Day[] = [];
    for (const [tag] of html.matchAll(/<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g)) {
      const attr = (name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
      const date = attr("data-date");
      const level = attr("data-level");
      if (date && level) days.push({ date, level: Number(level), count: counts.get(attr("id") ?? "") ?? 0 });
    }
    return days.length ? days.sort((a, b) => a.date.localeCompare(b.date)) : null;
  } catch {
    return null;
  }
}
