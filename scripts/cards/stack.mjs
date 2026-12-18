import { doc, flow, heading, text } from "../lib/svg.mjs";

// Tech stack: a label column and wrapping chips. On a phone the label sits
// above its chips.
export function stack({ w, t, profile, icon, phone }) {
  const pad = phone ? 20 : 30;
  const labelW = phone ? 0 : 150;
  const chipH = phone ? 28 : 30;
  let y = pad + 14;
  let svg = heading(pad, y, "Toolbox", "Tech I use", t);
  y += 52;

  profile.stack.forEach((g, i) => {
    if (i) {
      svg += `<line x1="${pad}" x2="${w - pad}" y1="${y - (phone ? 12 : 14)}" y2="${y - (phone ? 12 : 14)}" stroke="${t.border}" stroke-dasharray="2 4"/>`;
    }
    const items = g.items.map(([label, slug]) => [label, icon(slug)]);
    if (phone) {
      svg += text(pad, y + 4, g.group.toUpperCase(), { size: 10.5, weight: 700, fill: t.muted, extra: ' letter-spacing="1.2"' });
      y += 14;
    } else {
      svg += text(pad, y + chipH / 2 + 5, g.group, { size: 14, weight: 600, fill: t.muted });
    }
    const f = flow(pad + labelW, y, w - pad * 2 - labelW, items, t, 8, chipH);
    svg += `<g class="up" style="animation-delay:${i * 0.07}s">${f.svg}</g>`;
    y += f.h + (phone ? 24 : 28);
  });
  const h = y - (phone ? 24 : 28) + pad;
  const title = profile.stack.map((g) => `${g.group}: ${g.items.map(([l]) => l).join(", ")}`).join(". ");
  return doc({ w, h, t, title, body: svg });
}
