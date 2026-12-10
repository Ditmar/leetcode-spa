# LeetCode SPA

Frontend for a programming practice platform, built with Astro, React, and TypeScript. Astro serves pages and renders them on the server; React provides interactive components. The repository also includes a component catalog with documentation, Storybook stories, and tests.

## Requirements

- Node.js 22.22.2, 24.15.0, or 26.0.0 or later.
- Yarn Classic 1.22.21–1.22.22. CI uses Yarn 1.22.22, and `yarn.lock` pins dependency versions.

## Quick start

From the repository root:

```bash
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn install --frozen-lockfile
yarn dev
```

Open <http://localhost:4321>. To build and preview the application:

```bash
yarn build
yarn preview
```

The home page can run in development without an API URL configured. Features that call the API need a server available at the corresponding URL.

## Scripts

| Command                | Description                                            |
| ---------------------- | ------------------------------------------------------ |
| `yarn dev`             | Starts Astro in development mode.                      |
| `yarn build`           | Builds the application into `dist/`.                   |
| `yarn preview`         | Previews the production build locally.                 |
| `yarn start`           | Runs the Astro command configured by the project.      |
| `yarn astro -- --help` | Shows the Astro CLI help.                              |
| `yarn lint`            | Runs ESLint.                                           |
| `yarn lint:fix`        | Runs ESLint and attempts to fix issues automatically.  |
| `yarn format`          | Formats files with Prettier.                           |
| `yarn format:check`    | Checks formatting with Prettier.                       |
| `yarn test`            | Runs Vitest in interactive watch mode.                 |
| `yarn test:run`        | Runs all tests once.                                   |
| `yarn test:ui`         | Opens the Vitest UI.                                   |
| `yarn test:coverage`   | Runs tests with coverage.                              |
| `yarn test:watch`      | Runs Vitest in watch mode.                             |
| `yarn storybook`       | Starts Storybook on port 6006.                         |
| `yarn build-storybook` | Builds the static Storybook into `storybook-static/`.  |
| `yarn release`         | Runs `release-it` to prepare a stable release.         |
| `yarn release:rc`      | Runs `release-it` to prepare a release candidate (RC). |

## Environment variables

`VITE_*` variables are included in browser code at build time. Do not put secrets in them. Values below are the defaults defined by the current code/configuration. You do not need a `.env` file to start the local home page.

| Variable                                                                    | Purpose                                                                                                                   | Default                                                                     |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `API_BASE_URL`                                                              | API origin for server-side requests. The browser calls `/api/...` on Astro, and the BFF forwards requests to this origin. | `http://localhost:3000`.                                                    |
| `PUBLIC_EXPLORE_API_PATH`                                                   | Path prefix for Explore service endpoints. It must start with `/` and contain no spaces.                                  | `/explore`.                                                                 |
| `API_CACHE_TTL`                                                             | TTL in milliseconds for the `fetchWithCache` utility.                                                                     | `5000`. The utility may not be connected to active pages.                   |
| `VITE_POLLING_INTERVAL_MS`                                                  | Initial interval between submission status polls, in milliseconds.                                                        | `1000`.                                                                     |
| `VITE_POLLING_BACKOFF_STEP_MS`                                              | Increase applied to the polling interval after each attempt, in milliseconds.                                             | `500`.                                                                      |
| `VITE_MAX_POLLING_INTERVAL_MS`                                              | Maximum polling interval, in milliseconds.                                                                                | `5000`.                                                                     |
| `VITE_MAX_POLL_ATTEMPTS`                                                    | Maximum number of submission status polls.                                                                                | `20`.                                                                       |
| `VITE_MAX_CODE_SIZE_BYTES`                                                  | Maximum code size accepted by the submissions service, in bytes.                                                          | `65536` (64 KiB).                                                           |
| `VITE_BASE_PATH`                                                            | Application base path prefix.                                                                                             | Empty string.                                                               |
| `VITE_DEFAULT_CACHE_TTL`                                                    | Default application configuration TTL, in milliseconds.                                                                   | `300000`.                                                                   |
| `VITE_NAV_HOME_ID`, `VITE_NAV_HOME_LABEL`, `VITE_NAV_HOME_HREF`             | Declared settings for the Home navigation item.                                                                           | `home`, `Home`, `/`.                                                        |
| `VITE_NAV_EXPLORE_ID`, `VITE_NAV_EXPLORE_LABEL`, `VITE_NAV_EXPLORE_HREF`    | Declared settings for the Explore item.                                                                                   | `explore`, `Explore`, `/explore`.                                           |
| `VITE_NAV_PROBLEMS_ID`, `VITE_NAV_PROBLEMS_LABEL`, `VITE_NAV_PROBLEMS_HREF` | Declared settings for the Problems item.                                                                                  | `problems`, `Problems`, `/problems`.                                        |
| `VITE_NAV_CONTEST_ID`, `VITE_NAV_CONTEST_LABEL`, `VITE_NAV_CONTEST_HREF`    | Declared settings for the Contest item.                                                                                   | `contest`, `Contest`, `/contest`.                                           |
| `VITE_NAV_DISCUSS_ID`, `VITE_NAV_DISCUSS_LABEL`, `VITE_NAV_DISCUSS_HREF`    | Declared settings for the Discuss item.                                                                                   | `discuss`, `Discuss`, `/discuss`.                                           |
| `PORT`                                                                      | Astro server port.                                                                                                        | `4321`.                                                                     |
| `RAILWAY_PUBLIC_DOMAIN`                                                     | Additional host allowed by Astro on Railway.                                                                              | Unset locally; the production domain is also allowed in `astro.config.mjs`. |
| `PUBLIC_USE_MOCK_AUTH`                                                      | Enables simulated authentication for UI development.                                                                      | `false`.                                                                    |
| `PUBLIC_USE_MOCK_API`                                                       | Runs the problems page with in-memory data while the API is unavailable.                                                  | `false`.                                                                    |
| `BFF_UPSTREAM_TIMEOUT_MS`                                                   | Timeout for each API call made by the BFF.                                                                                | `10000` ms.                                                                 |
| `BFF_MAX_BODY_BYTES`                                                        | Maximum request body size accepted by the BFF.                                                                            | `1048576` bytes.                                                            |
| `BFF_ALLOWED_ORIGINS`                                                       | Extra origins allowed for state-changing requests; Railway's public domain is allowed automatically.                      | Unset.                                                                      |
| `NODE_ENV`                                                                  | Enables production behavior, including secure auth cookies.                                                               | Unset locally.                                                              |
| `STORYBOOK_BASE_URL`                                                        | Base path used by Storybook for branch builds.                                                                            | `/`; CI sets this for branch builds.                                        |
| `ENV`                                                                       | Controls whether Astro loads `.env` during configuration.                                                                 | Astro attempts to load `.env` unless this is `production`.                  |

The `VITE_NAV_*` variables are declared in `src/config/env.json`, but their mappings are nested and the current loader in `src/utils/config.ts` does not iterate over them individually. Use the values in `src/config/default.json`; do not rely on these overrides until the loader is fixed.

## Project structure

| Path                     | Contents                                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/`             | Astro routes. Each `.astro` file directly in this folder defines a page.                                                                       |
| `src/pages/ProblemList/` | ProblemList component, types, utilities, story, and tests. It currently lives under `pages`; SPA-014 proposes moving it to a component folder. |
| `src/app/`               | Application flow components, such as authentication.                                                                                           |
| `src/ui/`                | Interface components used by pages.                                                                                                            |
| `src/component-catalog/` | Reusable components with styles, types, tests, stories, and documentation.                                                                     |
| `src/style-library/`     | Visual library components, resources, and stories.                                                                                             |
| `src/services/`          | API client and domain services, such as auth, problems, submissions, and explore.                                                              |
| `src/layouts/`           | Shared Astro layouts.                                                                                                                          |
| `src/config/`            | Default values and environment configuration mappings.                                                                                         |
| `src/context/`           | Shared React contexts.                                                                                                                         |
| `src/test/`              | Shared test configuration and utilities.                                                                                                       |
| `public/`                | Directly served resources, such as fonts and icons.                                                                                            |
| `.storybook/`            | Storybook configuration.                                                                                                                       |

## Add a page

1. Create an `.astro` file directly in `src/pages/`; the file path determines the URL.
2. Reuse `src/layouts/BaseLayout.astro` when the page should share the general layout.
3. Import components from `src/ui/`, `src/app/`, or another appropriate folder. Use an Astro hydration directive for React components that need browser interactivity.
4. Run `yarn dev` and open the route in your browser.

Do not put helper components directly in `src/pages/`: Astro treats files in this folder as routes.

## Add a service

1. Create a domain folder under `src/services/` if one does not already exist.
2. Keep HTTP calls and integration logic in the service. Use `src/services/api/apiClient.ts` for shared requests where appropriate.
3. Define domain types alongside the service, for example in a `*.types.ts` file.
4. Add tests next to the service using the `*.test.ts` pattern and run them with `yarn test:run`.

The API client provides `get`, `post`, `put`, `patch`, and `delete` methods. Its typed response is `ApiResponse<T>`; confirm each endpoint's contract before assuming the real API returns a `{ data, meta }` envelope.

## Tests

Vitest is configured with jsdom, the React plugin, and the global setup file `src/test/setup.ts`. Tests live under `src/` and match the `*.test.*` or `*.spec.*` patterns.

```bash
yarn test:run
```

To run one test file:

```bash
yarn vitest run src/services/api/apiClient.test.ts
```

## Storybook

Start Storybook locally with:

```bash
yarn storybook
```

Open <http://localhost:6006>. To build the static site:

```bash
yarn build-storybook
```

Stories live alongside components and are discovered from `src/**/*.stories.*` and MDX files under `src/`.

## Development plan

The shared plan for API, SPA and CD is available in [docs/development-plan](docs/development-plan/README.md). It includes the development phases, review findings, all 109 ticket specifications and [links to their GitHub issues](docs/development-plan/ISSUE-LINKS.md).

## Architecture

New to the project? Start with the [architecture overview](docs/architecture.md): how the SPA, the API and the CD repository fit together, the folder rules, and where to put new code.

## Auth cookies and API proxy (BFF) — SPA-036

The Astro server keeps the tokens in **HttpOnly** cookies (decision `X-002`). Browser
JavaScript never sees them: `document.cookie` and `localStorage` have no tokens.
The browser calls `/api/...` on the Astro host; Astro adds `Authorization: Bearer ...`
and calls the real API. Details and architecture: [`src/server/bff/README.md`](src/server/bff/README.md).

### Auth routes

| Route                   | What it does                                                                                         |
| :---------------------- | :--------------------------------------------------------------------------------------------------- |
| `POST /api/auth/login`  | `{ email, password }` → sets both cookies, returns `{ data: { user, expiresAt } }` (no tokens)       |
| `POST /api/auth/signup` | `{ username, email, password }` → creates the user, logs in, returns `{ data: { user, expiresAt } }` |
| `POST /api/auth/logout` | revokes the refresh token in the API and clears both cookies (`204`)                                 |
| `GET /api/auth/me`      | current `{ data: { user, expiresAt } }` or `401`                                                     |
| `/api/*` (proxy)        | any other allowed API call, with `Authorization: Bearer` added by the server                         |

Server-side code (middleware, `.astro` pages) uses `getSession(cookies)` from `src/server/bff`.

### Cookies

| Cookie             | Content                | Path   | Lifetime                                                             | Flags                                              |
| :----------------- | :--------------------- | :----- | :------------------------------------------------------------------- | :------------------------------------------------- |
| `lc_access_token`  | API access token (JWT) | `/`    | until the JWT `exp` (or `expiresAt` from the API); 15 min if unknown | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| `lc_refresh_token` | API refresh token      | `/api` | 7 days                                                               | `HttpOnly`, `SameSite=Lax`, `Secure` in production |

`Secure` is not set on `localhost` / `127.0.0.1`, so login works on `http://localhost:4321`.

> The refresh cookie uses `path=/api` (not `/api/auth`): the browser only sends a cookie when
> the request path starts with the cookie path, and the proxy (`/api/problems`, `/api/submissions`...)
> must read it to refresh the session after a `401`.

### Environment variables (server only — never `PUBLIC_`)

| Variable                  | Required | Default   | Description                                                                                                                      |
| :------------------------ | :------- | :-------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `API_BASE_URL`            | yes      | –         | API **origin** without `/api` (ADR-003), e.g. `http://localhost:3000`. The BFF adds `/api`. A value ending in `/api` also works  |
| `BFF_UPSTREAM_TIMEOUT_MS` | no       | `10000`   | Timeout for each call to the API (→ `504`)                                                                                       |
| `BFF_MAX_BODY_BYTES`      | no       | `1048576` | Max request body size (→ `413`)                                                                                                  |
| `BFF_ALLOWED_ORIGINS`     | no       | –         | Extra origins (comma separated) allowed to send `POST/PUT/PATCH/DELETE`. `https://$RAILWAY_PUBLIC_DOMAIN` is added automatically |
| `NODE_ENV` / `ENV`        | no       | –         | `production` turns on the `Secure` cookie flag                                                                                   |

### Proxy responses

| Case                                                 | Status | Body `code`            |
| :--------------------------------------------------- | :----- | :--------------------- |
| `POST/PUT/PATCH/DELETE` from another origin          | `403`  | `FORBIDDEN`            |
| Path or method not in the allow-list                 | `404`  | `NOT_FOUND`            |
| Body too large                                       | `413`  | `PAYLOAD_TOO_LARGE`    |
| Session expired and refresh failed (cookies cleared) | `401`  | `UNAUTHORIZED`         |
| API down                                             | `502`  | `UPSTREAM_UNAVAILABLE` |
| API timeout                                          | `504`  | `UPSTREAM_TIMEOUT`     |

## Astro middleware and protected pages — SPA-007

`src/middleware.ts` runs before every server-rendered request:

- `Astro.locals.user` — the logged-in user, read from the HttpOnly cookie with `getSession(cookies)` (SPA-036). `null` when logged out. Never a token.
- `Astro.locals.config` — the public app config (`src/config/default.json` + env). No secrets.
- **Protected pages** redirect to `/?authRequired=true&redirect=<first URL>` without a session. The login modal opens there, and after login the user goes back to the first URL.

Protected routes live in `src/server/route-guard/infrastructure/protected-routes.ts`:

| Pattern          | Protects                            |
| :--------------- | :---------------------------------- |
| `/profile/*`     | `/profile` and everything below     |
| `/settings/*`    | `/settings` and everything below    |
| `/tests/*`       | `/tests` and everything below       |
| `/submissions/*` | `/submissions` and everything below |

Add a new private page by adding its pattern there (`/page` = only that path, `/page/*` = the path and everything below). Paths are compared decoded and in lower case.

Notes:

- `/api/*`, static files and `/health` are skipped (the BFF routes check the cookies themselves). A protected path is never skipped, even if it ends in `.something` (`/profile/john.doe`). Submit actions on `/problems/*` are `POST /api/...` calls: the proxy answers `401` without a session.
- `redirect` only accepts paths on our own site (no `https://…`, `//host` or `/api/…`), so it cannot be used as an open redirect.
- Pages cannot refresh tokens (the refresh cookie has `path=/api`). If the access token expired, the page redirects to login, the auth island calls `GET /api/auth/me` (which refreshes silently) and then sends the user back to the first URL without showing the form.
- Protected pages and their redirects are sent with `Cache-Control: private, no-store`.

Structure (SOLID, same layers as the BFF):

```
src/middleware.ts                          # defineMiddleware → createAuthMiddleware
src/server/route-guard/
├── domain/        # ports: ProtectedRoutePolicy, RequestFilter, UserLoader, GuardDecision
├── application/   # AuthGuard: skip → load user → redirect to login / back to first URL
└── infrastructure/
    ├── protected-routes.ts      # the list above
    ├── pattern-route-policy.ts  # `/page` and `/page/*` matching
    ├── static-request-filter.ts # /api/*, assets, /health
    ├── load-app-config.ts       # locals.config
    └── astro-auth-middleware.ts # adapter to Astro (locals, redirect, Cache-Control)
src/services/auth/authRedirect.ts          # safe `redirect` param, shared by middleware and modal
```

## Local development with Docker

This guide explains how to start the LeetCode SPA local environment with Docker Compose, including PostgreSQL, the Express API, the Astro/React SPA, RabbitMQ, Piston and a test worker.

### Prerequisites

- Git.
- Docker Desktop with Docker Compose.
- Node.js and npm to run the start command.
- Available ports: 3000, 4321, 5432, 5672, 15672 and 2000.
- Internet connection to download the images and dependencies.

### Setup in 5 steps

#### 1. Clone the repositories

The repositories must be in sibling folders:

```text
ticket-x/
├── leetcode-spa/
└── api-leetcode/
```

In PowerShell:

```powershell
mkdir ticket-x
cd ticket-x

git clone https://github.com/Ditmar/leetcode-spa.git
git clone https://github.com/Ditmar/api-leetcode.git

cd leetcode-spa
```

The `api-leetcode` folder is required because Docker Compose mounts the API code from `../api-leetcode`.

#### 2. Prepare the environment variables

From the `leetcode-spa` folder:

```powershell
Copy-Item .env.example .env
```

The `.env.example` file contains sample values for local development. Do not use its secrets in production.

#### 3. Start Docker Desktop

Open Docker Desktop and check that the Docker engine is running:

```powershell
docker compose version
docker compose config --quiet
```

#### 4. Start the full environment

Run:

```powershell
npm run dev:all
```

This command uses Docker Compose to build the worker and start the services.

Piston uses `privileged: true` only for local development, because its isolation mechanism requires those permissions. Do not use this configuration in production. All ports published by Docker Compose are bound to `127.0.0.1`, so they are only reachable from the local machine.

Piston may need extra Docker permissions on some systems. Docker Desktop on Windows or macOS works with the WSL2 or the virtual machine backend. If the `piston` container does not start, check the [Piston documentation](https://github.com/engineer-man/piston).

The Piston image is pinned by digest to reproduce the same version, instead of relying on `latest`. The digest can be found in the [official Piston package](https://github.com/engineer-man/piston/pkgs/container/piston).

During startup:

- PostgreSQL starts the database.
- The API installs dependencies and runs `prisma generate` and `prisma migrate deploy`.
- The SPA starts the Astro development server.
- RabbitMQ starts the queue system.
- Piston starts the code execution service.
- `piston-init` checks and installs JavaScript 20.11.1 and Python 3.12.0.
- The worker waits for RabbitMQ and for `piston-init` to finish successfully.

On a fresh install, downloading the dependencies and installing the languages can take about 3 to 5 minutes.

#### 5. Verify the services

Open another terminal and run:

```powershell
docker compose ps -a
```

Local addresses:

| Service             | Address                               |
| ------------------- | ------------------------------------- |
| SPA                 | http://localhost:4321                 |
| API                 | http://localhost:3000/health          |
| RabbitMQ Management | http://localhost:15672                |
| Piston              | http://localhost:2000/api/v2/runtimes |
| PostgreSQL          | localhost:5432                        |

The `piston-init` service must finish with status `Exited (0)`. This status means that its initialization completed successfully.

Additional checks:

```powershell
docker compose logs piston-init
docker compose logs worker
```

### Useful commands

Start the environment in the background:

```powershell
docker compose up -d --build
```

Stop the containers without removing the volumes:

```powershell
docker compose down
```

View the logs:

```powershell
docker compose logs --tail 50
```

Check the Prisma migrations:

```powershell
docker compose exec api npx prisma migrate status
```

**Warning:** `docker compose down -v` also removes the persistent volumes, including the local PostgreSQL and RabbitMQ data and the languages installed in Piston.

### Running the tests

| Command                 | What it does                   |
| ----------------------- | ------------------------------ |
| `npm run test:run`      | Run all Vitest tests once      |
| `npm test`              | Run Vitest in watch mode       |
| `npm run test:coverage` | Run the tests with coverage    |
| `npm run lint`          | Run ESLint                     |
| `npm run format:check`  | Check formatting with Prettier |

See [TESTING.md](TESTING.md) for the test setup.

### Common problems

**A port is already in use.** Docker Compose publishes ports 3000, 4321, 5432, 5672, 15672 and 2000 on `127.0.0.1`. If another program or container already uses one of them, the service that needs that port does not start. Check which process uses the port with `netstat -ano | findstr :3000` (change the port as needed), stop it, and run `docker compose up -d --build` again.

**The `api-leetcode` folder is missing.** Docker Compose mounts `../api-leetcode` into the `api` container and runs `npm ci`, `prisma generate`, `prisma migrate deploy` and `npm run dev` there. Without that folder, the `api` container has no code to install or run, and the SPA cannot reach the API. Clone `api-leetcode` next to `leetcode-spa` (see step 1) and start the environment again.

**`.env` is missing.** The `db` and `api` services read `POSTGRES_*` and `JWT_*` from `.env`. Without it, those values are empty: PostgreSQL gets no user or password, and the API gets an incomplete `DATABASE_URL` and no JWT secrets. Run `Copy-Item .env.example .env` (step 2).

**`piston-init` does not finish with `Exited (0)`.** The worker starts only after `piston-init` finishes successfully, so it does not start either. Check the logs with `docker compose logs piston-init piston`. `local-piston/init-piston.js` exits with code 1 when Piston does not answer after 60 attempts (about 5 minutes) or when a language is not ready within 20 minutes. Run it again with `docker compose up piston-init`, then `docker compose up -d worker`. Languages that are already installed are skipped. `docker compose down -v` removes the installed languages, so the next start installs them again.

### Current limitations and dependencies

- The API depends on the sibling `api-leetcode` repository.
- The six existing migrations apply correctly, but the current Prisma schema includes `Course` and `Enrollment`, whose tables do not yet exist in the database created by those migrations.
- The API repository checked does not currently include a seed file or command. Initial data setup is pending the corresponding API integration.
- The included worker is a local RabbitMQ → Piston integration test. It is not connected to the real exam grading process and does not save results in PostgreSQL.
- Piston initialization has been verified with the languages already installed; the full process with a new volume and a from-scratch install still needs to be validated.
