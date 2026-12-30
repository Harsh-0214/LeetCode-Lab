// A small Python highlighter using the VS Code "Dark+" colors. No library needed.
export type Token = { text: string; color?: string };

const C = {
  comment: "#6a9955",
  string: "#ce9178",
  number: "#b5cea8",
  control: "#c586c0", // if, for, return...
  keyword: "#569cd6", // def, class, True...
  func: "#dcdcaa",
  type: "#4ec9b0",
  name: "#9cdcfe",
};

const CONTROL = new Set("if elif else for while return import from as in not and or is break continue pass try except finally with raise yield lambda assert del global nonlocal async await".split(" "));
const KEYWORD = new Set(["def", "class", "True", "False", "None", "self", "cls"]);
const TYPES = new Set("int str float bool list dict set tuple object bytes complex frozenset type List Dict Set Tuple Optional Any".split(" "));

const TOKEN = /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))|(#[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|[^\w\s]+)/g;

export function tokenize(code: string): Token[] {
  const out: Token[] = [];
  let prevWord = "";
  for (const m of code.matchAll(TOKEN)) {
    const [text, triple, comment, str, num, word] = m;
    if (triple || str) out.push({ text, color: C.string });
    else if (comment) out.push({ text, color: C.comment });
    else if (num) out.push({ text, color: C.number });
    else if (word) {
      const after = code.slice((m.index ?? 0) + text.length);
      const isCall = /^\s*\(/.test(after);
      let color = C.name;
      if (CONTROL.has(word)) color = C.control;
      else if (KEYWORD.has(word)) color = C.keyword;
      else if (prevWord === "def") color = C.func;
      else if (prevWord === "class") color = C.type;
      else if (TYPES.has(word)) color = C.type;
      else if (isCall) color = /^[A-Z]/.test(word) ? C.type : C.func;
      else if (/^[A-Z]/.test(word)) color = C.type;
      out.push({ text, color });
      prevWord = word;
      continue;
    } else out.push({ text });
    if (text.trim()) prevWord = "";
  }
  return out;
}

/** Tokens grouped by line, so each line can be drawn on its own row. */
export function highlightLines(code: string): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokenize(code)) {
    const parts = t.text.split("\n");
    parts.forEach((part, k) => {
      if (k > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, color: t.color });
    });
  }
  return lines;
}
