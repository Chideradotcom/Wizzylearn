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
| `vp build`       | Production build into `dist/`        |
| `vp preview`     | Serve the production build           |

## Project structure

```
src/
├── main.tsx, App.tsx      # entry point and routes
├── index.css              # global CSS (Tailwind theme + utilities, no Preflight)
├── assets/                # images
├── components/            # shared components, one folder each (Component.tsx + Component.css)
│   ├── AuthLayout/        # frame for login + signup
│   ├── NavMenu/           # nav list with mobile hamburger
│   ├── PasswordInput/     # password field with show/hide toggle
│   ├── ProtectedRoute/    # redirects to /login when signed out
│   ├── SiteHeader/        # header on the public pages
│   └── SocialAuthButtons/ # Sign in with Google / Facebook / GitHub
├── features/              # each feature owns its markup, CSS and logic
│   ├── auth/              # session, email/password, Firebase social sign-in
│   ├── flashcards/        # Flashcards.tsx, Flashcards.css, useFlashcards.ts
│   ├── news/              # News.tsx, News.css, useNews.ts, newsApi.ts
│   ├── pomodoro/          # Pomodoro.tsx, Pomodoro.css, usePomodoro.ts, PomodoroProvider.tsx
│   └── tasks/             # Tasks.tsx, Tasks.css, useTasks.ts
├── pages/                 # route-level screens
│   ├── Landing/  Login/  Signup/
│   └── Dashboard/         # signed-in layout + home; features render inside it
├── hooks/                 # shared hooks (useLocalStorage, useDebouncedValue)
└── lib/                   # small helpers
```

Each stylesheet is scoped under its component's root class (e.g. `.tasks-feature`, `.auth-page`), so styles don't leak between pages.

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

## Configuration

All settings live in `.env.local` (git-ignored). See `.env.example`.

### News

Get a free key at [newsapi.org](https://newsapi.org) and set `VITE_NEWS_API_KEY`.
The free plan only accepts requests from `localhost`, so the deployed site will need a small server-side proxy or a different news API.

### Sign in with Google / Facebook / GitHub

Social sign-in uses [Firebase Authentication](https://firebase.google.com/docs/auth/web/start). Until it is configured, the buttons show a "not set up yet" message, and email/password sign-in keeps working.

1. Create a Firebase project and add a **Web app**. Copy `apiKey`, `authDomain`, `projectId` and `appId` into the `VITE_FIREBASE_*` variables.
2. In **Authentication → Sign-in method**, enable:
   - **Google**: no extra setup.
   - **Facebook**: create an app at [developers.facebook.com](https://developers.facebook.com), paste its App ID and App secret into Firebase, then add the OAuth redirect URI that Firebase shows to the Facebook app.
   - **GitHub**: create an OAuth App under GitHub **Settings → Developer settings**, set its callback URL to the one Firebase shows, and paste the Client ID and secret into Firebase.
3. In **Authentication → Settings → Authorized domains**, make sure `localhost` and your production domain are listed.

### Email/password accounts

These are stored only in the browser's `localStorage`, as on the original site. This is fine for a demo, but it is not secure. Moving them to Firebase email/password auth would be the natural next step.
