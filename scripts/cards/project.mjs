import { doc, glyph, lines, text, textWidth, wrap } from "../lib/svg.mjs";

export const projectWidth = (phone) => (phone ? 236 : 432);

// Lay a project out without drawing it, so every card in the grid can share
// the tallest card's height.
export function projectLayout(p, phone) {
  const w = projectWidth(phone);
  const pad = phone ? 16 : 22;
  const size = phone ? 12.5 : 13.5;
  const desc = wrap(p.description || p.blurb || "", size, w - pad * 2, 400, phone ? 5 : 3);
  const h = pad + 28 + 14 + desc.length * size * 1.5 + 22 + 20 + pad - 6;
  return { w, pad, size, desc, h };
}

const month = (iso) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function project({ p, t, phone, h }) {
  const { w, pad, size, desc } = projectLayout(p, phone);
  const nameSize = phone ? 15 : 17;
  let svg = `<g class="up">`;
  svg += glyph("repo", pad, pad + 2, nameSize, t.faint);
  svg += text(pad + nameSize + 8, pad + nameSize, p.name, { size: nameSize, weight: 700, fill: t.text });
  if (p.homepageUrl && !phone) {
    const lx = pad + nameSize + 8 + textWidth(p.name, nameSize, 700) + 10;
    svg += `<rect x="${lx}" y="${pad + 1}" width="38" height="19" rx="9.5" fill="none" stroke="${t.a2}"/>`;
    svg += text(lx + 19, pad + 14.5, "Live", { size: 10.5, weight: 700, fill: t.a2, anchor: "middle" });
  }
  svg += lines(pad, pad + 28 + 18, desc, size * 1.5, { size, fill: t.muted });

  // Footer: language, stars, last push.
  const fy = h - pad;
  let fx = pad;
  if (p.primaryLanguage) {
    svg += `<circle cx="${fx + 5}" cy="${fy - 4}" r="5" fill="${p.primaryLanguage.color ?? t.faint}"/>`;
    svg += text(fx + 15, fy, p.primaryLanguage.name, { size: 12, fill: t.muted });
    fx += 15 + textWidth(p.primaryLanguage.name, 12) + 16;
  }
  if (p.stargazerCount) {
    svg += glyph("star", fx, fy - 11, 13, t.faint);
    svg += text(fx + 17, fy, String(p.stargazerCount), { size: 12, fill: t.muted });
    fx += 17 + textWidth(String(p.stargazerCount), 12) + 16;
  }
  if (!phone) svg += text(w - pad, fy, `Updated ${month(p.pushedAt)}`, { size: 12, fill: t.faint, anchor: "end" });
  svg += "</g>";
  return doc({ w, h, t, title: `${p.name}: ${p.description || p.blurb || ""}`, body: svg, glow: false });
}
