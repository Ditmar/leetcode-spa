import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

import DiscussPage from './discuss/DiscussPage';
interface DiscussProps {
  postId?: string;
}
export default function Discuss({ postId }: DiscussProps) {
  return (
    <ClientOnlyMuiProvider>
      <DiscussPage postId={postId} />
    </ClientOnlyMuiProvider>
  );
}
