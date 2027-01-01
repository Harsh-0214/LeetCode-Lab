// What people save on the site itself: a small Redis database, reached over HTTPS.
// Everything is filed under the GitHub user id, which never changes and is never given to someone else.
import { listSolved, solutionsRepo } from "@/lib/github";
import { isOwner, type Session } from "@/lib/session";

export class NoStore extends Error {}

async function redis<T>(...command: (string | number)[]): Promise<T> {
  // Vercel's Upstash integration sets the first pair, Upstash's own guide uses the second.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new NoStore();
  const res = await fetch(url, { method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(command) });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Store: ${data.error ?? res.status}`);
  return data.result as T;
}

const progressKey = (id: string) => `ll:${id}:progress`;
const codeKey = (id: string) => `ll:${id}:code`;

export const readProgress = (id: string) => redis<string | null>("GET", progressKey(id));
export const writeProgress = (id: string, text: string) => redis("SET", progressKey(id), text);
export const readCode = (id: string, problem: number) => redis<string | null>("HGET", codeKey(id), problem);
/** True when it replaced an earlier version. */
export const writeCode = async (id: string, problem: number, code: string) => (await redis<number>("HSET", codeKey(id), problem, code)) === 0;

/** The problems this person has saved: in the repo for the owner, on the site for everyone else. */
export async function solvedBy(s: Session): Promise<Set<number>> {
  if (isOwner(s.login)) return listSolved(s.token, s.login, solutionsRepo());
  try {
    return new Set((await redis<string[]>("HKEYS", codeKey(s.id))).map(Number));
  } catch (e) {
    if (e instanceof NoStore) return new Set();
    throw e;
  }
}
