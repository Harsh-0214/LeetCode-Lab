# Learn mode: plan

Goal: LeetCode Lab becomes a place you open every day to get better, step by step, from first syntax to senior-level
judgement. The existing problem library stays, one click away.

## 1. First draft

| Area | Plan |
| --- | --- |
| Home (`/`) | The learning path. New visitors are sent to the placement test first. |
| Problems (`/practice`) | The old home page: 14 chapters, 110 problems, unchanged. |
| Placement (`/placement`) | Adaptive test over 6 skills: Python syntax, Big-O, data structures, patterns, code craft, system design. |
| Result | Score, grade, engineer level (Trainee, Intern, Junior, Mid, Senior, Staff), one rating per skill. |
| Path | 5 sections, 29 units. Each unit: learn, practice, build (real code), boss. |
| Exercises | Multiple choice, predict the output, fill the blank, put lines in order, match pairs, find the bug, write code. |
| Game | XP, streak, daily goal, combo, quests, badges, boss fights, mascot, sound, confetti. |

## 2. Going over it: what was missing

1. **"Accurate" needs a method.** A fixed quiz mostly measures the quiz. Use item response theory: every question has a
   difficulty, the next question is the one closest to your current estimate, guessing is modelled, and the result
   carries a margin. Prove it by simulating thousands of test takers (`scripts/test-learn.mts`).
2. **Guessing.** Add "I don't know yet", and say it gives a better path than a guess.
3. **The test is long.** It must survive a refresh, and can be resumed.
4. **Quizzes alone cannot show that you can code.** The test ends with two real coding tasks, run against hidden cases.
5. **The result must change something.** Units you already know are marked "tested out" per skill, so a strong coder who
   is weak in system design gets a different path from a beginner. Any locked unit can be opened early by beating its boss.
6. **Forgetting.** Without review, finished units fade. Missed and old questions come back on a spaced schedule
   (1, 3, 7, 16, 35 days) in a Review tab.
7. **Weak spots.** A workout built from your lowest skill.
8. **Levels must be able to go up.** A promotion test reuses the same engine and prefers questions you have not seen.
   XP never raises your level, only demonstrated skill does.
9. **Hearts are punishing.** Lessons have no lives: missed questions come back at the end. Only bosses have hearts.
10. **Streaks break on sick days.** A streak freeze is earned every 7 days (2 at most) and used automatically.
11. **Losing progress.** It lives in the browser. Signed-in users can back up to their solutions repo and restore on
    another device. It is a button, not a silent commit per lesson. Merging never loses progress.
12. **The two halves must connect.** Path units link to their real LeetCode problems, and solving one there gives XP.
13. **Wrong content teaches wrong things.** A script runs every code snippet in real Python and compares the answers.
14. **Animations should teach.** Lessons show algorithms moving (pointers, windows, stacks, trees, graphs), steppable.
15. **Accessibility.** Keyboard play, reduced motion, sound toggle, never colour alone.

## 3. Left out on purpose

Leaderboards and friends (they need a database), gems and a shop (they add noise, not learning), and languages other
than Python (the runner is Python only).

## 4. Where things live

- `lib/learn/engine.ts` scoring and adaptive selection. `lib/learn/progress.ts` XP, streaks, review, merging. Both are plain functions.
- `data/learn/*.ts` the questions. `data/learn/bank.ts` is the placement test.
- `components/learn/*` the screens. `lib/learn/store.ts` keeps progress in `localStorage`.
- `scripts/test-learn.mts` checks the logic, `scripts/check-content.mts` checks every question.
