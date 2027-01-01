// Short helpers for writing questions. The id comes from the text, so reordering a unit keeps your review history.
import type { AnimName, Bug, Choice, Code, Fill, Match, Order, Output, Teach } from "./types.ts";

export function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export const teach = (title: string, body: string, o: { code?: string; anim?: AnimName } = {}): Teach => ({ kind: "teach", id: hash("t" + title + body), title, body, ...o });
/** The first option is the right answer. */
export const pick = (q: string, options: string[], why: string, code?: string): Choice => ({ kind: "choice", id: hash(q + (code ?? "")), q, options, why, code });
export const out = (code: string, answer: string, why: string, q = "What does this print?"): Output => ({ kind: "output", id: hash("o" + code), q, code, answer, why });
export const fill = (q: string, code: string, answers: string[], extra: string[], why: string): Fill => ({ kind: "fill", id: hash("f" + code), q, code, answers, extra, why });
export const order = (q: string, lines: string[], why: string): Order => ({ kind: "order", id: hash("r" + lines.join()), q, lines, why });
export const match = (q: string, pairs: [string, string][], why: string): Match => ({ kind: "match", id: hash("m" + q + pairs.join()), q, pairs, why });
export const bug = (q: string, code: string, line: number, why: string): Bug => ({ kind: "bug", id: hash("b" + code), q, code, line, why });
export const build = (title: string, q: string, fn: string, starter: string, tests: [unknown[], unknown][], solution: string, hints: string[]): Code =>
  ({ kind: "code", id: hash("c" + title + q), title, q, fn, starter, tests, solution, hints });
