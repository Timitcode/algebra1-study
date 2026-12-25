# Algebra 1 Study

Mr. Zhao's Algebra 1 practice game. Students pick a chapter (1–5), a final exam
review (1.1–5.2) or a mixed review, then answer timed questions with new numbers
every round, including word problems, graphs and number lines, with a worked
explanation for every answer.

It's a static website: plain HTML, CSS and JavaScript modules, with no framework
and no bundler. Students can optionally join a class leaderboard with a class code
and a nickname, stored in a Supabase database (no real names or emails).

## Quick start

Requires [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install        # installs ESLint and Prettier, writes package-lock.json
npm run dev        # http://localhost:5173
npm run check      # lint + format check + tests (what CI runs)
```

## Project layout

```
index.html            page skeleton
src/main.js           entry point
src/engine/           randomness, math, formatting, answer choices (pure functions)
src/render/           graphs, number lines, tables as SVG/HTML strings (pure functions)
src/chapters/         question generators, one file per chapter; index.js lists them
src/ui/               start screen, quiz loop, results (the only code that touches the page)
src/online/           calls to the leaderboard database
src/styles/main.css   all styles
tests/                unit tests and property tests (node --test)
supabase/setup.sql    database tables, security rules and functions
scripts/              dev server and build script
.github/workflows/    CI/CD: test every push, deploy main to GitHub Pages
prototype/            the original single-file version, for reference
docs/                 the learning guide
```

## Deploying

Every push to `main` runs the checks and, if they pass, publishes `dist/` to
GitHub Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**.
See [docs/05-deploying.md](docs/05-deploying.md).

## Leaderboard database

Run `supabase/setup.sql` once in the Supabase SQL Editor, then create a class.
See [docs/08-the-class-leaderboard.md](docs/08-the-class-leaderboard.md).

## Learning guide

New to this codebase or to web projects? Start with [docs/README.md](docs/README.md).
