// A pixel drop of alien blood, drawn on a 12×11 grid.
export const logoArt = [
  ".....##.....",
  ".....##.....",
  "....####....",
  "....####....",
  "...######...",
  "..#o######..",
  "..oo#####s..",
  "..#o####ss..",
  "..######ss..",
  "...####ss...",
  "....ssss....",
];
const fill: Record<string, string> = { "#": "#c8ff00", o: "#f1ffc4", s: "#6f9400" };

export const logoSize = { w: logoArt[0].length, h: logoArt.length };

/** SVG <rect> markup, with horizontal runs of one colour merged. */
export const logoRects = logoArt
  .flatMap((row, y) => {
    const runs: string[] = [];
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let end = x;
      while (row[end + 1] === c) end++;
      if (fill[c]) runs.push(`<rect x="${x}" y="${y}" width="${end - x + 1}" height="1" fill="${fill[c]}"/>`);
      x = end + 1;
    }
    return runs;
  })
  .join("");
