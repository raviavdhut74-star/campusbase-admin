// Reads the "Course Name" column of a curriculum table photo.
// Returns the cell boxes of the 3rd table column (found from the ruled lines).
export function nameCells(px, w, h) {
  const dark = (x, y) => px[(y * w + x) * 4] + px[(y * w + x) * 4 + 1] < 370;
  const vx = [];
  for (let x = 0; x < w; x++) {
    let run = 0, best = 0;
    for (let y = 0; y < h; y++) { run = dark(x, y) || (x + 1 < w && dark(x + 1, y)) ? run + 1 : 0; if (run > best) best = run; }
    if (best > h * 0.3 && (!vx.length || x - vx[vx.length - 1] > w * 0.02)) vx.push(x);
  }
  if (vx.length < 5) return [];
  const x0 = vx[2], x1 = vx[3], lines = [];
  for (let y = 0; y < h; y++) {
    let n = 0, best = 0;
    for (let x = x0 + 4; x < x1 - 4; x++) { n = dark(x, y - 1) || dark(x, y) || dark(x, y + 1) ? n + 1 : 0; if (n > best) best = n; }
    if (y > 0 && y + 1 < h && best > (x1 - x0 - 8) * 0.92) { if (lines.length && y - lines[lines.length - 1][1] <= 3) lines[lines.length - 1][1] = y; else lines.push([y, y]); }
  }
  const wall = (x, y) => [-3, -2, -1, 0, 1, 2, 3].some((d) => dark(x + d, y));
  const cells = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    const top = lines[i][1] + 2, bot = lines[i + 1][0] - 1, mid = (top + bot) >> 1;
    if (bot - top < 10 || !wall(x0, mid) || !wall(x1, mid)) continue;
    cells.push({ x: x0 + 4, y: top, w: x1 - x0 - 7, h: bot - top });
  }
  return cells;
}

export function cleanName(text, sem) {
  let s = text.replace(/\s+/g, " ").replace(/&/g, "and").replace(/^[^A-Za-z]+/, "").replace(/^[a-z](?=[A-Z])/, "").trim();
  if (/open elective/i.test(s)) return "Open Elective-" + (sem && sem % 2 === 0 ? "II" : "I");
  s = s.replace(/[^A-Za-z)]+$/, "");
  if (s.length < 5 || /^(course name|total)/i.test(s)) return "";
  return s.split(" ").map((v, i) => (i && /^(and|of|in|to|for)$/i.test(v) ? v.toLowerCase() : v.replace(/^[a-z]/, (c) => c.toUpperCase()))).join(" ");
}

export function semesterOf(text) {
  const m = /semester\W{0,4}([IVl1|]{1,4})(?![A-Za-z])/i.exec(text);
  return m ? ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"].indexOf(m[1].replace(/[l1|]/g, "I").toUpperCase()) + 1 : 0;
}
