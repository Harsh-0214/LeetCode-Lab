// Every kind of question the learning mode can show.
export type Skill = "syntax" | "bigo" | "ds" | "patterns" | "craft" | "design";

export type AnimName =
  | "hash" | "two" | "window" | "stack" | "bs" | "ll" | "tree" | "heap" | "bt" | "graph" | "dp" | "greedy" | "intervals" | "trie"
  | "loop" | "bigo" | "queue" | "cache";

type Base = { id: string };
export type Teach = Base & { kind: "teach"; title: string; body: string; code?: string; anim?: AnimName };
/** options[0] is always the right one in the data. The screen shuffles them. */
export type Choice = Base & { kind: "choice"; q: string; code?: string; options: string[]; why: string };
export type Output = Base & { kind: "output"; q: string; code: string; answer: string; why: string };
/** code holds ___ for each blank, in order. */
export type Fill = Base & { kind: "fill"; q: string; code: string; answers: string[]; extra: string[]; why: string };
export type Order = Base & { kind: "order"; q: string; lines: string[]; why: string };
export type Match = Base & { kind: "match"; q: string; pairs: [string, string][]; why: string };
export type Bug = Base & { kind: "bug"; q: string; code: string; line: number; why: string };
export type Code = Base & {
  kind: "code"; title: string; q: string; fn: string; starter: string;
  tests: [args: unknown[], want: unknown][]; solution: string; hints: string[];
};
export type Exercise = Teach | Choice | Output | Fill | Order | Match | Bug | Code;
export type Graded = Exclude<Exercise, Teach>;

export type Lesson = { title: string; items: Exercise[] };
export type Unit = {
  id: string; title: string; tagline: string; skill: Skill;
  /** difficulty on the same 0 to 6 scale as the placement test */
  b: number;
  boss: string;
  lessons: Lesson[];
  /** chapter (lib/guide.ts) with the matching LeetCode problems */
  chapter?: string;
  /** Only these problems, when the unit covers part of the chapter or borrows from another one. */
  problems?: number[];
  /** The last unit of a section: its boss asks about the whole section. */
  final?: boolean;
};
export type Section = { id: string; title: string; level: string; blurb: string; hue: string; units: Unit[] };

export type BankItem = { skill: Skill; b: number; ex: Choice | Output | Bug | Code };
