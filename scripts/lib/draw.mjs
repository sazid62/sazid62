// Drawing primitives shared by every panel: colours, text measuring and
// wrapping, boxes, line icons and brand logos.
import { readFileSync } from "node:fs";

// GitHub's neutral greys, so the panels sit natively on the profile page,
// with one calm teal accent.
export const THEMES = {
  light: {
    canvas: "#ffffff", subtle: "#f6f8fa", fg: "#1f2328", muted: "#59636e", faint: "#818b98",
    border: "#d1d9e0", track: "#eff2f5",
    accent: "#0f766e", accentFill: "#0f766e", onAccent: "#ffffff", accentSoft: "#e3f4f1",
    bar: "#7fc8bc", ok: "#1a7f37", okSoft: "#dafbe1",
  },
  dark: {
    canvas: "#0d1117", subtle: "#151b23", fg: "#f0f6fc", muted: "#9198a1", faint: "#656c76",
    border: "#3d444d", track: "#212830",
    accent: "#2dbfab", accentFill: "#0f766e", onAccent: "#ffffff", accentSoft: "#0e2a27",
    bar: "#1b6f66", ok: "#3fb950", okSoft: "#12261e",
  },
};

export const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
export const RADIUS = 6;
export const PAD = 20;
export const WIDTH = { desktop: 880, phone: 400 };
export const TITLE_H = 28;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ─── Numbers and text ───────────────────────────────────────────────────────

export const r1 = (n) => Math.round(n * 10) / 10;
export const fmt = (n) => n.toLocaleString("en-US");
export const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? "" : "s"}`;
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function shortDate(iso, withYear = false) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ""}`;
}

// Arial advance widths per em (scripts/metrics.json). Viewers draw with their
// system font, which runs a little wider, hence the 6%.
const METRICS = JSON.parse(readFileSync(new URL("../metrics.json", import.meta.url), "utf8"));
export function measure(s, size, weight = 400) {
  const table = weight >= 600 ? METRICS.bold : METRICS.regular;
  let em = 0;
  for (const ch of String(s)) em += table[ch] ?? 0.6;
  return em * size * 1.06;
}

// Moves a word down when the last line would hold just one.
function balance(lines, fits) {
  if (lines.length < 2) return lines;
  const last = lines.at(-1), prev = lines.at(-2);
  if (last.length !== 1 || prev.length < 3) return lines;
  const moved = [prev.at(-1), ...last];
  return fits(moved) ? [...lines.slice(0, -2), prev.slice(0, -1), moved] : lines;
}

export function wrap(s, maxW, size, weight = 400) {
  const lines = [[]];
  for (const word of s.split(" ")) {
    const next = [...lines.at(-1), word];
    if (lines.at(-1).length && measure(next.join(" "), size, weight) > maxW) lines.push([word]);
    else lines[lines.length - 1] = next;
  }
  return balance(lines, (ws) => measure(ws.join(" "), size, weight) <= maxW).map((ws) => ws.join(" "));
}

// Text with **bold** runs, wrapped word by word; each word keeps its weight.
function words(src) {
  const out = [];
  for (const part of src.split(/(\*\*[^*]+\*\*)/).filter(Boolean)) {
    const bold = part.startsWith("**");
    const glued = !bold && !/^\s/.test(part); // "**x**:" keeps the colon on x
    part.replace(/\*\*/g, "").split(" ").filter(Boolean).forEach((w, i) => out.push({ w, bold, glue: glued && i === 0 && out.length > 0 }));
  }
  return out;
}

export function richWrap(src, maxW, size) {
  const widthOf = (ws) => ws.reduce((n, w, i) => n + measure(`${i && !w.glue ? " " : ""}${w.w}`, size, w.bold ? 700 : 400), 0);
  const lines = [[]];
  for (const w of words(src)) {
    const next = [...lines.at(-1), w];
    if (lines.at(-1).length && widthOf(next) > maxW) lines.push([{ ...w, glue: false }]);
    else lines[lines.length - 1] = next;
  }
  return balance(lines, (ws) => widthOf(ws) <= maxW);
}

export function richText(x, y, ws, size, fill, boldFill) {
  const body = ws.map((w, i) => (i && !w.glue ? " " : "") + (w.bold ? `<tspan font-weight="600" fill="${boldFill}">${esc(w.w)}</tspan>` : esc(w.w))).join("");
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" fill="${fill}">${body}</text>`;
}

export const unbold = (s) => s.replace(/\*\*/g, "");

export function text(x, y, s, { size = 14, weight = 400, fill, anchor, spacing } = {}) {
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ""}${
    spacing ? ` letter-spacing="${spacing}"` : ""
  }>${esc(s)}</text>`;
}

// ─── Shapes ─────────────────────────────────────────────────────────────────

export function rect(x, y, w, h, fill, { r = RADIUS, stroke } = {}) {
  return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
}

// A bordered box on the half pixel, so its 1px line stays crisp.
export const box = (t, x, y, w, h) => rect(x + 0.5, y + 0.5, w - 1, h - 1, t.canvas, { stroke: t.border });
export const hline = (t, x1, x2, y) => `<path d="M${x1} ${r1(y) + 0.5}H${x2}" stroke="${t.border}"/>`;
export const vline = (t, x, y1, y2) => `<path d="M${Math.round(x) + 0.5} ${r1(y1)}V${r1(y2)}" stroke="${t.border}"/>`;

// One bordered block split into rows and equal columns by shared lines.
export function grid(t, W, rows, cols) {
  const top = rows[0].y, end = rows.at(-1).y + rows.at(-1).h;
  let out = box(t, 0, top, W, end - top);
  rows.forEach((row, i) => {
    if (i) out += hline(t, 1, W - 1, row.y);
    for (let c = 1; c < cols; c++) out += vline(t, (c * W) / cols, row.y + 1, row.y + row.h - 1);
  });
  return out;
}

export function svg(w, h, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.ceil(h)}" viewBox="0 0 ${w} ${Math.ceil(h)}" role="img" aria-label="${esc(label)}">`
    + `<title>${esc(label)}</title><style>text{font-family:${FONT}}</style>${body}</svg>\n`;
}

export function sectionTitle(t, W, title, note = "") {
  return text(0, 14, title.toUpperCase(), { size: 12, weight: 600, fill: t.muted, spacing: 1.2 })
    + (note ? text(W, 14, note, { size: 12, fill: t.faint, anchor: "end" }) : "");
}

// ─── Icons ──────────────────────────────────────────────────────────────────

// Line icons on a 24-unit grid, stroked.
const LINE = {
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  layers: '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.5v.01M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.5 7.2L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7.5h1.5M13.5 7.5H15M9 11.5h1.5M13.5 11.5H15M10 21v-4h4v4"/>',
  sparkle: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4-5.7-1.8L10.2 9z"/><path d="M19 16v4M17 18h4"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="2.8"/><path d="M4 5.5v13c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8v-13M4 12c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8"/>',
  cloud: '<path d="M7 19a5 5 0 0 1-.6-10A6.5 6.5 0 0 1 19 10.5 4.3 4.3 0 0 1 17.5 19z"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
};

export function icon(name, x, y, size, color) {
  if (!LINE[name]) throw new Error(`No line icon "${name}"`);
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1((size / 24) * 1000) / 1000})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LINE[name]}</g>`;
}

// A Simple Icons logo (24-unit grid, filled), or icon:<name> for a line icon.
export function mark(logos, name, x, y, size, color) {
  if (name.startsWith("icon:")) return icon(name.slice(5), x, y, size, color);
  const logo = logos(name);
  return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${r1((size / 24) * 1000) / 1000})" fill="${color}" d="${logo.path}"/>`;
}
