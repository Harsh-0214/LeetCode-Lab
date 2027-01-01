// Chooses which questions go into a session.
import { UNITS, exerciseIndex, quickItems, unitById } from "./curriculum.ts";
import { SKILLS } from "./engine.ts";
import { dueIds, unitStates, type Progress } from "./progress.ts";
import type { Choice, Exercise, Graded, Skill } from "./types.ts";

export function shuffle<T>(list: readonly T[], random = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const BOSS_HEARTS = 3;
export const LIGHTNING_SECONDS = 90;
/** Right answers needed to beat a boss. The last boss of a section takes more. */
export const bossHp = (unitId: string) => (unitById.get(unitId)!.final ? 12 : 8);

/** You may miss twice, so bring enough questions. The last boss asks about the whole section. */
export function bossItems(unitId: string): Graded[] {
  const u = unitById.get(unitId)!;
  return shuffle((u.final ? u.section.units : [u]).flatMap(quickItems)).slice(0, bossHp(unitId) + BOSS_HEARTS);
}

export const reviewItems = (p: Progress, today: string, max = 12): Exercise[] => shuffle(dueIds(p, today).slice(0, max)).map((id) => exerciseIndex.get(id)!.ex);

/** Units you have reached: finished, or open now. */
const reached = (p: Progress) => {
  const s = unitStates(p);
  return UNITS.filter((u) => s[u.id] !== "locked");
};

export function weakestSkill(p: Progress): Skill {
  const r = p.results.at(-1);
  if (!r) return "syntax";
  return SKILLS.reduce((low, s) => (r.skills[s.id].theta < r.skills[low].theta ? s.id : low), SKILLS[0].id);
}

/** Ten questions from your weakest skill, closest to your level first. Missed questions get priority. */
export function workoutItems(p: Progress, skill = weakestSkill(p), n = 10): Exercise[] {
  const theta = p.results.at(-1)?.skills[skill].theta ?? 1;
  const known = reached(p);
  const units = known.filter((u) => u.skill === skill).sort((a, b) => Math.abs(a.b - theta) - Math.abs(b.b - theta)).slice(0, 3);
  // Only units you have reached. Early on there are few, so others you have reached fill the gap.
  const own = shuffle(units.flatMap(quickItems));
  const pool = own.length >= n ? own : [...own, ...shuffle(known.filter((u) => !units.includes(u)).flatMap(quickItems))].slice(0, n);
  return pool.sort((a, b) => Number(p.review[b.id]?.box === 0) - Number(p.review[a.id]?.box === 0)).slice(0, n);
}

export const lightningItems = (p: Progress): Choice[] => {
  const pool = reached(p).flatMap((u) => quickItems(u)).filter((x): x is Choice => x.kind === "choice");
  return shuffle(pool.length >= 10 ? pool : UNITS.slice(0, 2).flatMap(quickItems).filter((x): x is Choice => x.kind === "choice"));
};
