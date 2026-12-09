export interface HomePublicStats {
  totalProblems: number | null;
  unavailable: boolean;
  errorMessage: string | null;
}

export interface HomePersonalStats {
  solved: number | null;
  attempted: number | null;
  unavailable: boolean;
  errorMessage: string | null;
}

export interface LastProblemSummary {
  id: string;
  title: string;
  status?: string;
  href: string;
}

export interface HomeData {
  publicStats: HomePublicStats;
  personalStats: HomePersonalStats | null;
  lastProblem: LastProblemSummary | null;
}
