import Link from "next/link";
import { notFound } from "next/navigation";
import Workspace from "@/components/Workspace";
import { EXAMPLES } from "@/data/examples";
import { allProblems, leetcodeLink, problemByNumber, repoPath } from "@/lib/guide";
import { getSession } from "@/lib/session";
import { listSolved, solutionsRepo } from "@/lib/github";

export function generateStaticParams() {
  return allProblems.map((p) => ({ n: String(p.number) }));
}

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link href={`/chapters/${p.chapterId}`} className="text-sm text-zinc-500 underline-offset-2 hover:underline">
          ← Chapter {p.chapterNumber}: {p.chapterName}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          {p.number}. {p.title} <span className="text-base font-normal text-zinc-500">{p.difficulty}</span>
        </h1>
        <p className="max-w-3xl text-sm text-zinc-600 dark:text-zinc-400">{p.hint}</p>
        <p className="text-sm">
          <a href={leetcodeLink(p.title)} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Read the full problem on LeetCode
          </a>
          <span className="text-zinc-500"> · saves to {repoPath(p)}</span>
        </p>
      </div>
      <Workspace
        number={p.number}
        title={p.title}
        example={EXAMPLES[p.number] ?? null}
        signedIn={!!session}
        alreadySaved={alreadySaved}
      />
    </div>
  );
}
