// The placement test. A small item response model (3PL): each question has a difficulty b on a 0 to 6 scale and a
// chance c of being guessed. We keep a probability for every possible ability and update it after each answer.
import type { BankItem, Skill } from "./types.ts";

export const SKILLS: { id: Skill; name: string; short: string }[] = [
  { id: "syntax", name: "Python syntax", short: "Syntax" },
  { id: "bigo", name: "Big-O and speed", short: "Big-O" },
  { id: "ds", name: "Data structures", short: "Structures" },
  { id: "patterns", name: "Problem patterns", short: "Patterns" },
  { id: "craft", name: "Debugging and craft", short: "Craft" },
  { id: "design", name: "Systems and APIs", short: "Systems" },
];
export const skillName = (s: Skill) => SKILLS.find((x) => x.id === s)!.name;

export const LEVELS = [
  { min: -1, name: "Trainee", blurb: "You are at the start. The path begins with syntax and builds from there." },
  { min: 1.2, name: "Intern", blurb: "You can read and write simple code. Next: data structures until they feel natural." },
  { min: 2.0, name: "Junior Engineer", blurb: "Solid basics. Next: the patterns behind most interview questions." },
  { min: 2.9, name: "Mid-level Engineer", blurb: "You solve standard problems. Next: trees, graphs, and the systems around the code." },
  { min: 3.8, name: "Senior Engineer", blurb: "Strong across the board. Next: dynamic programming, concurrency and design trade-offs." },
  { min: 4.6, name: "Staff Engineer", blurb: "Top of this test. Keep it sharp with hard problems and large-scale scenarios." },
];
export const levelOf = (theta: number) => LEVELS.reduce((best, l, i) => (theta >= l.min ? i : best), 0);

export type Answer = { id: string; skill: Skill; b: number; c: number; ok: boolean };
export type Estimate = { mean: number; sd: number };

const SLOPE = 1.7;
const GRID = Array.from({ length: 61 }, (_, i) => i / 10);
const pRight = (theta: number, b: number, c: number) => c + (1 - c) / (1 + Math.exp(-SLOPE * (theta - b)));

/** Ability estimate from answers, starting from a bell curve around `mean`. */
export function estimate(answers: Answer[], mean = 2.5, sd = 1.6): Estimate {
  const w = GRID.map((t) => {
    let logp = -((t - mean) ** 2) / (2 * sd * sd);
    for (const a of answers) {
      const p = pRight(t, a.b, a.c);
      logp += Math.log(a.ok ? p : 1 - p);
    }
    return logp;
  });
  const top = Math.max(...w);
  const p = w.map((x) => Math.exp(x - top));
  const total = p.reduce((a, b) => a + b, 0);
  const m = GRID.reduce((a, t, i) => a + t * p[i], 0) / total;
  const v = GRID.reduce((a, t, i) => a + (t - m) ** 2 * p[i], 0) / total;
  return { mean: m, sd: Math.sqrt(v) };
}

export const PER_SKILL = 5;
export const CODE_TASKS = 2;
export const TEST_LENGTH = PER_SKILL * SKILLS.length + CODE_TASKS;

/** Chance of a lucky guess. Typed answers and written code cannot really be guessed. */
export const guessRate = (it: BankItem) => (it.ex.kind === "choice" ? 1 / it.ex.options.length : it.ex.kind === "bug" ? 0.15 : 0.02);

/** The next question: skills take turns, then the coding tasks. Picks the closest difficulty, unseen ones first. */
export function nextItem(bank: BankItem[], answers: Answer[], start: number, seen: ReadonlySet<string> = new Set()): BankItem | null {
  const n = answers.length;
  if (n >= TEST_LENGTH) return null;
  const used = new Set(answers.map((a) => a.id));
  const coding = n >= PER_SKILL * SKILLS.length;
  const skill = SKILLS[n % SKILLS.length].id;
  const overall = estimate(answers, start, 1.3);
  const target = coding ? overall.mean : estimate(answers.filter((a) => a.skill === skill), overall.mean, 1).mean;
  const pool = bank.filter((i) => !used.has(i.ex.id) && (coding ? i.ex.kind === "code" : i.ex.kind !== "code" && i.skill === skill));
  const cost = (i: BankItem) => Math.abs(i.b - target) + (seen.has(i.ex.id) ? 2 : 0);
  return pool.reduce<BankItem | null>((best, i) => (!best || cost(i) < cost(best) ? i : best), null);
}

export const toScore = (theta: number) => Math.round(Math.min(100, Math.max(0, ((theta - 0.4) / 4.8) * 100)));
export const gradeOf = (score: number) => (score >= 90 ? "A+" : score >= 80 ? "A" : score >= 65 ? "B" : score >= 48 ? "C" : score >= 30 ? "D" : "E");

export type Result = {
  at: string; theta: number; sd: number; level: number; score: number; grade: string;
  skills: Record<Skill, { theta: number; sd: number; score: number; right: number; total: number }>;
};

/** Final marks. Each skill borrows a little from the overall result, because five questions alone are noisy. */
export function grade(answers: Answer[], at: string): Result {
  const all = estimate(answers);
  const skills = {} as Result["skills"];
  for (const s of SKILLS) {
    const mine = answers.filter((a) => a.skill === s.id);
    const e = estimate(mine, all.mean, 1);
    skills[s.id] = { theta: e.mean, sd: e.sd, score: toScore(e.mean), right: mine.filter((a) => a.ok).length, total: mine.length };
  }
  const score = toScore(all.mean);
  return { at, theta: all.mean, sd: all.sd, level: levelOf(all.mean), score, grade: gradeOf(score), skills };
}

/** For people who have never coded and want to skip the test: start at the very beginning. */
export function beginnerResult(at: string): Result {
  const low = { theta: 0.4, sd: 1, score: 0, right: 0, total: 0 };
  return { at, theta: 0.4, sd: 1, level: 0, score: 0, grade: "–", skills: Object.fromEntries(SKILLS.map((s) => [s.id, { ...low }])) as Result["skills"] };
}
