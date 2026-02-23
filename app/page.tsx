"use client";

import { useCallback, useEffect, useState } from "react";
import type { OrgData } from "@/lib/types";

const ORG = "Arlan-AIDev";

function formatDate(value: string | null) {
  if (!value) {
    return "Unknown";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }
  return date.toLocaleString();
}

export default function Home() {
  const [data, setData] = useState<OrgData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/org-data?org=${ORG}&_=${Date.now()}`);
      const payload = (await response.json()) as OrgData;
      if (!response.ok) {
        throw new Error(payload.error || "Failed to load org data");
      }
      setData(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
  };

  return (
    <main>
      <section className="header">
        <div>
          <h1>Org Commit Dashboard</h1>
          <p>Commit activity for GitHub organization {ORG}.</p>
          {data?.generatedAt && (
            <p className="meta">Last updated: {formatDate(data.generatedAt)}</p>
          )}
        </div>
        <button
          className="button"
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </section>

      {loading && <div className="status">Loading commit activity...</div>}

      {error && (
        <div className="error">
          <strong>Unable to load data.</strong>
          <span>{error}</span>
          <span>
            Tip: set `GITHUB_TOKEN` or `GH_TOKEN`, or run `gh auth login`.
          </span>
        </div>
      )}

      {data && (
        <>
          <section className="cards">
            <div className="card">
              <h3>Commits (7 days)</h3>
              <p className="stat">{data.summary.commitsLast7Days}</p>
            </div>
            <div className="card">
              <h3>Active Repos</h3>
              <p className="stat">{data.summary.activeRepos}</p>
            </div>
            <div className="card">
              <h3>Top Committers</h3>
              <div className="stack">
                {data.summary.topCommitters.length === 0 && (
                  <p className="muted">No recent committers.</p>
                )}
                {data.summary.topCommitters.map((committer) => (
                  <div className="committer" key={committer.name}>
                    <span>{committer.name}</span>
                    <span className="pill">{committer.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="repo-grid">
            {data.repos.map((repo) => (
              <article className="repo-card" key={repo.fullName}>
                <header>
                  <div>
                    <h2>{repo.name}</h2>
                    <p className="muted">Default branch: {repo.defaultBranch}</p>
                  </div>
                  <a
                    className="link"
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View repo
                  </a>
                </header>
                <div className="commit-list">
                  {repo.commits.length === 0 && (
                    <p className="muted">No commits returned.</p>
                  )}
                  {repo.commits.map((commit) => (
                    <div className="commit" key={commit.sha}>
                      <div>
                        <p className="message">{commit.message}</p>
                        <p className="meta">
                          {commit.authorName}
                          {commit.authorEmail ? ` • ${commit.authorEmail}` : ""}
                        </p>
                      </div>
                      <div className="commit-meta">
                        <span className="meta">{formatDate(commit.date)}</span>
                        <a
                          className="link"
                          href={commit.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {commit.sha.slice(0, 7)}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
