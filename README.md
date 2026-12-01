# WizzyLearn

Your study companion: a to-do list, flashcards, a Pomodoro focus timer and a tech news feed.

Built with React 19, React Router and [Vite+](https://viteplus.dev) (`vp`), which bundles the dev server, build, Oxlint, Oxfmt and type checking.

## Getting started

```bash
vp install          # or: npm install
cp .env.example .env.local   # then fill in the keys (see below)
vp dev              # http://localhost:5173
```

| Command          | What it does                         |
| ---------------- | ------------------------------------ |
| `vp dev`         | Start the dev server                 |
| `vp check`       | Format check, lint and type check    |
| `vp check --fix` | Same, applying formatting/lint fixes |
| `vp test`        | Run the test suite once              |
| `vp test watch`  | Re-run tests as files change         |
| `vp build`       | Production build into `dist/`        |
| `vp preview`     | Serve the production build           |

## Project structure

```
src/
├── main.tsx, App.tsx      # entry point and routes
├── index.css              # Tailwind import + design tokens (@theme)
├── assets/                # images
├── components/            # shared components, one folder each
│   ├── AuthLayout/        # frame for login + signup
│   ├── FeatureSection/    # outer frame for a dashboard feature
│   ├── FormError/         # inline error message
│   ├── FormField/         # label + input row
│   ├── NavMenu/           # nav list with mobile hamburger
│   ├── Panel/             # purple card the features sit in
│   ├── PasswordInput/     # password field with show/hide toggle
│   ├── ProtectedRoute/    # redirects to /login when signed out
│   ├── SiteHeader/        # header on the public pages
│   └── SocialAuthButtons/ # Sign in with Google / GitHub
├── features/              # each feature owns its markup, styles and logic
│   ├── auth/              # session, email/password, Google + GitHub sign-in
│   ├── flashcards/        # Flashcards.tsx, Flashcards.module.css, useFlashcards.ts
│   ├── news/              # News.tsx, News.module.css, useNews.ts, newsApi.ts
│   ├── pomodoro/          # Pomodoro.tsx, Pomodoro.module.css, usePomodoro.ts, PomodoroProvider.tsx
│   └── tasks/             # Tasks.tsx, Tasks.module.css, useTasks.ts
├── pages/                 # route-level screens
│   ├── Landing/  Login/  Signup/
│   └── Dashboard/         # signed-in layout + home; features render inside it
├── hooks/                 # shared hooks (useLocalStorage, useDebouncedValue)
└── lib/                   # small helpers (cn, formField)
```

### Styling

- **Tailwind CSS v4** utilities in the JSX handle layout, spacing, colour and typography.
- The design tokens live in `@theme` in `src/index.css`. Examples: `bg-navy` and `text-coral` for the public pages, and `bg-ink`, `bg-violet`, `bg-pink` and `text-gold` for the dashboard.
- `max-md:` is the mobile layout, below 800px.
- **CSS Modules** (`Component.module.css`, next to the component) hold what utilities express poorly: animated underlines, keyframe animations, layered backgrounds and hover glows. Import them as `import styles from "./X.module.css"` and use `className={styles.x}`.
- Join conditional classes with `cn()` from `src/lib/cn.ts`.

### Routes

| Path                    | Screen                          |
| ----------------------- | ------------------------------- |
| `/`                     | Landing page                    |
| `/login`, `/signup`     | Auth pages                      |
| `/dashboard`            | Dashboard home (sign-in needed) |
| `/dashboard/tasks`      | To-do list                      |
| `/dashboard/flashcards` | Flashcards                      |
| `/dashboard/pomodoro`   | Focus timer                     |
| `/dashboard/news`       | News                            |

## Testing

The tests use [Vitest](https://vitest.dev) (bundled with Vite+, imported from `vite-plus/test`) and [Testing Library](https://testing-library.com).
They run in jsdom, and the config is the `test` block in `vite.config.ts`.

```bash
vp test             # run once
vp test watch       # watch mode
vp test src/features/tasks   # one folder
```

- **Where tests live:** each test sits next to the code it covers, as `X.test.tsx`.
  - Feature tests (`src/features/*/*.test.tsx`) and page tests (`src/pages/*/*.test.tsx`) render the whole app at a URL with `renderApp()` from `src/test/renderApp.tsx`. They exercise real routing, auth and localStorage the way a user would.
  - Shared components and hooks have their own small unit tests.
- **Mocks:** Google (`@react-oauth/google`), GitHub (Firebase) and `fetch` (NewsAPI and Google's userinfo endpoint) are all mocked, so the tests never touch the network.
- **Integrations start unconfigured:** `src/test/setup.ts` blanks every `VITE_*` integration variable, whatever `.env.local` contains. A test turns one on with `vi.stubEnv`.

## Configuration

All settings live in `.env.local` (git-ignored). See `.env.example`.

### News

Get a free key at [newsapi.org](https://newsapi.org) and set `VITE_NEWS_API_KEY`.
The free plan only accepts requests from `localhost`, so the deployed site will need a small server-side proxy or a different news API.

### Sign in with Google

Google sign-in uses [`@react-oauth/google`](https://github.com/MomenSherif/react-oauth). It needs one setting, `VITE_GOOGLE_CLIENT_ID`:

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), go to **APIs & Services → Credentials → Create credentials → OAuth client ID**. Choose **Web application** as the type.
2. Under **Authorized JavaScript origins**, add `http://localhost:5173` and your production URL.
3. Put the client ID in `VITE_GOOGLE_CLIENT_ID`.

If the variable isn't set, the button shows a "not set up yet" message.

The sign-in is entirely client-side. The app uses the access token to read the user's name, email and photo, with no backend verification. That is fine for this localStorage-based app, but a real backend should verify the token itself.

### Sign in with GitHub

GitHub's OAuth flow needs a client secret, so it goes through [Firebase Authentication](https://firebase.google.com/docs/auth/web/github-auth), which holds the secret.

1. Create a Firebase project and add a **Web app**. Copy `apiKey`, `authDomain`, `projectId` and `appId` into the `VITE_FIREBASE_*` variables.
2. In GitHub, go to **Settings → Developer settings → OAuth Apps** and create an OAuth app. Set its callback URL to the one Firebase shows under **Authentication → Sign-in method → GitHub**, then paste the app's client ID and secret into Firebase.
3. In **Authentication → Settings → Authorized domains**, make sure `localhost` and your production domain are listed.

### Email/password accounts

These are stored only in the browser's `localStorage`, as on the original site. This is fine for a demo, but it is not secure. Moving them to Firebase email/password auth would be the natural next step.
