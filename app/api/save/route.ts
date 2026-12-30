import { problemByNumber, repoPath } from "@/lib/guide";
import { GitHubError, getFile, putFile, solutionsRepo } from "@/lib/github";
import { upsertRow } from "@/lib/readme";
import { getSession } from "@/lib/session";
import { buildSolutionFile } from "@/lib/solution-file";

const json = (body: unknown, status = 200) => Response.json(body, { status });

// Saves one solution to the student's GitHub repo, then updates the README table.
export async function POST(request: Request) {
  // Only accept requests that come from this site (a simple CSRF guard).
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ error: "Bad origin" }, 403);
  }

  const session = await getSession();
  if (!session) return json({ error: "Sign in with GitHub first." }, 401);

  let body: { number?: number; code?: string };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const problem = typeof body.number === "number" ? problemByNumber.get(body.number) : undefined;
  if (!problem) return json({ error: "Unknown problem number." }, 400);
  const code = typeof body.code === "string" ? body.code : "";
  if (!code.trim()) return json({ error: "There is no code to save." }, 400);
  if (code.length > 100_000) return json({ error: "That file is too large." }, 413);

  const owner = process.env.SOLUTIONS_OWNER || session.login;
  const repo = solutionsRepo();
  const path = repoPath(problem);
  const today = new Date().toISOString().slice(0, 10);

  try {
    const existing = await getFile(session.token, owner, repo, path);
    const fileUrl = await putFile(
      session.token,
      owner,
      repo,
      path,
      buildSolutionFile(problem, code, today),
      `${existing ? "Update" : "Add"} ${problem.title} solution`,
      existing?.sha,
    );

    const readme = await getFile(session.token, owner, repo, "README.md");
    const updated = upsertRow(readme?.content ?? null, {
      number: problem.number,
      title: problem.title,
      path,
      difficulty: problem.difficulty,
      pattern: problem.chapterName,
      review: "Not reviewed",
    });
    await putFile(session.token, owner, repo, "README.md", updated, `Update README for ${problem.title}`, readme?.sha);

    return json({ ok: true, url: fileUrl, updated: Boolean(existing) });
  } catch (e) {
    if (e instanceof GitHubError) {
      const hint =
        e.status === 404
          ? ` Could not find the repo ${owner}/${repo}. Check SOLUTIONS_REPO, and that you approved access.`
          : "";
      return json({ error: e.message + hint }, 502);
    }
    return json({ error: "Something went wrong while saving." }, 500);
  }
}
