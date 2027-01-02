// Tests for the learning mode rules, plus a simulation that measures how accurate the placement test is.
// Run: node --experimental-strip-types scripts/test-learn.mts
import { BANK } from "../data/learn/bank.ts";
import { LEVELS, SKILLS, TEST_LENGTH, grade, guessRate, levelOf, nextItem, type Answer } from "../lib/learn/engine.ts";
import { UNITS, exerciseIndex, unitById } from "../lib/learn/curriculum.ts";
import { addDays, bossReady, dueIds, empty, finishProblem, finishSession, finishTest, lessonKey, liveStreak, mastery, merge, parseProgress, questsFor, rematches, totalXp, unitStates, type Progress, finishReady, finishTalk, readyKey } from "../lib/learn/progress.ts";
import { bossHp, bossItems, reviewItems, workoutItems } from "../lib/learn/session.ts";

let fails = 0;
const check = (name: string, ok: boolean, extra: unknown = "") => { console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  " + JSON.stringify(extra))); if (!ok) fails++; };

// A small seeded random generator, so results are the same on every run.
let seed = 42;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());

// ---------- Placement ----------
/** slope 1.0 makes the simulated person less consistent than the model assumes. */
function take(theta: number, start: number, slope: number, spread: number, seen = new Set<string>()) {
  const real = Object.fromEntries(SKILLS.map((s) => [s.id, theta + gauss() * spread]));
  const answers: Answer[] = [];
  for (;;) {
    const it = nextItem(BANK, answers, start, seen);
    if (!it) break;
    const c = guessRate(it);
    const p = c + (1 - c) / (1 + Math.exp(-slope * ((it.ex.kind === "code" ? theta : real[it.skill]) - it.b)));
    answers.push({ id: it.ex.id, skill: it.skill, b: it.b, c, ok: rnd() < p });
  }
  return { answers, result: grade(answers, "x") };
}
const one = take(2.5, 2, 1.7, 0);
check("test has the full length", one.answers.length === TEST_LENGTH, one.answers.length);
check("no question is repeated", new Set(one.answers.map((a) => a.id)).size === TEST_LENGTH);
check("every skill is tested", SKILLS.every((s) => one.answers.filter((a) => a.skill === s.id).length >= 5));
const ends = (ok: boolean) => { const a: Answer[] = []; for (;;) { const it = nextItem(BANK, a, 2, new Set()); if (!it) break; a.push({ id: it.ex.id, skill: it.skill, b: it.b, c: guessRate(it), ok }); } return grade(a, "x"); };
check("all right gives the top level", ends(true).level === LEVELS.length - 1, ends(true));
check("all wrong gives the bottom level", ends(false).level === 0 && ends(false).score < 15, ends(false));

for (const [name, slope, spread] of [["ideal", 1.7, 0], ["realistic: uneven skills, less consistent", 1.2, 0.5]] as const) {
  let exact = 0, near = 0, err = 0, n = 0;
  for (let i = 0; i < 1500; i++) {
    const theta = 0.5 + rnd() * 4.8;
    const r = take(theta, [0.8, 1.8, 2.8, 3.8][Math.floor(rnd() * 4)], slope, spread).result;
    const d = Math.abs(r.level - levelOf(theta));
    exact += Number(d === 0); near += Number(d <= 1); err += Math.abs(r.theta - theta); n++;
  }
  console.log(`  ${name}: exact level ${(exact / n * 100).toFixed(0)}%, within one level ${(near / n * 100).toFixed(1)}%, average error ${(err / n).toFixed(2)} on the 0 to 6 scale`);
  check(`placement is accurate (${name})`, near / n > 0.97 && exact / n > 0.55);
}
let same = 0, retake = 0;
for (let i = 0; i < 1000; i++) {
  const theta = 0.5 + rnd() * 4.8;
  const a = take(theta, 2, 1.2, 0.5);
  const seen = new Set(a.answers.map((x) => x.id));
  const b = take(theta, 2, 1.2, 0.5, seen);
  same += b.answers.filter((x) => seen.has(x.id)).length / TEST_LENGTH / 1000;
  retake += Number(Math.abs(b.result.level - levelOf(theta)) <= 1) / 1000;
}
console.log(`  retake: ${(same * 100).toFixed(0)}% repeated questions, within one level ${(retake * 100).toFixed(1)}%`);
check("a promotion test is mostly new questions and still accurate", same < 0.4 && retake > 0.95, { same, retake });
let guess = 0;
for (let i = 0; i < 500; i++) guess += Number(take(-9, 2, 1.7, 0).result.level <= 1);
check("pure guessing does not reach Junior (95%+)", guess / 500 > 0.95, guess / 500);

// ---------- Path ----------
const D = "2027-03-01";
const withResult = (theta: number, over: Partial<Record<string, number>> = {}) => {
  const r = structuredClone(one.result);
  for (const s of SKILLS) r.skills[s.id].theta = over[s.id] ?? theta;
  return finishTest(empty(), r, D).p;
};
let p = withResult(0.5);
check("beginner starts at unit 1", unitStates(p).first === "open" && unitStates(p).vars === "locked");
check("before the test everything is locked", Object.values(unitStates(empty())).every((s) => s === "locked"));
p = withResult(6);
check("a top score skips nothing", unitStates(p).first === "open" && UNITS.slice(1).every((u) => unitStates(p)[u.id] === "locked"), unitStates(p));
check("a boss waits for its lessons", !bossReady(p, "first") && !bossReady(p, "dp"));
const readFirst = { ...p, lessons: Object.fromEntries(unitById.get("first")!.lessons.map((_, i) => [lessonKey("first", i), { at: D, perfect: true }])) };
check("a boss opens after its lessons", bossReady(readFirst, "first") && !bossReady(readFirst, "vars"));
check("exactly one unit is open", Object.values(unitStates(p)).filter((s) => s === "open").length === 1);

// ---------- Sessions ----------
p = withResult(0.5);
const start = { ...p, bosses: { first: D } };
const quick = unitById.get("vars")!.lessons[0].items.filter((x) => x.kind !== "teach").map((x) => x.id);
const r = finishSession(start, { mode: "lesson", unit: "vars", lesson: 0, marks: quick.map((id, i) => ({ id, ok: i !== 0 })), combo: 4, won: true }, D);
check("lesson is stored, not perfect", r.p.lessons[lessonKey("vars", 0)]?.perfect === false);
check("missed card is due tomorrow", dueIds(r.p, addDays(D, 1)).includes(quick[0]));
check("nothing is due today", dueIds(r.p, D).length === 0);
const later = addDays(D, 1);
let q = finishSession(r.p, { mode: "review", marks: [{ id: quick[0], ok: true }], combo: 1, won: true }, later).p;
check("right answer moves the card to 3 days", q.review[quick[0]].due === addDays(later, 3), q.review[quick[0]]);
const early = finishSession(q, { mode: "review", marks: [{ id: quick[0], ok: true }], combo: 1, won: true }, later).p;
check("practising early does not push it further", early.review[quick[0]].due === q.review[quick[0]].due);
q = finishSession(r.p, { mode: "boss", unit: "vars", marks: [], combo: 0, won: false }, D).p;
check("losing to a boss does not finish the unit", unitStates(q).vars === "open");
q = finishSession(r.p, { mode: "boss", unit: "vars", marks: [], combo: 0, won: true }, D).p;
check("beating a boss opens the next unit", unitStates(q).vars === "done" && unitStates(q).strings === "open");
check("every boss has enough questions", UNITS.every((u) => bossItems(u.id).length >= bossHp(u.id) + 2), UNITS.filter((u) => bossItems(u.id).length < bossHp(u.id) + 2).map((u) => u.id));
check("workout gives 10 questions for every skill", SKILLS.every((s) => workoutItems(p, s.id).length === 10));
check("a beginner is only asked about units they reached", SKILLS.every((s) => workoutItems(p, s.id).every((x) => exerciseIndex.get(x.id)!.unit.id === "first")));
check("review session is built from due cards", reviewItems(r.p, addDays(D, 40)).length === quick.length);

// ---------- Mastery ----------
const fight = (x: Progress, day: string, won = true) => finishSession(x, { mode: "boss", unit: "two", marks: [], combo: 0, won }, day).p;
const two = unitById.get("two")!;
let g = fight(start, D);
check("a rematch after 6 days does not count", !fight(g, addDays(D, 6)).rematch.two && rematches(g, addDays(D, 6)).length === 0, rematches(g, addDays(D, 6)).map((u) => u.id));
check("a rematch is offered after 7 days", rematches(g, addDays(D, 7)).some((u) => u.id === "two"));
check("a lost rematch does not count", !fight(g, addDays(D, 7), false).rematch.two);
g = fight(g, addDays(D, 7));
check("a won rematch counts, and the first win keeps its date", g.rematch.two === addDays(D, 7) && g.bosses.two === D);
check("mastery needs real problems too", !mastery(g, two, "done", [1, 2, 3, 4]).mastered && mastery({ ...g, solved: { 1: D, 2: D, 4: D } }, two, "done", [1, 2, 3, 4]).mastered);
check("a unit without problems needs its lessons", mastery(g, two, "done", []).goal === two.lessons.length);
check("finals ask about the whole section", bossItems("final2").length === 15);
const old = parseProgress({ v: 1, lessons: { "vars.1": { at: D, perfect: true }, "vars.2": { at: D, perfect: true } } })!;
check("old lesson ticks move to the right lessons", ["Maths and types", "Build it"].every((t) => old.lessons[lessonKey("vars", unitById.get("vars")!.lessons.findIndex((l) => l.title === t))]?.perfect), old.lessons);

// ---------- Streak ----------
const play = (x: Progress, day: string) => finishSession(x, { mode: "lightning", marks: [], combo: 0, won: true }, day).p;
let s = empty();
for (let i = 0; i < 7; i++) s = play(s, addDays(D, i));
check("7 days in a row, freeze earned", s.streak.count === 7 && s.streak.freezes === 1, s.streak);
check("twice in one day counts once", play(s, addDays(D, 6)).streak.count === 7);
check("one missed day uses the freeze", play(s, addDays(D, 8)).streak.count === 8 && play(s, addDays(D, 8)).streak.freezes === 0, play(s, addDays(D, 8)).streak);
check("two missed days end the streak", play(s, addDays(D, 9)).streak.count === 1 && liveStreak(s, addDays(D, 9)) === 0);
check("streak works across a month and a year", addDays("2027-12-31", 1) === "2028-01-01" && addDays("2028-02-28", 1) === "2028-02-29");

// ---------- Quests, problems, merging ----------
check("three different quests every day", Array.from({ length: 60 }, (_, i) => questsFor(empty(), addDays(D, i))).every((l) => new Set(l.map((x) => x.id)).size === 3));
const solved = finishProblem(p, 1, "Easy", D)!;
check("a problem counts once", finishProblem(solved.p, 1, "Easy", D) === null && solved.reward.badges.includes("solve1"));
const m = merge(r.p, solved.p);
{
  const key = readyKey("hash", "Count."), one = finishReady(empty(), key, D);
  check("a ready step is saved and pays once", one.ready[key] === D && finishReady(one, key, D) === one && one.days[D].xp >= 5);
  check("ready steps survive merging and saving", merge(empty(), one).ready[key] === D && parseProgress(JSON.parse(JSON.stringify(one)))!.ready[key] === D);
  const said = finishTalk(empty(), "q1", D);
  check("an interview pass is saved, pays once and survives merging", said.talks.q1 === D && finishTalk(said, "q1", D) === said && merge(empty(), said).talks.q1 === D);
  check("design units are applied by answering questions", !mastery(said, unitById.get("web")!, "done", [], ["q1", "q2", "q3"]).applied && mastery({ ...said, talks: { q1: D, q2: D, q3: D } }, unitById.get("web")!, "done", [], ["q1", "q2", "q3"]).applied);
  check("old saved data without ready steps still loads", Object.keys(parseProgress({ ...empty(), ready: undefined })!.ready).length === 0);
}
check("merge keeps both sides", !!m.lessons[lessonKey("vars", 0)] && !!m.solved[1] && totalXp(m) >= Math.max(totalXp(r.p), totalXp(solved.p)));
const clean = (x: Progress) => JSON.stringify(Object.entries(x).sort());
check("merging with yourself changes nothing", clean(merge(r.p, r.p)) === clean(r.p));
const wiped = { ...empty(), born: "2027-01-01T00:00:00Z" };
check("deleting everything wins over an older copy, from either side", merge(wiped, m).results.length === 0 && merge(m, wiped).born === wiped.born && Object.keys(merge(m, wiped).lessons).length === 0);
check("bad saved data is refused", parseProgress("x") === null && parseProgress({ v: 2 }) === null && parseProgress({ v: 1, days: 5 })?.days !== undefined);
check("saved data survives a round trip", clean(parseProgress(JSON.parse(JSON.stringify(m)))!) === clean(m));

console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
process.exit(fails ? 1 : 0);
