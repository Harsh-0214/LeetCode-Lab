const API = "https://api.github.com";

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function gh(token: string, path: string, init: RequestInit = {}) {
  return fetch(API + path, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "leetcode-lab",
      ...(init.headers ?? {}),
    },
  });
}

export const solutionsRepo = () => process.env.SOLUTIONS_REPO || "LeetCodeSolutions";

/** Which problem numbers already have a file in the repo, from names like 01-.../0001-two-sum.py */
export async function listSolved(token: string, owner: string, repo: string): Promise<Set<number>> {
  const res = await gh(token, `/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`);
  if (res.status === 404 || res.status === 409) return new Set(); // missing or empty repo
  if (!res.ok) throw new GitHubError(res.status, `GitHub returned ${res.status} while listing the repo`);
  const data = (await res.json()) as { tree: { path: string; type: string }[] };
  const solved = new Set<number>();
  for (const item of data.tree) {
    const m = /^\d{2}-[^/]+\/(\d{4})-[^/]+\.py$/.exec(item.path);
    if (item.type === "blob" && m) solved.add(Number(m[1]));
  }
  return solved;
}

export async function getFile(token: string, owner: string, repo: string, path: string) {
  const res = await gh(token, `/repos/${owner}/${repo}/contents/${encodeURI(path)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(res.status, `GitHub returned ${res.status} while reading ${path}`);
  const data = (await res.json()) as { content: string; sha: string };
  return { sha: data.sha, content: Buffer.from(data.content, "base64").toString("utf8") };
}

export async function putFile(
  token: string,
  owner: string,
  repo: string,
  path: string,
  content: string,
  message: string,
  sha?: string,
) {
  const res = await gh(token, `/repos/${owner}/${repo}/contents/${encodeURI(path)}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: Buffer.from(content, "utf8").toString("base64"), sha }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new GitHubError(res.status, `GitHub returned ${res.status} while saving ${path}: ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as { content: { html_url: string } };
  return data.content.html_url;
}
