// Everything the cards need from GitHub, fetched once per build.
import { execSync } from "node:child_process";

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

export async function loadGitHub(profile) {
  const { user } = await graphql(
    `query($login: String!) { user(login: $login) { avatarUrl(size: 240) createdAt
      contributionsCollection { contributionYears ${CAL} } } }`,
    { login: profile.login },
  );
  const years = user.contributionsCollection.contributionYears.sort((a, b) => b - a);

  // One query for all past years, one alias per year.
  const yearQuery = years
    .map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { ${CAL} }`)
    .join("\n");
  const byYear = (await graphql(`query($login: String!) { user(login: $login) { ${yearQuery} } }`, { login: profile.login })).user;

  const repoQuery = profile.projects
    .map(
      (p, i) =>
        `p${i}: repository(owner: "${p.owner ?? profile.login}", name: "${p.repo}") { name url description homepageUrl isPrivate stargazerCount forkCount pushedAt primaryLanguage { name color } }`,
    )
    .join("\n");
  const repos = await graphql(`query { ${repoQuery} }`);
  const hidden = Object.values(repos).filter((r) => r.isPrivate).map((r) => r.name);
  if (hidden.length) throw new Error(`Private repos can't be featured (visitors get a 404): ${hidden.join(", ")}`);

  const lastYear = flatten(user.contributionsCollection.contributionCalendar);
  const yearly = years.map((y) => ({ year: y, total: byYear[`y${y}`].contributionCalendar.totalContributions, days: flatten(byYear[`y${y}`].contributionCalendar) }));

  return {
    avatar: await dataUri(user.avatarUrl),
    createdAt: user.createdAt,
    lastYear,
    lastYearTotal: user.contributionsCollection.contributionCalendar.totalContributions,
    yearly,
    stats: stats(lastYear, yearly),
    projects: profile.projects.map((p, i) => ({ ...repos[`p${i}`], blurb: p.blurb })),
  };
}

const flatten = (cal) => cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));

async function dataUri(url) {
  const res = await fetch(url);
  const type = res.headers.get("content-type") ?? "image/png";
  return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}

// Streaks run over every day GitHub has for the account. Today not having a
// contribution yet doesn't break the current streak: the day isn't over.
function stats(lastYear, yearly) {
  const all = new Map();
  for (const y of yearly) for (const d of y.days) all.set(d.date, d.count);
  for (const d of lastYear) all.set(d.date, d.count);
  const today = lastYear.at(-1).date;
  const days = [...all].filter(([date]) => date <= today).sort(([a], [b]) => (a < b ? -1 : 1));

  let longest = { len: 0 };
  let run = { len: 0 };
  for (const [date, count] of days) {
    if (count > 0) {
      run = run.len ? { ...run, len: run.len + 1, end: date } : { len: 1, start: date, end: date };
      if (run.len > longest.len) longest = run;
    } else run = { len: 0 };
  }

  let i = days.length - 1;
  if (days[i][1] === 0) i--;
  let current = { len: 0 };
  for (; i >= 0 && days[i][1] > 0; i--) current = { len: current.len + 1, start: days[i][0], end: current.end ?? days[i][0] };

  const last30 = lastYear.slice(-30);
  const best = lastYear.reduce((b, d) => (d.count > b.count ? d : b), { count: 0 });
  return {
    current,
    longest,
    total: yearly.reduce((s, y) => s + y.total, 0),
    since: yearly.at(-1)?.year,
    last30,
    last30Total: last30.reduce((s, d) => s + d.count, 0),
    bestDay: best,
    activeDays: lastYear.filter((d) => d.count > 0).length,
  };
}
