import { authHandlers } from './authHandlers';
import { contestsHandlers } from './contestsHandlers';
import { exploreHandlers } from './exploreHandlers';
import { problemsHandlers } from './problemsHandlers';
import { submissionsHandlers } from './submissionsHandlers';
import { userHandlers } from './userHandlers';

export const handlers = [
  ...authHandlers,
  ...problemsHandlers,
  ...submissionsHandlers,
  ...userHandlers,
  ...contestsHandlers,
  ...exploreHandlers,
];
