import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

export default function ProblemsPage() {
  return (
    <ClientOnlyMuiProvider>
      <section aria-label="Problem list">
        <p>Problems PAGE</p>
      </section>
    </ClientOnlyMuiProvider>
  );
}
