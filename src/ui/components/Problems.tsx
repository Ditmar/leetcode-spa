import { useEffect, useState } from 'react';

import { problemsService } from '../../services/problems/problemsService';
import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

import type { Problem, ProblemDifficulty } from '../../services/problems/problemsService.types';

interface ProblemsPageProps {
  initialSearch?: string;
  initialDifficulty?: ProblemDifficulty | '';
}

function ProblemsList({ initialSearch = '', initialDifficulty = '' }: ProblemsPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [difficulty, setDifficulty] = useState<ProblemDifficulty | ''>(initialDifficulty);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (difficulty) params.set('difficulty', difficulty);
    const query = params.toString();
    const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);

    setLoading(true);
    setError('');
    problemsService
      .getProblems(
        { search: search.trim() || undefined, difficulty: difficulty || undefined, pageSize: 100 },
        { signal: controller.signal }
      )
      .then((response) => setProblems(response.data))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Could not load problems.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, difficulty]);

  return (
    <main>
      <h1>Problems</h1>
      <div>
        <label htmlFor="problem-search">Search problems</label>
        <input
          id="problem-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
        />
        <label htmlFor="problem-difficulty">Difficulty</label>
        <select
          id="problem-difficulty"
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value as ProblemDifficulty | '')}
        >
          <option value="">All difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {loading ? <p role="status">Loading problems...</p> : null}
      {error ? <p role="alert">{error}</p> : null}
      {!loading && !error && problems.length === 0 ? <p>No problems found.</p> : null}
      {!error && problems.length > 0 ? (
        <table aria-label="Problems">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Difficulty</th>
              <th scope="col">Topics</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((problem) => (
              <tr key={String(problem.id)}>
                <td>
                  <a href={`/problems/${problem.id}`}>{problem.title}</a>
                </td>
                <td>{problem.difficulty}</td>
                <td>{problem.tags.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </main>
  );
}

export default function ProblemsPage(props: ProblemsPageProps) {
  return (
    <ClientOnlyMuiProvider>
      <ProblemsList {...props} />
    </ClientOnlyMuiProvider>
  );
}
