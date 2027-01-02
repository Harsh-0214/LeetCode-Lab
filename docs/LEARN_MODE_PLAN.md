# Learn mode: plan

Goal: LeetCode Lab becomes a place you open every day to get better, step by step, from first syntax to senior-level
judgement. The existing problem library stays, one click away.

## 1. First draft

| Area | Plan |
| --- | --- |
| Home (`/`) | The learning path. New visitors are sent to the placement test first. |
| Problems (`/practice`) | The old home page: 27 chapters, 197 problems (14 and 110 before section 5). |
| Placement (`/placement`) | Adaptive test over 6 skills: Python syntax, Big-O, data structures, patterns, code craft, system design. |
| Result | Score, grade, engineer level (Trainee, Intern, Junior, Mid, Senior, Staff), one rating per skill. |
| Path | 5 sections, 61 units (29 in the first version, see sections 4 and 5). Each unit: learn, practice, build (real code), boss. |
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
11. **Losing progress.** It lives in the browser. For signed-in users it is also saved to their account after
    each lesson, and comes back on any device. Merging never loses progress.
12. **The two halves must connect.** Path units link to their real LeetCode problems, and solving one there gives XP.
13. **Wrong content teaches wrong things.** A script runs every code snippet in real Python and compares the answers.
14. **Animations should teach.** Lessons show algorithms moving (pointers, windows, stacks, trees, graphs), steppable.
15. **Accessibility.** Keyboard play, reduced motion, sound toggle, never colour alone.

## 3. Left out on purpose

Leaderboards and friends (they need a database), gems and a shop (they add noise, not learning), and languages other
than Python (the runner is Python only).

## 4. Second look: is it really step by step?

1. **Gaps before the first step.** Boot camp used functions and lists before teaching them. It now starts at `print`.
2. **One coding task per unit is not practice.** The lessons had 23 and now have 206. Coding units go: idea, first
   code, next idea, build, harder builds.
3. **Missing topics.** Added sorting, recursion, classes, grids, bits, SQL, clean code, advanced DP, weighted graphs
   with Union-Find, security, design case studies and technical leadership. Linked lists and trees now use real nodes.
4. **Mixing.** Each section ends with a final: unlabelled problems, a small project, and a longer boss that asks about
   the whole section.
5. **"Master" had no meaning.** A unit is mastered after three steps: beat the boss, solve 3 of its
   LeetCode problems (or finish all lessons, when it has none), and beat the boss again at least 7 days later.
6. **Long tasks.** Unfinished code is kept in the browser, and our solution can be compared after yours passes.
7. **Adding lessons must not move old ticks.** Finished lessons are stored by title. Old numbered ones are converted.

8. **Nothing is skipped.** This replaces point 5 of section 2. Everyone starts at lesson 1 as if brand new and goes in
   order. Bosses open after all lessons of their unit, so nobody can jump ahead. The test is optional and only measures your level.

## 5. LeetCode topics

1. **Every unit ends in its own questions.** The boss is followed by a LeetCode step: after Arrays you solve array
   questions, after Hash maps you solve hash map questions. So "Arrays and hashing" became two units.
2. **Every topic has a home.** LeetCode sorts problems into 71 topics. `/topics` lists them in path order with the unit that
   teaches each. New units: arrays, string problems, sorting algorithms, maths and geometry, data structure design,
   string matching, range queries, bitmasks and games, advanced graphs.
3. **Old numbers stay.** The new problem chapters are 15 to 27, so saved solutions keep their folders.
4. **Checked.** Every example of a new problem is solved by a reference solution, and no problem on the site is without a unit.

## 6. Where things live

- `lib/learn/engine.ts` scoring and adaptive selection. `lib/learn/progress.ts` XP, streaks, review, merging. Both are plain functions.
- `data/learn/*.ts` the questions. `data/learn/bank.ts` is the placement test.
- `components/learn/*` the screens. `lib/learn/store.ts` keeps progress in `localStorage`.
- `scripts/test-learn.mts` checks the logic, `scripts/check-content.mts` checks every question.
