// The bits of the page that move: local time, a guess at what I'm doing, uptime, Last.fm.

const hourIn = (tz: string, d = new Date()) =>
  Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(d));
const weekdayIn = (tz: string, d = new Date()) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: tz }).format(d);

export const timeIn = (tz: string, d = new Date()) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz, timeZoneName: "short" }).format(d);

export function statusIn(tz: string): string {
  const h = hourIn(tz);
  const weekend = ["Sat", "Sun"].includes(weekdayIn(tz));
  if (h < 7) return "asleep, probably";
  if (h >= 23) return "should be asleep";
  if (weekend) return "off, probably tinkering";
  if (h < 9) return "coffee, then code";
  if (h === 12) return "lunch";
  if (h < 18) return "at work";
  return "off the clock";
}

/** "3y 6m" since an ISO date. */
export function uptime(since: string, long = false): string {
  const a = new Date(since);
  const b = new Date();
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) months--;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return long ? `${y} year${y === 1 ? "" : "s"}, ${m} month${m === 1 ? "" : "s"}` : `${y}y ${m}m`;
}

export function tick() {
  document.querySelectorAll<HTMLElement>("[data-clock]").forEach((el) => (el.textContent = timeIn(el.dataset.clock!)));
  document.querySelectorAll<HTMLElement>("[data-status]").forEach((el) => (el.textContent = statusIn(el.dataset.status!)));
  document.querySelectorAll<HTMLElement>("[data-uptime]").forEach((el) => (el.textContent = uptime(el.dataset.uptime!)));
}

type Track = { name: string; url: string; artist: { "#text": string }; "@attr"?: { nowplaying?: string } };

export async function nowPlaying() {
  const el = document.querySelector<HTMLElement>("[data-lastfm-user]");
  if (!el) return;
  const { lastfmUser: user, lastfmKey: key } = el.dataset;
  try {
    const api = new URL("https://ws.audioscrobbler.com/2.0/");
    api.search = new URLSearchParams({ method: "user.getrecenttracks", user: user!, api_key: key!, format: "json", limit: "1" }).toString();
    const res = await fetch(api);
    const track: Track | undefined = (await res.json())?.recenttracks?.track?.[0];
    if (!track) return;
    const label = el.querySelector("[data-lastfm-label]");
    const link = el.querySelector<HTMLAnchorElement>("[data-lastfm-track]");
    if (!label || !link) return;
    label.textContent = track["@attr"]?.nowplaying === "true" ? "listening to" : "last played";
    link.textContent = `${track.artist["#text"]} — ${track.name}`;
    link.href = track.url;
    el.hidden = false;
  } catch {
    // Last.fm down or blocked: stay hidden.
  }
}
