"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QUESTIONS, coveredPoints, questionById } from "@/data/interview";
import Bit from "@/components/learn/Bit";
import ExerciseView, { type Draft } from "@/components/learn/Exercise";
import { Rich } from "@/components/learn/bits";
import { unitById } from "@/lib/learn/curriculum";
import { TALK_XP, finishTalk } from "@/lib/learn/progress";
import { shuffle } from "@/lib/learn/session";
import { play } from "@/lib/learn/sound";
import { getProgress, today, updateProgress, useProgress } from "@/lib/learn/store";

const MIN_WORDS = 15;
/** Words can be found by luck, so there are always at least this many follow-up questions. */
const MIN_FOLLOW_UPS = 2;

/** Write an answer, then prove the points that were not found in it. */
export default function InterviewQuestion({ id }: { id: string }) {
  const q = questionById.get(id)!;
  const p = useProgress();
  const top = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [stage, setStage] = useState<"write" | "follow" | "end">("write");
  const [none, setNone] = useState(false);
  const [asked, setAsked] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [draft, setDraft] = useState<Draft>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [paid, setPaid] = useState(false);

  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const covered = coveredPoints(q, text);
  const said = covered.filter(Boolean).length;
  const won = stage === "end" && asked.length > 0 && !missed.length;
  const next = QUESTIONS[(QUESTIONS.indexOf(q) + 1) % QUESTIONS.length];
  const unit = unitById.get(q.unit)!;

  useEffect(() => { if (stage !== "write") top.current?.scrollIntoView({ block: "start" }); }, [stage, at]);

  const handIn = () => {
    if (!said) return setNone(true);
    const gaps = q.points.map((_, i) => i).filter((i) => !covered[i]);
    const more = shuffle(q.points.map((_, i) => i).filter((i) => covered[i])).slice(0, Math.max(0, MIN_FOLLOW_UPS - gaps.length));
    setAsked([...gaps, ...more]);
    setStage("follow");
  };
  const go = () => {
    if (checked === null) { setChecked(draft!.ok); play(draft!.ok ? "right" : "wrong"); return; }
    const bad = checked ? missed : [...missed, asked[at]];
    setMissed(bad);
    setDraft(null);
    setChecked(null);
    if (at + 1 < asked.length) return setAt(at + 1);
    if (!bad.length) {
      setPaid(!getProgress().talks[q.id]);
      updateProgress((old) => finishTalk(old, q.id, today()));
      play("win");
    }
    setStage("end");
  };
  const again = () => { setText(""); setStage("write"); setNone(false); setAsked([]); setAt(0); setMissed([]); };

  return (
    <div ref={top} className="mx-auto flex max-w-3xl scroll-mt-20 flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <Link href="/interview" className="text-sm text-muted hover:text-ink">← All questions</Link>
        <p className="mt-4 text-sm text-muted">{q.topic} · {q.level}{p?.talks[q.id] && <span className="text-ok"> · ✓ Passed</span>}</p>
        <h1 className={`mt-1 text-balance font-extrabold ${stage === "write" ? "text-3xl sm:text-4xl" : "text-xl"}`}>{q.q}</h1>
      </div>

      {stage === "write" && (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-2"><span className="text-muted">Answer as you would say it out loud. Simple words are fine.</span>
            <textarea value={text} onChange={(e) => { setText(e.target.value); setNone(false); }} rows={9} maxLength={4000} className="w-full rounded-2xl border border-line bg-panel p-4 text-lg leading-relaxed outline-none focus:border-blue" />
          </label>
          {none && <p role="status" className="rounded-2xl bg-markbg px-4 py-3">No key point found yet. A good answer here has {q.points.length}. Name the important terms and say what they do, or read the model answer first.</p>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button onClick={() => setStage("end")} className="font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">I don&apos;t know this yet</button>
            <div className="flex items-center gap-4"><span className="text-sm tabular-nums text-muted">{words < MIN_WORDS ? `${words} of at least ${MIN_WORDS} words` : `${words} words`}</span><button disabled={words < MIN_WORDS} onClick={handIn} className="chunk px-7 py-3">Hand in</button></div>
          </div>
        </div>
      )}

      {stage === "follow" && (
        <div className="flex flex-col gap-4">
          <p className="rounded-2xl bg-panel2 px-4 py-3 text-sm">You covered {said} of {q.points.length} key points. {said < q.points.length ? "The follow-ups ask about the rest." : "Two quick follow-ups to be sure."}</p>
          <p className="text-sm text-muted">Follow-up {at + 1} of {asked.length}</p>
          <ExerciseView key={q.points[asked[at]].follow.id} ex={q.points[asked[at]].follow} onDraft={setDraft} checked={checked !== null} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" className="min-w-0 flex-1">{checked !== null && <><p className={`font-bold ${checked ? "text-ok" : "text-bad"}`}>{checked ? "Correct." : "Not quite."}</p><p><Rich text={q.points[asked[at]].say} /></p></>}</div>
            <button disabled={checked === null && !draft} onClick={go} className="chunk shrink-0 px-7 py-3" style={checked === null ? undefined : ({ "--c": checked ? "var(--ok)" : "var(--bad)" } as React.CSSProperties)}>{checked === null ? "Check" : "Continue"}</button>
          </div>
        </div>
      )}

      {stage === "end" && (
        <div className="flex flex-col gap-6">
          <div role="status" className={`flex items-center gap-5 rounded-3xl border p-5 ${won ? "border-ok bg-[#10251f]" : "border-line bg-panel"}`}>
            <Bit mood={won ? "happy" : "think"} size={80} />
            <div><p className="text-2xl font-bold">{won ? (said === q.points.length ? "Strong answer. You passed." : "You passed.") : asked.length ? "Not yet." : "Learn it first."}</p><p className="text-muted">{won ? `${said} of ${q.points.length} points in your own words, the rest in the follow-ups.${paid ? ` +${TALK_XP} XP` : ""}` : asked.length ? `You missed ${missed.length} follow-up${missed.length > 1 ? "s" : ""}. Read the model answer, then answer again from memory.` : "Read the model answer, then say it again in your own words."}</p></div>
          </div>
          <section aria-labelledby="model">
            <h2 id="model" className="text-xl font-bold">A good answer covers</h2>
            <ol className="mt-3 flex flex-col gap-3">
              {q.points.map((x, i) => <li key={i} className="flex gap-3"><span aria-hidden className={`w-5 shrink-0 text-center font-bold ${asked.length && missed.includes(i) ? "text-bad" : covered[i] ? "text-ok" : "text-muted"}`}>{asked.length && missed.includes(i) ? "✕" : covered[i] ? "✓" : "·"}</span><span className="text-lg leading-snug"><Rich text={x.say} /></span></li>)}
            </ol>
            {text.trim() && <p className="mt-3 text-sm text-muted">✓ means the point was found in your text. It looks for words, so it can miss a point you made in another way.</p>}
          </section>
          {text.trim() && <section aria-labelledby="yours"><h2 id="yours" className="text-xl font-bold">Your answer</h2><p className="mt-2 whitespace-pre-wrap break-words text-muted">{text}</p></section>}
          <div className="flex flex-wrap items-center gap-4">
            {won ? <Link href={`/interview/${next.id}`} className="chunk px-7 py-3">Next question</Link> : <button onClick={again} className="chunk px-7 py-3">Answer from memory</button>}
            {won && <button onClick={again} className="font-semibold text-muted hover:text-ink">Answer it again</button>}
            {!won && <span className="text-sm text-muted">Taught in {unit.title}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
