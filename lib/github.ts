import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { CommitData, OrgData, RepoData, SummaryData } from "./types";

const execFileAsync = promisify(execFile);
const API_BASE = "https://api.github.com";
const DEFAULT_ORG = "Arlan-AIDev";
const DEFAULT_COMMITS_PER_REPO = 5;
const DEFAULT_MAX_REPOS = 12;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const apiHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28"
};

async function githubRequest<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

  if (token) {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        ...apiHeaders,
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`GitHub API error ${response.status} for ${path}`);
    }

    return (await response.json()) as T;
  }

  try {
    const { stdout } = await execFileAsync("gh", [
      "api",
      path,
      "-H",
      "Accept: application/vnd.github+json",
      "-H",
      "X-GitHub-Api-Version: 2022-11-28"
    ]);

    return JSON.parse(stdout) as T;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(
      `GitHub auth missing. Set GITHUB_TOKEN or GH_TOKEN, or authenticate gh CLI. Details: ${message}`
    );
  }
}

function normalizeCommit(commit: any): CommitData {
  const message: string = commit?.commit?.message || "No message";
  const authorName: string =
    commit?.commit?.author?.name || commit?.author?.login || "Unknown";
  const authorEmail: string | null = commit?.commit?.author?.email || null;
  const date: string | null =
    commit?.commit?.author?.date || commit?.commit?.committer?.date || null;

  return {
    sha: commit?.sha || "",
    message: message.split("\n")[0],
    authorName,
    authorEmail,
    date,
    url: commit?.html_url || ""
  };
}

function buildSummary(repos: RepoData[]): SummaryData {
  const now = Date.now();
  const recentCommits: CommitData[] = [];
  const committers = new Map<string, number>();

  for (const repo of repos) {
    for (const commit of repo.commits) {
      if (!commit.date) {
        continue;
      }

      const commitTime = new Date(commit.date).getTime();
      if (Number.isNaN(commitTime)) {
        continue;
      }

      if (now - commitTime <= SEVEN_DAYS_MS) {
        recentCommits.push(commit);
        committers.set(
          commit.authorName,
          (committers.get(commit.authorName) || 0) + 1
        );
      }
    }
  }

  const activeRepos = repos.filter((repo) =>
    repo.commits.some((commit) => {
      if (!commit.date) {
        return false;
      }
      const commitTime = new Date(commit.date).getTime();
      return !Number.isNaN(commitTime) && now - commitTime <= SEVEN_DAYS_MS;
    })
  ).length;

  const topCommitters = Array.from(committers.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    commitsLast7Days: recentCommits.length,
    activeRepos,
    topCommitters
  };
}

export async function getOrgData(options?: {
  org?: string;
  commitsPerRepo?: number;
  maxRepos?: number;
}): Promise<OrgData> {
  const org = options?.org || DEFAULT_ORG;
  const commitsPerRepo = options?.commitsPerRepo || DEFAULT_COMMITS_PER_REPO;
  const maxRepos = options?.maxRepos || DEFAULT_MAX_REPOS;

  const reposResponse = await githubRequest<any[]>(
    `/orgs/${org}/repos?per_page=100&sort=updated&direction=desc`
  );

  const selectedRepos = reposResponse.slice(0, maxRepos);

  const repos: RepoData[] = await Promise.all(
    selectedRepos.map(async (repo) => {
      const commitsResponse = await githubRequest<any[]>(
        `/repos/${org}/${repo.name}/commits?per_page=${commitsPerRepo}`
      );

      return {
        name: repo.name,
        fullName: repo.full_name,
        htmlUrl: repo.html_url,
        defaultBranch: repo.default_branch,
        commits: commitsResponse.map(normalizeCommit)
      } satisfies RepoData;
    })
  );

  const summary = buildSummary(repos);

  return {
    org,
    generatedAt: new Date().toISOString(),
    repos,
    summary
  };
}
