// The algorithm animations. Each one is a list of frames, mostly produced by really running the algorithm.
import type { AnimName } from "./types.ts";

export type Tone = "hot" | "ok" | "dim" | "mark" | "bad";
export type Frame = {
  note: string;
  /** a row of boxes, with named pointers under them */
  cells?: { v: string; tone?: Tone }[];
  ptr?: Record<string, number>;
  /** a labelled container next to it, such as a stack or a dictionary */
  side?: { label: string; items: string[] };
  /** circles and lines, on a 100 by 60 canvas */
  nodes?: { id: string; x: number; y: number; label: string; tone?: Tone }[];
  edges?: [string, string, Tone?][];
  /** horizontal bars from 0 to 100 */
  bars?: { label: string; from: number; to: number; tone?: Tone; text?: string }[];
};

const cells = (vals: (string | number)[], tone: (i: number) => Tone | undefined = () => undefined) => vals.map((v, i) => ({ v: String(v), tone: tone(i) }));

function loop(): Frame[] {
  const nums = [3, 5, 2, 4];
  const f: Frame[] = [{ note: "total starts at 0.", cells: cells(nums), side: { label: "total", items: ["0"] } }];
  let total = 0;
  nums.forEach((n, i) => { total += n; f.push({ note: `n is ${n}. Add it: total is now ${total}.`, cells: cells(nums, (k) => (k === i ? "hot" : k < i ? "dim" : undefined)), ptr: { i }, side: { label: "total", items: [String(total)] } }); });
  f.push({ note: "No items left, so the loop ends.", cells: cells(nums, () => "ok"), side: { label: "total", items: [String(total)] } });
  return f;
}
function hash(): Frame[] {
  const nums = [11, 2, 15, 7], target = 9, seen = new Map<number, number>(), f: Frame[] = [];
  const side = () => ({ label: "seen", items: [...seen].map(([k, v]) => `${k} → ${v}`) });
  f.push({ note: `Find two numbers that add up to ${target}.`, cells: cells(nums), side: side() });
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      const j = seen.get(need)!;
      f.push({ note: `${nums[i]} needs ${need}. It is in the dictionary, at position ${j}. Done, in one pass.`, cells: cells(nums, (k) => (k === i || k === j ? "ok" : "dim")), ptr: { i }, side: side() });
      break;
    }
    f.push({ note: `${nums[i]} needs ${need}. Not seen yet.`, cells: cells(nums, (k) => (k === i ? "hot" : undefined)), ptr: { i }, side: side() });
    seen.set(nums[i], i);
    f.push({ note: `Remember that ${nums[i]} is at position ${i}.`, cells: cells(nums, (k) => (k === i ? "mark" : undefined)), ptr: { i }, side: side() });
  }
  return f;
}
function two(): Frame[] {
  const a = [1, 4, 6, 9, 12, 15], t = 15, f: Frame[] = [];
  let l = 0, r = a.length - 1;
  for (;;) {
    const s = a[l] + a[r], L = l, R = r;
    const tone = (k: number): Tone | undefined => (k < L || k > R ? "dim" : k === L || k === R ? (s === t ? "ok" : "hot") : undefined);
    const say = s === t ? "Found it." : s > t ? "Too big, so move right back." : "Too small, so move left forward.";
    f.push({ note: `${a[l]} + ${a[r]} = ${s}. ${say}`, cells: cells(a, tone), ptr: { left: l, right: r } });
    if (s === t) return f;
    if (s > t) r--; else l++;
  }
}
function slide(): Frame[] {
  const s = "abcabb", f: Frame[] = [], seen = new Set<string>();
  let l = 0, best = 0;
  const shot = (r: number, note: string, bad = false) => f.push({ note, cells: cells([...s], (k) => (k >= l && k <= r ? (bad ? "bad" : "ok") : k < l ? "dim" : undefined)), ptr: { left: l, right: r }, side: { label: "best", items: [String(best)] } });
  for (let r = 0; r < s.length; r++) {
    while (seen.has(s[r])) { shot(r, `"${s[r]}" is already in the window. Shrink from the left.`, true); seen.delete(s[l]); l++; }
    seen.add(s[r]);
    best = Math.max(best, r - l + 1);
    shot(r, `The window "${s.slice(l, r + 1)}" has no repeats. Length ${r - l + 1}.`);
  }
  return f;
}
function stack(): Frame[] {
  const s = "([]{})", f: Frame[] = [], st: string[] = [], pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  [...s].forEach((c, i) => {
    let note;
    if (pair[c]) { st.pop(); note = `${c} closes the ${pair[c]} on top. Pop it.`; } else { st.push(c); note = `${c} opens. Push it on the stack.`; }
    f.push({ note, cells: cells([...s], (k) => (k === i ? "hot" : k < i ? "dim" : undefined)), ptr: { i }, side: { label: "stack", items: [...st] } });
  });
  f.push({ note: "The stack is empty, so every bracket was closed.", cells: cells([...s], () => "ok"), side: { label: "stack", items: [] } });
  return f;
}
function queue(): Frame[] {
  const q: string[] = [], f: Frame[] = [];
  const shot = (note: string) => f.push({ note, side: { label: "front → back", items: [...q] } });
  shot("The queue is empty.");
  for (const x of ["Ana", "Bo", "Cy"]) { q.push(x); shot(`${x} joins at the back.`); }
  shot(`${q.shift()} was first in, so ${"Ana"} is first out.`);
  f[f.length - 1].side = { label: "front → back", items: [...q] };
  q.push("Di"); shot("Di joins at the back.");
  q.shift(); shot("Bo is next out. Nobody skips the line.");
  return f;
}
function bs(): Frame[] {
  const a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], t = 23, f: Frame[] = [];
  let l = 0, r = a.length - 1;
  while (l <= r) {
    const m = (l + r) >> 1, L = l, R = r, hit = a[m] === t;
    f.push({ note: hit ? `The middle is ${t}. Found in ${f.length + 1} looks.` : a[m] < t ? `The middle is ${a[m]}. Too small, so drop the left half.` : `The middle is ${a[m]}. Too big, so drop the right half.`, cells: cells(a, (k) => (k < L || k > R ? "dim" : k === m ? (hit ? "ok" : "hot") : undefined)), ptr: { l, mid: m, r } });
    if (hit) break;
    if (a[m] < t) l = m + 1; else r = m - 1;
  }
  return f;
}
function ll(): Frame[] {
  const xs = [12, 37, 62, 88], name = ["a", "b", "c", "d"];
  const shot = (note: string, done: number, now = -1): Frame => ({
    note,
    nodes: name.map((id, i) => ({ id, x: xs[i], y: 30, label: String(i + 1), tone: i === now ? "hot" : i < done ? "ok" : undefined })),
    edges: [0, 1, 2].map((i) => (i + 1 < done ? [name[i + 1], name[i], "ok"] : i + 1 === done && done > 0 ? [name[i], name[i], "dim"] : [name[i], name[i + 1]]) as [string, string, Tone?]),
  });
  return [
    shot("1 → 2 → 3 → 4. We want to turn every arrow around.", 0),
    shot("At 1: save 2, then point 1 at nothing. It will be the end.", 1, 0),
    shot("At 2: save 3, then point 2 back at 1.", 2, 1),
    shot("At 3: save 4, then point 3 back at 2.", 3, 2),
    shot("At 4: point it back at 3. 4 is the new front.", 4, 3),
  ];
}
const T = [["r", 50, 8], ["l", 27, 29], ["x", 73, 29], ["ll", 14, 51], ["lr", 40, 51]] as const;
const TE: [string, string][] = [["r", "l"], ["r", "x"], ["l", "ll"], ["l", "lr"]];
function tree(): Frame[] {
  const shot = (note: string, done: Record<string, number>, now?: string): Frame => ({
    note, edges: TE, nodes: T.map(([id, x, y]) => ({ id, x, y, label: done[id] ? String(done[id]) : "?", tone: id === now ? "hot" : done[id] ? "ok" : undefined })),
  });
  return [
    shot("How deep is this tree? Ask the root, and it asks its children.", {}, "r"),
    shot("The left child does not know yet either. It asks its own children.", {}, "l"),
    shot("A leaf has two empty sides: 1 + max(0, 0) = 1.", { ll: 1 }, "ll"),
    shot("The other leaf is also 1.", { ll: 1, lr: 1 }, "lr"),
    shot("Now the left child knows: 1 + max(1, 1) = 2.", { ll: 1, lr: 1, l: 2 }, "l"),
    shot("The right child is a leaf: 1.", { ll: 1, lr: 1, l: 2, x: 1 }, "x"),
    shot("The root: 1 + max(2, 1) = 3. Done.", { ll: 1, lr: 1, l: 2, x: 1, r: 3 }, "r"),
  ];
}
function heap(): Frame[] {
  const shot = (note: string, v: (number | string)[], now?: number, tone: Tone = "hot"): Frame => ({
    note, edges: TE.slice(0, v.length - 1), nodes: T.slice(0, v.length).map(([id, x, y], i) => ({ id, x, y, label: String(v[i]), tone: i === now ? tone : undefined })),
  });
  return [
    shot("A min-heap. Every parent is smaller than its children.", [2, 5, 3, 9]),
    shot("Push 1. It goes into the next free spot at the bottom.", [2, 5, 3, 9, 1], 4),
    shot("1 is smaller than its parent 5. Swap them.", [2, 1, 3, 9, 5], 1),
    shot("1 is smaller than 2. Swap again.", [1, 2, 3, 9, 5], 0),
    shot("1 is at the top. That took 2 swaps, not a full sort.", [1, 2, 3, 9, 5], 0, "ok"),
  ];
}
function bt(): Frame[] {
  const N: [string, number, number, string][] = [["0", 50, 8, "[ ]"], ["1", 26, 29, "1"], ["2", 74, 29, "[ ]"], ["3", 13, 51, "1 2"], ["4", 38, 51, "1"], ["5", 62, 51, "2"], ["6", 87, 51, "[ ]"]];
  const E: [string, string][] = [["0", "1"], ["0", "2"], ["1", "3"], ["1", "4"], ["2", "5"], ["2", "6"]];
  const walk: [string, string][] = [["0", "Start with nothing chosen."], ["1", "Choose 1."], ["3", "Choose 2. Both decided, so save [1, 2]."], ["4", "Undo 2 and skip it. Save [1]."], ["2", "Undo 1 and skip it."], ["5", "Choose 2. Save [2]."], ["6", "Undo 2. Save the empty list. All 4 subsets found."]];
  const seen = new Set<string>();
  return walk.map(([id, note]) => {
    seen.add(id);
    return { note, edges: E.map(([a, b]) => [a, b, seen.has(b) ? "ok" : "dim"] as [string, string, Tone]), nodes: N.map(([n, x, y, label]) => ({ id: n, x, y, label: seen.has(n) ? label : "", tone: n === id ? "hot" : seen.has(n) ? (Number(n) > 2 ? "ok" : undefined) : "dim" })) };
  });
}
function graph(): Frame[] {
  const N: [string, number, number][] = [["A", 12, 30], ["B", 36, 11], ["C", 36, 49], ["D", 62, 11], ["E", 62, 49], ["F", 87, 30]];
  const E: [string, string][] = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "E"], ["B", "C"], ["D", "F"], ["E", "F"]];
  const dist: Record<string, number> = { A: 0 }, q = ["A"], f: Frame[] = [];
  const shot = (note: string, now?: string) => f.push({ note, edges: E.map(([a, b]) => [a, b, a in dist && b in dist ? "ok" : undefined] as [string, string, Tone?]), nodes: N.map(([id, x, y]) => ({ id, x, y, label: id in dist ? `${id}${dist[id]}` : id, tone: id === now ? "hot" : id in dist ? "ok" : undefined })), side: { label: "queue", items: [...q] } });
  shot("Start at A. Its distance is 0.", "A");
  while (q.length) {
    const n = q.shift()!, added: string[] = [];
    for (const [a, b] of E) for (const [x, y] of [[a, b], [b, a]]) if (x === n && !(y in dist)) { dist[y] = dist[n] + 1; q.push(y); added.push(y); }
    shot(added.length ? `Take ${n}. New: ${added.join(" and ")}, distance ${dist[n] + 1}.` : `Take ${n}. It has no new neighbours.`, n);
  }
  return f;
}
function dp(): Frame[] {
  const d: (number | string)[] = [1, 1, "", "", "", ""], f: Frame[] = [{ note: "Ways to climb 0 steps: 1. And 1 step: 1. Those are the first values.", cells: cells([...d], (k) => (k < 2 ? "mark" : undefined)) }];
  for (let i = 2; i < 6; i++) {
    d[i] = Number(d[i - 1]) + Number(d[i - 2]);
    f.push({ note: `Step ${i}: come from step ${i - 1} or step ${i - 2}. ${d[i - 1]} + ${d[i - 2]} = ${d[i]}.`, cells: cells([...d], (k) => (k === i ? "ok" : k >= i - 2 && k < i ? "hot" : undefined)), ptr: { i } });
  }
  return f;
}
function greedy(): Frame[] {
  const a = [-2, 1, -3, 4, -1, 2], f: Frame[] = [];
  let cur = 0, best = -Infinity, start = 0;
  a.forEach((n, i) => {
    const fresh = i === 0 || cur < 0;
    if (fresh) { cur = n; start = i; } else cur += n;
    best = Math.max(best, cur);
    const s = start;
    f.push({ note: i === 0 ? `Start with ${n}.` : fresh ? `The run before was negative. Drop it and start fresh at ${n}.` : `Extend the run with ${n}. It is now ${cur}.`, cells: cells(a, (k) => (k >= s && k <= i ? "ok" : k < s ? "dim" : undefined)), ptr: { i }, side: { label: "run, best", items: [String(cur), String(best)] } });
  });
  return f;
}
function intervals(): Frame[] {
  const row = (label: string, a: number, b: number, tone?: Tone) => ({ label, from: a * 5, to: b * 5, tone, text: `${a} to ${b}` });
  const list: [number, number][] = [[1, 5], [3, 8], [10, 13], [12, 17]];
  const f: Frame[] = [{ note: "Sorted by start time.", bars: list.map(([a, b], i) => row(String.fromCharCode(65 + i), a, b)) }];
  const merged: [number, number][] = [];
  list.forEach(([a, b], i) => {
    const last = merged.at(-1);
    const hit = last && a <= last[1];
    const note = hit ? `${a} is not after ${last[1]}, so it overlaps. Stretch the last one to ${Math.max(last[1], b)}.` : last ? `${a} is after ${last[1]}. Start a new one.` : "Take the first one.";
    if (hit) last[1] = Math.max(last[1], b); else merged.push([a, b]);
    f.push({ note, bars: [...list.map(([x, y], k) => row(String.fromCharCode(65 + k), x, y, k === i ? "hot" : k < i ? "dim" : undefined)), ...merged.map(([x, y], k) => row(`M${k + 1}`, x, y, "ok"))] });
  });
  return f;
}
function trie(): Frame[] {
  const N: [string, number, number, string][] = [["", 50, 7, "•"], ["c", 28, 22, "c"], ["d", 74, 22, "d"], ["ca", 28, 37, "a"], ["do", 74, 37, "o"], ["cat", 15, 53, "t"], ["car", 41, 53, "r"], ["dog", 74, 53, "g"]];
  const have = new Set([""]), ends = new Set<string>();
  const shot = (note: string, now?: string): Frame => ({ note, nodes: N.filter(([id]) => have.has(id)).map(([id, x, y, label]) => ({ id, x, y, label, tone: id === now ? "hot" : ends.has(id) ? "ok" : undefined })), edges: N.filter(([id]) => id && have.has(id)).map(([id]) => [id.slice(0, -1), id] as [string, string]) });
  const f = [shot("An empty trie is just a root.")];
  for (const w of ["cat", "car", "dog"]) {
    const shared = [...w].filter((_, i) => have.has(w.slice(0, i + 1))).length;
    [...w].forEach((_, i) => have.add(w.slice(0, i + 1)));
    ends.add(w);
    f.push(shot(shared ? `Add "${w}". "${w.slice(0, shared)}" is already there, so only one new node.` : `Add "${w}", one letter per step. Mark the end.`, w));
  }
  f.push(shot("Three words, and the shared start is stored only once."));
  return f;
}
function bigo(): Frame[] {
  return [4, 8, 16, 32].map((n) => ({
    note: n === 4 ? "4 items. Everything is fast." : n === 32 ? "32 items. O(n²) needs 1,024 steps, O(log n) only 5." : `${n} items. Watch who doubles and who explodes.`,
    bars: ([["O(1)", 1, "ok"], ["O(log n)", Math.log2(n), "ok"], ["O(n)", n, "mark"], ["O(n²)", n * n, "bad"]] as [string, number, Tone][]).map(([label, v, tone]) => ({ label, from: 0, to: Math.max(1.5, (v / 1024) * 100), tone, text: `${v} steps` })),
  }));
}
function cache(): Frame[] {
  const f: Frame[] = [], store: string[] = [];
  f.push({ note: "The cache has room for 2 items. Oldest on the left.", cells: cells(["A", "B", "A", "C", "B"]), side: { label: "cache", items: [] } });
  ["A", "B", "A", "C", "B"].forEach((k, i, all) => {
    const at = store.indexOf(k), hit = at >= 0;
    let gone = "";
    if (hit) store.splice(at, 1); else if (store.length === 2) gone = store.shift()!;
    store.push(k);
    f.push({ note: hit ? `${k} is in the cache. Fast, and now it is the newest.` : `${k} is not there. Ask the database${gone ? `, and drop ${gone}, the least recently used` : ""}.`, cells: cells(all, (x) => (x === i ? (hit ? "ok" : "bad") : x < i ? "dim" : undefined)), ptr: { request: i }, side: { label: "cache", items: [...store] } });
  });
  return f;
}

export const ANIMS: Record<AnimName, () => Frame[]> = { loop, hash, two, window: slide, stack, queue, bs, ll, tree, heap, bt, graph, dp, greedy, intervals, trie, bigo, cache };
