// Everything the learner has done, and the rules of the game. Plain functions: old progress in, new progress out.
import { hash } from "./author.ts";
import { SECTIONS, UNITS, exerciseIndex, unitById } from "./curriculum.ts";
import type { Answer, Result } from "./engine.ts";
import type { Unit } from "./types.ts";

export type Day = { xp: number; lessons: number; perfect: number; bosses: number; reviews: number; solved: number; combo: number; paid: string[] };
export type Progress = {
  v: 1;
  /** When everything was last deleted, or "". A newer start wins over an older copy on another device. */
  born: string;
  days: Record<string, Day>;
  streak: { count: number; best: number; last: string; freezes: number };
  goal: number;
  sound: boolean;
  test: { answers: Answer[]; start: number } | null;
  results: Result[];
  seen: string[];
  lessons: Record<string, { at: string; perfect: boolean }>;
  /** unit -> the day its boss was first beaten */
  bosses: Record<string, string>;
  /** unit -> the day its boss was beaten again, at least a week later */
  rematch: Record<string, string>;
  review: Record<string, { box: number; due: string; at: string }>;
  solved: Record<string, string>;
  /** chapter/step -> the day this step of the chapter's ready check was passed */
  ready: Record<string, string>;
  /** interview question -> the day it was answered well enough */
  talks: Record<string, string>;
  badges: Record<string, string>;
};

export const empty = (): Progress => ({
  v: 1, born: "", days: {}, streak: { count: 0, best: 0, last: "", freezes: 0 }, goal: 30, sound: true, test: null, results: [], seen: [],
  lessons: {}, bosses: {}, rematch: {}, review: {}, solved: {}, ready: {}, talks: {}, badges: {},
});

const emptyDay = (): Day => ({ xp: 0, lessons: 0, perfect: 0, bosses: 0, reviews: 0, solved: 0, combo: 0, paid: [] });

// ---------- Dates: a day is the learner's own calendar day, written 2027-01-31 ----------
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (key: string) => Math.round(Date.parse(key + "T00:00:00Z") / 86_400_000);
export const addDays = (key: string, n: number) => new Date((num(key) + n) * 86_400_000).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => num(b) - num(a);

export const totalXp = (p: Progress) => Object.values(p.days).reduce((a, d) => a + d.xp, 0);
export const dayOf = (p: Progress, today: string) => p.days[today] ?? emptyDay();

/** The streak to show: it is gone once more days were missed than there are freezes. */
export function liveStreak(p: Progress, today: string) {
  if (!p.streak.last) return 0;
  const missed = daysBetween(p.streak.last, today) - 1;
  return missed > p.streak.freezes ? 0 : p.streak.count;
}

function touchStreak(s: Progress["streak"], today: string): Progress["streak"] {
  if (s.last && daysBetween(s.last, today) <= 0) return s;
  const missed = s.last ? daysBetween(s.last, today) - 1 : 0;
  const kept = missed <= s.freezes;
  const count = s.last && kept ? s.count + 1 : 1;
  const left = kept ? s.freezes - missed : s.freezes;
  const freezes = count % 7 === 0 ? Math.min(2, left + 1) : left;
  return { count, best: Math.max(s.best, count), last: today, freezes };
}

// ---------- The path ----------
export type UnitState = "done" | "open" | "locked";
/** Everyone walks the whole path in order. A test measures your level, but never skips a unit. */
export function unitStates(p: Progress): Record<string, UnitState> {
  const out: Record<string, UnitState> = {};
  let open = p.results.length > 0;
  for (const u of UNITS) {
    if (p.bosses[u.id]) out[u.id] = "done";
    else {
      out[u.id] = open ? "open" : "locked";
      open = false;
    }
  }
  return out;
}
export const currentUnit = (p: Progress) => {
  const s = unitStates(p);
  return UNITS.find((u) => s[u.id] === "open") ?? null;
};
/** Made from the lesson title, so adding lessons to a unit does not move your ticks. */
export const lessonKey = (unit: string, i: number) => keyOf(unit, unitById.get(unit)!.lessons[i].title);
const keyOf = (unit: string, title: string) => `${unit}/${hash(title)}`;
/** The next lesson of a unit, or its number of lessons when only the boss is left. */
export function nextLesson(p: Progress, unitId: string) {
  const u = unitById.get(unitId)!;
  const i = u.lessons.findIndex((_, k) => !p.lessons[lessonKey(unitId, k)]);
  return i === -1 ? u.lessons.length : i;
}

/** A boss waits until every lesson of its unit is finished. A beaten boss can always be fought again. */
export const bossReady = (p: Progress, unitId: string) => {
  const s = unitStates(p)[unitId];
  return s === "done" || (s === "open" && nextLesson(p, unitId) === unitById.get(unitId)!.lessons.length);
};

// ---------- Mastery: three steps per unit ----------
export const REMATCH_DAYS = 7;
export const SOLVE_NEEDED = 3;
/** The day a rematch starts to count, or null while the boss is unbeaten. */
export const rematchDay = (p: Progress, unitId: string) => (p.bosses[unitId] ? addDays(p.bosses[unitId], REMATCH_DAYS) : null);
/** `problems` are the numbers of the unit's LeetCode problems, `talks` the ids of its interview questions. */
export function mastery(p: Progress, u: Unit, state: UnitState, problems: number[], talks: string[] = []) {
  const need = Math.min(SOLVE_NEEDED, problems.length || talks.length);
  const have = need ? (problems.length ? problems.filter((n) => p.solved[n]) : talks.filter((id) => p.talks[id])).length : u.lessons.filter((_, i) => p.lessons[lessonKey(u.id, i)]).length;
  const goal = need || u.lessons.length;
  const learned = state === "done", applied = have >= goal, kept = !!p.rematch[u.id];
  return { learned, applied, kept, have: Math.min(have, goal), goal, onLeetCode: problems.length > 0, byTalking: !problems.length && talks.length > 0, pips: Number(learned) + Number(applied) + Number(kept), mastered: learned && applied && kept };
}
/** Bosses that are ready for their rematch, oldest first. */
export const rematches = (p: Progress, today: string) =>
  UNITS.filter((u) => p.bosses[u.id] && !p.rematch[u.id] && rematchDay(p, u.id)! <= today).sort((a, b) => p.bosses[a.id].localeCompare(p.bosses[b.id]));

// ---------- Spaced review ----------
const GAPS = [1, 3, 7, 16, 35];
export const dueIds = (p: Progress, today: string) =>
  Object.entries(p.review).filter(([id, r]) => r.due <= today && exerciseIndex.has(id)).sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due)).map(([id]) => id);

// ---------- Quests ----------
type Quest = { id: string; text: string; need: number; have: (d: Day) => number };
const POOL: Quest[] = [
  { id: "lessons", text: "Finish 2 lessons", need: 2, have: (d) => d.lessons },
  { id: "combo", text: "Get 6 right in a row", need: 6, have: (d) => d.combo },
  { id: "perfect", text: "Finish a lesson with no mistakes", need: 1, have: (d) => d.perfect },
  { id: "review", text: "Do one review or workout", need: 1, have: (d) => d.reviews },
  { id: "solve", text: "Solve a LeetCode problem", need: 1, have: (d) => d.solved },
];
export const QUEST_XP = 10;
/** Three quests a day. The same day always gives the same three. */
export function questsFor(p: Progress, today: string): Quest[] {
  const n = num(today);
  const a = n % POOL.length;
  const b = (a + 1 + (n % (POOL.length - 1))) % POOL.length;
  return [{ id: "goal", text: `Earn ${p.goal} XP`, need: p.goal, have: (d) => d.xp }, POOL[a], POOL[b]];
}

// ---------- Badges ----------
/** Tests that were really taken. Skipping the test also stores a result, with no answers. */
export const taken = (p: Progress) => p.results.filter((r) => r.skills.syntax.total > 0);
const bosses = (p: Progress) => Object.keys(p.bosses).length;
const solvedCount = (p: Progress) => Object.keys(p.solved).length;
export const BADGES: { id: string; name: string; how: string; icon: string; got: (p: Progress) => boolean }[] = [
  { id: "placed", name: "Benchmarked", how: "Finish the placement test", icon: "◎", got: (p) => taken(p).length > 0 },
  { id: "first", name: "Hello, world", how: "Finish your first lesson", icon: "▶", got: (p) => Object.keys(p.lessons).length > 0 },
  { id: "boss1", name: "Bug squasher", how: "Beat a boss", icon: "⚔", got: (p) => bosses(p) >= 1 },
  { id: "boss10", name: "Exterminator", how: "Beat 10 bosses", icon: "♛", got: (p) => bosses(p) >= 10 },
  { id: "again1", name: "Still got it", how: "Win a rematch a week later", icon: "↻", got: (p) => Object.keys(p.rematch).length >= 1 },
  { id: "again", name: "Grandmaster", how: "Win the rematch in every unit", icon: "∞", got: (p) => UNITS.every((u) => p.rematch[u.id]) },
  { id: "s3", name: "Warming up", how: "3 day streak", icon: "3", got: (p) => p.streak.best >= 3 },
  { id: "s7", name: "Full sprint", how: "7 day streak", icon: "7", got: (p) => p.streak.best >= 7 },
  { id: "s30", name: "Uptime", how: "30 day streak", icon: "30", got: (p) => p.streak.best >= 30 },
  { id: "combo", name: "In the zone", how: "12 right in a row", icon: "×12", got: (p) => Object.values(p.days).some((d) => d.combo >= 12) },
  { id: "clean", name: "Clean build", how: "10 lessons with no mistakes", icon: "✓", got: (p) => Object.values(p.lessons).filter((l) => l.perfect).length >= 10 },
  { id: "solve1", name: "Accepted", how: "Solve a LeetCode problem", icon: "{ }", got: (p) => solvedCount(p) >= 1 },
  { id: "solve25", name: "Grinder", how: "Solve 25 LeetCode problems", icon: "25", got: (p) => solvedCount(p) >= 25 },
  { id: "talk1", name: "Good question", how: "Pass an interview question", icon: "?", got: (p) => Object.keys(p.talks).length >= 1 },
  { id: "talk20", name: "Hired", how: "Pass 20 interview questions", icon: "“”", got: (p) => Object.keys(p.talks).length >= 20 },
  { id: "xp1000", name: "Four digits", how: "Earn 1,000 XP", icon: "1k", got: (p) => totalXp(p) >= 1000 },
  { id: "promo", name: "Promoted", how: "Reach a higher level in a promotion test", icon: "▲", got: (p) => { const r = taken(p); return r.some((x, i) => i > 0 && x.level > Math.max(...r.slice(0, i).map((y) => y.level))); } },
  ...SECTIONS.map((s) => ({ id: "sec-" + s.id, name: s.title, how: `Beat every boss in ${s.title}`, icon: "★", got: (p: Progress) => s.units.every((u) => p.bosses[u.id]) })),
];

// ---------- Finishing things ----------
export type Reward = { xp: number; bonus: number; quests: string[]; badges: string[]; streak: number; streakUp: boolean; goalHit: boolean };

/** Adds XP to today, then pays out quests, badges and the streak. */
function credit(p: Progress, today: string, xp: number, change: (d: Day) => Partial<Day>): { p: Progress; reward: Reward } {
  const before = dayOf(p, today);
  const day: Day = { ...before, xp: before.xp + xp, ...change(before) };
  const fresh = questsFor(p, today).filter((q) => !before.paid.includes(q.id) && q.have(day) >= q.need);
  const bonus = fresh.length * QUEST_XP;
  day.xp += bonus;
  day.paid = [...before.paid, ...fresh.map((q) => q.id)];
  const streakUp = !!today && p.streak.last !== today;
  let next: Progress = { ...p, days: { ...p.days, [today]: day }, streak: touchStreak(p.streak, today) };
  const badges = BADGES.filter((b) => !next.badges[b.id] && b.got(next));
  next = { ...next, badges: { ...next.badges, ...Object.fromEntries(badges.map((b) => [b.id, today])) } };
  return { p: next, reward: { xp, bonus, quests: fresh.map((q) => q.text), badges: badges.map((b) => b.id), streak: next.streak.count, streakUp, goalHit: before.xp < p.goal && day.xp >= p.goal } };
}

export type Mode = "lesson" | "boss" | "review" | "workout" | "lightning";
export type Session = { mode: Mode; unit?: string; lesson?: number; marks: { id: string; ok: boolean }[]; combo: number; won: boolean };

export function sessionXp(s: Session) {
  const right = s.marks.filter((m) => m.ok).length;
  if (s.mode === "boss") return s.won ? 30 : Math.min(8, right);
  if (s.mode === "lightning") return right;
  return 5 + right * 2 + (right === s.marks.length ? 5 : 0);
}

export function finishSession(p: Progress, s: Session, today: string) {
  const perfect = s.marks.length > 0 && s.marks.every((m) => m.ok);
  const review = { ...p.review };
  for (const m of s.marks) {
    if (exerciseIndex.get(m.id)?.ex.kind === "code") continue; // long tasks are not good review cards
    const old = review[m.id];
    // Seeing a card again before it is due does not push it further away.
    if (m.ok && old && old.due > today) continue;
    const box = m.ok ? Math.min((old?.box ?? -1) + 1, GAPS.length - 1) : 0;
    review[m.id] = { box, due: addDays(today, m.ok ? GAPS[box] : 1), at: today };
  }
  let next: Progress = { ...p, review };
  const isLesson = s.mode === "lesson" && s.unit !== undefined && s.lesson !== undefined;
  if (isLesson) {
    const key = lessonKey(s.unit!, s.lesson!);
    next.lessons = { ...p.lessons, [key]: { at: p.lessons[key]?.at ?? today, perfect: perfect || !!p.lessons[key]?.perfect } };
  }
  const beat = s.mode === "boss" && s.won && !!s.unit;
  const again = beat && !!p.bosses[s.unit!] && rematchDay(p, s.unit!)! <= today;
  if (again) next = { ...next, rematch: { ...p.rematch, [s.unit!]: p.rematch[s.unit!] ?? today } };
  if (beat) next = { ...next, bosses: { ...p.bosses, [s.unit!]: p.bosses[s.unit!] ?? today } };
  return credit(next, today, sessionXp(s), (d) => ({
    lessons: d.lessons + (isLesson ? 1 : 0),
    perfect: d.perfect + (isLesson && perfect ? 1 : 0),
    bosses: d.bosses + (beat ? 1 : 0),
    reviews: d.reviews + (s.mode === "review" || s.mode === "workout" ? 1 : 0),
    combo: Math.max(d.combo, s.combo),
  }));
}

export const SOLVE_XP = { Easy: 20, Medium: 35, Hard: 50 } as const;
/** A LeetCode problem from the library was solved. Counts once per problem. */
export function finishProblem(p: Progress, number: number, difficulty: keyof typeof SOLVE_XP, today: string) {
  if (p.solved[number]) return null;
  return credit({ ...p, solved: { ...p.solved, [number]: today } }, today, SOLVE_XP[difficulty], (d) => ({ solved: d.solved + 1 }));
}

export const TALK_XP = 15;
/** An interview question was answered. Counts once per question. */
export function finishTalk(p: Progress, id: string, today: string) {
  if (p.talks[id]) return p;
  return credit({ ...p, talks: { ...p.talks, [id]: today } }, today, TALK_XP, () => ({})).p;
}

export const READY_XP = 5;
/** The key goes by the text of the step, so adding a step later does not move old passes. */
export const readyKey = (chapter: string, step: string) => `${chapter}/${hash(step)}`;
export const readyCount = (p: Progress, chapter: string, steps: string[]) => steps.filter((s) => p.ready[readyKey(chapter, s)]).length;
/** One step of a chapter's ready check was passed. Counts once. */
export function finishReady(p: Progress, key: string, today: string) {
  if (p.ready[key]) return p;
  return credit({ ...p, ready: { ...p.ready, [key]: today } }, today, READY_XP, () => ({})).p;
}

export function finishTest(p: Progress, result: Result, today: string) {
  const seen = [...new Set([...p.seen, ...(p.test?.answers.map((a) => a.id) ?? [])])];
  return credit({ ...p, results: [...p.results, result], seen, test: null }, today, 40, () => ({}));
}

/** Combine two devices. Nothing earned on either side is lost. */
export function merge(a: Progress, b: Progress): Progress {
  if (a.born !== b.born) return a.born > b.born ? a : b;
  const days: Progress["days"] = { ...a.days };
  for (const [k, d] of Object.entries(b.days)) {
    const e = days[k];
    days[k] = e ? { xp: Math.max(d.xp, e.xp), lessons: Math.max(d.lessons, e.lessons), perfect: Math.max(d.perfect, e.perfect), bosses: Math.max(d.bosses, e.bosses), reviews: Math.max(d.reviews, e.reviews), solved: Math.max(d.solved, e.solved), combo: Math.max(d.combo, e.combo), paid: [...new Set([...d.paid, ...e.paid])] } : d;
  }
  const first = (x: Record<string, string>, y: Record<string, string>) => {
    const out = { ...x };
    for (const [k, v] of Object.entries(y)) out[k] = out[k] && out[k] < v ? out[k] : v;
    return out;
  };
  const lessons = { ...a.lessons };
  for (const [k, l] of Object.entries(b.lessons)) {
    const e = lessons[k];
    lessons[k] = e ? { at: e.at < l.at ? e.at : l.at, perfect: e.perfect || l.perfect } : l;
  }
  const review = { ...a.review };
  for (const [k, r] of Object.entries(b.review)) if (!review[k] || review[k].at < r.at) review[k] = r;
  const later = a.streak.last === b.streak.last ? (a.streak.count >= b.streak.count ? a.streak : b.streak) : a.streak.last > b.streak.last ? a.streak : b.streak;
  const results = [...new Map([...a.results, ...b.results].map((r) => [r.at, r])).values()].sort((x, y) => x.at.localeCompare(y.at));
  return {
    v: 1, born: a.born, days, lessons, review, results, goal: a.goal, sound: a.sound, test: a.test,
    streak: { ...later, best: Math.max(a.streak.best, b.streak.best) },
    seen: [...new Set([...a.seen, ...b.seen])], bosses: first(a.bosses, b.bosses), rematch: first(a.rematch, b.rematch), solved: first(a.solved, b.solved), ready: first(a.ready, b.ready), talks: first(a.talks, b.talks), badges: first(a.badges, b.badges),
  };
}

/** Accepts saved data only if it has the right shape. Missing parts are filled in. */
export function parseProgress(x: unknown): Progress | null {
  if (!x || typeof x !== "object" || (x as Progress).v !== 1) return null;
  const e = empty() as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = { ...e };
  for (const k of Object.keys(e)) {
    const v = (x as Record<string, unknown>)[k];
    if (k === "test") { if (v && Array.isArray((v as { answers?: unknown }).answers)) out[k] = v; }
    else if (v !== undefined && v !== null && typeof v === typeof e[k] && Array.isArray(v) === Array.isArray(e[k])) out[k] = v;
  }
  const p = out as unknown as Progress;
  return { ...p, lessons: Object.fromEntries(Object.entries(p.lessons).map(([k, l]) => [renamed(k), l])) };
}

/** Lessons used to be stored by number ("vars.1"). These were the first two titles of each unit, and the third was always "Build it". */
const OLD_TITLES: Record<string, [string, string]> = {
  vars: ["Naming things", "Maths and types"],
  strings: ["Positions", "Tools for text"],
  flow: ["Decide and repeat", "While and nesting"],
  funcs: ["In and out", "Scope and lambda"],
  lists: ["Change and copy", "Comprehensions"],
  dicts: ["Keys and values", "Sets and counting"],
  bigo: ["Counting steps", "Hidden costs"],
  hash: ["Remember what you saw", "Prefix sums"],
  two: ["Closing in", "Fast and slow"],
  debug: ["Read the error", "Test the edges"],
  window: ["Grow and shrink", "Fixed size and counts"],
  stack: ["Unfinished business", "Queues and waiting lists"],
  bs: ["Halving", "Search the answer"],
  git: ["Saving your work", "Scenarios at work"],
  ll: ["Changing pointers", "Two speeds"],
  tree: ["Depth first", "Breadth first and BSTs"],
  heap: ["Smallest on top", "When to reach for one"],
  bt: ["The shape", "Cutting branches"],
  graph: ["Visiting", "Order and groups"],
  api: ["Talking to a server", "Storing data"],
  intervals: ["Overlap", "Scheduling"],
  greedy: ["Local best", "Is it safe?"],
  trie: ["Letter by letter", "Using tries"],
  dp: ["Three questions", "Tables"],
  conc: ["Races", "Threads, processes, async"],
  sysd: ["Start with numbers", "Caching and failure"],
  incident: ["The first ten minutes", "Systems that bend"],
  scale: ["Splitting data", "Choosing under pressure"],
  mock: ["Spot the pattern", "Under pressure"],
};
function renamed(key: string) {
  const [unit, i] = key.split(".");
  const title = [...(OLD_TITLES[unit] ?? []), "Build it"][Number(i)];
  return i !== undefined && OLD_TITLES[unit] && title ? keyOf(unit, title) : key;
}
