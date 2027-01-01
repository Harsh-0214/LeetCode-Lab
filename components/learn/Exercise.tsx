"use client";

import { useEffect, useMemo, useState } from "react";
import { Code, CodeLine, Rich } from "@/components/learn/bits";
import { highlightLines } from "@/lib/highlight";
import { shuffle } from "@/lib/learn/session";
import { play } from "@/lib/learn/sound";
import type { Bug, Choice, Exercise, Fill, Match, Order, Output } from "@/lib/learn/types";

/** What the learner has answered so far. null means: not ready to check. */
export type Draft = { ok: boolean } | null;
type Props<T> = { ex: T; onDraft: (d: Draft) => void; checked: boolean; hideResult?: boolean };

/** Shows any quick question. Cards and coding tasks have their own screens. */
export default function ExerciseView(p: Props<Exclude<Exercise, { kind: "teach" | "code" }>>) {
  const { ex } = p;
  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-balance text-2xl font-bold leading-snug sm:text-[1.7rem]"><Rich text={ex.q} /></h2>
      {ex.kind === "choice" && <ChoiceView {...p} ex={ex} />}
      {ex.kind === "output" && <OutputView {...p} ex={ex} />}
      {ex.kind === "fill" && <FillView {...p} ex={ex} />}
      {ex.kind === "order" && <OrderView {...p} ex={ex} />}
      {ex.kind === "match" && <MatchView {...p} ex={ex} />}
      {ex.kind === "bug" && <BugView {...p} ex={ex} />}
    </div>
  );
}

const typing = () => ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName ?? "");

function ChoiceView({ ex, onDraft, checked, hideResult }: Props<Choice>) {
  const [options] = useState(() => shuffle(ex.options));
  const [picked, setPicked] = useState<string | null>(null);
  const choose = (o: string) => {
    if (checked) return;
    setPicked(o);
    onDraft({ ok: o === ex.options[0] });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const o = options[Number(e.key) - 1];
      if (o && !e.metaKey && !e.ctrlKey && !e.altKey && !typing()) choose(o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <>
      {ex.code && <Code code={ex.code} />}
      <div role="radiogroup" aria-label="Answers" className="grid gap-3">
        {options.map((o, i) => {
          const right = checked && !hideResult && o === ex.options[0];
          const wrong = checked && !hideResult && o === picked && !right;
          return (
            <button key={o} role="radio" aria-checked={picked === o} disabled={checked} onClick={() => { play("tap"); choose(o); }} className={`chunk-ghost flex items-center gap-3 px-4 py-3.5 text-left ${right ? "is-right" : wrong ? "is-wrong shake" : picked === o ? "is-picked" : ""}`}>
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md border border-line text-xs font-bold text-muted">{right ? "✓" : wrong ? "✕" : i + 1}</span>
              <span className="min-w-0 break-words"><Rich text={o} /></span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Spaces and quote style do not matter: ['a','b'] equals ["a", "b"]. */
const plain = (s: string) => s.replace(/\s+/g, "").replace(/"/g, "'");

function OutputView({ ex, onDraft, checked, hideResult }: Props<Output>) {
  const [text, setText] = useState("");
  return (
    <>
      <Code code={ex.code} />
      <label className="flex flex-col gap-2">
        <span className="text-sm text-muted">Type what appears on the screen</span>
        <input
          value={text} autoFocus disabled={checked} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          onChange={(e) => { setText(e.target.value); onDraft(e.target.value.trim() ? { ok: plain(e.target.value) === plain(ex.answer) } : null); }}
          className={`rounded-xl border-[1.5px] border-line bg-[#1e1e1e] px-4 py-3 font-mono text-lg outline-none focus:border-blue ${checked && !hideResult ? (plain(text) === plain(ex.answer) ? "is-right" : "is-wrong shake") : ""}`}
        />
      </label>
    </>
  );
}

function FillView({ ex, onDraft, checked }: Props<Fill>) {
  const [bank] = useState(() => shuffle([...ex.answers, ...ex.extra]));
  const [slots, setSlots] = useState<(number | null)[]>(() => ex.answers.map(() => null));
  const ok = (s: (number | null)[]) => s.every((b, i) => b !== null && bank[b] === ex.answers[i]);
  const put = (s: (number | null)[]) => { play("tap"); setSlots(s); onDraft(s.includes(null) ? null : { ok: ok(s) }); };
  // With one blank, tapping another word swaps it. With more, the next empty blank is filled.
  const add = (b: number) => { const at = slots.length === 1 ? 0 : slots.indexOf(null); if (at >= 0) put(slots.map((x, i) => (i === at ? b : x))); };
  const lines = ex.code.split("\n");
  /** How many blanks come before line n. */
  const before = (n: number) => lines.slice(0, n).join("\n").split("___").length - 1;
  return (
    <>
      <Code code="">
        {lines.map((line, n) => (
          <div key={n} className="whitespace-pre px-4">
            {line.split("___").map((seg, k) => {
              const at = before(n) + k - 1;
              return (
                <span key={k}>
                  {k > 0 && (
                    <button disabled={checked || slots[at] === null} onClick={() => put(slots.map((x, i) => (i === at ? null : x)))} aria-label={slots[at] === null ? `Blank ${at + 1}, empty` : `Blank ${at + 1}: ${bank[slots[at]!]}. Remove`} className={`mx-0.5 inline-block min-w-14 rounded-md border-[1.5px] px-2 align-baseline font-bold leading-5 ${slots[at] === null ? "border-dashed border-muted" : checked ? (bank[slots[at]!] === ex.answers[at] ? "is-right" : "is-wrong") : "pop-in border-blue bg-[#2a2746]"}`}>{slots[at] === null ? " " : bank[slots[at]!]}</button>
                  )}
                  {(highlightLines(seg)[0] ?? []).map((t, j) => <span key={j} style={{ color: t.color }}>{t.text}</span>)}
                </span>
              );
            })}
            {line === "" && " "}
          </div>
        ))}
      </Code>
      <div className="flex flex-wrap justify-center gap-3" aria-label="Words to choose from">
        {bank.map((w, b) => <button key={b} disabled={checked || slots.includes(b)} onClick={() => add(b)} className={`chunk-ghost min-w-14 px-4 py-2.5 font-mono font-bold transition-opacity ${slots.includes(b) ? "opacity-25" : ""}`}>{w}</button>)}
      </div>
    </>
  );
}

function OrderView({ ex, onDraft, checked }: Props<Order>) {
  const [bank] = useState(() => { const s = shuffle(ex.lines); return s.join() === ex.lines.join() ? [...s.slice(1), s[0]] : s; });
  const [chosen, setChosen] = useState<string[]>([]);
  const isCode = ex.lines.some((l) => /[=(:]/.test(l));
  const set = (c: string[]) => { play("tap"); setChosen(c); onDraft(c.length === ex.lines.length ? { ok: c.every((l, i) => l === ex.lines[i]) } : null); };
  const show = (l: string) => (isCode ? (highlightLines(l)[0] ?? []).map((t, j) => <span key={j} style={{ color: t.color }}>{t.text}</span>) : l);
  const font = isCode ? "font-mono text-[13px] whitespace-pre" : "";
  return (
    <>
      <ol className="flex min-h-24 flex-col gap-1.5 rounded-xl border border-dashed border-line bg-panel/60 p-3" aria-label="Your order">
        {chosen.length === 0 && <li className="m-auto text-sm text-muted">Tap the {isCode ? "lines" : "steps"} below in the right order</li>}
        {chosen.map((l, i) => (
          <li key={l} className="pop-in">
            <button disabled={checked} onClick={() => set(chosen.filter((x) => x !== l))} aria-label={`${i + 1}: ${l}. Remove`} className={`flex w-full items-center gap-3 overflow-x-auto rounded-lg border-[1.5px] border-line bg-panel px-3 py-2 text-left ${checked ? (l === ex.lines[i] ? "is-right" : "is-wrong") : ""}`}>
              <span aria-hidden className="w-4 shrink-0 text-xs text-muted">{checked ? (l === ex.lines[i] ? "✓" : "✕") : i + 1}</span><span className={font}>{show(l)}</span>
            </button>
          </li>
        ))}
      </ol>
      {!checked && (
        <div className="flex flex-col gap-2" aria-label="Pieces left">
          {bank.filter((l) => !chosen.includes(l)).map((l) => <button key={l} onClick={() => set([...chosen, l])} className={`chunk-ghost overflow-x-auto px-4 py-2.5 text-left ${font}`}>{show(isCode ? l.trimStart() : l)}</button>)}
        </div>
      )}
    </>
  );
}

function MatchView({ ex, onDraft, checked }: Props<Match>) {
  const [left] = useState(() => shuffle(ex.pairs.map((p) => p[0])));
  const [right] = useState(() => shuffle(ex.pairs.map((p) => p[1])));
  const [sel, setSel] = useState<{ side: 0 | 1; v: string } | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [miss, setMiss] = useState<{ a: string; b: string; n: number } | null>(null);
  const partner = useMemo(() => new Map(ex.pairs), [ex]);
  const tap = (side: 0 | 1, v: string) => {
    if (!sel || sel.side === side) { play("tap"); return setSel(sel?.v === v ? null : { side, v }); }
    const a = side === 0 ? v : sel.v, b = side === 0 ? sel.v : v;
    setSel(null);
    if (partner.get(a) === b) {
      const d = [...done, a];
      play("right", d.length);
      setDone(d);
      if (d.length === ex.pairs.length) onDraft({ ok: !miss });
    } else {
      play("wrong");
      setMiss({ a, b, n: (miss?.n ?? 0) + 1 });
    }
  };
  const col = (side: 0 | 1, list: string[]) => (
    <div className="flex min-w-0 flex-col gap-3">
      {list.map((v) => {
        const isDone = done.some((a) => (side === 0 ? a : partner.get(a)) === v);
        const bad = miss && (side === 0 ? miss.a : miss.b) === v && !sel && !isDone;
        return <button key={bad ? v + miss.n : v} disabled={isDone || checked} aria-pressed={sel?.side === side && sel.v === v} onClick={() => tap(side, v)} className={`chunk-ghost min-h-14 break-words px-3 py-2.5 ${side === 0 ? "font-mono text-sm font-bold" : ""} ${isDone ? "is-right opacity-60" : bad ? "is-wrong shake" : sel?.side === side && sel.v === v ? "is-picked" : ""}`}>{isDone && <span aria-hidden>✓ </span>}{v}</button>;
      })}
    </div>
  );
  return <div className="grid grid-cols-2 gap-3">{col(0, left)}{col(1, right)}</div>;
}

function BugView({ ex, onDraft, checked, hideResult }: Props<Bug>) {
  const [line, setLine] = useState(0);
  return (
    <>
      <p className="-mt-2 text-sm text-muted">Tap the line.</p>
      <Code code="">
        {highlightLines(ex.code).map((l, i) => {
          const n = i + 1, right = checked && !hideResult && n === ex.line, wrong = checked && !hideResult && n === line && !right;
          return (
            <button key={n} disabled={checked} aria-pressed={line === n} aria-label={`Line ${n}: ${l.map((t) => t.text).join("")}`} onClick={() => { play("tap"); setLine(n); onDraft({ ok: n === ex.line }); }} className={`flex w-full min-w-max items-center border-l-4 py-0.5 text-left ${right ? "border-ok bg-ok/15" : wrong ? "border-bad bg-bad/15" : line === n ? "border-blue bg-blue/20" : "border-transparent hover:bg-white/5"}`}>
              <span aria-hidden className="w-9 shrink-0 text-right text-xs text-[#858585]">{right ? "✓" : wrong ? "✕" : n}</span><CodeLine line={l} />
            </button>
          );
        })}
      </Code>
    </>
  );
}

/** The right answer in words, for the feedback panel. */
export function answerText(ex: Exercise): { text: string; code?: boolean } | null {
  switch (ex.kind) {
    case "choice": return { text: ex.options[0] };
    case "output": return { text: ex.answer, code: true };
    case "fill": return { text: ex.answers.join(", "), code: true };
    case "order": return { text: ex.lines.join("\n"), code: true };
    case "bug": return { text: `Line ${ex.line}: ${ex.code.split("\n")[ex.line - 1].trim()}`, code: true };
    default: return null;
  }
}
