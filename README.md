# Org Commit Dashboard

A minimal Next.js + TypeScript dashboard that shows commit activity for the GitHub organization `Arlan-AIDev`.

## Features

- Repo list with recent commits (author, message, date, SHA)
- Summary cards: commits in the last 7 days, active repos, top committers
- Manual refresh button
- GitHub API via `GITHUB_TOKEN`/`GH_TOKEN` with `gh` CLI fallback

## Setup

1. Install dependencies:

```bash
npm install
```

2. Provide GitHub credentials (pick one):

```bash
export GITHUB_TOKEN=your_token
```

or

```bash
export GH_TOKEN=your_token
```

If you prefer `gh` CLI auth:

```bash
gh auth login
```

3. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000` to view the dashboard.

## Notes

- The API route is `app/api/org-data/route.ts`.
- Repo and commit limits are set in `lib/github.ts`.
