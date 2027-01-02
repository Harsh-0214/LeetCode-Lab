"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AlgoAnim from "@/components/learn/AlgoAnim";
import Bit from "@/components/learn/Bit";
import { Bar, Flame, Ring } from "@/components/learn/bits";
import { SECTIONS, UNITS } from "@/lib/learn/curriculum";
import { LEVELS, beginnerResult } from "@/lib/learn/engine";
import { masteredCount, masteryOf, openProblem, openQuestion, problemsOf } from "@/lib/learn/mastery";
import { bossReady, currentUnit, dayOf, dueIds, finishTest, lessonKey, liveStreak, nextLesson, questsFor, rematchDay, rematches, unitStates, type Progress, type UnitState } from "@/lib/learn/progress";
import { QUESTIONS, questionsOf } from "@/data/interview";
import { today, updateProgress, useProgress } from "@/lib/learn/store";
import { TOPICS, topicsOf } from "@/lib/learn/topics";
import { allProblems } from "@/lib/guide";
import type { Section, Unit } from "@/lib/learn/types";

export default function Home({ signedIn }: { signedIn: boolean }) {
  const p = useProgress();
  if (!p) return <div className="grid min-h-[70dvh] place-items-center"><Bit mood="think" /></div>;
  return p.results.length ? <Path p={p} /> : <Welcome signedIn={signedIn} resume={!!p.test?.answers.length} />;
}

function Welcome({ signedIn, resume }: { signedIn: boolean; resume: boolean }) {
  const router = useRouter();
  const begin = () => {
    updateProgress((p) => finishTest(p, beginnerResult(new Date().toISOString()), today()).p);
    router.push(`/learn/${UNITS[0].id}/1`);
  };
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-10 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <Bit mood="happy" size={104} />
          <h1 className="text-balance text-5xl font-extrabold leading-[1.02] sm:text-7xl">Become an engineer, <span className="text-blue">a little every day.</span></h1>
          <p className="max-w-lg text-lg text-muted">Start from zero and follow one path, in order, from your first line of code to system design. Nothing is skipped. Ten minutes a day, with bosses to beat on the way.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={begin} className="chunk px-7 py-3.5 text-lg">Start at lesson 1</button>
            <Link href="/practice" className="chunk-ghost px-6 py-3.5 font-semibold">Just the LeetCode problems</Link>
          </div>
          <p className="text-sm text-muted">Curious where you stand? <Link href="/placement" className="font-semibold text-ink underline underline-offset-4">{resume ? "Carry on with the level test" : "Take the level test"}</Link>. It is optional and does not change the path.</p>
          {!signedIn && <p className="text-sm text-muted">Already started on another device? <Link href="/signin" className="font-semibold text-ink underline underline-offset-4">Sign in</Link> and it comes back.</p>}
        </div>
        <AlgoAnim name="window" />
      </section>
      <section aria-label="The path" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {SECTIONS.map((s, i) => (
          <div key={s.id} className="rise-in flex flex-col gap-1 rounded-2xl border border-line bg-panel p-5" style={{ "--i": i } as React.CSSProperties}>
            <span className="text-sm font-semibold" style={{ color: s.hue }}>{s.level}</span>
            <h2 className="text-xl font-bold">{s.title}</h2>
            <p className="text-sm text-muted">{s.blurb}</p>
            <p className="mt-auto pt-3 text-sm">{s.units.length} units</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function Path({ p }: { p: Progress }) {
  const states = unitStates(p);
  const cur = currentUnit(p);
  const step = cur ? nextLesson(p, cur.id) : 0;
  const due = dueIds(p, today()).length;
  const mastered = masteredCount(p);
  const todo = UNITS.find((u) => !masteryOf(p, u, states[u.id]).mastered);
  // What is missing in that unit decides where the button goes: problems or lessons first, unless a fight counts today.
  const step3 = todo && masteryOf(p, todo, states[todo.id]);
  const fight = !!todo && !step3!.kept && (step3!.applied || !p.bosses[todo.id] || rematchDay(p, todo.id)! <= today());
  const goal = !todo ? { href: "/practice", text: "Go to the problems" }
    : fight ? { href: `/learn/${todo.id}/boss`, text: `Fight ${todo.boss}` }
    : !step3!.applied && step3!.onLeetCode ? { href: `/problems/${openProblem(p, todo)}`, text: `Solve ${todo.title} problems` }
    : !step3!.applied && step3!.byTalking ? { href: `/interview/${openQuestion(p, todo)}`, text: `Explain ${todo.title}` }
    : { href: `/learn/${todo.id}/${Math.min(nextLesson(p, todo.id) + 1, todo.lessons.length)}`, text: `Practise ${todo.title}` };
  // The unit before this one, while its LeetCode questions are still waiting.
  const last = cur && UNITS[cur.index - 1];
  const owed = last && problemsOf(last).length ? masteryOf(p, last, states[last.id]) : undefined;
  const finished = Object.values(states).filter((s) => s === "done").length;
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-8">
        {cur ? (
          <section className="rise-in flex items-center gap-5 rounded-3xl border p-5 sm:p-7" style={{ borderColor: cur.section.hue, background: `color-mix(in srgb, ${cur.section.hue} 12%, var(--panel))` }}>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold" style={{ color: cur.section.hue }}>Up next in {cur.title}</p>
              <h1 className="mt-1 text-balance text-3xl font-extrabold sm:text-4xl">{step < cur.lessons.length ? cur.lessons[step].title : `Boss: ${cur.boss}`}</h1>
              <Link href={`/learn/${cur.id}/${step < cur.lessons.length ? step + 1 : "boss"}`} className="chunk mt-5 inline-block px-8 py-3 text-lg" style={{ "--c": cur.section.hue } as React.CSSProperties}>{step < cur.lessons.length ? "Continue" : "Fight"}</Link>
              {owed && !owed.applied && <p className="mt-4 text-sm text-muted">Still open from {last!.title}: <Link href={`/problems/${openProblem(p, last!)}`} className="font-semibold text-ink underline underline-offset-4">solve {owed.goal - owed.have} more on LeetCode</Link></p>}
            </div>
            <span className="hidden sm:block"><Bit mood="idle" size={120} /></span>
          </section>
        ) : (
          <section className="rise-in flex items-center gap-5 rounded-3xl border border-mark bg-markbg p-6">
            <div className="flex-1"><h1 className="text-balance text-4xl font-extrabold">{todo ? "You finished the path. Now master it." : "You are a master."}</h1><p className="mt-2 text-muted">{todo ? `${mastered} of ${UNITS.length} units mastered. Each one needs its boss, some real problems, and a rematch a week later. Next: ${todo.title}.` : "Every unit learned, used and still known. Keep it fresh with reviews."}</p><Link href={goal.href} className="chunk mt-5 inline-block px-7 py-3">{goal.text}</Link></div>
            <Bit mood="happy" size={110} />
          </section>
        )}
        <div className="lg:hidden"><Today p={p} due={due} /></div>
        {SECTIONS.map((s) => <SectionView key={s.id} s={s} p={p} states={states} curId={cur?.id} />)}
      </div>
      <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
        <div className="hidden lg:block"><Today p={p} due={due} /></div>
        <Link href="/profile" className="chunk-ghost flex items-center gap-4 p-4">
          <Ring value={finished / UNITS.length} size={54} hue="var(--mark)"><span className="text-xs font-bold">{Math.round((finished / UNITS.length) * 100)}%</span></Ring>
          <span><span className="block text-sm text-muted">Level</span><b className="text-lg">{LEVELS[p.results.at(-1)!.level].name}</b><span className="block text-sm text-muted">{mastered} of {UNITS.length} units mastered</span></span>
        </Link>
        <Link href="/practice" className="chunk-ghost p-4"><b className="block">All {allProblems.length} problems</b><span className="text-sm text-muted">Skip the lessons and just solve</span></Link>
        <Link href="/interview" className="chunk-ghost p-4"><b className="block">Interview questions</b><span className="text-sm text-muted">{Object.keys(p.talks).length} of {QUESTIONS.length} passed: APIs, scaling and more</span></Link>
        <Link href="/topics" className="chunk-ghost p-4"><b className="block">LeetCode topics</b><span className="text-sm text-muted">Where the path teaches each of the {TOPICS.length}</span></Link>
      </aside>
    </div>
  );
}

/** Daily goal, quests and reviews in one place. */
function Today({ p, due }: { p: Progress; due: number }) {
  const t = today();
  const d = dayOf(p, t);
  const streak = liveStreak(p, t);
  const again = rematches(p, t);
  return (
    <section aria-label="Today" className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center gap-4">
        <Ring value={d.xp / p.goal} size={58} hue="var(--ok)"><Flame lit={p.streak.last === t} size={24} /></Ring>
        <div><b className="block text-lg">{streak} day streak</b><span className="text-sm text-muted">{d.xp >= p.goal ? `Goal reached: ${d.xp} XP today` : `${d.xp} of ${p.goal} XP today`}</span>{p.streak.freezes > 0 && <span className="block text-xs text-muted">{p.streak.freezes} streak freeze{p.streak.freezes > 1 ? "s" : ""} ready</span>}</div>
      </div>
      <ul className="flex flex-col gap-3 border-t border-line pt-4">
        {questsFor(p, t).map((q) => {
          const have = Math.min(q.need, q.have(d)), done = d.paid.includes(q.id) || have >= q.need;
          return (
            <li key={q.id}>
              <div className="mb-1 flex justify-between gap-3 text-sm"><span className={done ? "text-ok" : ""}>{done && "✓ "}{q.text}</span><span className="shrink-0 tabular-nums text-muted">{done ? "+10 XP" : `${have}/${q.need}`}</span></div>
              <Bar value={have / q.need} hue={done ? "var(--ok)" : "var(--mark)"} label={q.text} className="h-2" />
            </li>
          );
        })}
      </ul>
      {due > 0 && <Link href="/review" className="chunk px-4 py-2.5 text-center" style={{ "--c": "var(--mark)" } as React.CSSProperties}>Review {due} card{due > 1 ? "s" : ""}</Link>}
      {again[0] && <Link href={`/learn/${again[0].id}/boss`} className="chunk-ghost px-4 py-2.5 text-center text-sm"><b className="block">Rematch: {again[0].boss}</b><span className="text-muted">Show you still know {again[0].title}{again.length > 1 ? ` (${again.length - 1} more waiting)` : ""}</span></Link>}
    </section>
  );
}

function SectionView({ s, p, states, curId }: { s: Section; p: Progress; states: Record<string, UnitState>; curId?: string }) {
  const ready = s.units.filter((u) => states[u.id] === "done").length;
  const all = ready === s.units.length;
  const here = s.units.some((u) => u.id === curId);
  const [open, setOpen] = useState(!all);
  return (
    <section aria-labelledby={`s-${s.id}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-end gap-4 border-b-2 pb-3 text-left" style={{ borderColor: here || all ? s.hue : "var(--line)" }}>
        <span className="min-w-0 flex-1">
          <span className="text-sm font-semibold" style={{ color: s.hue }}>{s.level}</span>
          <h2 id={`s-${s.id}`} className="text-2xl font-bold">{s.title}</h2>
          <span className="text-sm text-muted">{s.blurb}</span>
        </span>
        <span className="shrink-0 text-sm tabular-nums text-muted">{ready}/{s.units.length} <span aria-hidden className={`ml-1 inline-block w-4 text-center text-lg leading-none transition-transform ${open ? "rotate-90" : ""}`}>›</span></span>
      </button>
      {open && <div className="mt-4 flex flex-col gap-2">{s.units.map((u) => <UnitView key={u.id} u={u} p={p} state={states[u.id]} hue={s.hue} now={u.id === curId} />)}</div>}
    </section>
  );
}

const LABEL: Record<UnitState, string> = { done: "Boss beaten", open: "In progress", locked: "Locked" };

function UnitView({ u, p, state, hue, now }: { u: Unit; p: Progress; state: UnitState; hue: string; now: boolean }) {
  const [open, setOpen] = useState(now);
  const has = state === "done";
  const m = masteryOf(p, u, state);
  const badge = { done: "♛", open: "▶", locked: "" }[state];
  return (
    <div className={`rounded-2xl border ${open ? "border-line bg-panel" : "border-transparent"}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left hover:bg-panel2">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl text-lg font-bold" style={has || now ? { background: hue, color: "#0c0d12" } : { background: "var(--panel2)", color: "var(--muted)" }}>
          {badge || <svg width="16" height="18" viewBox="0 0 16 18"><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" /><rect x="1.5" y="8" width="13" height="9" rx="2.5" fill="currentColor" /></svg>}
        </span>
        <span className="min-w-0 flex-1"><b className={`block ${state === "locked" ? "text-muted" : ""}`}>{u.title}</b><span className="block truncate text-sm text-muted">{u.tagline}</span></span>
        <span className="flex shrink-0 flex-col items-end gap-1.5"><span className="hidden text-xs text-muted sm:block">{m.mastered ? "Mastered" : LABEL[state]}</span><span className="flex gap-1" role="img" aria-label={`${m.pips} of 3 steps to mastery`}>{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-4 rounded-full" style={{ background: i < m.pips ? hue : "var(--line)" }} />)}</span></span>
      </button>
      {open && <Trail u={u} p={p} state={state} hue={hue} now={now} />}
    </div>
  );
}

// The trail swings left and right. Values are pixels from the middle.
const SWING = [0, 62, 88, 40, -36, -84, -58];

function Trail({ u, p, state, hue, now }: { u: Unit; p: Progress; state: UnitState; hue: string; now: boolean }) {
  const next = nextLesson(p, u.id);
  const locked = state === "locked";
  const problems = problemsOf(u).sort((a, b) => Number(!!p.solved[a.number]) - Number(!!p.solved[b.number]));
  const talks = questionsOf(u.id);
  const m = masteryOf(p, u, state);
  const day = rematchDay(p, u.id);
  const ready = !!day && day <= today();
  const steps = [
    { ok: m.learned, text: "Beat the boss" },
    { ok: m.applied, text: m.onLeetCode ? `Solve ${m.goal} of the LeetCode problems below (${m.have}/${m.goal})` : m.byTalking ? `Pass ${m.goal === 1 ? "the interview question" : `${m.goal} of the interview questions`} below (${m.have}/${m.goal})` : `Finish every lesson (${m.have}/${m.goal})` },
    { ok: m.kept, text: m.kept || ready ? "Beat the boss again a week later" : day ? `Beat the boss again from ${new Date(day + "T12:00").toLocaleDateString("en", { month: "short", day: "numeric" })}` : "Beat the boss again a week after the first win" },
  ];
  const nodes: { key: string; href: string; label: string; kind: "lesson" | "boss" | "code" | "talk"; done: boolean; active: boolean; off: boolean }[] = [
    ...u.lessons.map((l, i) => ({ key: l.title, href: `/learn/${u.id}/${i + 1}`, label: l.title, kind: "lesson" as const, done: !!p.lessons[lessonKey(u.id, i)], active: now && i === next, off: locked || (state === "open" && i > next) })),
    { key: "boss", href: `/learn/${u.id}/boss`, label: u.boss, kind: "boss", done: state === "done", active: now && next === u.lessons.length, off: !bossReady(p, u.id) },
    ...(problems.length ? [{ key: "leetcode", href: `/problems/${openProblem(p, u)}`, label: `Solve ${m.goal} on LeetCode`, kind: "code" as const, done: m.applied, active: false, off: state !== "done" }] : []),
    ...(talks.length ? [{ key: "talk", href: `/interview/${openQuestion(p, u)}`, label: m.byTalking ? `Pass ${m.goal} in an interview` : "Explain it in an interview", kind: "talk" as const, done: talks.filter((q) => p.talks[q.id]).length >= Math.min(3, talks.length), active: false, off: state !== "done" }] : []),
  ];
  return (
    <div className="px-4 pb-6 pt-2">
      <ol className="flex flex-col items-center gap-5 py-4">
        {nodes.map((n, i) => {
          const face = (
            <span className={`relative grid place-items-center rounded-full font-bold ${n.kind === "boss" ? "size-[5.2rem] text-3xl" : "size-[4.4rem] text-2xl"} ${n.off ? "chunk-ghost text-muted" : n.done || n.active ? "chunk" : "chunk-ghost"}`} style={{ borderRadius: 999, ...(n.done || n.active ? { "--c": n.done ? hue : "var(--mark)" } : {}) } as React.CSSProperties}>
              {n.active && <span aria-hidden className="halo absolute inset-0 rounded-full border-4 border-mark" />}
              <span aria-hidden>{n.kind === "boss" ? "⚔" : n.kind === "code" && !n.done ? "</>" : n.kind === "talk" && !n.done ? "?" : n.done ? "✓" : i + 1}</span>
            </span>
          );
          const text = (
            <span className="mt-2.5 block max-w-40 text-center text-sm leading-tight"><b className={n.off ? "text-muted" : ""}>{n.label}</b><span className="block text-xs text-muted">{n.kind === "talk" ? (n.off ? "Opens after the boss" : `${talks.filter((q) => p.talks[q.id]).length} of ${talks.length} passed`) : n.kind === "code" ? (n.off ? "Opens after the boss" : `${m.have} of ${m.goal} solved`) : n.kind === "boss" ? (n.done ? (ready && !m.kept ? "Rematch ready" : "Beaten. Fight again?") : n.off ? "Finish the lessons first" : "Win to finish the unit") : n.done ? "Done. Play again?" : n.active ? "Start here" : ""}</span></span>
          );
          return (
            <li key={n.key} className="rise-in" style={{ "--i": i } as React.CSSProperties}>
              <div style={{ transform: `translateX(${SWING[i % SWING.length]}px)` }}>
                {n.off ? <div className="flex flex-col items-center opacity-60" aria-label={`${n.label}, locked`}>{face}{text}</div> : <Link href={n.href} className="flex flex-col items-center rounded-2xl">{face}{text}</Link>}
              </div>
            </li>
          );
        })}
      </ol>
      {!locked && (
        <div className="mt-2 border-t border-line pt-4">
          <h3 className="mb-2 font-bold">{m.mastered ? "You mastered this unit" : "Three steps to mastery"}</h3>
          <ol className="flex flex-col gap-1.5 text-sm">{steps.map((s, i) => <li key={i} className={`flex items-center gap-3 ${s.ok ? "" : "text-muted"}`}><span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold" style={s.ok ? { background: hue, color: "#0c0d12" } : { background: "var(--panel2)" }}>{s.ok ? "✓" : i + 1}</span>{s.text}{s.ok && <span className="sr-only">, done</span>}</li>)}</ol>
        </div>
      )}
      {talks.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="mb-2 font-bold">After this unit you can answer these</h3>
          <ul className="flex flex-col gap-2">{talks.map((q) => <li key={q.id}><Link href={`/interview/${q.id}`} className="chunk-ghost block px-4 py-2.5 text-sm">{p.talks[q.id] && <span className="text-ok">✓ </span>}{q.q}</Link></li>)}</ul>
        </div>
      )}
      {problems.length > 0 && (
        <div className="mt-2 border-t border-line pt-4">
          <div className="mb-2 flex items-baseline justify-between"><h3 className="font-bold">After this unit you can solve these</h3><Link href={`/chapters/${u.chapter}`} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Short chapter to read</Link></div>
          <ul aria-label="LeetCode topics" className="mb-3 flex flex-wrap gap-1.5">{topicsOf(u.id).map((x) => <li key={x.slug} className="rounded-full bg-panel2 px-2.5 py-1 text-xs text-muted">{x.name}</li>)}</ul>
          <ul className="grid gap-2 sm:grid-cols-2">
            {problems.map((q) => <li key={q.number}><Link href={`/problems/${q.number}`} className="chunk-ghost flex h-full items-center justify-between gap-3 px-4 py-2.5 text-sm"><span>{p.solved[q.number] && <span className="text-ok">✓ </span>}{q.title}</span><span className={{ Easy: "text-ok", Medium: "text-mark", Hard: "text-bad" }[q.difficulty]}>{q.difficulty}</span></Link></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
