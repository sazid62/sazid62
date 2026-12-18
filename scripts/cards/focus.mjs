import { doc, heading, lines, text, wrap } from "../lib/svg.mjs";

// "What I work on": numbered items, two columns wide, one on a phone.
export function focus({ w, t, profile, phone }) {
  const pad = phone ? 20 : 30;
  const cols = phone ? 1 : 2;
  const gapX = 34;
  const colW = (w - pad * 2 - gapX * (cols - 1)) / cols;
  const textX = 44;
  const bodySize = phone ? 13 : 13.5;
  const lh = bodySize * 1.5;

  const items = profile.focus.map((f) => ({ ...f, body: wrap(f.body, bodySize, colW - textX) }));
  const itemH = (it) => 22 + it.body.length * lh;

  let y = pad + 14;
  let svg = heading(pad, y, "About", "What I work on", t);
  y += 50;

  for (let i = 0; i < items.length; i += cols) {
    const row = items.slice(i, i + cols);
    const rowH = Math.max(...row.map(itemH));
    row.forEach((it, j) => {
      const x = pad + j * (colW + gapX);
      const num = String(i + j + 1).padStart(2, "0");
      svg +=
        `<g class="up" style="animation-delay:${(i + j) * 0.06}s">` +
        `<rect x="${x}" y="${y - 2}" width="32" height="32" rx="9" fill="${t.chip}" stroke="${t.chipBorder}"/>` +
        text(x + 16, y + 19, num, { size: 12, weight: 800, fill: "url(#ac)", anchor: "middle" }) +
        text(x + textX, y + 12, it.title, { size: phone ? 14.5 : 15, weight: 700, fill: t.text }) +
        lines(x + textX, y + 13 + lh, it.body, lh, { size: bodySize, fill: t.muted }) +
        `</g>`;
    });
    y += rowH + (phone ? 18 : 22);
  }
  const h = y - (phone ? 18 : 22) + pad + 4;
  return doc({ w, h, t, title: profile.focus.map((f) => `${f.title}: ${f.body}`).join(" "), body: svg });
}
