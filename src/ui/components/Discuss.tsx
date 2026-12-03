import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

import DiscussPage from './discuss/DiscussPage';

export default function Discuss() {
  return (
    <ClientOnlyMuiProvider>
      <DiscussPage />
    </ClientOnlyMuiProvider>
  );
}
