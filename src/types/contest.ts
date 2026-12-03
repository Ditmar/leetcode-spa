import type { Difficulty, IsoDateTimeString, PaginatedResponse, UUID } from './common';

export const CONTEST_STATUSES = ['active', 'upcoming', 'past'] as const;

export type ContestStatus = (typeof CONTEST_STATUSES)[number];

export interface ContestFilters {
  status?: ContestStatus;
  page?: number;
  pageSize?: number;
}

export interface Contest {
  id: UUID;
  title: string;
  description?: string;
  difficulty?: Difficulty;
  status: ContestStatus;
  startTime: IsoDateTimeString;
  endTime: IsoDateTimeString;
  participantsCount?: number;
}

export interface ContestProblem {
  id: UUID;
  slug?: string;
  number?: number;
  title: string;
  difficulty: Difficulty;
  score: number;
}

export interface ContestDetail extends Contest {
  problems: ContestProblem[];
  isRegistered?: boolean;
  userRank?: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: UUID;
  username: string;
  avatarUrl?: string;
  score: number;
  finishTime?: IsoDateTimeString;
}

export type ContestListResponse = PaginatedResponse<Contest>;

export type LeaderboardResponse = PaginatedResponse<LeaderboardEntry>;
