export type DiscussSort = 'new' | 'top';

export interface DiscussAuthor {
  id: string | number;
  username: string;
  avatarUrl?: string;
}

export interface DiscussPost {
  id: string | number;
  title: string;
  body: string;
  author: DiscussAuthor;
  problemId?: number | null;
  problemTitle?: string | null;
  score: number;
  commentCount: number;
  userVote?: -1 | 0 | 1;
  createdAt: string;
  updatedAt?: string;
}

export interface DiscussComment {
  id: string | number;
  postId: string | number;
  body: string;
  author: DiscussAuthor;
  score: number;
  userVote?: -1 | 0 | 1;
  createdAt: string;
  updatedAt?: string;
}

export interface DiscussPageResult<T> {
  items: T[];
  meta: { currentPage: number; pageCount: number; totalCount: number; perPage: number };
}

export interface DiscussPostInput {
  title: string;
  body: string;
  problemId?: number;
}

export interface DiscussCommentInput {
  body: string;
}
