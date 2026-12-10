import type { RequestConfig } from '../../types/api';

export { CONTEST_STATUSES } from '../../types/contest';
export { DIFFICULTIES as CONTEST_DIFFICULTIES } from '../../types/common';

export type {
  Contest,
  ContestDetail,
  ContestFilters,
  ContestListResponse,
  ContestProblem,
  ContestStatus,
  LeaderboardEntry,
  LeaderboardResponse,
} from '../../types/contest';
export type { Difficulty, IsoDateTimeString, PaginationMeta } from '../../types/common';

export interface ContestRequestOptions {
  /**
   * Server-side requests only: extra request options, for example the
   * `Authorization` header from `getServerAuthConfig(Astro.cookies)`.
   * The API does not read cookies, so a raw `Cookie` header is not forwarded (SPA-003).
   */
  config?: RequestConfig;
}
