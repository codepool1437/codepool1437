import { writeFileSync } from "node:fs";
export async function refresh(user) {
  const token = process.env.GITHUB_TOKEN;
  if (!token)
    throw Error("Set GITHUB_TOKEN or run node build.mjs for a local preview.");
  if (!/^[a-zA-Z0-9-]+$/.test(user)) throw Error("Invalid username");
  async function api(path, body) {
    const response = await fetch("https://api.github.com/" + path, {
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "User-Agent": "contribution-profile",
      },
      method: body ? "POST" : "GET",
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok)
      throw Error(path.split("?")[0] + " HTTP " + response.status);
    const result = await response.json();
    if (result.errors || result.incomplete_results)
      throw Error("Incomplete GitHub response");
    return result;
  }
  const stats = [];
  for (const type of ["commits", "pr", "issue"]) {
    const q =
      "author:" + user + (type === "commits" ? "" : " is:public type:" + type);
    const result = await api(
      "search/" +
        (type === "commits" ? "commits" : "issues") +
        "?q=" +
        encodeURIComponent(q) +
        "&per_page=1",
    );
    stats.push(result.total_count);
  }
  const repos = [];
  for (let i = 1; ; i++) {
    const page = await api(
      "users/" + user + "/repos?type=owner&per_page=100&page=" + i,
    );
    repos.push(...page.filter((r) => !r.fork && !r.private));
    if (page.length < 100) break;
  }
  stats.push(
    repos.reduce((a, r) => a + r.stargazers_count, 0),
    repos.length,
  );
  const langs = {};
  for (const r of repos) {
    if (r.name.toLowerCase() === user.toLowerCase()) continue;
    const row = await api("repos/" + r.full_name + "/languages");
    for (const [key, val] of Object.entries(row))
      langs[key] = (langs[key] || 0) + val;
  }
  const response = await api("graphql", {
    query:
      "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}",
    variables: { login: user },
  });
  const days = Object.fromEntries(
    response.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
      (w) => w.contributionDays.map((d) => [d.date, d.contributionCount]),
    ),
  );
  if (
    Object.keys(days).length < 360 ||
    !stats.every(Number.isInteger) ||
    !Object.keys(langs).length
  )
    throw Error("Incomplete profile");
  writeFileSync(
    "snapshot.json",
    JSON.stringify(
      { user, date: Object.keys(days).sort().at(-1), stats, langs, days },
      null,
      2,
    ) + "\n",
  );
}
