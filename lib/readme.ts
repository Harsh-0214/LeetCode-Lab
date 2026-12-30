// Pure functions that edit the README table in the solutions repo.
// Kept free of network code so they are easy to test.

export type ReadmeRow = {
  number: number;
  title: string;
  path: string; // e.g. 01-arrays-and-hashing/0001-two-sum.py
  difficulty: string;
  pattern: string;
  review: string;
};

const HEADER = [
  "# LeetCode Solutions",
  "",
  "My solutions, grouped by pattern.",
  "",
  "| # | Problem | Difficulty | Pattern | Review |",
  "|---|---|---|---|---|",
];

const ROW_RE = /^\|\s*(\d+)\s*\|\s*\[(.*?)\]\((.*?)\)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$/;

export function parseRow(line: string): ReadmeRow | null {
  const m = ROW_RE.exec(line);
  if (!m) return null;
  return { number: Number(m[1]), title: m[2], path: m[3], difficulty: m[4], pattern: m[5], review: m[6] };
}

export const formatRow = (r: ReadmeRow) =>
  `| ${r.number} | [${r.title}](${r.path}) | ${r.difficulty} | ${r.pattern} | ${r.review} |`;

const folderIndex = (path: string) => Number(/^(\d+)-/.exec(path)?.[1] ?? 99);

/**
 * Add (or replace) one problem's row. Rows stay sorted by chapter, then number.
 * If the problem already has a row, its Review text is kept.
 */
export function upsertRow(existing: string | null, row: ReadmeRow): string {
  const lines = (existing ?? HEADER.join("\n")).replace(/\r\n/g, "\n").split("\n");
  const rows: ReadmeRow[] = [];
  const rest: string[] = [];
  let firstRowAt = -1;
  for (const line of lines) {
    const parsed = parseRow(line);
    if (parsed) {
      if (firstRowAt === -1) firstRowAt = rest.length;
      rows.push(parsed);
    } else {
      rest.push(line);
    }
  }
  const old = rows.find((r) => r.number === row.number);
  const merged = old ? { ...row, review: old.review } : row;
  const next = rows.filter((r) => r.number !== row.number).concat(merged);
  next.sort((a, b) => folderIndex(a.path) - folderIndex(b.path) || a.number - b.number);

  if (firstRowAt === -1) {
    // No table yet: append one under whatever text exists.
    const text = rest.join("\n").replace(/\s+$/, "");
    const base = /\| # \| Problem/.test(text) ? text : [text, "", ...HEADER.slice(4)].join("\n");
    return base + "\n" + next.map(formatRow).join("\n") + "\n";
  }
  const out = [...rest.slice(0, firstRowAt), ...next.map(formatRow), ...rest.slice(firstRowAt)];
  return out.join("\n").replace(/\n+$/, "") + "\n";
}
