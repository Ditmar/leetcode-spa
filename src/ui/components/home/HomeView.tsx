import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import ExploreRoundedIcon from '@mui/icons-material/ExploreRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { useEffect, useState } from 'react';

import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';

import { loadHomeData } from './homeLoader';

import type { HomeData } from './home.types';
import type { AuthUser } from '../../../services/auth/authService.types';
import type { ReactNode } from 'react';

import './HomeView.css';

export interface HomeViewProps {
  initialData: HomeData;
  user?: AuthUser | null;
}

interface QuickLinkItem {
  title: string;
  href: string;
  description: string;
  icon: ReactNode;
}

const QUICK_LINKS: QuickLinkItem[] = [
  {
    title: 'Problems',
    href: '/problems',
    icon: <CodeRoundedIcon fontSize="medium" aria-hidden="true" />,
    description: 'Practice curated challenges by status, difficulty, and topic.',
  },
  {
    title: 'Contests',
    href: '/contest',
    icon: <EmojiEventsRoundedIcon fontSize="medium" aria-hidden="true" />,
    description: 'Join timed events and sharpen your interview speed.',
  },
  {
    title: 'Explore',
    href: '/explore',
    icon: <ExploreRoundedIcon fontSize="medium" aria-hidden="true" />,
    description: 'Follow guided tracks for algorithms, data structures, and patterns.',
  },
];

function formatNumber(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '--';
  }

  return value.toLocaleString('en-US');
}

export default function HomeView({ initialData, user = null }: HomeViewProps) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(user);
  const [homeData, setHomeData] = useState<HomeData>(initialData);

  useEffect(() => {
    let cancelled = false;
    setCurrentUser(user);
    setHomeData(initialData);

    async function refreshForUser(nextUser: AuthUser) {
      const nextData = await loadHomeData({ user: nextUser });
      if (!cancelled) {
        setHomeData(nextData);
      }
    }

    function handleSignIn(event: Event) {
      const signedInUser = (event as CustomEvent<AuthUser>).detail ?? null;
      setCurrentUser(signedInUser);
      if (signedInUser) {
        void refreshForUser(signedInUser);
      }
    }

    function handleSignOut() {
      setCurrentUser(null);
      setHomeData((prev) => ({
        publicStats: prev.publicStats,
        personalStats: null,
        lastProblem: null,
      }));
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);

    if (!user) {
      authService
        .hydrateFromServer()
        .then((session) => {
          if (!cancelled && session?.user) {
            setCurrentUser(session.user);
            void refreshForUser(session.user);
          }
        })
        .catch(() => {
          // Keep the public SSR home state if client session hydration fails.
        });
    }

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, [initialData, user]);

  const { publicStats, personalStats, lastProblem } = homeData;
  const isSignedIn = Boolean(currentUser);

  const solvedCount = personalStats?.solved ?? null;
  const totalCount = publicStats.totalProblems;
  const progressPercent =
    solvedCount !== null && totalCount !== null && totalCount > 0
      ? Math.min(100, Math.round((solvedCount / totalCount) * 100))
      : 0;

  const statsNoticeMessage = isSignedIn
    ? (publicStats.errorMessage ?? personalStats?.errorMessage ?? null)
    : publicStats.errorMessage;

  return (
    <main className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero__content">
          <p className="home-hero__eyebrow">
            {isSignedIn && currentUser
              ? `Welcome back, ${currentUser.username}`
              : 'Coding interview practice'}
          </p>
          <h1 id="home-title" className="home-hero__title">
            {isSignedIn ? 'Keep your momentum going.' : 'Build skill one problem at a time.'}
          </h1>
          <p className="home-hero__copy">
            {isSignedIn
              ? 'Pick up your latest coding challenge, track your solved problems, and stay sharp across data structures and algorithms.'
              : 'Prepare for technical interviews with focused problems, contest practice, and guided exploration across core data structures and algorithms.'}
          </p>

          {isSignedIn ? (
            <div
              className="home-continue-card home-surface"
              aria-label="Continue where you stopped"
            >
              <div>
                <p className="home-continue-card__eyebrow">Continue where you stopped</p>
                {lastProblem ? (
                  <>
                    <p className="home-continue-card__title">{lastProblem.title}</p>
                    {lastProblem.status ? (
                      <p className="home-continue-card__meta">Last status: {lastProblem.status}</p>
                    ) : null}
                  </>
                ) : (
                  <>
                    <p className="home-continue-card__title">Ready for your next problem?</p>
                    <p className="home-continue-card__meta">
                      Start solving from the problem catalog to track your history here.
                    </p>
                  </>
                )}
              </div>
              <a
                className="home-continue-card__link"
                href={lastProblem ? lastProblem.href : '/problems'}
              >
                <PlayArrowRoundedIcon fontSize="small" aria-hidden="true" />
                <span>{lastProblem ? 'Resume problem' : 'Browse problems'}</span>
              </a>
            </div>
          ) : (
            <div className="home-hero__actions" aria-label="Primary actions">
              <a className="home-button home-button--primary" href="/signup">
                <PersonAddRoundedIcon fontSize="small" aria-hidden="true" />
                <span>Sign up</span>
              </a>
              <a className="home-button home-button--secondary" href="/problems">
                <span>Browse problems</span>
                <ArrowForwardRoundedIcon fontSize="small" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <aside
          className="home-panel home-surface"
          aria-label={isSignedIn ? 'Your progress' : 'Platform catalog'}
        >
          {isSignedIn ? (
            <>
              <div className="home-panel__header">
                <span className="home-panel__label">Your progress</span>
                <strong className="home-panel__value">{formatNumber(solvedCount)}</strong>
              </div>
              <p className="home-panel__copy">
                {totalCount !== null
                  ? `Problems solved out of ${formatNumber(totalCount)} available.`
                  : 'Problems you have solved on the platform.'}
              </p>
              <div
                className="home-progress"
                role="progressbar"
                aria-label="Solved problems progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <span className="home-progress__fill" style={{ width: `${progressPercent}%` }} />
              </div>
              <p className="home-panel__meta">
                {solvedCount !== null && totalCount !== null && totalCount > 0
                  ? `${progressPercent}% completed`
                  : 'Progress percentage updates once statistics are available.'}
              </p>
            </>
          ) : (
            <>
              <div className="home-panel__header">
                <span className="home-panel__label">Problem catalog</span>
                <strong className="home-panel__value">{formatNumber(totalCount)}</strong>
              </div>
              <p className="home-panel__copy">
                Public problems available across algorithms, data structures, and interview topics.
              </p>
              <p className="home-panel__meta">
                Sign up to save submissions and track your personal progress.
              </p>
            </>
          )}
        </aside>
      </section>

      <section
        className="home-section"
        aria-label={isSignedIn ? 'Your statistics' : 'Platform statistics'}
      >
        {statsNoticeMessage ? (
          <div className="home-notice" role="status">
            <InfoOutlinedIcon className="home-notice__icon" fontSize="small" aria-hidden="true" />
            <span>{statsNoticeMessage}</span>
          </div>
        ) : null}

        {isSignedIn ? (
          <div className="home-stats-grid">
            <article className="home-stat-card home-surface">
              <strong className="home-stat-card__value">{formatNumber(totalCount)}</strong>
              <span className="home-stat-card__label">Available problems</span>
            </article>
            <article className="home-stat-card home-surface">
              <strong className="home-stat-card__value">{formatNumber(solvedCount)}</strong>
              <span className="home-stat-card__label">Your solved problems</span>
            </article>
            <article className="home-stat-card home-surface">
              <strong className="home-stat-card__value">
                {formatNumber(personalStats?.attempted)}
              </strong>
              <span className="home-stat-card__label">Your attempted problems</span>
            </article>
          </div>
        ) : (
          <div className="home-stats-grid home-stats-grid--public">
            <article className="home-stat-card home-surface">
              <strong className="home-stat-card__value">{formatNumber(totalCount)}</strong>
              <span className="home-stat-card__label">Available problems</span>
            </article>
            <article className="home-cta-card home-surface">
              <div>
                <p className="home-cta-card__title">Track your personal progress</p>
                <p className="home-cta-card__copy">
                  Create an account to record solved problems, review past submissions, and resume
                  where you stopped.
                </p>
              </div>
              <a className="home-cta-card__link" href="/signup">
                <span>Sign up</span>
                <ArrowForwardRoundedIcon fontSize="small" aria-hidden="true" />
              </a>
            </article>
          </div>
        )}
      </section>

      <section className="home-section" aria-label="Quick access links">
        <div className="home-quick-links">
          {QUICK_LINKS.map((link) => (
            <a key={link.href} className="home-quick-card home-surface" href={link.href}>
              <span className="home-quick-card__icon">{link.icon}</span>
              <span className="home-quick-card__body">
                <strong className="home-quick-card__title">{link.title}</strong>
                <span className="home-quick-card__description">{link.description}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
