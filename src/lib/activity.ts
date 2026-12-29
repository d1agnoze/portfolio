// Draws a year of contributions as SVG. Used twice: at build time, and in the browser when fresher numbers arrive.
import type { Day } from "./github";

const STEP = 14;
const CELL = 11;
const TOP = 18;

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso: string) => utc(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** `days` in order, without gaps. */
export function draw(days: Day[]) {
  const offset = utc(days[0].date).getUTCDay();
  const cells = days.map((d, i) => ({ ...d, x: Math.floor((i + offset) / 7) * STEP, y: TOP + ((i + offset) % 7) * STEP }));
  const total = days.reduce((n, d) => n + d.count, 0);

  const months: { x: number; label: string }[] = [];
  for (const c of cells) {
    const date = utc(c.date);
    if (date.getUTCDate() !== 1) continue;
    if (months.length && c.x - months[months.length - 1].x < STEP * 3) continue;
    months.push({ x: c.x, label: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) });
  }

  return {
    viewBox: `0 0 ${cells[cells.length - 1].x + CELL} ${TOP + 6 * STEP + CELL}`,
    label: `${total} GitHub contributions between ${fmt(days[0].date)} and ${fmt(days[days.length - 1].date)}`,
    caption: `${total.toLocaleString("en-US")} contributions in the last year`,
    svg:
      months.map((m) => `<text x="${m.x}" y="10">${m.label}</text>`).join("") +
      cells
        .map((c) => {
          const title = `${c.count || "No"} contribution${c.count === 1 ? "" : "s"} on ${fmt(c.date)}`;
          return `<rect class="lv${c.level}" x="${c.x}" y="${c.y}" width="${CELL}" height="${CELL}"><title>${title}</title></rect>`;
        })
        .join(""),
  };
}
