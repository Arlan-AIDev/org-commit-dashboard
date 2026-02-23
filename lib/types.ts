export type CommitData = {
  sha: string;
  message: string;
  authorName: string;
  authorEmail: string | null;
  date: string | null;
  url: string;
};

export type RepoData = {
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  commits: CommitData[];
};

export type SummaryData = {
  commitsLast7Days: number;
  activeRepos: number;
  topCommitters: { name: string; count: number }[];
};

export type OrgData = {
  org: string;
  generatedAt: string;
  repos: RepoData[];
  summary: SummaryData;
  error?: string;
};
