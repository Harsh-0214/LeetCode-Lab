import { upsertRow, parseRow } from "../lib/readme.ts";
let fails = 0;
const check = (n: string, c: boolean, x = "") => { console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : "  " + x)); if (!c) fails++; };

const existing = `# LeetCode Solutions

My solutions, grouped by pattern.

| # | Problem | Difficulty | Pattern | Review |
|---|---|---|---|---|
| 1 | [Two Sum](01-arrays-and-hashing/0001-two-sum.py) | Easy | Arrays & Hashing | Not reviewed |
| 49 | [Group Anagrams](01-arrays-and-hashing/0049-group-anagrams.py) | Medium | Arrays & Hashing | Passed review |
| 217 | [Contains Duplicate](01-arrays-and-hashing/0217-contains-duplicate.py) | Easy | Arrays & Hashing | Passed review |
`;
const row = (n: number, t: string, p: string, rev = "Not reviewed") => ({ number: n, title: t, path: p, difficulty: "Easy", pattern: "X", review: rev });

let out = upsertRow(existing, row(125, "Valid Palindrome", "02-two-pointers/0125-valid-palindrome.py"));
check("new row goes after chapter 1", out.indexOf("| 217 |") < out.indexOf("| 125 |"));
check("header kept", out.startsWith("# LeetCode Solutions") && out.includes("|---|---|---|---|---|"));

out = upsertRow(existing, row(238, "Product of Array Except Self", "01-arrays-and-hashing/0238-product-of-array-except-self.py"));
check("sorted inside chapter by number", out.indexOf("| 217 |") < out.indexOf("| 238 |"));

out = upsertRow(existing, row(49, "Group Anagrams", "01-arrays-and-hashing/0049-group-anagrams.py", "Not reviewed"));
check("re-save keeps old review text", out.includes("Group Anagrams](01-arrays-and-hashing/0049-group-anagrams.py) | Easy | X | Passed review |"), out);
check("no duplicate row", out.split("| 49 |").length === 2);

out = upsertRow(null, row(1, "Two Sum", "01-arrays-and-hashing/0001-two-sum.py"));
check("creates README from nothing", out.includes("| # | Problem |") && out.includes("| 1 | [Two Sum]"), out);

out = upsertRow("# My repo\n\nNotes here.\n", row(1, "Two Sum", "01-arrays-and-hashing/0001-two-sum.py"));
check("adds a table under existing text", out.startsWith("# My repo") && out.includes("| 1 | [Two Sum]"), out);

check("parseRow", parseRow("| 1 | [Two Sum](a/b.py) | Easy | Arrays & Hashing | Not reviewed |")?.title === "Two Sum");
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
process.exit(fails ? 1 : 0);
