import { bootcamp } from "../../data/learn/s1-bootcamp.ts";
import { junior } from "../../data/learn/s2-junior.ts";
import { mid } from "../../data/learn/s3-mid.ts";
import { senior } from "../../data/learn/s4-senior.ts";
import { staff } from "../../data/learn/s5-staff.ts";
import { apis, dbs, growth, ship, web } from "../../data/learn/engineer.ts";
import type { Graded, Section, Unit } from "./types.ts";

/** Puts units in front of the one with this id. */
const before = (units: Unit[], id: string, ...fresh: Unit[]) => units.flatMap((u) => (u.id === id ? [...fresh, u] : [u]));

export const SECTIONS: Section[] = [
  { id: "bootcamp", title: "Boot camp", level: "Trainee to Intern", blurb: "Python until it feels like a second language.", hue: "#5eead4", units: bootcamp },
  { id: "junior", title: "First patterns", level: "Intern to Junior", blurb: "The patterns behind most easy and medium problems.", hue: "#74c0fc", units: junior },
  { id: "mid", title: "Connected things", level: "Junior to Mid-level", blurb: "Lists, trees, graphs, and the systems around your code.", hue: "#b197fc", units: before(before(mid, "api", web), "clean", apis) },
  { id: "senior", title: "Hard mode", level: "Mid-level to Senior", blurb: "Dynamic programming, concurrency and design.", hue: "#ffa94d", units: before(before(senior, "sysd", dbs, ship), "security", growth) },
  { id: "staff", title: "The big picture", level: "Senior to Staff", blurb: "Incidents, scale, and interviews under pressure.", hue: "#ff7a85", units: staff },
];

export const UNITS: (Unit & { section: Section; index: number })[] = SECTIONS.flatMap((s) => s.units.map((u) => ({ ...u, section: s }))).map((u, index) => ({ ...u, index }));
export const unitById = new Map(UNITS.map((u) => [u.id, u]));

/** Quick questions of a unit: everything except the teaching cards and the long coding tasks. */
export const quickItems = (u: Unit) => u.lessons.flatMap((l) => l.items).filter((x): x is Exclude<Graded, { kind: "code" }> => x.kind !== "teach" && x.kind !== "code");

export const exerciseIndex = new Map(UNITS.flatMap((u) => u.lessons.flatMap((l) => l.items).map((ex) => [ex.id, { ex, unit: u }] as const)));
