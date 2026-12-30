import type { Snap } from "@/lib/trace-types";
import { snapEqual } from "@/lib/trace-types";

// Draws one Python value. `prev` is the same variable one step earlier,
// so anything that changed can be highlighted.

const base = "inline-flex min-h-8 min-w-8 items-center justify-center rounded-md border px-2 font-mono text-[13px]";
const calm = "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900";
const hot = "border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-100";

type Simple = Extract<Snap, { t: "p" | "s" | "o" }>;
const isSimple = (s: Snap): s is Simple => s.t === "p" || s.t === "s" || s.t === "o";
const shown = (s: Simple) => (s.t === "s" ? JSON.stringify(s.v) : s.v);

export default function Value({ v, prev }: { v: Snap; prev?: Snap }) {
  const changed = prev === undefined || !snapEqual(v, prev);

  if (isSimple(v)) {
    return <span className={`${base} ${changed ? hot : calm}`}>{shown(v)}</span>;
  }

  if (v.t === "set") {
    const before = prev?.t === "set" ? prev.v.map((x) => JSON.stringify(x)) : [];
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-xs text-zinc-500">{"{"}</span>
        {v.v.map((item, i) => (
          <span key={i} className={`${base} ${before.includes(JSON.stringify(item)) ? calm : hot}`}>
            {isSimple(item) ? shown(item) : "…"}
          </span>
        ))}
        {v.v.length === 0 && <span className="font-mono text-xs text-zinc-500">empty set</span>}
        {v.more > 0 && <span className="text-xs text-zinc-500">+{v.more} more</span>}
        <span className="font-mono text-xs text-zinc-500">{"}"}</span>
      </div>
    );
  }

  if (v.t === "dict") {
    const before = prev?.t === "dict" ? prev.v : [];
    return (
      <div className="flex flex-col gap-1">
        {v.v.map(([k, val], i) => {
          const old = before.find(([pk]) => snapEqual(pk, k));
          return (
            <div key={i} className="flex items-start gap-2">
              <span className={`${base} ${old ? calm : hot}`}>{isSimple(k) ? shown(k) : <Value v={k} prev={k} />}</span>
              <span className="pt-1.5 text-zinc-400">→</span>
              <Value v={val} prev={old ? old[1] : undefined} />
            </div>
          );
        })}
        {v.v.length === 0 && <span className="font-mono text-xs text-zinc-500">empty dict</span>}
        {v.more > 0 && <span className="text-xs text-zinc-500">+{v.more} more</span>}
      </div>
    );
  }

  // list or tuple
  const before = prev && (prev.t === "list" || prev.t === "tuple") ? prev.v : [];
  const open = v.t === "tuple" ? "(" : "[";
  const close = v.t === "tuple" ? ")" : "]";
  if (v.v.length === 0) {
    return <span className={`${base} ${changed ? hot : calm} text-zinc-500`}>{open}{close}</span>;
  }
  if (v.v.every(isSimple)) {
    return (
      <div className="flex flex-wrap items-start gap-1.5">
        {v.v.map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <span className={`${base} ${before[i] && snapEqual(before[i], item) ? calm : hot}`}>{shown(item)}</span>
            <span className="font-mono text-[10px] text-zinc-400">{i}</span>
          </div>
        ))}
        {v.more > 0 && <span className="pt-1.5 text-xs text-zinc-500">+{v.more} more</span>}
      </div>
    );
  }
  // list of lists / dicts: one row per item
  return (
    <div className="flex flex-col gap-1.5">
      {v.v.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="w-6 shrink-0 pt-1.5 text-right font-mono text-[10px] text-zinc-400">{i}</span>
          <Value v={item} prev={before[i]} />
        </div>
      ))}
      {v.more > 0 && <span className="text-xs text-zinc-500">+{v.more} more rows</span>}
    </div>
  );
}
