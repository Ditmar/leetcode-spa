export type DiscussId = string | number;

export type DiscussSort = 'new' | 'top';

export type VoteValue = -1 | 0 | 1;
/** The API only accepts 1 or -1. A vote is removed with a DELETE call. */
export type VoteDirection = 1 | -1;

export interface DiscussAuthor {
  id: DiscussId;
  username: string;
  avatarUrl?: string;
}

export interface DiscussPost {
  id: DiscussId;
  title: string;
  body: string;
  author: DiscussAuthor;
  problemId?: DiscussId | null;
  score: number;
  commentCount: number;
  userVote?: VoteValue;
  createdAt: string;
  updatedAt?: string;
}

export interface DiscussComment {
  id: DiscussId;
  postId: DiscussId;
  body: string;
  author: DiscussAuthor;
  score: number;
  userVote?: VoteValue;
  createdAt: string;
  updatedAt?: string;
}

export interface DiscussListMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface DiscussList<T> {
  items: T[];
  meta: DiscussListMeta;
}

export interface DiscussPostsQuery {
  page?: number;
  pageSize?: number;
  sort?: DiscussSort;
  problemId?: DiscussId;
}

export interface DiscussPostInput {
  title: string;
  body: string;
  problemId?: DiscussId;
}

export interface DiscussCommentInput {
  body: string;
}

export interface DiscussVoteResult {
  score: number;
  userVote: VoteValue;
}
