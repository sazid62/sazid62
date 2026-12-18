import { doc, text } from "../lib/svg.mjs";

const n = (v) => v.toLocaleString("en-US");
const day = (d, year) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

// Four headline numbers. Wide: one row. Phone: two by two.
export function stats({ w, t, gh, phone }) {
  const s = gh.stats;
  const tiles = [
    { value: n(gh.lastYearTotal), label: "Contributions", note: "in the last 12 months" },
    { value: `${s.current.len}`, unit: s.current.len === 1 ? "day" : "days", label: "Current streak", note: s.current.len ? `since ${day(s.current.start)}` : "starts with the next commit" },
    { value: `${s.longest.len}`, unit: "days", label: "Longest streak", note: s.longest.len ? `${day(s.longest.start)} – ${day(s.longest.end, true)}` : "" },
    { value: n(s.total), label: "All-time", note: `contributions since ${s.since}` },
  ];
  const pad = phone ? 16 : 18;
  const cols = phone ? 2 : 4;
  const gap = phone ? 10 : 12;
  const tw = (w - pad * 2 - gap * (cols - 1)) / cols;
  const th = phone ? 104 : 112;
  const rows = Math.ceil(tiles.length / cols);
  const h = pad * 2 + rows * th + (rows - 1) * gap;

  const body = tiles
    .map((tile, i) => {
      const x = pad + (i % cols) * (tw + gap);
      const y = pad + Math.floor(i / cols) * (th + gap);
      const vs = phone ? 28 : 34;
      const ix = x + (phone ? 16 : 20);
      const unit = tile.unit
        ? `<tspan font-size="${phone ? 14 : 15}" font-weight="600" fill="${t.muted}" dx="5">${tile.unit}</tspan>`
        : "";
      return (
        `<g class="up" style="animation-delay:${i * 0.08}s">` +
        `<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="12" fill="${t.chip}" stroke="${t.chipBorder}"/>` +
        text(ix, y + (phone ? 27 : 30), tile.label.toUpperCase(), { size: 10.5, weight: 700, fill: t.muted, extra: ' letter-spacing="1.2"' }) +
        `<text x="${ix}" y="${y + (phone ? 64 : 72)}" font-size="${vs}" font-weight="800" fill="url(#ac)" letter-spacing="-.5">${tile.value}${unit}</text>` +
        text(ix, y + th - (phone ? 16 : 18), tile.note, { size: phone ? 11 : 12, fill: t.faint }) +
        `</g>`
      );
    })
    .join("");

  const title = tiles.map((x) => `${x.label}: ${x.value}${x.unit ? ` ${x.unit}` : ""} (${x.note})`).join(". ");
  return doc({ w, h, t, title, body, glow: false });
}
