import { ExecutionStatus } from '../types';

import type {
  AuthUser,
  ContestDetail,
  ExploreTopic,
  FiltersMetadata,
  LeaderboardEntry,
  ProblemDetail,
  Submission,
  TopicDetail,
  UserPreferences,
  UserProfile,
  UserStats,
} from '../types';

export const MOCK_AUTH_USER: AuthUser = {
  id: '2c09672c-8eb2-4fbc-990a-377b29a6e351',
  username: 'johndoe',
  email: 'john@example.com',
  avatarUrl: 'https://i.pravatar.cc/150?u=john',
  role: 'user',
};

export const MOCK_PROBLEM_DETAILS: ProblemDetail[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    slug: 'two-sum',
    number: 1,
    title: 'Two Sum',
    difficulty: 'easy',
    tags: ['arrays', 'hash-table'],
    acceptanceRate: 49.2,
    status: 'solved',
    description:
      'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    starterCode: 'function twoSum(nums, target) {\n  // Write your solution here\n}',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    slug: 'add-two-numbers',
    number: 2,
    title: 'Add Two Numbers',
    difficulty: 'medium',
    tags: ['linked-list', 'math', 'recursion'],
    acceptanceRate: 41.8,
    status: 'attempted',
    description:
      'You are given two **non-empty** linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.',
    examples: [
      {
        input: 'l1 = [2,4,3], l2 = [5,6,4]',
        output: '[7,0,8]',
        explanation: '342 + 465 = 807.',
      },
    ],
    constraints: [
      'The number of nodes in each linked list is in the range [1, 100].',
      '0 <= Node.val <= 9',
    ],
    starterCode: 'function addTwoNumbers(l1, l2) {\n  // Write your solution here\n}',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    slug: 'longest-substring-without-repeating-characters',
    number: 3,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    tags: ['hash-table', 'string', 'sliding-window'],
    acceptanceRate: 33.9,
    status: 'unsolved',
    description:
      'Given a string `s`, find the length of the **longest substring** without repeating characters.',
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.',
      },
    ],
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.',
    ],
    starterCode: 'function lengthOfLongestSubstring(s) {\n  // Write your solution here\n}',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440004',
    slug: 'median-of-two-sorted-arrays',
    number: 4,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'hard',
    tags: ['arrays', 'binary-search', 'divide-and-conquer'],
    acceptanceRate: 38.2,
    status: 'unsolved',
    description:
      'Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return **the median** of the two sorted arrays.',
    examples: [
      {
        input: 'nums1 = [1,3], nums2 = [2]',
        output: '2.00000',
        explanation: 'merged array = [1,2,3] and median is 2.',
      },
    ],
    constraints: ['0 <= m <= 1000', '0 <= n <= 1000', '1 <= m + n <= 2000'],
    starterCode:
      'function findMedianSortedArrays(nums1, nums2) {\n  // Write your solution here\n}',
  },
];

export const MOCK_SUBMISSIONS: Submission[] = [
  {
    id: '34e37c0e-3946-4fa2-b816-cf7c2704d1f1',
    problemId: MOCK_PROBLEM_DETAILS[0].id,
    problemTitle: MOCK_PROBLEM_DETAILS[0].title,
    language: 'javascript',
    code: 'function twoSum(nums, target) { return [0, 1]; }',
    status: ExecutionStatus.ACCEPTED,
    runtime: 52,
    memory: 42100,
    testResults: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        expectedOutput: '[0,1]',
        actualOutput: '[0,1]',
        passed: true,
        runtime: 52,
      },
    ],
    submittedAt: '2026-11-23T12:00:00.000Z',
    totalTests: 3,
    passedTests: 3,
  },
];

export const MOCK_USER_PROFILE: UserProfile = {
  id: MOCK_AUTH_USER.id,
  username: MOCK_AUTH_USER.username,
  email: MOCK_AUTH_USER.email,
  displayName: 'John Doe',
  bio: 'Practicing algorithms and data structures every day.',
  avatarUrl: MOCK_AUTH_USER.avatarUrl,
  joinedAt: '2026-01-15T00:00:00.000Z',
  role: 'user',
  badges: [
    {
      id: '850e8400-e29b-41d4-a716-446655440001',
      name: 'First Accepted',
      iconUrl: '/favicon.svg',
      earnedAt: '2026-02-01T10:00:00.000Z',
    },
  ],
  stats: {
    totalSolved: 42,
    acceptanceRate: 68.5,
  },
};

export const MOCK_USER_STATS: UserStats = {
  totalSolved: 42,
  easySolved: 24,
  mediumSolved: 14,
  hardSolved: 4,
  acceptanceRate: 68.5,
  currentStreak: 5,
  maxStreak: 12,
  submissionHeatmap: [
    { date: '2026-11-22', count: 3 },
    { date: '2026-11-23', count: 2 },
  ],
  recentSubmissions: MOCK_SUBMISSIONS.map(
    ({ id, problemId, problemTitle, status, submittedAt }) => ({
      id,
      problemId,
      problemTitle,
      status,
      submittedAt,
    })
  ),
};

export const MOCK_USER_PREFERENCES: UserPreferences = {
  defaultLanguage: 'javascript',
  theme: 'system',
  editorFontSize: 14,
  editorTabSize: 2,
};

export const MOCK_CONTESTS: ContestDetail[] = [
  {
    id: '650e8400-e29b-41d4-a716-446655440001',
    title: 'Weekly Coding Challenge 1',
    description: 'Solve four algorithmic problems in 90 minutes.',
    difficulty: 'medium',
    status: 'upcoming',
    startTime: '2026-12-10T14:00:00.000Z',
    endTime: '2026-12-10T15:30:00.000Z',
    participantsCount: 128,
    isRegistered: false,
    problems: [
      {
        id: MOCK_PROBLEM_DETAILS[0].id,
        slug: MOCK_PROBLEM_DETAILS[0].slug,
        number: MOCK_PROBLEM_DETAILS[0].number,
        title: MOCK_PROBLEM_DETAILS[0].title,
        difficulty: MOCK_PROBLEM_DETAILS[0].difficulty,
        score: 100,
      },
      {
        id: MOCK_PROBLEM_DETAILS[1].id,
        slug: MOCK_PROBLEM_DETAILS[1].slug,
        number: MOCK_PROBLEM_DETAILS[1].number,
        title: MOCK_PROBLEM_DETAILS[1].title,
        difficulty: MOCK_PROBLEM_DETAILS[1].difficulty,
        score: 200,
      },
    ],
  },
  {
    id: '650e8400-e29b-41d4-a716-446655440002',
    title: 'Biweekly Sprint 14',
    description: 'Fast-paced contest focused on arrays and dynamic programming.',
    difficulty: 'hard',
    status: 'active',
    startTime: '2026-12-02T12:00:00.000Z',
    endTime: '2026-12-02T18:00:00.000Z',
    participantsCount: 256,
    isRegistered: true,
    userRank: 12,
    problems: [
      {
        id: MOCK_PROBLEM_DETAILS[3].id,
        slug: MOCK_PROBLEM_DETAILS[3].slug,
        number: MOCK_PROBLEM_DETAILS[3].number,
        title: MOCK_PROBLEM_DETAILS[3].title,
        difficulty: MOCK_PROBLEM_DETAILS[3].difficulty,
        score: 300,
      },
    ],
  },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    userId: MOCK_AUTH_USER.id,
    username: MOCK_AUTH_USER.username,
    avatarUrl: MOCK_AUTH_USER.avatarUrl,
    score: 300,
    finishTime: '2026-12-02T13:15:00.000Z',
  },
  {
    rank: 2,
    userId: '2c09672c-8eb2-4fbc-990a-377b29a6e352',
    username: 'alice',
    score: 200,
    finishTime: '2026-12-02T13:40:00.000Z',
  },
];

export const MOCK_EXPLORE_TOPICS: TopicDetail[] = [
  {
    id: '750e8400-e29b-41d4-a716-446655440001',
    slug: 'arrays-and-hashing',
    title: 'Arrays & Hashing',
    description: 'Master fundamental array traversal and hash map lookup patterns.',
    category: 'Data Structures',
    difficulty: 'beginner',
    icon: 'arrays',
    totalProblems: 2,
    progress: 1,
    problems: [
      {
        id: MOCK_PROBLEM_DETAILS[0].id,
        slug: MOCK_PROBLEM_DETAILS[0].slug,
        number: MOCK_PROBLEM_DETAILS[0].number,
        title: MOCK_PROBLEM_DETAILS[0].title,
        difficulty: MOCK_PROBLEM_DETAILS[0].difficulty,
        completed: true,
      },
      {
        id: MOCK_PROBLEM_DETAILS[2].id,
        slug: MOCK_PROBLEM_DETAILS[2].slug,
        number: MOCK_PROBLEM_DETAILS[2].number,
        title: MOCK_PROBLEM_DETAILS[2].title,
        difficulty: MOCK_PROBLEM_DETAILS[2].difficulty,
        completed: false,
      },
    ],
  },
  {
    id: '750e8400-e29b-41d4-a716-446655440002',
    slug: 'binary-search-mastery',
    title: 'Binary Search Mastery',
    description: 'Solve logarithmic search and divide-and-conquer interview problems.',
    category: 'Algorithms',
    difficulty: 'advanced',
    icon: 'search',
    totalProblems: 1,
    progress: 0,
    problems: [
      {
        id: MOCK_PROBLEM_DETAILS[3].id,
        slug: MOCK_PROBLEM_DETAILS[3].slug,
        number: MOCK_PROBLEM_DETAILS[3].number,
        title: MOCK_PROBLEM_DETAILS[3].title,
        difficulty: MOCK_PROBLEM_DETAILS[3].difficulty,
        completed: false,
      },
    ],
  },
];

export const MOCK_EXPLORE_SUMMARIES: ExploreTopic[] = MOCK_EXPLORE_TOPICS.map((topic) => ({
  id: topic.id,
  slug: topic.slug,
  title: topic.title,
  description: topic.description,
  category: topic.category,
  difficulty: topic.difficulty,
  icon: topic.icon,
  totalProblems: topic.totalProblems,
  progress: topic.progress,
}));

export const MOCK_EXPLORE_METADATA: FiltersMetadata = {
  categories: ['Algorithms', 'Data Structures'],
  difficulties: ['beginner', 'intermediate', 'advanced'],
};
