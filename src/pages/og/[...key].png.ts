import type { APIRoute, GetStaticPaths } from "astro";
import sharp from "sharp";
import { cards, type Card } from "../../lib/og";
import { logoRects } from "../../lib/logo";

export const getStaticPaths = (async () =>
  (await cards()).map((card) => ({ params: { key: card.key }, props: card }))) satisfies GetStaticPaths;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Greedy word wrap by character count (the face is monospaced), at most `max` lines. */
function wrap(text: string, width: number, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && (line + " " + word).length > width) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  if (lines.length > max) lines.splice(max - 1, Infinity, lines[max - 1].slice(0, width - 1) + "…");
  return lines;
}

const FONT = `OpenMono, 'DejaVu Sans Mono', 'Liberation Mono', monospace`;

function svg({ kicker, title, text }: Card): string {
  const titleLines = wrap(title, 25, 3);
  const textTop = 310 + (titleLines.length - 1) * 84 + 76;
  const tspans = (lines: string[], x: number, y: number, lh: number) =>
    lines.map((l, i) => `<tspan x="${x}" y="${y + i * lh}">${esc(l)}</tspan>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#161d16"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#2a362a" stroke-width="2"/>
  <g transform="translate(80 80) scale(8)" shape-rendering="crispEdges">${logoRects}</g>
  <text x="208" y="134" font-family="${FONT}" font-size="28" fill="#879687">${esc(kicker)}</text>
  <text font-family="${FONT}" font-size="68" font-weight="500" fill="#e8efe6">${tspans(titleLines, 80, 310, 84)}</text>
  <text font-family="${FONT}" font-size="30" fill="#b7c3b6">${tspans(wrap(text, 56, 3), 80, textTop, 44)}</text>
  <rect x="40" y="578" width="1120" height="12" fill="#c8ff00"/>
</svg>`;
}

export const GET: APIRoute = async ({ props }) => {
  const png = await sharp(Buffer.from(svg(props as Card))).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
