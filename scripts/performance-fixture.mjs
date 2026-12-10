import { createServer } from 'node:http';

import {
  filterMockProblems,
  MOCK_PROBLEM_CATALOG,
  mockProblemsService,
} from '../src/services/problems/problemsService.mock.ts';

// Local upstream for a reproducible audit of the production SSR route and BFF.
const firstPage = filterMockProblems(MOCK_PROBLEM_CATALOG);
const tags = { data: await mockProblemsService.getTags() };
createServer((request, response) => {
  const path = request.url.split('?')[0];
  const body = path === '/api/problems' ? firstPage : path === '/api/problems/tags' ? tags : null;
  response.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}).listen(4410, '127.0.0.1');
