import type { Snap } from "@/lib/trace-types";

/** Python-style text for a value, e.g. {2: 0} or [1, 2] */
export function fmt(s: Snap): string {
  switch (s.t) {
    case "p":
    case "o":
      return s.v;
    case "s":
      return JSON.stringify(s.v);
    case "list":
      return `[${s.v.map(fmt).join(", ")}${s.more ? ", …" : ""}]`;
    case "tuple":
      return `(${s.v.map(fmt).join(", ")}${s.more ? ", …" : ""})`;
    case "set":
      return s.v.length || s.more ? `{${s.v.map(fmt).join(", ")}${s.more ? ", …" : ""}}` : "set()";
    case "dict":
      return `{${s.v.map(([k, v]) => `${fmt(k)}: ${fmt(v)}`).join(", ")}${s.more ? ", …" : ""}}`;
  }
}

/** Plain JS value for comparing with an expected answer. */
export function toJs(s: Snap): unknown {
  switch (s.t) {
    case "p":
      if (s.v === "True") return true;
      if (s.v === "False") return false;
      if (s.v === "None") return null;
      return Number.isNaN(Number(s.v)) ? s.v : Number(s.v);
    case "s":
    case "o":
      return s.v;
    case "list":
    case "tuple":
    case "set":
      return s.v.map(toJs);
    case "dict":
      return Object.fromEntries(s.v.map(([k, v]) => [String(toJs(k)), toJs(v)]));
  }
}

const canon = (x: unknown, unordered: boolean): unknown => {
  if (!Array.isArray(x)) return x;
  const items = x.map((i) => canon(i, unordered));
  return unordered ? items.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) : items;
};

/** true / false when the expected text is plain JSON we can compare; null when we cannot tell. */
export function matchesExpected(result: Snap | null, expected: string, unordered: boolean): boolean | null {
  if (!result) return null;
  let want: unknown;
  try {
    want = JSON.parse(expected);
  } catch {
    return null;
  }
  return JSON.stringify(canon(toJs(result), unordered)) === JSON.stringify(canon(want, unordered));
}
