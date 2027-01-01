import Link from "next/link";
import { notFound } from "next/navigation";
import Workspace from "@/components/Workspace";
import { EXAMPLES } from "@/data/examples";
import { STATEMENTS, UNORDERED } from "@/data/statements";
import { allProblems, chapterById, leetcodeLink, problemByNumber, repoPath } from "@/lib/guide";
import { getSession } from "@/lib/session";
import { listSolved, solutionsRepo } from "@/lib/github";

export function generateStaticParams() {
  return allProblems.map((p) => ({ n: String(p.number) }));
}

const diffColor = { Easy: "text-ok", Medium: "text-mark", Hard: "text-bad" } as const;

export default async function ProblemPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const p = problemByNumber.get(Number(n));
  if (!p) notFound();

  const session = await getSession();
  let alreadySaved = false;
  if (session) {
    try {
      alreadySaved = (await listSolved(session.token, process.env.SOLUTIONS_OWNER || session.login, solutionsRepo())).has(p.number);
    } catch {
      /* optional */
    }
  }
  const st = STATEMENTS[p.number];
  const ch = chapterById.get(p.chapterId)!;
  const at = ch.problems.findIndex((x) => x.number === p.number);
  const nextP = ch.problems[at + 1];
  const prevP = ch.problems[at - 1];
  const ladder = [
    { title: "Which pattern is this?", body: `This is a "${ch.name}" problem. Clues to look for:\n- ${ch.signals.slice(0, 3).join("\n- ")}` },
    { title: "The approach", body: p.hint },
    { title: "The full idea and a template", body: ch.idea, code: ch.templates[0]?.code },
  ];

  const description = (
    <div className="flex max-w-prose flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Link href={`/chapters/${p.chapterId}`} className="text-sm text-muted hover:text-ink">
          ← {p.chapterName}
        </Link>
        <h1 className="font-display text-3xl font-extrabold">{p.number}. {p.title}</h1>
        <p className="text-sm">
          <span className={`rounded-full bg-panel2 px-2.5 py-0.5 font-semibold ${diffColor[p.difficulty]}`}>{p.difficulty}</span>
          {p.premium && <span className="text-muted"> · LeetCode Premium</span>}
        </p>
      </div>

      {st ? (
        <>
          {st.text.map((t) => (
            <p key={t} className="leading-relaxed">{t}</p>
          ))}
          <div className="rounded-xl border border-line bg-panel2 p-4">
            <p className="mb-1 text-sm font-semibold">Example</p>
            <p className="font-mono text-[13px]"><span className="text-muted">Input: </span>{st.input}</p>
            <p className="font-mono text-[13px]"><span className="text-muted">Output: </span>{st.output}</p>
            {st.note && <p className="mt-1 text-sm text-muted">{st.note}</p>}
          </div>
        </>
      ) : (
        <p className="leading-relaxed">{p.hint}</p>
      )}

      <nav className="flex justify-between border-t border-line pt-3 text-sm">
        {prevP ? <Link href={`/problems/${prevP.number}`} className="hover:text-blue">← {prevP.title}</Link> : <span />}
        {nextP ? <Link href={`/problems/${nextP.number}`} className="hover:text-blue">Next: {nextP.title} →</Link> : <Link href={`/chapters/${p.chapterId}`} className="hover:text-blue">Back to the chapter →</Link>}
      </nav>
      <p className="text-sm text-muted">
        These are short summaries. The official statement, with every edge case and constraint, is on{" "}
        <a href={leetcodeLink(p.title)} target="_blank" rel="noreferrer" className="text-blue underline underline-offset-2">
          LeetCode
        </a>
        . Your solution saves to <code className="font-mono text-xs">{repoPath(p)}</code>.
      </p>
    </div>
  );

  return (
    <Workspace
      number={p.number}
      title={p.title}
      difficulty={p.difficulty}
      description={description}
      ladder={ladder}
      expected={st?.output ?? null}
      unordered={UNORDERED.has(p.number)}
      example={EXAMPLES[p.number] ?? null}
      signedIn={!!session}
      alreadySaved={alreadySaved}
    />
  );
}
