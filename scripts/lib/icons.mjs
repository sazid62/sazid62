// Brand icons from simple-icons (CC0). The ones in use are kept in
// scripts/icons.json, so a build only goes to the CDN for a new slug.
import { readFile, writeFile } from "node:fs/promises";

const CACHE = new URL("../icons.json", import.meta.url);
const CDN = "https://cdn.jsdelivr.net/npm/simple-icons@16";

export async function loadIcons(slugs) {
  const cache = JSON.parse(await readFile(CACHE, "utf8").catch(() => "{}"));
  const missing = [...new Set(slugs)].filter((s) => s && !cache[s]);
  if (missing.length) {
    const data = await (await fetch(`${CDN}/data/simple-icons.json`)).json();
    const slugOf = (x) =>
      x.slug ?? x.title.toLowerCase().replace(/\+/g, "plus").replace(/\./g, "dot").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
    const hex = new Map(data.map((x) => [slugOf(x), x.hex]));
    for (const slug of missing) {
      const res = await fetch(`${CDN}/icons/${slug}.svg`);
      if (!res.ok) throw new Error(`simple-icons has no "${slug}"; use null for a plain chip.`);
      const path = (await res.text()).match(/ d="([^"]+)"/)[1];
      cache[slug] = { path, hex: hex.get(slug) };
    }
    const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(CACHE, `${JSON.stringify(sorted, null, 1)}\n`);
  }
  return (slug) => (slug ? cache[slug] : null);
}
