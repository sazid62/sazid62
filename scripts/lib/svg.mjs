// SVG building blocks shared by every card: themes, text measuring and
// wrapping, the document wrapper and a few small shapes.

export const themes = {
  light: {
    card: "#ffffff",
    border: "#d1d9e0",
    text: "#1f2328",
    muted: "#59636e",
    faint: "#8c959f",
    chip: "#f6f8fa",
    chipBorder: "#e3e8ee",
    a1: "#6d28d9",
    a2: "#0891b2",
    glow: 0.1,
    heat: ["#eff2f5", "#ddd6fe", "#a78bfa", "#7c3aed", "#4c1d95"],
  },
  dark: {
    card: "#0d1117",
    border: "#2a313c",
    text: "#e6edf3",
    muted: "#9198a1",
    faint: "#656c76",
    chip: "#151b23",
    chipBorder: "#262d37",
    a1: "#a78bfa",
    a2: "#22d3ee",
    glow: 0.16,
    heat: ["#151b23", "#2e2364", "#5b3fc4", "#8b6cf6", "#c9b8ff"],
  },
};

export const FONT =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// No browser here to measure text, so widths are estimated per character.
// The estimate runs a little wide: a few spare pixels beat clipped text.
export function textWidth(s, size, weight = 400) {
  let u = 0;
  for (const ch of String(s)) {
    if (ch === " ") u += 0.28;
    else if ("iIlj.,:;'|!·".includes(ch)) u += 0.28;
    else if ("ftr()[]{}-/".includes(ch)) u += 0.37;
    else if ("mwMW@".includes(ch)) u += 0.88;
    else if (/[A-Z]/.test(ch)) u += 0.68;
    else if (/[0-9]/.test(ch)) u += 0.6;
    else u += 0.56;
  }
  return u * size * (weight >= 600 ? 1.06 : 1);
}

export function wrap(text, size, maxW, weight = 400, maxLines = Infinity) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size, weight) > maxW) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (textWidth(`${last}…`, size, weight) > maxW && last.includes(" ")) last = last.replace(/\s+\S+$/, "");
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

export const text = (x, y, s, { size = 14, weight = 400, fill, anchor, cls, extra = "" } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${weight}"${fill ? ` fill="${fill}"` : ""}${
    anchor ? ` text-anchor="${anchor}"` : ""
  }${cls ? ` class="${cls}"` : ""}${extra}>${esc(s)}</text>`;

export const lines = (x, y, ls, lh, opts) => ls.map((l, i) => text(x, y + i * lh, l, opts)).join("");

export const r = (n) => Math.round(n * 100) / 100;

// A whole card: frame, accent glow, fonts and the entrance animation. Motion
// is skipped for readers who ask for reduced motion.
export function doc({ w, h, t, title, body, glow = true, frame = true }) {
  const glowSvg = glow
    ? `<defs><radialGradient id="g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${w} 0) scale(${w * 0.55} ${h * 1.1})"><stop stop-color="${t.a1}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.a1}" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" rx="16" fill="url(#g)"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title"><title id="title">${esc(title)}</title><style>text{font-family:${FONT}}.up{animation:up .7s cubic-bezier(.2,.7,.2,1) both}.fade{animation:fade .6s ease both}@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes fade{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.up,.fade{animation:none}}${process.env.STATIC ? ".up,.fade{animation:none!important}" : ""}</style><defs><linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient></defs>${frame ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${t.card}" stroke="${t.border}"/>${glowSvg}` : ""}${body}</svg>`;
}

// Section heading used at the top of most cards: a small accent label and a title.
export function heading(x, y, label, title, t, right) {
  return (
    `<g class="up">` +
    `<rect x="${x}" y="${y - 10}" width="3" height="${title ? 34 : 14}" rx="1.5" fill="url(#ac)"/>` +
    text(x + 12, y + 1, label.toUpperCase(), { size: 11, weight: 700, fill: t.a1, extra: ' letter-spacing="1.4"' }) +
    (title ? text(x + 12, y + 23, title, { size: 19, weight: 700, fill: t.text }) : "") +
    (right ? text(right.x, y + (title ? 23 : 1), right.s, { size: 13, fill: t.muted, anchor: "end" }) : "") +
    `</g>`
  );
}

// A rounded pill with an optional 24×24 simple-icons path.
export function chip(x, y, label, icon, t, { h = 30, size = 13 } = {}) {
  const iw = icon ? 15 : 7;
  const w = textWidth(label, size, 500) + iw + 24;
  const iconSvg = icon
    ? `<path transform="translate(${x + 11} ${y + (h - 14) / 2}) scale(${14 / 24})" d="${icon.path}" fill="${iconFill(icon.hex, t)}"/>`
    : `<circle cx="${x + 14}" cy="${y + h / 2}" r="3" fill="url(#ac)"/>`;
  return {
    w,
    svg: `<g><rect x="${x}" y="${y}" width="${r(w)}" height="${h}" rx="${h / 2}" fill="${t.chip}" stroke="${t.chipBorder}"/>${iconSvg}${text(
      x + 11 + iw + (icon ? 7 : 3),
      y + h / 2 + size * 0.36,
      label,
      { size, weight: 500, fill: t.text },
    )}</g>`,
  };
}

// Brand colours, unless the colour would vanish on this theme's background.
function iconFill(hex, t) {
  if (!hex) return t.muted;
  const n = parseInt(hex, 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  const dark = t === themes.dark;
  if (dark && lum < 0.3) return t.text;
  if (!dark && lum > 0.82) return t.muted;
  return `#${hex}`;
}

// Lays chips left to right, wrapping at maxW. Returns the svg and the height used.
export function flow(x, y, maxW, items, t, gap = 8, h = 30) {
  let cx = x;
  let cy = y;
  let out = "";
  for (const [label, icon] of items) {
    const probe = chip(0, 0, label, icon, t, { h });
    if (cx > x && cx + probe.w > x + maxW) {
      cx = x;
      cy += h + gap;
    }
    const c = chip(cx, cy, label, icon, t, { h });
    out += c.svg;
    cx += c.w + gap;
  }
  return { svg: out, h: cy - y + h };
}

export const glyphs = {
  link: "M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 0 1 4.2 4.2l-2 2a1 1 0 1 1-1.4-1.4l2-2a1 1 0 0 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 0 1-4.2-4.2l2-2a1 1 0 1 1 1.4 1.4l-2 2a1 1 0 0 0 1.4 1.4L12 10.6a1 1 0 0 1 1.4 0Z",
  pin: "M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7Zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5Z",
  briefcase: "M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 3h6V5H9v1Z",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9L12 2.5Z",
  repo: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5a1 1 0 0 0 0 2H20v2H6.5A2.5 2.5 0 0 1 4 19.5v-15ZM8 6v2h8V6H8Z",
  mail: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2.4V17h16V7.4l-8 5.3-8-5.3ZM5.5 7l6.5 4.3L18.5 7h-13Z",
};

export const glyph = (name, x, y, size, fill) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${r(size / 24)})" d="${glyphs[name]}" fill="${fill}"/>`;
