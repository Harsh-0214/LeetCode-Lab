import { loadPyodide } from "pyodide";
import fs from "node:fs";
const py = await loadPyodide();
py.runPython(fs.readFileSync("public/tracer.py", "utf8"));
const run = (file, args, max = 3000) => {
  py.globals.set("C", fs.readFileSync(`scripts/fixtures/${file}`, "utf8"));
  py.globals.set("A", JSON.stringify(args));
  py.globals.set("M", max);
  return JSON.parse(py.runPython("run_trace(C, A, M)"));
};
let fails = 0;
const check = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (cond ? "" : "  " + extra)); if (!cond) fails++; };
const show = (s) => JSON.stringify(s.result);

let r = run("0001.py", [[2,7,11,15], 9]);
check("two sum result", show(r) === '{"t":"list","v":[{"t":"p","v":"0"},{"t":"p","v":"1"}],"more":0}', show(r));
check("two sum has steps, no error", r.steps.length > 5 && !r.error, JSON.stringify(r.error));
const last = r.steps.filter(s => s.ev === "line").at(-1);
check("two sum dict snapshot", last.vars.prevMap.t === "dict" && last.vars.prevMap.v.length === 1, JSON.stringify(last.vars));
check("entry detected", r.entry.name === "twoSum" && r.entry.params.join() === "nums,target");

r = run("0217.py", [[1,2,3,1]]);
check("contains dup true", show(r) === '{"t":"p","v":"True"}', show(r));
const sets = r.steps.filter(s => s.vars.hashset);
check("set snapshot", sets.some(s => s.vars.hashset.t === "set" && s.vars.hashset.v.length === 3));

r = run("0242.py", ["anagram", "nagaram"]);
check("valid anagram true", show(r) === '{"t":"p","v":"True"}', show(r));
r = run("0242.py", ["rat", "car"]);
check("valid anagram false", show(r) === '{"t":"p","v":"False"}', show(r));

r = run("0049.py", [["eat","tea","tan","ate","nat","bat"]]);
const res = JSON.parse(JSON.stringify(r.result));
check("group anagrams 3 groups", res.t === "list" && res.v.length === 3, show(r));
const lastg = r.steps.at(-1);
check("tuple key dict snapshot present", r.steps.some(s => s.vars.res && s.vars.res.t === "dict" && s.vars.res.v[0] && s.vars.res.v[0][0].t === "tuple"));

r = run("0347.py", [[1,1,1,2,2,3], 2]);
check("top k result [1,2]", show(r).includes('"v":"1"') && show(r).includes('"v":"2"') && JSON.parse(show(r)).v.length === 2, show(r));
check("buckets nested lists", r.steps.some(s => s.vars.buckets && s.vars.buckets.v[3] && s.vars.buckets.v[3].v.length === 1));

r = run("0238.py", [[1,2,3,4]]);
check("product except self", JSON.parse(show(r)).v.map(x => x.v).join() === "24,12,8,6", show(r));

r = run("recursive.py", [4]);
check("recursion depth recorded", Math.max(...r.steps.map(s => s.depth)) >= 4 && show(r) === '{"t":"p","v":"3"}', show(r));

r = run("crash.py", [[1,2,3]]);
check("crash reported with line", r.error && r.error.type === "IndexError" && r.error.line === 5, JSON.stringify(r.error));
check("crash keeps steps before the error", r.steps.length > 5);

r = run("loop.py", [1], 500);
check("infinite loop is stopped", r.truncated === true && r.steps.length === 500);

py.globals.set("C", "def f(:\n  pass");
const bad = JSON.parse(py.runPython("inspect_code(C)"));
check("syntax error reported", bad.ok === false && /line 1/.test(bad.error), JSON.stringify(bad));

py.globals.set("C", "class Cache:\n    def __init__(self):\n        pass\n");
const design = JSON.parse(py.runPython("inspect_code(C)"));
check("design problem message", design.ok === false && /design problem/.test(design.error));

console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
process.exit(fails ? 1 : 0);
