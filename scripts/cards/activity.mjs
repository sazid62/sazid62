import { doc, heading, r, text } from "../lib/svg.mjs";

const n = (v) => v.toLocaleString("en-US");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const utc = (d) => new Date(`${d}T00:00:00Z`);

// Levels from the quartiles of active days, as GitHub does, so one huge day
// doesn't wash every other day out.
function levels(days) {
  const counts = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
  const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  return (c) => (c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);
}

// Weeks run Sunday to Saturday; columns are weeks, rows weekdays.
export function heatmap(x, y, maxW, days, t, maxWeeks = 53) {
  const weeks = [];
  for (const d of days) {
    const wd = utc(d.date).getUTCDay();
    if (!weeks.length || wd === 0) weeks.push([]);
    weeks.at(-1)[wd] = d;
  }
  const shown = weeks.slice(-maxWeeks);
  const labelW = 30;
  const step = (maxW - labelW) / shown.length;
  const cell = r(step * 0.8);
  const top = 18;
  const level = levels(shown.flat().filter(Boolean));

  let svg = "";
  ["Mon", "Wed", "Fri"].forEach((l, i) => {
    svg += text(x, y + top + (i * 2 + 1) * step + cell * 0.8, l, { size: 10, fill: t.faint });
  });
  let lastLabel = -99;
  shown.forEach((week, ci) => {
    const first = week.find(Boolean);
    const prev = shown[ci - 1]?.find(Boolean);
    const month = utc(first.date).getUTCMonth();
    if ((!prev || utc(prev.date).getUTCMonth() !== month) && (ci - lastLabel) * step >= 26 && ci < shown.length - 1) {
      svg += text(x + labelW + ci * step, y + 10, MONTHS[month], { size: 10.5, fill: t.muted });
      lastLabel = ci;
    }
    const delay = r(ci * 0.012);
    svg += `<g class="fade" style="animation-delay:${delay}s">`;
    week.forEach((d, wd) => {
      if (!d) return;
      svg += `<rect x="${r(x + labelW + ci * step)}" y="${r(y + top + wd * step)}" width="${cell}" height="${cell}" rx="${r(cell * 0.24)}" fill="${t.heat[level(d.count)]}"><title>${d.count} on ${d.date}</title></rect>`;
    });
    svg += "</g>";
  });

  const gridH = top + 7 * step;
  // Legend, right-aligned under the grid.
  const ls = 10;
  let lx = x + maxW - 5 * (ls + 4) - 28;
  const ly = y + gridH + 12;
  svg += text(lx - 6, ly + 9, "Less", { size: 10.5, fill: t.faint, anchor: "end" });
  t.heat.forEach((c, i) => (svg += `<rect x="${lx + i * (ls + 4)}" y="${ly}" width="${ls}" height="${ls}" rx="2.5" fill="${c}"/>`));
  lx += 5 * (ls + 4) + 2;
  svg += text(lx, ly + 9, "More", { size: 10.5, fill: t.faint });
  return { svg, h: gridH + 12 + ls, weeks: shown.length };
}

function bars(x, y, w, h, days, t) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const step = w / days.length;
  const bw = r(step * 0.62);
  return days
    .map((d, i) => {
      const bh = d.count ? Math.max(4, (d.count / max) * h) : 2;
      return `<rect class="up" style="animation-delay:${r(0.3 + i * 0.015)}s" x="${r(x + i * step)}" y="${r(y + h - bh)}" width="${bw}" height="${r(bh)}" rx="${Math.min(3, bw / 2)}" fill="${d.count ? "url(#acv)" : t.border}"><title>${d.count} on ${d.date}</title></rect>`;
    })
    .join("");
}

export function activity({ w, t, gh, phone }) {
  const pad = phone ? 20 : 30;
  const inner = w - pad * 2;
  const s = gh.stats;
  let y = pad + 14;
  let svg = heading(pad, y, "Activity", phone ? "Last 6 months" : "Last 12 months", t, {
    x: w - pad,
    s: `${n(phone ? gh.lastYear.slice(-182).reduce((a, d) => a + d.count, 0) : gh.lastYearTotal)} contributions`,
  });
  y += 46;

  const hm = heatmap(pad, y, inner, gh.lastYear, t, phone ? 26 : 53);
  svg += hm.svg;
  y += hm.h + 24;
  svg += `<line x1="${pad}" x2="${w - pad}" y1="${y}" y2="${y}" stroke="${t.border}"/>`;
  y += 26;

  // Last 30 days: three numbers, then one bar per day.
  const best = s.last30.reduce((b, d) => (d.count > b.count ? d : b), { count: 0 });
  const facts = [
    ["Last 30 days", n(s.last30Total)],
    ["Per day", (s.last30Total / 30).toFixed(1)],
    ["Best day", n(best.count)],
  ];
  const barH = phone ? 56 : 70;
  if (phone) {
    const fw = inner / 3;
    facts.forEach(([l, v], i) => {
      svg += text(pad + i * fw, y + 4, l.toUpperCase(), { size: 10, weight: 700, fill: t.muted, extra: ' letter-spacing="1"' });
      svg += text(pad + i * fw, y + 30, v, { size: 22, weight: 800, fill: t.text });
    });
    y += 46;
    svg += bars(pad, y, inner, barH, s.last30, t);
    y += barH;
  } else {
    const colW = 190;
    facts.forEach(([l, v], i) => {
      const fy = y + i * 26;
      svg += text(pad, fy + 6, l, { size: 13, fill: t.muted });
      svg += text(pad + colW - 24, fy + 6, v, { size: 15, weight: 700, fill: t.text, anchor: "end" });
    });
    svg += bars(pad + colW, y - 8, inner - colW, barH, s.last30, t);
    y += barH - 8;
  }
  const h = y + pad;
  const defs = `<defs><linearGradient id="acv" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient></defs>`;
  const title = `${n(gh.lastYearTotal)} contributions in the last 12 months, ${n(s.last30Total)} in the last 30 days; best day in the last 30 days: ${best.count}.`;
  return doc({ w, h, t, title, body: defs + svg });
}

// A plain heatmap for one calendar year, for the history section.
export function year({ w, t, y: yr, phone }) {
  const pad = phone ? 18 : 26;
  let svg = text(pad, pad + 12, `${yr.year}`, { size: 15, weight: 700, fill: t.text });
  svg += text(w - pad, pad + 12, `${n(yr.total)} contributions`, { size: 13, fill: t.muted, anchor: "end" });
  const hm = heatmap(pad, pad + 30, w - pad * 2, yr.days, t, 53);
  svg += hm.svg;
  const h = pad + 30 + hm.h + pad;
  return doc({ w, h, t, title: `${n(yr.total)} contributions in ${yr.year}`, body: svg, glow: false });
}
