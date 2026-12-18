import { doc, flow, glyph, lines, text, textWidth, wrap } from "../lib/svg.mjs";

// Avatar, name, role and a one-line pitch. Wide: avatar beside the text.
// Phone: avatar beside the name, the pitch underneath at full width.
export function header({ w, t, profile, gh, phone }) {
  const pad = phone ? 22 : 34;
  const av = phone ? 76 : 128;
  const x0 = pad + av + (phone ? 18 : 30);
  const nameSize = phone ? 25 : 38;
  const roleSize = phone ? 13.5 : 15.5;
  const tagSize = phone ? 14 : 15.5;
  const tagX = phone ? pad : x0;
  const tagW = w - tagX - pad;
  const tag = wrap(profile.tagline, tagSize, tagW);
  const now = profile.now.map((s) => [s, null]);

  let y = pad + (phone ? 6 : 8);
  let svg = "";
  const avY = pad;

  svg += `<g class="up">${text(x0, y + 10, "HI, I'M", { size: 11, weight: 700, fill: t.a1, extra: ' letter-spacing="1.6"' })}`;
  y += 10 + nameSize + 4;
  svg += text(x0, y, profile.name, { size: nameSize, weight: 800, fill: t.text, extra: ' letter-spacing="-.5"' });
  y += roleSize + (phone ? 10 : 14);

  // Role at company · location, each with a small glyph.
  const roleText = `${profile.role} at ${profile.company.name}`;
  svg += glyph("briefcase", x0, y - roleSize + 1.5, roleSize, t.faint);
  svg += text(x0 + roleSize + 6, y, roleText, { size: roleSize, weight: 500, fill: t.muted });
  const locX = x0 + roleSize + 6 + textWidth(roleText, roleSize, 500) + 18;
  if (!phone) {
    svg += glyph("pin", locX, y - roleSize + 1.5, roleSize, t.faint);
    svg += text(locX + roleSize + 5, y, profile.location, { size: roleSize, weight: 500, fill: t.muted });
  } else {
    y += roleSize + 9;
    svg += glyph("pin", x0, y - roleSize + 1.5, roleSize, t.faint);
    svg += text(x0 + roleSize + 6, y, profile.location, { size: roleSize, weight: 500, fill: t.muted });
  }
  svg += "</g>";

  y = phone ? Math.max(y, avY + av) + 24 : y + 32;
  svg += `<g class="up" style="animation-delay:.12s">${lines(tagX, y, tag, tagSize * 1.5, { size: tagSize, fill: t.text })}</g>`;
  y += (tag.length - 1) * tagSize * 1.5 + 18;
  const chips = flow(tagX, y, tagW, now, t, 8, phone ? 28 : 30);
  svg += `<g class="up" style="animation-delay:.22s">${chips.svg}</g>`;
  y += chips.h;

  const h = Math.max(y, avY + av) + pad;
  const cy = phone ? avY + av / 2 : h / 2;
  const cx = pad + av / 2;
  const avatar =
    `<g class="fade"><defs><clipPath id="av"><circle cx="${cx}" cy="${cy}" r="${av / 2 - 4}"/></clipPath></defs>` +
    `<circle cx="${cx}" cy="${cy}" r="${av / 2}" fill="none" stroke="url(#ac)" stroke-width="2.5"/>` +
    `<image href="${gh.avatar}" x="${cx - av / 2 + 4}" y="${cy - av / 2 + 4}" width="${av - 8}" height="${av - 8}" clip-path="url(#av)" preserveAspectRatio="xMidYMid slice"/></g>`;

  return doc({ w, h, t, title: `${profile.name}, ${profile.role} at ${profile.company.name}. ${profile.tagline}`, body: avatar + svg });
}
