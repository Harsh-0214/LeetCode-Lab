# LeetCode Lab

A textbook for 14 LeetCode patterns (110 problems). Write a Python solution, run it, and step through it line by line
with the variables drawn on screen. Sign in with GitHub and one click commits the solution to your
`LeetCodeSolutions` repo and updates its README table.

## How it works
- `public/tracer.py` runs your code with `sys.settrace` and records every line plus a snapshot of the variables.
- `public/pyodide-worker.js` runs Python in the browser (Pyodide) in a Web Worker, so an endless loop cannot freeze the page.
- `components/Visualizer.tsx` replays the recorded steps (play, pause, slider, arrow keys).
- `app/api/auth/*` is GitHub OAuth by hand. The token lives in an encrypted cookie.
- `app/api/save/route.ts` commits the solution file and the README row with the GitHub Contents API.

## Setup
1. Create a GitHub OAuth App. Callback URL: `https://<your-domain>/api/auth/callback` (and `http://localhost:3000/api/auth/callback` for local).
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm install` then `npm run dev`.

## Tests
`node scripts/test-tracer.mjs` (needs `npm i`), `node --experimental-strip-types scripts/test-readme.mts`.

Only solutions with a plain function or a `class Solution` can be visualized. Linked-list, tree and design problems are not supported yet.
