#!/usr/bin/env node
/**
 * Nightly portfolio sync.
 * Fetches public GitHub stats and refreshes data/sync-meta.json (timestamp + stats).
 * If a lookup fails, the previous value is kept, so a flaky API call never wipes data.
 *
 *   node scripts/sync-stats.mjs            # write data/sync-meta.json
 *   node scripts/sync-stats.mjs --dry-run  # print the result, write nothing
 *
 * Env: GITHUB_USER (default "semwalhritvik"), GITHUB_TOKEN (optional, raises rate limits).
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const DRY = process.argv.includes("--dry-run");
const USER = process.env.GITHUB_USER || "semwalhritvik";
const TOKEN = process.env.GITHUB_TOKEN;
const META = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/sync-meta.json");

const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "portfolio-sync-script",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function gh(pathname) {
  const res = await fetch(`https://api.github.com${pathname}`, { headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${pathname} -> HTTP ${res.status}`);
  return res.json();
}

async function attempt(label, fn) {
  try {
    const v = await fn();
    console.log(`ok    ${label}: ${v}`);
    return v;
  } catch (err) {
    console.warn(`WARN  ${label} failed, keeping previous value (${err.message})`);
    return undefined;
  }
}

const previous = JSON.parse(await readFile(META, "utf8"));
const prevStats = previous.stats ?? {};

const [publicRepos, commits, stars] = await Promise.all([
  attempt("public repos", async () => (await gh(`/users/${USER}`)).public_repos),
  attempt("public commits", async () => (await gh(`/search/commits?q=author:${USER}&per_page=1`)).total_count),
  attempt("stars", async () => {
    const repos = await gh(`/users/${USER}/repos?per_page=100&type=owner`);
    return repos.reduce((n, r) => n + (r.stargazers_count || 0), 0);
  }),
]);

const next = {
  ...previous,
  lastSyncedAt: new Date().toISOString(),
  stats: {
    publicRepos: publicRepos ?? prevStats.publicRepos ?? null,
    publicCommits: commits ?? prevStats.publicCommits ?? null,
    stars: stars ?? prevStats.stars ?? null,
  },
};

const out = JSON.stringify(next, null, 2) + "\n";
if (DRY) {
  console.log("\n[dry-run] would write:\n" + out);
} else {
  await writeFile(META, out);
  console.log(`\nwrote ${path.relative(process.cwd(), META)}`);
}
