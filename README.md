# LeetCode Lab

A step-by-step path from first syntax to senior interviews, in the style of a language app.

**Learn** (the home page) is a path of 61 units that everyone starts at lesson 1 and walks in order, with
nothing skipped. An optional 32-question test tells you your level, from Trainee to Staff. Each unit has
short lessons, coding tasks that run real Python, and a boss at the end. A unit is mastered once you beat its boss, solve 3 of its LeetCode problems, and win a rematch a week
later. Streaks, daily quests, badges and spaced review keep it going day by day.

**Interview** (`/interview`) asks 37 software engineering questions about the web, APIs, databases, scaling, reliability, security
and teamwork. You answer in your own words, then pass follow-up questions on the points you left out.

**Problems** (`/practice`) is a textbook for 27 LeetCode topics (197 problems). Write a Python solution, run it, and step through it line by line
with the variables drawn on screen. Sign in and one click saves the solution. For the owner that is a
commit to the `LeetCodeSolutions` repo and a new row in its README table.

## How it works
- `public/tracer.py` runs your code with `sys.settrace` and records every line plus a snapshot of the variables.
- `public/pyodide-worker.js` runs Python in the browser (Pyodide) in a Web Worker, so an endless loop cannot freeze the page.
- `components/Visualizer.tsx` replays the recorded steps (play, pause, slider, arrow keys).
- `app/api/auth/*` is GitHub OAuth by hand. The session is an encrypted cookie.
- `app/api/save/route.ts` saves a solution: to the site, or to GitHub for the owner.

### Learning mode
- `lib/learn/engine.ts` is the adaptive test: it picks the next question from your answers so far and estimates your level.
- `data/learn/*` holds the questions and lessons. `lib/learn/curriculum.ts` orders them into units.
- `data/learn/engineer.ts` holds the software engineering units, and `data/interview.ts` the interview questions with their key points.
- `data/ready.ts` is the ready check at the end of each chapter: questions for every step. Passing all steps opens the
  chapter's practice problems (`components/ReadyCheck.tsx`).
- `lib/learn/topics.ts` maps every LeetCode topic to the units that teach it (`/topics`). `data/topics.ts` holds chapters 15 to 27
  and their problems; `scripts/solutions.py` solves every example in it.
- `lib/learn/progress.ts` is XP, streaks, quests, badges and review dates. Progress lives in the browser; `lib/learn/sync.ts`
  also saves it to the signed-in person's account (`app/api/progress/route.ts`).
- `lib/account.ts` keeps accounts apart when several people share a browser.
- `components/learn/*` is the interface. The full plan is in `docs/LEARN_MODE_PLAN.md`.

## Accounts
Anyone with a GitHub account can sign in. GitHub only tells the site their public name and picture. Progress and
solutions are saved on the site (`lib/site-store.ts`, a Redis database), filed under the GitHub user id.
`SOLUTIONS_OWNER` is the exception: that one person is also asked for repo access, and their solutions are committed to
`SOLUTIONS_REPO`. Without a database everything still works, but progress stays in the browser.

## Setup
1. Create a GitHub OAuth App. Callback URL: `https://<your-domain>/api/auth/callback` (and `http://localhost:3000/api/auth/callback` for local).
2. Create an Upstash Redis database (on Vercel: Storage, then connect it to the project).
3. Copy `.env.example` to `.env.local` and fill it in.
4. `npm install` then `npm run dev`.

## Tests
`node scripts/test-tracer.mjs` (needs `npm i`), `node --experimental-strip-types scripts/test-readme.mts`.

Learning mode: `node scripts/check-content.mts` runs every code question and task and checks the answers.
`node scripts/test-learn.mts` checks the progress rules and simulates test takers to measure the placement test.

Only solutions with a plain function or a `class Solution` can be visualized. Linked-list, tree and design problems are not supported yet.
