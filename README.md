# LeetCode Lab

A step-by-step path from first syntax to senior interviews, in the style of a language app.

**Learn** (the home page) is a path of 47 units that everyone starts at lesson 1 and walks in order, with
nothing skipped. An optional 32-question test tells you your level, from Trainee to Staff. Each unit has
short lessons, coding tasks that run real Python, and a boss at the end. A unit is mastered once you beat its boss, solve 3 of its LeetCode problems, and win a rematch a week
later. Streaks, daily quests, badges and spaced review keep it going day by day.

**Problems** (`/practice`) is a textbook for 14 LeetCode patterns (110 problems). Write a Python solution, run it, and step through it line by line
with the variables drawn on screen. Sign in with GitHub and one click commits the solution to your
`LeetCodeSolutions` repo and updates its README table.

## How it works
- `public/tracer.py` runs your code with `sys.settrace` and records every line plus a snapshot of the variables.
- `public/pyodide-worker.js` runs Python in the browser (Pyodide) in a Web Worker, so an endless loop cannot freeze the page.
- `components/Visualizer.tsx` replays the recorded steps (play, pause, slider, arrow keys).
- `app/api/auth/*` is GitHub OAuth by hand. The token lives in an encrypted cookie.
- `app/api/save/route.ts` commits the solution file and the README row with the GitHub Contents API.

### Learning mode
- `lib/learn/engine.ts` is the adaptive test: it picks the next question from your answers so far and estimates your level.
- `data/learn/*` holds the questions and lessons. `lib/learn/curriculum.ts` orders them into units.
- `lib/learn/progress.ts` is XP, streaks, quests, badges and review dates. Progress lives in the browser; signed-in users
  can back it up to their solutions repo from the Profile page (`app/api/progress/route.ts`).
- `components/learn/*` is the interface. The full plan is in `docs/LEARN_MODE_PLAN.md`.

## Setup
1. Create a GitHub OAuth App. Callback URL: `https://<your-domain>/api/auth/callback` (and `http://localhost:3000/api/auth/callback` for local).
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm install` then `npm run dev`.

## Tests
`node scripts/test-tracer.mjs` (needs `npm i`), `node --experimental-strip-types scripts/test-readme.mts`.

Learning mode: `node scripts/check-content.mts` runs every code question and task and checks the answers.
`node scripts/test-learn.mts` checks the progress rules and simulates test takers to measure the placement test.

Only solutions with a plain function or a `class Solution` can be visualized. Linked-list, tree and design problems are not supported yet.
