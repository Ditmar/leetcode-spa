import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { submissionsService } from './submissionsService';
import {
  ExecutionStatus,
  MAX_POLL_ATTEMPTS,
  MAX_POLLING_INTERVAL_MS,
  POLLING_BACKOFF_STEP_MS,
  POLLING_INTERVAL_MS,
} from './submissionsService.constants';

vi.mock('../api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('submissionsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should execute run successfully', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        status: ExecutionStatus.ACCEPTED,
        runtime: 10,
        memory: 1000,
        testResults: [],
      },
    });

    const result = await submissionsService.run({
      problemId: '00000000-0000-4000-8000-000000000001',
      language: 'javascript',
      code: 'console.log("hello")',
    });

    expect(result.status).toBe(ExecutionStatus.ACCEPTED);
    expect(apiClient.post).toHaveBeenCalledWith(
      '/submissions/run',
      expect.objectContaining({
        code: 'console.log("hello")',
        language: 'javascript',
        problemId: '00000000-0000-4000-8000-000000000001',
      }),
      { signal: undefined }
    );
  });

  it('should submit successfully without polling', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        id: '00000000-0000-4000-8000-000000001000',
        status: ExecutionStatus.ACCEPTED,
        runtime: 10,
        memory: 1000,
        testResults: [],
        language: 'javascript',
        code: 'test',
        problemId: '00000000-0000-4000-8000-000000000001',
        submittedAt: new Date().toISOString(),
        totalTests: 10,
        passedTests: 10,
      },
    });

    const result = await submissionsService.submit({
      problemId: '00000000-0000-4000-8000-000000000001',
      language: 'javascript',
      code: 'console.log("hello")',
    });

    expect(result.status).toBe(ExecutionStatus.ACCEPTED);
    expect(apiClient.get).not.toHaveBeenCalled();
  });

  it('should resolve queued submission polling', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        submissionId: '00000000-0000-4000-8000-000000100023',
        status: ExecutionStatus.PENDING,
      },
    });

    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id: '00000000-0000-4000-8000-000000100023',
        status: ExecutionStatus.ACCEPTED,
        runtime: 12,
        memory: 2000,
        testResults: [],
        language: 'javascript',
        code: 'test',
        problemId: '00000000-0000-4000-8000-000000000001',
        submittedAt: new Date().toISOString(),
        totalTests: 10,
        passedTests: 10,
      },
    });

    const result = await submissionsService.submit({
      problemId: '00000000-0000-4000-8000-000000000001',
      language: 'javascript',
      code: 'console.log("test")',
    });

    expect(result.status).toBe(ExecutionStatus.ACCEPTED);
    expect(apiClient.get).toHaveBeenCalledWith(
      '/submissions/00000000-0000-4000-8000-000000100023',
      { signal: undefined }
    );
  });

  it('should throw timeout error when polling exceeds max attempts with backoff', async () => {
    vi.useFakeTimers();

    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        submissionId: '00000000-0000-4000-8000-000000001002',
        status: ExecutionStatus.PENDING,
      },
    });

    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id: '00000000-0000-4000-8000-000000001002',
        status: ExecutionStatus.PENDING,
        runtime: 0,
        memory: 0,
        testResults: [],
        language: 'javascript',
        code: 'test',
        problemId: '00000000-0000-4000-8000-000000000001',
        submittedAt: new Date().toISOString(),
        totalTests: 10,
        passedTests: 0,
      },
    });

    const expectation = expect(
      submissionsService.submit({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'while(true){}',
      })
    ).rejects.toMatchObject({
      code: 'EXECUTION_TIMEOUT',
      status: 408,
    });

    // Advance fake timers through all growing intervals
    let totalDelay = 0;
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS - 1; attempt += 1) {
      totalDelay += Math.min(
        POLLING_INTERVAL_MS + attempt * POLLING_BACKOFF_STEP_MS,
        MAX_POLLING_INTERVAL_MS
      );
    }
    await vi.advanceTimersByTimeAsync(totalDelay + 1000);

    await expectation;
    vi.useRealTimers();
  });

  it('should map 401 ApiError to SubmissionServiceError with status 401', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Authentication token is required',
    });

    await expect(
      submissionsService.run({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'return 1;',
      })
    ).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Authentication token is required',
    });
  });

  it('should map 429 ApiError to SubmissionServiceError with status 429', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({
      status: 429,
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many submissions, slow down',
    });

    await expect(
      submissionsService.submit({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'return 1;',
      })
    ).rejects.toMatchObject({
      status: 429,
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many submissions, slow down',
    });
  });

  it('should map aborted in-flight request to SubmissionServiceError with status 0 and code ABORTED', async () => {
    const controller = new AbortController();

    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        submissionId: '00000000-0000-4000-8000-000000001003',
        status: ExecutionStatus.PENDING,
      },
    });

    // apiClient returns this exact object when a request in flight is aborted
    vi.mocked(apiClient.get).mockRejectedValue({
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: 'Request was aborted',
    });

    await expect(
      submissionsService.submit(
        {
          problemId: '00000000-0000-4000-8000-000000000001',
          language: 'javascript',
          code: 'return 1;',
        },
        controller.signal
      )
    ).rejects.toMatchObject({
      status: 0,
      code: 'ABORTED',
      message: 'Request was aborted',
    });

    expect(apiClient.get).toHaveBeenCalledWith(
      '/submissions/00000000-0000-4000-8000-000000001003',
      {
        signal: controller.signal,
      }
    );
  });

  it('should preserve code formatting and leading spaces without trimming', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        status: ExecutionStatus.ACCEPTED,
        runtime: 1,
        memory: 1,
        testResults: [],
      },
    });

    const pythonIndentedCode = '    def solution():\n        return True\n';

    await submissionsService.run({
      problemId: '00000000-0000-4000-8000-000000000001',
      language: 'python',
      code: pythonIndentedCode,
    });

    expect(apiClient.post).toHaveBeenCalledWith(
      '/submissions/run',
      expect.objectContaining({
        code: pythonIndentedCode,
      }),
      expect.anything()
    );
  });

  it('should throw when code is empty without calling console.error', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      submissionsService.run({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: '     \n\t  ',
      })
    ).rejects.toMatchObject({
      code: 'EMPTY_CODE',
      status: 400,
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('should throw when code exceeds 20,000 UTF-8 bytes without calling console.error', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const largeCode = 'a'.repeat(70 * 1024);

    await expect(
      submissionsService.run({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: largeCode,
      })
    ).rejects.toMatchObject({
      code: 'CODE_TOO_LARGE',
      status: 400,
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it('should throw on invalid language', async () => {
    await expect(
      submissionsService.run({
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'ruby' as never,
        code: 'puts "hello"',
      })
    ).rejects.toMatchObject({
      code: 'INVALID_LANGUAGE',
      status: 400,
    });
  });

  it('should stop polling immediately when signal is already aborted before polling', async () => {
    const controller = new AbortController();
    controller.abort();

    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        submissionId: '00000000-0000-4000-8000-000000001004',
        status: ExecutionStatus.PENDING,
      },
    });

    await expect(
      submissionsService.submit(
        {
          problemId: '00000000-0000-4000-8000-000000000001',
          language: 'javascript',
          code: 'console.log("running");',
        },
        controller.signal
      )
    ).rejects.toMatchObject({
      code: 'ABORTED',
      status: 0,
    });
  });

  it('should stop polling immediately when aborted while sleep is waiting', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();

    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        submissionId: '00000000-0000-4000-8000-000000001005',
        status: ExecutionStatus.PENDING,
      },
    });

    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id: '00000000-0000-4000-8000-000000001005',
        status: ExecutionStatus.PENDING,
        runtime: 0,
        memory: 0,
        testResults: [],
        language: 'javascript',
        code: 'test',
        problemId: '00000000-0000-4000-8000-000000000001',
        submittedAt: new Date().toISOString(),
        totalTests: 10,
        passedTests: 0,
      },
    });

    const promise = submissionsService.submit(
      {
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'console.log("running");',
      },
      controller.signal
    );

    // Let the first poll resolve, entering sleep
    await vi.advanceTimersByTimeAsync(0);
    expect(apiClient.get).toHaveBeenCalledTimes(1);

    // Advance part of the sleep interval
    await vi.advanceTimersByTimeAsync(500);

    // Abort while sleep is waiting
    controller.abort();

    await expect(promise).rejects.toMatchObject({
      code: 'ABORTED',
      status: 0,
    });

    // Advance remaining time to ensure polling stopped completely
    await vi.advanceTimersByTimeAsync(5000);
    expect(apiClient.get).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });

  it('should pass AbortSignal to apiClient in run and submit', async () => {
    const controller = new AbortController();

    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        status: ExecutionStatus.ACCEPTED,
        runtime: 5,
        testResults: [],
        id: '00000000-0000-4000-8000-000000001000',
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'test',
        submittedAt: new Date().toISOString(),
        totalTests: 0,
        passedTests: 0,
      },
    });

    await submissionsService.run(
      {
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'console.log(1)',
      },
      controller.signal
    );

    expect(apiClient.post).toHaveBeenCalledWith('/submissions/run', expect.anything(), {
      signal: controller.signal,
    });

    await submissionsService.submit(
      {
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'console.log(2)',
      },
      controller.signal
    );

    expect(apiClient.post).toHaveBeenCalledWith('/submissions', expect.anything(), {
      signal: controller.signal,
    });
  });

  it('should build filters correctly for getHistory', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        items: [],
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });

    await submissionsService.getHistory({
      page: 1,
      limit: 10,
      problemId: '00000000-0000-4000-8000-000000000005',
      language: 'javascript',
      status: ExecutionStatus.ACCEPTED,
    });

    expect(apiClient.get).toHaveBeenCalledWith(
      '/submissions?page=1&limit=10&problemId=00000000-0000-4000-8000-000000000005&language=javascript&status=accepted',
      { signal: undefined }
    );
  });

  it('should get submission history with filters', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        items: [],
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });

    const result = await submissionsService.getHistory({
      page: 1,
      language: 'javascript',
    });

    expect(result.page).toBe(1);
    expect(apiClient.get).toHaveBeenCalledWith('/submissions?page=1&language=javascript', {
      signal: undefined,
    });
  });

  it('should get submission by ID', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id: '00000000-0000-4000-8000-000000001006',
        problemId: '00000000-0000-4000-8000-000000000001',
        language: 'javascript',
        code: 'test',
        submittedAt: new Date().toISOString(),
        totalTests: 0,
        passedTests: 0,
        status: ExecutionStatus.ACCEPTED,
        testResults: [],
      },
    });

    const result = await submissionsService.getById('00000000-0000-4000-8000-000000001006');

    expect(result.id).toBe('00000000-0000-4000-8000-000000001006');
    expect(apiClient.get).toHaveBeenCalledWith(
      '/submissions/00000000-0000-4000-8000-000000001006',
      { signal: undefined }
    );
  });
});

describe('queued execution contract safeguards', () => {
  const problemId = '00000000-0000-4000-8000-000000000001';
  beforeEach(() => vi.resetAllMocks());
  it('recovers an accepted job without posting the code again', async () => {
    const id = '00000000-0000-4000-8000-000000000002';
    vi.mocked(apiClient.post).mockResolvedValue({ data: { submissionId: id, status: 'pending' } });
    vi.mocked(apiClient.get).mockRejectedValueOnce({ status: 503, code: 'UNAVAILABLE' });
    const onQueued = vi.fn();
    await expect(
      submissionsService.submit(
        { problemId, language: 'javascript', code: 'x' },
        undefined,
        onQueued
      )
    ).rejects.toMatchObject({ status: 503, code: 'UNAVAILABLE' });
    expect(onQueued).toHaveBeenCalledWith(id);
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id,
        problemId,
        language: 'javascript',
        code: 'x',
        submittedAt: new Date().toISOString(),
        totalTests: 1,
        passedTests: 1,
        status: 'accepted',
        testResults: [{ passed: true }],
      },
    });
    expect((await submissionsService.waitForResult(id)).status).toBe('accepted');
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(apiClient.get).toHaveBeenLastCalledWith(`/submissions/${id}`, { signal: undefined });
  });
  it('normalizes malformed recovery responses like initial Run and Submit responses', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { status: 'accepted' } });
    await expect(submissionsService.waitForResult(problemId)).rejects.toMatchObject({
      status: 502,
      code: 'INVALID_RESPONSE',
    });
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('preserves recovery ownership errors and cancellation without posting', async () => {
    vi.mocked(apiClient.get).mockRejectedValue({ status: 404, code: 'NOT_FOUND' });
    await expect(submissionsService.waitForResult(problemId)).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });
    vi.mocked(apiClient.get).mockClear();
    const abort = new AbortController();
    abort.abort();
    await expect(submissionsService.waitForResult(problemId, abort.signal)).rejects.toMatchObject({
      status: 0,
      code: 'ABORTED',
    });
    expect(apiClient.get).not.toHaveBeenCalled();
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('strips client cases and counts UTF-8 bytes', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: { status: ExecutionStatus.ACCEPTED, testResults: [] },
    });
    await submissionsService.run({
      problemId,
      language: 'javascript',
      code: 'x',
      testCases: [{ input: 'secret', expectedOutput: 'forged' }],
    } as never);
    expect(apiClient.post).toHaveBeenCalledWith(
      '/submissions/run',
      { problemId, language: 'javascript', code: 'x' },
      { signal: undefined }
    );
    await expect(
      submissionsService.run({ problemId, language: 'javascript', code: 'é'.repeat(10001) })
    ).rejects.toMatchObject({ code: 'CODE_TOO_LARGE' });
    expect(apiClient.post).toHaveBeenCalledTimes(1);
  });
  it('rejects malformed queue IDs without polling', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: { submissionId: '../../auth', status: 'pending' },
    });
    await expect(
      submissionsService.submit({ problemId, language: 'javascript', code: 'x' })
    ).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it('treats system_error as final and preserves hidden pass/fail-only records', async () => {
    const id = '00000000-0000-4000-8000-000000000002';
    vi.mocked(apiClient.post).mockResolvedValue({ data: { submissionId: id, status: 'pending' } });
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        id,
        problemId,
        status: 'system_error',
        testResults: [{ passed: false }],
        language: 'javascript',
        code: 'x',
        submittedAt: new Date().toISOString(),
        totalTests: 1,
        passedTests: 0,
      },
    });
    const onQueued = vi.fn();
    const result = await submissionsService.run(
      { problemId, language: 'javascript', code: 'x' },
      undefined,
      onQueued
    );
    expect(onQueued).toHaveBeenCalledWith(id);
    expect(result.status).toBe('system_error');
    expect(result.testResults).toEqual([{ passed: false }]);
    expect(apiClient.get).toHaveBeenCalledTimes(1);
  });
});
