import { doc, esc, glyph, r, text, textWidth } from "../lib/svg.mjs";

// One clickable link pill. GitHub strips links inside SVGs, so each link is
// its own image wrapped in an <a> in the README.
export function badge({ link, icon, t, phone }) {
  const w = phone ? 132 : 276;
  const h = phone ? 46 : 58;
  const is = phone ? 16 : 20;
  const ix = phone ? 14 : 18;
  const iconSvg = icon
    ? `<path transform="translate(${ix} ${(h - is) / 2}) scale(${r(is / 24)})" d="${icon.path}" fill="${t.text}"/>`
    : glyph(link.icon === "mail" ? "mail" : "link", ix, (h - is) / 2, is, t.text);
  const tx = ix + is + (phone ? 9 : 12);
  let body = `<g class="up">${iconSvg}`;
  if (phone) body += text(tx, h / 2 + 5, link.label, { size: 14, weight: 600, fill: t.text });
  else {
    body += text(tx, h / 2 - 2, link.label, { size: 15, weight: 600, fill: t.text });
    body += text(tx, h / 2 + 15, link.sub, { size: 12, fill: t.muted });
    // A small arrow on the right says "this goes somewhere".
    const ax = w - 26;
    body += `<path d="M${ax} ${h / 2 + 4}l8-8M${ax + 2} ${h / 2 - 4}h6v6" stroke="${t.faint}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  body += "</g>";
  if (textWidth(link.label, 14, 600) > w - tx - 8 && phone) throw new Error(`Link label "${esc(link.label)}" is too long for the phone badge.`);
  return doc({ w, h, t, title: `${link.label}: ${link.sub ?? link.url}`, body, glow: false });
}
