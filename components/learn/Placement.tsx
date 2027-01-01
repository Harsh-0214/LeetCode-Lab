"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BANK } from "@/data/learn/bank";
import Bit from "@/components/learn/Bit";
import { Ask, Bar, Code, Confetti, Rich } from "@/components/learn/bits";
import CodeTask from "@/components/learn/CodeTask";
import ExerciseView, { answerText, type Draft } from "@/components/learn/Exercise";
import { Rewards, Shell } from "@/components/learn/Player";
import { Radar, ScoreCard, SkillBars } from "@/components/learn/ResultView";
import { CODE_TASKS, LEVELS, PER_SKILL, SKILLS, TEST_LENGTH, beginnerResult, grade, guessRate, nextItem, skillName, type Answer, type Result } from "@/lib/learn/engine";
import { currentUnit, finishTest, unitStates, type Reward } from "@/lib/learn/progress";
import { play } from "@/lib/learn/sound";
import { getProgress, setProgress, today, updateProgress, useProgress } from "@/lib/learn/store";

const STARTS = [
  { at: 0.8, text: "I am new to this", sub: "A little code, or none yet" },
  { at: 1.8, text: "I know the basics", sub: "Loops, functions, lists" },
  { at: 2.8, text: "I solve LeetCode problems", sub: "Easy ones, and some mediums" },
  { at: 3.8, text: "I do this for a living", sub: "Or I am close to it" },
];
const QUICK = PER_SKILL * SKILLS.length;

export default function Placement() {
  const p = useProgress();
  const router = useRouter();
  const [go, setGo] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState<{ result: Result; reward: Reward; answers: Answer[] } | null>(null);
  const [thinking, setThinking] = useState(false);

  const test = p?.test ?? null;
  const item = useMemo(() => (test ? nextItem(BANK, test.answers, test.start, new Set(p?.seen)) : null), [test, p?.seen]);

  const answer = useCallback((ok: boolean) => {
    if (!test || !item) return;
    const answers = [...test.answers, { id: item.ex.id, skill: item.skill, b: item.b, c: guessRate(item), ok }];
    play("tap");
    if (answers.length < TEST_LENGTH) return updateProgress((x) => ({ ...x, test: { ...test, answers } }));
    const result = grade(answers, new Date().toISOString());
    const r = finishTest({ ...getProgress(), test: { ...test, answers } }, result, today());
    setDone({ result, reward: r.reward, answers });
    setThinking(true);
    setProgress(r.p);
  }, [test, item]);

  useEffect(() => {
    if (!thinking) return;
    const t = setTimeout(() => { setThinking(false); play("win"); }, 2200);
    return () => clearTimeout(t);
  }, [thinking]);

  if (!p) return <Shell><div className="m-auto"><Bit mood="think" /></div></Shell>;

  if (thinking) return <Shell><div className="m-auto flex flex-col items-center gap-5 px-6 text-center" role="status"><Bit mood="think" size={130} /><h1 className="text-3xl font-extrabold">Working out your level</h1><p className="text-muted">{TEST_LENGTH} answers, six skills.</p></div></Shell>;

  if (done) return <Done {...done} first={p.results.length === 1} />;

  const begin = (start: number) => { updateProgress((x) => ({ ...x, test: { answers: [], start } })); setGo(true); };
  const fromZero = () => {
    const r = finishTest(getProgress(), beginnerResult(new Date().toISOString()), today());
    setProgress(r.p);
    router.push("/");
  };

  if (!go || !test || !item) {
    const again = p.results.length > 0;
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-7 px-4 py-10">
        <div className="flex items-center gap-5"><Bit mood="happy" size={104} /><h1 className="text-balance text-4xl font-extrabold leading-tight sm:text-5xl">{again ? "Promotion test" : "First, let's see what you know"}</h1></div>
        <p className="text-lg text-muted">
          {again ? `You are at ${LEVELS[p.results.at(-1)!.level].name}. This is the same kind of test, with mostly new questions. Your path updates with the result.` : "The test adapts to you. Right answers bring harder questions, wrong ones bring easier ones, so expect to miss some. Nobody gets everything."}
        </p>
        <ul className="grid gap-3 sm:grid-cols-3">
          {[[`${QUICK} questions`, "Five for each of six skills"], [`${CODE_TASKS} coding tasks`, "Real Python, run in your browser"], ["About 25 minutes", "Stop any time, it is saved"]].map(([a, b], i) => <li key={a} className="rise-in rounded-2xl border border-line bg-panel p-4" style={{ "--i": i } as React.CSSProperties}><b className="block">{a}</b><span className="text-sm text-muted">{b}</span></li>)}
        </ul>
        {test && test.answers.length > 0 ? (
          <div className="flex flex-col gap-3">
            <button onClick={() => setGo(true)} className="chunk px-6 py-3.5 text-lg">Carry on at question {test.answers.length + 1} of {TEST_LENGTH}</button>
            <button onClick={() => updateProgress((x) => ({ ...x, test: null }))} className="font-semibold text-muted hover:text-ink">Start over</button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold">Where are you today?</h2>
            <p className="-mt-2 text-sm text-muted">This only picks your first questions. It does not change your score.</p>
            <div className="grid gap-3 sm:grid-cols-2">{STARTS.map((s) => <button key={s.at} onClick={() => begin(s.at)} className="chunk-ghost px-5 py-4 text-left"><b className="block text-lg">{s.text}</b><span className="text-sm text-muted">{s.sub}</span></button>)}</div>
            {!again && <button onClick={fromZero} className="mt-1 self-center rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink">Skip the test and start from zero</button>}
          </div>
        )}
      </div>
    );
  }

  const n = test.answers.length;
  return (
    <Shell>
      <header data-own-enter className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 py-4">
        <button onClick={() => setLeaving(true)} aria-label="Leave the test" className="grid size-10 shrink-0 place-items-center rounded-lg text-xl text-muted hover:bg-panel2 hover:text-ink">✕</button>
        <Bar value={n / TEST_LENGTH} label="Test progress" className="h-4 flex-1" />
        <span className="text-sm tabular-nums text-muted">{n + 1} / {TEST_LENGTH}</span>
      </header>
      <Question key={item.ex.id} item={item} onAnswer={answer} />
      {leaving && <Ask title="Take a break?" body="Your answers are saved. You can carry on from this question later." yes="Leave" no="Keep going" onYes={() => router.push("/")} onNo={() => setLeaving(false)} />}
    </Shell>
  );
}

function Question({ item, onAnswer }: { item: (typeof BANK)[number]; onAnswer: (ok: boolean) => void }) {
  const [draft, setDraft] = useState<Draft>(null);
  const ex = item.ex;
  useEffect(() => {
    if (ex.kind === "code") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" && !e.repeat && draft && !(e.target as HTMLElement).closest?.("[data-own-enter]") && !document.querySelector("dialog[open]")) { e.preventDefault(); onAnswer(draft.ok); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft, ex.kind, onAnswer]);
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="slide-in mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center gap-4 px-4 py-6">
          <p className="text-sm font-semibold text-blue">{ex.kind === "code" ? "Coding task" : skillName(item.skill)}</p>
          {ex.kind === "code" ? <CodeTask ex={ex} exam onDone={onAnswer} /> : <ExerciseView ex={ex} onDraft={setDraft} checked={false} hideResult />}
        </div>
      </div>
      {ex.kind !== "code" && (
        <footer className="border-t border-line">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-4 py-4">
            <button data-own-enter onClick={() => onAnswer(false)} title="Better than a guess: it gives you a path that fits" className="chunk-ghost px-4 py-3 font-semibold">I don&apos;t know yet</button>
            <button disabled={!draft} onClick={() => onAnswer(draft!.ok)} className="chunk min-w-32 px-8 py-3 text-lg">Next</button>
          </div>
        </footer>
      )}
    </>
  );
}

function Done({ result, reward, answers, first }: { result: Result; reward: Reward; answers: Answer[]; first: boolean }) {
  const p = useProgress()!;
  const missed = answers.filter((a) => !a.ok).map((a) => BANK.find((b) => b.ex.id === a.id)!);
  const states = unitStates(p);
  const skipped = Object.values(states).filter((s) => s === "skipped").length;
  const start = currentUnit(p);
  const last = p.results.at(-2);
  const before = last && last.skills.syntax.total > 0 ? last : undefined; // a skipped test is not a result to compare with
  const sorted = [...SKILLS].sort((a, b) => result.skills[b.id].theta - result.skills[a.id].theta);
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-10">
      <Confetti count={110} />
      <div className="flex items-center gap-4"><Bit mood="happy" size={84} /><h1 className="text-balance text-3xl font-extrabold sm:text-4xl">{first || !before ? "Here is where you stand" : result.level > before.level ? "You have been promoted!" : "Your new result"}</h1></div>
      <ScoreCard r={result} />
      <div className="grid items-center gap-6 rounded-3xl border border-line bg-panel p-5 sm:p-7 md:grid-cols-2"><div className="grid place-items-center"><Radar r={result} before={before} /></div><SkillBars r={result} /></div>
      <div className="flex flex-col gap-5 rounded-3xl border border-line bg-panel p-5 sm:p-7">
        <h2 className="text-2xl font-bold">Your plan</h2>
        <ul className="flex flex-col gap-2 text-[17px]">
          <li>Strongest: <b>{skillName(sorted[0].id)}</b>. Needs the most work: <b>{skillName(sorted.at(-1)!.id)}</b>.</li>
          {skipped > 0 && <li>You tested out of <b>{skipped} units</b>. They stay open if you want to go over them.</li>}
          {start && <li>You start at <b>{start.title}</b>, in {start.section.title}.</li>}
        </ul>
        <GoalPicker />
        <Link href="/" className="chunk px-6 py-3.5 text-center text-lg">Go to my path</Link>
      </div>
      <Rewards reward={reward} />
      {missed.length > 0 && (
        <details className="rounded-3xl border border-line bg-panel p-5 sm:p-7">
          <summary className="cursor-pointer text-xl font-bold">Go over the {missed.length} you missed</summary>
          <ol className="mt-5 flex flex-col gap-7">
            {missed.map(({ ex, skill }) => {
              const a = answerText(ex);
              return (
                <li key={ex.id} className="flex flex-col gap-2">
                  <p className="text-sm text-muted">{skillName(skill)}</p>
                  <p className="font-semibold"><Rich text={ex.kind === "code" ? `${ex.title}. ${ex.q}` : ex.q} /></p>
                  {"code" in ex && ex.code && <Code code={ex.code} />}
                  {ex.kind === "code" ? <Code code={ex.solution} /> : <><p className="text-ok">Answer: {a?.code ? <code className="font-mono">{a.text}</code> : a && <Rich text={a.text} />}</p><p className="text-muted"><Rich text={ex.why} /></p></>}
                </li>
              );
            })}
          </ol>
        </details>
      )}
    </div>
  );
}

const GOALS = [[15, "Easy", "about 5 min"], [30, "Steady", "about 10 min"], [60, "Serious", "about 20 min"]] as const;
export function GoalPicker() {
  const p = useProgress();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">Daily goal</legend>
      <div className="grid grid-cols-3 gap-3">
        {GOALS.map(([xp, name, time]) => <button key={xp} aria-pressed={p?.goal === xp} onClick={() => { updateProgress((x) => ({ ...x, goal: xp })); play("tap"); }} className={`chunk-ghost px-2 py-3 ${p?.goal === xp ? "is-picked" : ""}`}><b className="block">{name}</b><span className="text-xs text-muted">{xp} XP, {time}</span></button>)}
      </div>
    </fieldset>
  );
}
