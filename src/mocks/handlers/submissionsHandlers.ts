import { http, HttpResponse } from 'msw';

import { ExecutionStatus } from '../../types';
import { MOCK_PROBLEM_DETAILS, MOCK_SUBMISSIONS } from '../data';

import type { ExecutionResult, RunPayload, Submission, SubmitPayload } from '../../types';

const submissionsStore: Submission[] = [...MOCK_SUBMISSIONS];

export const submissionsHandlers = [
  http.post('*/api/submissions/run', async ({ request }) => {
    const body = (await request.json()) as RunPayload;
    const problem = MOCK_PROBLEM_DETAILS.find((item) => item.id === body.problemId);
    const firstExample = problem?.examples[0];

    const result: ExecutionResult = {
      status: ExecutionStatus.ACCEPTED,
      runtime: 24,
      memory: 40960,
      testResults: [
        {
          input: firstExample?.input ?? 'sample input',
          expectedOutput: firstExample?.output ?? 'expected',
          actualOutput: firstExample?.output ?? 'expected',
          passed: true,
          runtime: 24,
        },
      ],
      stdout: '',
    };

    return HttpResponse.json({ data: result });
  }),

  http.post('*/api/submissions', async ({ request }) => {
    const body = (await request.json()) as SubmitPayload;
    const problem = MOCK_PROBLEM_DETAILS.find((item) => item.id === body.problemId);

    const newSubmission: Submission = {
      id: `34e37c0e-3946-4fa2-b816-${String(Date.now()).slice(-12).padStart(12, '0')}`,
      problemId: body.problemId,
      problemTitle: problem?.title ?? 'Problem',
      language: body.language,
      code: body.code,
      status: ExecutionStatus.ACCEPTED,
      runtime: 38,
      memory: 41200,
      testResults: [
        {
          input: problem?.examples[0]?.input ?? 'sample input',
          expectedOutput: problem?.examples[0]?.output ?? 'expected',
          actualOutput: problem?.examples[0]?.output ?? 'expected',
          passed: true,
          runtime: 38,
        },
      ],
      submittedAt: new Date().toISOString(),
      totalTests: 3,
      passedTests: 3,
    };

    submissionsStore.unshift(newSubmission);

    return HttpResponse.json({ data: newSubmission }, { status: 201 });
  }),

  http.get('*/api/submissions', ({ request }) => {
    const url = new URL(request.url);
    const problemId = url.searchParams.get('problemId');
    const language = url.searchParams.get('language');
    const status = url.searchParams.get('status');
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get('pageSize') ?? 20) || 20)
    );

    const filtered = submissionsStore.filter((item) => {
      if (problemId && item.problemId !== problemId) return false;
      if (language && item.language !== language) return false;
      if (status && item.status !== status) return false;
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      data: filtered.slice(start, start + pageSize),
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    });
  }),

  http.get('*/api/submissions/:id', ({ params }) => {
    const submission = submissionsStore.find((item) => item.id === params.id);
    if (!submission) {
      return HttpResponse.json(
        { code: 'SUBMISSION_NOT_FOUND', message: 'Submission not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: submission });
  }),
];
