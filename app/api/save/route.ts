import { problemByNumber, repoPath } from "@/lib/guide";
import { failed, json, signedIn } from "@/lib/api";
import { getFile, putFile, solutionsRepo } from "@/lib/github";
import { upsertRow } from "@/lib/readme";
import { isOwner } from "@/lib/session";
import { writeCode } from "@/lib/site-store";
import { buildSolutionFile } from "@/lib/solution-file";

// Saves one solution: on the site, or for the owner in the solutions repo with a row in its README table.
export async function POST(request: Request) {
  const session = await signedIn(request);
  if (session instanceof Response) return session;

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

  if (!isOwner(session.login)) {
    try {
      const updated = await writeCode(session.id, problem.number, code);
      return json({ ok: true, message: updated ? "Updated in your account." : "Saved to your account." });
    } catch (e) {
      return failed(e);
    }
  }

  const owner = session.login;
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

    return json({ ok: true, url: fileUrl, message: existing ? "Updated in your GitHub repo." : "Saved to your GitHub repo." });
  } catch (e) {
    return failed(e);
  }
}
