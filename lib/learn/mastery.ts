import { chapterById, problemByNumber, type Problem } from "@/lib/guide";
import { UNITS } from "./curriculum";
import { mastery, unitStates, type Progress, type UnitState } from "./progress";
import type { Unit } from "./types";

const RANK = { Easy: 0, Medium: 1, Hard: 2 };
/** The LeetCode problems that go with a unit, easy ones first. */
export const problemsOf = (u: Unit): Problem[] => (u.problems?.map((n) => problemByNumber.get(n)!) ?? [...(chapterById.get(u.chapter ?? "")?.problems ?? [])]).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty]);
export const masteryOf = (p: Progress, u: Unit, state: UnitState) => mastery(p, u, state, problemsOf(u).map((x) => x.number));
export function masteredCount(p: Progress) {
  const s = unitStates(p);
  return UNITS.filter((u) => masteryOf(p, u, s[u.id]).mastered).length;
}
/** The easiest LeetCode problem of a unit that is not solved yet. */
export const openProblem = (p: Progress, u: Unit) => { const all = problemsOf(u); return (all.find((x) => !p.solved[x.number]) ?? all[0])?.number; };
