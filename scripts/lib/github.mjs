// Everything the panels need from GitHub, fetched once per build.
import { execSync } from "node:child_process";
import { MONTHS } from "./draw.mjs";

function token() {
  const env = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  try {
    return execSync("gh auth token", { encoding: "utf8" }).trim();
  } catch {
    throw new Error("Set GITHUB_TOKEN (or log in with `gh auth login`) to build the profile.");
  }
}

async function graphql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token()}`, "Content-Type": "application/json", "User-Agent": "profile-readme-build" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub GraphQL: ${JSON.stringify(json.errors ?? json)}`);
  return json.data;
}

const CAL = "contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }";
const days = (cal) => cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));
const sum = (ds) => ds.reduce((s, d) => s + d.count, 0);

// The visitor counter's total, read without adding a visit. A failure only
// leaves the number out.
export async function profileViews(counter) {
  try {
    const res = await fetch(`${counter}&query_only=true`, { headers: { "User-Agent": "profile-readme-build" } });
    const counts = res.ok ? [...(await res.text()).matchAll(/>([\d,]+)<\/text>/g)] : [];
    return counts.length ? Number(counts.at(-1)[1].replace(/,/g, "")) : null;
  } catch {
    return null;
  }
}

export async function loadGitHub(profile) {
  const { user } = await graphql(
    `query($login: String!) { user(login: $login) { contributionsCollection { contributionYears ${CAL} } } }`,
    { login: profile.login },
  );
  const lastYear = days(user.contributionsCollection.contributionCalendar);
  const today = lastYear.at(-1).date; // the calendar's own today

  const years = user.contributionsCollection.contributionYears.sort((a, b) => a - b);
  const q = years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { ${CAL} }`).join("\n");
  const byYear = (await graphql(`query($login: String!) { user(login: $login) { ${q} } }`, { login: profile.login })).user;
  const perYearDays = years.map((y) => [y, days(byYear[`y${y}`].contributionCalendar).filter((d) => d.date <= today)]);

  const byDate = new Map();
  for (const [, ds] of perYearDays) for (const d of ds) byDate.set(d.date, d);
  for (const d of lastYear) byDate.set(d.date, d);
  const all = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

  // The longest run of days with at least one contribution.
  let longest = { len: 0 }, run = { len: 0 };
  for (const d of all) {
    run = d.count > 0 ? (run.len ? { ...run, len: run.len + 1, end: d.date } : { len: 1, start: d.date, end: d.date }) : { len: 0 };
    if (run.len > longest.len) longest = run;
  }

  // The last 12 calendar months, oldest first.
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const m = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
    m.setUTCMonth(m.getUTCMonth() - i);
    const key = m.toISOString().slice(0, 7);
    months.push({ label: MONTHS[m.getUTCMonth()], count: sum(all.filter((d) => d.date.startsWith(key))) });
  }

  // Contributions by weekday over the last year, Monday first.
  const weekdays = Array(7).fill(0);
  for (const d of lastYear) weekdays[(new Date(`${d.date}T00:00:00Z`).getUTCDay() + 6) % 7] += d.count;

  const repoQuery = profile.openSource
    .map((o, i) => `r${i}: repository(owner: "${o.owner ?? profile.login}", name: "${o.repo}") { name isPrivate primaryLanguage { name color } }`)
    .join("\n");
  const found = await graphql(`query { ${repoQuery} }`);
  const repos = profile.openSource.map((_, i) => found[`r${i}`]);
  const hidden = repos.filter((r) => r.isPrivate).map((r) => r.name);
  if (hidden.length) throw new Error(`Private repos can't be listed (visitors get a 404): ${hidden.join(", ")}`);

  return {
    today,
    yearTotal: sum(lastYear),
    activeDays: lastYear.filter((d) => d.count > 0).length,
    totalDays: lastYear.length,
    longest,
    streakDays: longest.len ? all.filter((d) => d.date >= longest.start && d.date <= longest.end) : [],
    allTime: sum(all),
    perYear: perYearDays.filter(([y]) => y >= profile.since).map(([year, ds]) => ({ year, count: sum(ds) })),
    months,
    weekdays,
    recent: all.slice(-30),
    repos,
  };
}
