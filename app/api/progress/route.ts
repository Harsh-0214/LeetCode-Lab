import { failed, json, signedIn } from "@/lib/api";
import { getFile, solutionsRepo } from "@/lib/github";
import { parseProgress } from "@/lib/learn/progress";
import { isOwner, type Session } from "@/lib/session";
import { readProgress, writeProgress } from "@/lib/site-store";

/** The owner's backups used to be a file in the solutions repo. It is copied to the site the first time. */
async function oldBackup(s: Session) {
  if (!isOwner(s.login)) return null;
  const file = await getFile(s.token, s.login, solutionsRepo(), "leetcode-lab-progress.json");
  if (file) await writeProgress(s.id, file.content);
  return file?.content ?? null;
}

/** The learning progress saved for the signed-in person, or null. */
export async function GET(request: Request) {
  const s = await signedIn(request);
  if (s instanceof Response) return s;
  try {
    const text = (await readProgress(s.id)) ?? (await oldBackup(s));
    return json({ progress: text ? JSON.parse(text) : null });
  } catch (e) {
    return failed(e);
  }
}

export async function PUT(request: Request) {
  const s = await signedIn(request);
  if (s instanceof Response) return s;
  const text = await request.text();
  if (text.length > 800_000) return json({ error: "That progress is too large to save." }, 413);
  let progress;
  try {
    progress = parseProgress(JSON.parse(text));
  } catch {
    progress = null;
  }
  if (!progress) return json({ error: "Invalid progress data." }, 400);
  try {
    await writeProgress(s.id, JSON.stringify(progress));
    return json({ ok: true });
  } catch (e) {
    return failed(e);
  }
}
