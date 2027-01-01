// Checks every learning question: answers are run in real Python, blanks are filled in, solutions must pass their tests.
// Run: node --experimental-strip-types scripts/check-content.mts
import { spawnSync } from "node:child_process";
import { BANK } from "../data/learn/bank.ts";
import { UNITS, quickItems } from "../lib/learn/curriculum.ts";
import { bossHp, bossItems } from "../lib/learn/session.ts";
import type { Exercise } from "../lib/learn/types.ts";

const all: { where: string; ex: Exercise }[] = [
  ...UNITS.flatMap((u) => u.lessons.flatMap((l) => l.items.map((ex) => ({ where: `${u.id}/${l.title}`, ex })))),
  ...BANK.map((b) => ({ where: `bank/${b.skill}/${b.b}`, ex: b.ex })),
];
const problems: string[] = [];
const ids = new Map<string, string>();
for (const { where, ex } of all) {
  const label = `${where}: ${"q" in ex ? ex.q : ex.title}`;
  if (ids.has(ex.id)) problems.push(`duplicate id with ${ids.get(ex.id)}: ${label}`);
  ids.set(ex.id, label);
  if (ex.kind === "choice" && new Set(ex.options).size !== ex.options.length) problems.push(`repeated option: ${label}`);
  if (ex.kind === "bug" && (ex.line < 1 || ex.line > ex.code.split("\n").length)) problems.push(`bug line out of range: ${label}`);
  if (ex.kind === "fill" && ex.code.split("___").length - 1 !== ex.answers.length) problems.push(`blanks do not match the answers: ${label}`);
  if (ex.kind === "fill" && ex.extra.some((x) => ex.answers.includes(x))) problems.push(`a wrong word is also an answer: ${label}`);
  if (ex.kind === "match" && (new Set(ex.pairs.map((p) => p[1])).size !== ex.pairs.length || new Set(ex.pairs.map((p) => p[0])).size !== ex.pairs.length)) problems.push(`match has two equal sides: ${label}`);
  if (ex.kind === "order" && new Set(ex.lines).size !== ex.lines.length) problems.push(`order has equal lines: ${label}`);
}
const CODING = new Set(["syntax", "ds", "patterns"]);
for (const u of UNITS) {
  if (bossItems(u.id).length < bossHp(u.id) + 2) problems.push(`${u.id} has too few questions for a boss`);
  if (new Set(u.lessons.map((l) => l.title)).size !== u.lessons.length) problems.push(`${u.id} has two lessons with the same title, so they would share their progress`);
  if (CODING.has(u.skill) && u.lessons.flatMap((l) => l.items).filter((x) => x.kind === "code").length < 2) problems.push(`${u.id} needs more coding tasks`);
  if (u.lessons[0].items[0].kind !== "teach") problems.push(`${u.id} asks before it explains`);
}

const PY = `
import sys, json, ast, io, contextlib
src = open("public/tracer.py").read()
ns = {}
exec(src, ns)
bad = []
def parses(code, bug=False):
    if code.startswith(("SELECT", "UPDATE")): return True  # SQL
    if code.rstrip().endswith(":"): code += "\\n    pass"
    for wrap in (code, "def _f():\\n" + "\\n".join("    " + l for l in code.split("\\n")), "async def _f():\\n" + "\\n".join("    " + l for l in code.split("\\n"))):
        try:
            ast.parse(wrap); return True
        except IndentationError:
            if wrap is code and bug: return True  # a wrong indent can be the bug
        except SyntaxError: pass
    return False
n = 0
for it in json.load(sys.stdin):
    ex, where = it["ex"], it["where"]
    k = ex["kind"]
    if k == "output":
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            try: exec(ex["code"], {})
            except Exception as e: print("CRASH", e)
        got = buf.getvalue().strip()
        if got != ex["answer"]: bad.append(f"{where}: printed {got!r}, answer says {ex['answer']!r}\\n{ex['code']}")
        n += 1
    elif k == "fill":
        code = ex["code"]
        for a in ex["answers"]: code = code.replace("___", a, 1)
        if not parses(code): bad.append(f"{where}: filled code does not parse\\n{code}")
        n += 1
    elif k == "bug":
        if not parses(ex["code"], True): bad.append(f"{where}: bug code does not parse\\n{ex['code']}")
        n += 1
    elif k == "order":
        code = "\\n".join(ex["lines"])
        if any(c in code for c in "=(") and not parses(code): bad.append(f"{where}: ordered lines do not parse\\n{code}")
        n += 1
    elif k == "code":
        r = json.loads(ns["run_tests"](ex["solution"], ex["fn"], json.dumps(ex["tests"])))
        if r["error"] or not all(x["ok"] for x in r["results"]): bad.append(f"{where}: the solution fails {json.dumps(r)}")
        r = json.loads(ns["run_tests"](ex["starter"], ex["fn"], json.dumps(ex["tests"])))
        if not r["error"] and all(x["ok"] for x in r["results"]): bad.append(f"{where}: the starter already passes")
        n += 1
print(n, "checked in Python")
for b in bad: print("BAD", b)
sys.exit(1 if bad else 0)
`;
const r = spawnSync("python3", ["-c", PY], { input: JSON.stringify(all), encoding: "utf8" });
console.log(r.stdout + r.stderr);
const counts: Record<string, number> = {};
for (const { ex } of all) counts[ex.kind] = (counts[ex.kind] ?? 0) + 1;
console.log(all.length, "items", JSON.stringify(counts), `${UNITS.length} units`);

// If the right answer is usually the longest, people can guess without knowing anything.
const longest = (list: Exercise[]) => {
  const c = list.filter((x) => x.kind === "choice");
  return c.filter((x) => x.options.slice(1).every((o) => o.length < x.options[0].length)).length / c.length;
};
console.log(`right answer is the longest: test ${(longest(BANK.map((b) => b.ex)) * 100).toFixed(0)}%, lessons ${(longest(UNITS.flatMap((u) => quickItems(u))) * 100).toFixed(0)}% (25% would be chance)`);
if (process.argv.includes("--long")) for (const b of BANK) if (b.ex.kind === "choice" && b.ex.options.slice(1).every((o) => o.length < (b.ex as { options: string[] }).options[0].length)) console.log(b.skill, b.b, JSON.stringify(b.ex.options));

problems.forEach((p) => console.log("BAD", p));
if (problems.length || r.status !== 0) process.exit(1);
console.log("ALL CONTENT OK");
