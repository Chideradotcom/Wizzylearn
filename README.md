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
│   └── SocialAuthButtons/ # Sign in with Google / Facebook / GitHub
├── features/              # each feature owns its markup, styles and logic
│   ├── auth/              # session, email/password, Firebase social sign-in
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
