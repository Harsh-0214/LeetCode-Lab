"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { INTERVIEW_TOPICS, QUESTIONS } from "@/data/interview";
import { Bar } from "@/components/learn/bits";
import { unitById } from "@/lib/learn/curriculum";
import { unitStates } from "@/lib/learn/progress";
import { shuffle } from "@/lib/learn/session";
import { useProgress } from "@/lib/learn/store";

/** All interview questions by topic. */
export default function Interview() {
  const p = useProgress();
  const router = useRouter();
  const passed = (id: string) => !!p?.talks[id];
  const count = QUESTIONS.filter((q) => passed(q.id)).length;
  const askMe = () => {
    const open = QUESTIONS.filter((q) => !passed(q.id));
    const states = p ? unitStates(p) : {};
    // Questions from finished units first. When there are none, any open one will do.
    const learned = open.filter((q) => states[q.unit] === "done");
    router.push(`/interview/${shuffle(learned.length ? learned : open.length ? open : QUESTIONS)[0].id}`);
  };
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-balance text-4xl font-extrabold sm:text-5xl">Explain it like an engineer</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">Answer in your own words. Then you get follow-up questions, as in a real interview. Get them right to pass.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button onClick={askMe} className="chunk px-8 py-3 text-lg">Ask me one</button>
          <div className="flex min-w-52 flex-1 items-center gap-3"><Bar value={count / QUESTIONS.length} label="Questions passed" className="h-2 flex-1" /><span className="text-sm tabular-nums text-muted">{count} of {QUESTIONS.length} passed</span></div>
        </div>
      </header>
      {INTERVIEW_TOPICS.map((t) => (
        <section key={t} aria-labelledby={`i-${t}`}>
          <h2 id={`i-${t}`} className="border-b-2 border-line pb-2 text-2xl font-bold">{t}</h2>
          <ul>
            {QUESTIONS.filter((q) => q.topic === t).map((q) => (
              <li key={q.id} className="border-b border-line">
                <Link href={`/interview/${q.id}`} className="flex items-start gap-4 rounded-lg px-2 py-3.5 hover:bg-panel2">
                  <span aria-hidden className={`w-4 text-center ${passed(q.id) ? "text-ok" : "text-muted"}`}>{passed(q.id) ? "✓" : "○"}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{q.q}</span><span className="text-sm text-muted">{q.level} · taught in {unitById.get(q.unit)!.title}</span></span>
                  {passed(q.id) && <span className="sr-only">Passed</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
