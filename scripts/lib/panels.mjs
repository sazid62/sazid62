// The README's panels. Each takes a theme and phone (true for the narrow
// variant) and returns one SVG document.
import {
  PAD, TITLE_H, WIDTH, box, esc, fmt, grid, hline, icon, mark, measure, plural, r1, rect, richText, richWrap,
  sectionTitle, shortDate, svg, text, unbold, vline, wrap,
} from "./draw.mjs";

// ─── Header: name, then one pill per link ───────────────────────────────────
// One virtual row split into separate images, so every pill is its own link.
// An image's share of the row is its width in the README.
const HEADER = { desktop: { w: 880, h: 50 }, phone: { w: 400, h: 52 } };
export const nameShare = (p) => 1 - p.links.reduce((s, l) => s + l.share, 0) - 0.005;

export function brand(p, t, phone) {
  const { w: W, h: H } = HEADER[phone ? "phone" : "desktop"];
  const body = text(0, phone ? 24 : 23, p.name, { size: phone ? 18 : 22, weight: 700, fill: t.fg })
    + text(0, 44, p.role, { size: phone ? 12.5 : 14, fill: t.muted });
  return svg(Math.round(W * nameShare(p)), H, `${p.name}, ${p.role}`, body);
}

export function pill(link, filled, t, phone) {
  const { w: W, h: H } = HEADER[phone ? "phone" : "desktop"];
  const w = Math.round(W * link.share);
  const h = phone ? 40 : 38, y = (H - h) / 2, x = phone ? 4 : 8, bw = w - x;
  const fg = filled ? t.onAccent : t.fg;
  const shape = filled
    ? rect(x, y, bw, h, t.accentFill, { r: h / 2 })
    : rect(x + 0.5, y + 0.5, bw - 1, h - 1, t.canvas, { r: h / 2, stroke: t.border });
  const label = phone ? "" : link.label; // a phone shows the icon only
  const size = 15, is = 16;
  const cw = is + (label ? 8 + measure(label, size, 600) : 0);
  const cx = x + (bw - cw) / 2;
  const body = shape + icon(link.icon, cx, y + (h - is) / 2, is, fg)
    + (label ? text(cx + is + 8, y + h / 2 + 5, label, { size, weight: 600, fill: fg }) : "");
  return svg(w, H, link.label, body);
}

// ─── Hero: headline, intro, facts ───────────────────────────────────────────

function fact(t, x, y, w, h, [ic, label, value], phone) {
  const b = 36, by = y + (h - b) / 2;
  return rect(x + PAD, by, b, b, t.accentSoft, { r: 8 }) + icon(ic, x + PAD + 9, by + 9, 18, t.accent)
    + text(x + PAD + b + 12, y + h / 2 - 3, label, { size: 12.5, fill: t.muted })
    + text(x + PAD + b + 12, y + h / 2 + 15, value, { size: phone ? 14 : 14.5, weight: 600, fill: t.fg });
}

export function hero(p, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const hs = phone ? 28 : 38;
  let y = hs, body = "";
  if (phone) {
    p.headline.forEach((part, i) => {
      body += text(0, y, part, { size: hs, weight: 700, fill: i ? t.faint : t.fg, spacing: -0.5 });
      if (i < p.headline.length - 1) y += hs * 1.15;
    });
  } else {
    // One <text>, so the viewer's font sets the space between the halves.
    body += `<text x="0" y="${y}" font-size="${hs}" font-weight="700" fill="${t.fg}" letter-spacing="-0.8">${esc(p.headline[0])} <tspan fill="${t.faint}">${esc(p.headline[1])}</tspan></text>`;
  }
  y += phone ? 14 : 18;
  const is = phone ? 15 : 16.5;
  for (const line of wrap(p.intro, W, is)) {
    y += phone ? 22 : 25;
    body += text(0, y, line, { size: is, fill: t.muted });
  }
  y += 22;
  const th = 70;
  if (phone) {
    body += box(t, 0, y, W, th * p.facts.length);
    p.facts.forEach((f, i) => {
      if (i) body += hline(t, 1, W - 1, y + th * i);
      body += fact(t, 0, y + th * i, W, th, f, true);
    });
    y += th * p.facts.length;
  } else {
    // Each fact gets the width its words need, plus an even share of the rest.
    const need = p.facts.map(([, l, v]) => PAD * 2 + 48 + Math.max(measure(l, 12.5), measure(v, 14.5, 600)));
    const spare = (W - need.reduce((a, b) => a + b, 0)) / p.facts.length;
    body += box(t, 0, y, W, th);
    let x = 0;
    p.facts.forEach((f, i) => {
      if (i) body += vline(t, x, y + 1, y + th - 1);
      body += fact(t, x, y, need[i] + spare, th, f, false);
      x += need[i] + spare;
    });
    y += th;
  }
  const alt = `${p.headline.join(" ")} ${p.intro} ${p.facts.map(([, l, v]) => `${l}: ${v}.`).join(" ")}`;
  return svg(W, y + 2, alt, body);
}

// ─── GitHub activity: four numbers, each with a small chart ─────────────────

// Bars along the bottom of a stat; x, y is the chart's top left.
function bars(t, x, y, w, h, values, { gap, highlight, labels }) {
  const max = Math.max(1, ...values), bw = (w - gap * (values.length - 1)) / values.length, hh = h - 4;
  let out = "";
  values.forEach((v, i) => {
    const bh = Math.max(values.length > 40 ? 2 : 3, (v / max) * hh), bx = x + i * (bw + gap);
    out += rect(bx, y + hh - bh, bw, bh, i === highlight ? t.accent : t.bar, { r: Math.min(2, bw / 2) });
    if (labels?.[i]) out += text(bx + bw / 2, y + h + 12, labels[i], { size: 11, fill: t.faint, anchor: "middle" });
  });
  return out;
}
const ends = (t, x, y, w, h, first, last) =>
  text(x, y + h + 12, first, { size: 11.5, fill: t.faint }) + text(x + w, y + h + 12, last, { size: 11.5, fill: t.faint, anchor: "end" });

export function stats(p, d, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const cols = phone ? 2 : 4, ch = phone ? 150 : 156, cw = W / cols;
  const big = phone ? 26 : 32, ip = phone ? 16 : PAD;
  const busiest = d.weekdays.indexOf(Math.max(...d.weekdays));
  const tiles = [
    {
      label: "Last 12 months", value: fmt(d.yearTotal), sub: "contributions",
      chart: (x, y, w, h) => bars(t, x, y, w, h, d.months.map((m) => m.count), { gap: 3, highlight: 11 }) + ends(t, x, y, w, h, d.months[0].label, d.months[11].label),
    },
    {
      label: "Active days", value: `${fmt(d.activeDays)} days`, sub: `of the last ${fmt(d.totalDays)}`,
      chart: (x, y, w, h) => bars(t, x, y, w, h, d.weekdays, { gap: 5, highlight: busiest, labels: [..."MTWTFSS"] }),
    },
    {
      label: "Longest streak", value: plural(d.longest.len, "day"),
      sub: d.longest.len ? `${shortDate(d.longest.start)} – ${shortDate(d.longest.end, true)}` : "none yet",
      chart: (x, y, w, h) => d.streakDays.length
        ? bars(t, x, y, w, h, d.streakDays.map((s) => s.count), { gap: d.streakDays.length > 60 ? 1 : 2 })
          + ends(t, x, y, w, h, shortDate(d.streakDays[0].date), shortDate(d.streakDays.at(-1).date))
        : "",
    },
    {
      label: "All time", value: fmt(d.allTime), sub: `contributions since ${p.since}`,
      chart: (x, y, w, h) => bars(t, x, y, w, h, d.perYear.map((py) => py.count), {
        gap: 6, highlight: d.perYear.length - 1, labels: d.perYear.map((py) => `’${String(py.year).slice(2)}`),
      }),
    },
  ];
  const rows = Array.from({ length: Math.ceil(tiles.length / cols) }, (_, i) => ({ y: TITLE_H + i * ch, h: ch }));
  let body = sectionTitle(t, W, "GitHub activity", `Updated ${shortDate(d.today, true)}`) + grid(t, W, rows, cols);
  tiles.forEach((c, i) => {
    const x = (i % cols) * cw, y = TITLE_H + Math.floor(i / cols) * ch;
    body += text(x + ip, y + 28, c.label, { size: 13, fill: t.muted })
      + text(x + ip, y + 34 + big, c.value, { size: big, weight: 700, fill: t.fg, spacing: -0.5 })
      + text(x + ip, y + 55 + big, c.sub, { size: 12.5, fill: t.muted })
      + c.chart(x + ip, y + ch - 50, cw - ip * 2, 30);
  });
  const alt = `On GitHub: ${fmt(d.yearTotal)} contributions in the last 12 months, active on ${fmt(d.activeDays)} of the last ${fmt(d.totalDays)} days, longest streak ${plural(d.longest.len, "day")}, ${fmt(d.allTime)} contributions since ${p.since}.`;
  return svg(W, TITLE_H + rows.length * ch + 1, alt, body);
}

// ─── About me: icon cards in a grid ─────────────────────────────────────────

export function about(p, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const cols = phone ? 1 : 2, cw = W / cols, ip = phone ? 16 : 18;
  const b = 32, ts = 13.5, lh = 20;
  const items = p.about.map(([ic, title, body]) => ({ ic, title, lines: wrap(body, cw - ip * 2, ts) }));
  const rows = [];
  for (let i = 0, y = TITLE_H; i < items.length; i += cols) {
    const row = items.slice(i, i + cols);
    const h = ip * 2 - 2 + b + 24 + (Math.max(...row.map((it) => it.lines.length)) - 1) * lh;
    rows.push({ y, h, items: row });
    y += h;
  }
  let body = sectionTitle(t, W, "About me") + grid(t, W, rows, cols);
  for (const { y, items: row } of rows) {
    row.forEach((it, j) => {
      const x = j * cw;
      body += rect(x + ip, y + ip, b, b, t.accentSoft, { r: 8 }) + icon(it.ic, x + ip + 8, y + ip + 8, 16, t.accent)
        + text(x + ip + b + 12, y + ip + b / 2 + 5.5, it.title, { size: 15.5, weight: 700, fill: t.fg });
      it.lines.forEach((line, k) => { body += text(x + ip, y + ip + b + 24 + k * lh, line, { size: ts, fill: t.muted }); });
    });
  }
  const last = rows.at(-1);
  return svg(W, last.y + last.h + 1, `About me: ${p.about.map(([, title, s]) => `${title}: ${s}`).join(" ")}`, body);
}

// ─── Experience ─────────────────────────────────────────────────────────────

export function experience(p, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const ip = phone ? 16 : PAD, m = 44, ts = 14, lh = 21;
  const tx = ip + m + 14, bx = phone ? ip + 14 : tx + 14, maxW = W - bx - ip;
  let inner = "", y = TITLE_H;
  const rows = [];
  for (const e of p.experience) {
    inner += rect(ip, y + ip, m, m, t.accentSoft, { r: 10 })
      + text(ip + m / 2, y + ip + m / 2 + 5.5, e.mark, { size: 15, weight: 700, fill: t.accent, anchor: "middle" })
      + text(tx, y + ip + 18, e.org, { size: 17, weight: 700, fill: t.fg });
    inner += phone
      ? text(tx, y + ip + 39, `${e.role} · ${e.dates}`, { size: 13, fill: t.muted })
      : text(tx, y + ip + 39, e.role, { size: 14, fill: t.muted }) + text(W - ip, y + ip + 18, e.dates, { size: 13, fill: t.faint, anchor: "end" });
    let py = y + ip + m + 22;
    for (const point of e.points) {
      const lines = richWrap(point, maxW, ts);
      inner += `<circle cx="${r1(bx - 11)}" cy="${r1(py - 4.5)}" r="2.5" fill="${t.faint}"/>`;
      lines.forEach((line, k) => { inner += richText(bx, py + k * lh, line, ts, t.muted, t.fg); });
      py += lines.length * lh + 6;
    }
    const h = py - y + ip - 20;
    rows.push({ y, h });
    y += h;
  }
  const alt = `Experience: ${p.experience.map((e) => `${e.role} at ${e.org}, ${e.dates}: ${e.points.map(unbold).join("; ")}.`).join(" ")}`;
  return svg(W, y + 1, alt, sectionTitle(t, W, "Experience") + grid(t, W, rows, 1) + inner);
}

// ─── Card grids: featured work and open source ──────────────────────────────

// A small rounded label: accent (an employer), live (shipped), neutral.
function tag(t, right, y, label, tone) {
  const live = tone === "live";
  const w = measure(label, 11.5, 600) + (live ? 26 : 16);
  const [bg, fg] = tone === "accent" ? [t.accentSoft, t.accent] : live ? [t.okSoft, t.ok] : [t.subtle, t.muted];
  return {
    w,
    svg: rect(right - w, y, w, 22, bg, { r: 11 })
      + (live ? `<circle cx="${r1(right - w + 11)}" cy="${y + 11}" r="3" fill="${fg}"/>` : "")
      + text(right - w / 2 + (live ? 5 : 0), y + 15, label, { size: 11.5, weight: 600, fill: fg, anchor: "middle" }),
  };
}

// Cards of name, tags, a paragraph and a footer line with a leading icon or
// dot. A row is as tall as its tallest card.
function cards(t, phone, title, items) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const cols = phone ? 1 : 2, cw = W / cols, ip = phone ? 16 : PAD;
  const ts = 14, lh = 20, fs = 12.5, fl = 18;
  const laid = items.map((it) => ({ ...it, lines: wrap(it.text, cw - ip * 2, ts), foot: wrap(it.foot, cw - ip * 2 - 22, fs) }));
  const heightOf = (it) => 58 + (it.lines.length - 1) * lh + 27 + (it.foot.length - 1) * fl + 18;
  const rows = [];
  for (let i = 0, y = TITLE_H; i < laid.length; i += cols) {
    const row = laid.slice(i, i + cols);
    const h = Math.max(...row.map(heightOf));
    rows.push({ y, h, items: row });
    y += h;
  }
  let body = sectionTitle(t, W, title) + grid(t, W, rows, cols);
  for (const { y, items: row } of rows) {
    row.forEach((it, j) => {
      const x = j * cw;
      body += text(x + ip, y + 33, it.name, { size: 16.5, weight: 700, fill: t.fg });
      let right = x + cw - ip;
      for (const [label, tone] of it.tags) {
        const g = tag(t, right, y + 16, label, tone);
        body += g.svg;
        right -= g.w + 6;
      }
      it.lines.forEach((line, k) => { body += text(x + ip, y + 58 + k * lh, line, { size: ts, fill: t.muted }); });
      const fy = y + 58 + (it.lines.length - 1) * lh + 14;
      body += it.dot ? `<circle cx="${r1(x + ip + 7)}" cy="${r1(fy + 9)}" r="5" fill="${it.dot}"/>` : icon("box", x + ip, fy + 1.5, 15, t.faint);
      it.foot.forEach((line, k) => { body += text(x + ip + 22, fy + 13 + k * fl, line, { size: fs, fill: t.faint }); });
    });
  }
  const last = rows.at(-1);
  const alt = `${title}: ${items.map((it) => `${it.name}: ${it.text} ${it.foot}.`).join(" ")}`;
  return svg(W, last.y + last.h + 1, alt, body);
}

export const projects = (p, t, phone) =>
  cards(t, phone, "Featured work", p.projects.map((x) => ({ name: x.name, text: x.text, tags: x.tags, foot: x.stack.join(" · ") })));

export const openSource = (p, repos, t, phone) =>
  cards(t, phone, "Open source", p.openSource.map((o, i) => {
    const lang = repos[i].primaryLanguage;
    return { name: o.name, text: o.text, tags: [], dot: lang?.color ?? t.faint, foot: `${lang?.name ?? "Code"} · github.com/${p.login}/${o.repo}` };
  }));

// ─── Tech stack: one row per group ──────────────────────────────────────────

function chip(t, logos, x, y, [name, logo]) {
  const h = 28, ls = 14, size = 13;
  const w = Math.ceil(10 + ls + 7 + measure(name, size, 500) + 12);
  return {
    w,
    svg: rect(x + 0.5, y + 0.5, w - 1, h - 1, "none", { r: h / 2, stroke: t.border })
      + mark(logos, logo, x + 10, y + (h - ls) / 2, ls, t.muted)
      + text(x + 10 + ls + 7, y + h / 2 + 4.7, name, { size, weight: 500, fill: t.fg }),
  };
}

export function stack(p, logos, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const ip = phone ? 16 : PAD, pad = 14, gap = 8, ch = 28, labelW = 150;
  const x0 = phone ? ip : ip + labelW, maxX = W - ip;
  let inner = "", y = TITLE_H;
  p.stack.forEach((group, gi) => {
    if (gi) inner += hline(t, 1, W - 1, y);
    inner += text(ip, y + pad + ch / 2 + 4.8, group.title, { size: 13.5, weight: 500, fill: t.muted });
    let x = x0, rowY = phone ? y + pad + ch + 2 : y + pad;
    for (const item of group.items) {
      const w = chip(t, logos, 0, 0, item).w;
      if (x + w > maxX && x > x0) { x = x0; rowY += ch + gap; }
      inner += chip(t, logos, x, rowY, item).svg;
      x += w + gap;
    }
    y = rowY + ch + pad;
  });
  const total = p.stack.reduce((n, g) => n + g.items.length, 0);
  const alt = `Tech stack: ${p.stack.map((g) => `${g.title} (${g.blurb}): ${g.items.map((i) => i[0]).join(", ")}.`).join(" ")}`;
  return svg(W, y + 1, alt, sectionTitle(t, W, "Tech stack", `${total} tools`) + box(t, 0, TITLE_H, W, y - TITLE_H) + inner);
}

// ─── Last 30 days: a bar a day, the daily average dashed ────────────────────

export function recent(d, t, phone) {
  const W = WIDTH[phone ? "phone" : "desktop"];
  const days = d.recent, total = days.reduce((s, x) => s + x.count, 0), avg = total / days.length;
  const max = Math.max(1, ...days.map((x) => x.count));
  const ip = phone ? 16 : PAD, ch = phone ? 150 : 180;
  const cx = ip, cy = TITLE_H + 30, cw = W - ip * 2, chartH = ch - 66;
  const gap = phone ? 3 : 5, bw = (cw - gap * (days.length - 1)) / days.length;
  const views = d.views == null ? [] : [`${fmt(d.views)} profile ${d.views === 1 ? "view" : "views"}`];
  const note = [...views, `${fmt(total)} contributions`, ...(phone && views.length ? [] : [`${r1(avg)} a day`])].join(" · ");
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a));
  let body = sectionTitle(t, W, "Last 30 days", note) + box(t, 0, TITLE_H, W, ch);
  days.forEach((day, i) => {
    const bh = day.count ? Math.max(3, (day.count / max) * chartH) : 2, bx = cx + i * (bw + gap);
    const top = day === busiest && day.count;
    body += rect(bx, cy + chartH - bh, bw, bh, day.count ? (top ? t.accent : t.bar) : t.track, { r: 2 });
    if (top) body += text(bx + bw / 2, cy + chartH - bh - 6, fmt(day.count), { size: 11.5, weight: 600, fill: t.accent, anchor: "middle" });
    const lastDay = i === days.length - 1;
    if ((i % 7 === 0 && i < days.length - 4) || lastDay) {
      const anchor = i === 0 ? "start" : lastDay ? "end" : "middle";
      const lx = anchor === "start" ? bx : anchor === "end" ? bx + bw : bx + bw / 2;
      body += text(lx, cy + chartH + 20, lastDay ? "Today" : shortDate(day.date), { size: 11.5, fill: t.faint, anchor });
    }
  });
  if (avg > 0) body += `<path d="M${cx} ${r1(cy + chartH - (avg / max) * chartH)}H${cx + cw}" stroke="${t.muted}" stroke-dasharray="4 4" opacity="0.6"/>`;
  const viewsAlt = d.views == null ? "" : ` ${fmt(d.views)} profile views in all.`;
  return svg(W, TITLE_H + ch + 1, `${fmt(total)} contributions in the last 30 days, ${r1(avg)} a day on average.${viewsAlt}`, body);
}
