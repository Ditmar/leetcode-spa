import PostDetail from './PostDetail';
import PostList from './PostList';

import type { DiscussId } from '../../../services/discuss/discussService.types';

interface DiscussPageProps {
  /** When set, the page shows this post with its comments. Otherwise it shows the list. */
  postId?: DiscussId;
  /** When set, the list only shows the posts of this problem. */
  problemId?: DiscussId;
}

export default function DiscussPage({ postId, problemId }: DiscussPageProps) {
  if (postId !== undefined) {
    return <PostDetail postId={postId} />;
  }

  return <PostList problemId={problemId} />;
}
