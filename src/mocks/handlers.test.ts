import { describe, expect, it } from 'vitest';

import authService from '../services/auth/authService';
import { contestsService } from '../services/contests/contestsService';
import { exploreService } from '../services/explore/exploreService';
import { problemsService } from '../services/problems/problemsService';
import { submissionsService } from '../services/submissions/submissionsService';
import { userService } from '../services/user/userService';
import { ExecutionStatus } from '../types';

import { MOCK_CONTESTS, MOCK_EXPLORE_TOPICS, MOCK_PROBLEM_DETAILS } from './data';

describe('MSW handlers integration', () => {
  it('serves problems list, detail, tags, and stats matching ADR-003', async () => {
    const list = await problemsService.getProblems({ difficulty: 'easy' });
    expect(list.data.length).toBeGreaterThan(0);
    expect(list.data.every((p) => p.difficulty === 'easy')).toBe(true);
    expect(list.meta.page).toBe(1);

    const detail = await problemsService.getProblemById(MOCK_PROBLEM_DETAILS[0].id);
    expect(detail.slug).toBe('two-sum');
    expect(detail.number).toBe(1);

    const tags = await problemsService.getTags();
    expect(tags).toContain('arrays');

    const stats = await problemsService.getStats();
    expect(stats.total).toBe(MOCK_PROBLEM_DETAILS.length);
  });

  it('serves contests, detail, leaderboard, and registration', async () => {
    const contests = await contestsService.getContests();
    expect(contests.data.length).toBe(MOCK_CONTESTS.length);

    const detail = await contestsService.getContestById(MOCK_CONTESTS[0].id);
    expect(detail.problems.length).toBeGreaterThan(0);

    const leaderboard = await contestsService.getLeaderboard(MOCK_CONTESTS[0].id);
    expect(leaderboard.data.length).toBeGreaterThan(0);
  });

  it('serves explore topics, metadata, and progress updates', async () => {
    const topics = await exploreService.getTopics({ difficulty: 'beginner' });
    expect(topics.length).toBeGreaterThan(0);
    expect(topics[0].difficulty).toBe('beginner');

    const metadata = await exploreService.getFiltersMetadata();
    expect(metadata.difficulties).toEqual(['advanced', 'beginner', 'intermediate']);

    const progress = await exploreService.updateProgress(
      MOCK_EXPLORE_TOPICS[0].id,
      MOCK_PROBLEM_DETAILS[2].id,
      true
    );
    expect(progress.topicId).toBe(MOCK_EXPLORE_TOPICS[0].id);
  });

  it('serves submissions run, submit, and history', async () => {
    const runResult = await submissionsService.run({
      problemId: MOCK_PROBLEM_DETAILS[0].id,
      language: 'javascript',
      code: 'function twoSum() { return [0, 1]; }',
    });
    expect(runResult.status).toBe(ExecutionStatus.ACCEPTED);

    const created = await submissionsService.submit({
      problemId: MOCK_PROBLEM_DETAILS[0].id,
      language: 'javascript',
      code: 'function twoSum() { return [0, 1]; }',
    });
    expect(created.problemId).toBe(MOCK_PROBLEM_DETAILS[0].id);

    const history = await submissionsService.getHistory({ page: 1, pageSize: 10 });
    expect(history.data.length).toBeGreaterThan(0);
  });

  it('serves user profile, stats, preferences, and auth flow', async () => {
    const profile = await userService.getProfile();
    expect(profile.username).toBe('johndoe');

    const stats = await userService.getStats();
    expect(stats.submissionHeatmap).toHaveLength(365);

    const prefs = await userService.getPreferences();
    expect(prefs.defaultLanguage).toBe('javascript');

    const session = await authService.signIn({
      email: 'john@example.com',
      password: 'password123',
    });
    expect(session.user.username).toBe('johndoe');
    await authService.signOut();
  });
});
