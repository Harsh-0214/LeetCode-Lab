import Link from "next/link";
import { getSession } from "@/lib/session";

export default async function Header() {
  const session = await getSession();
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-semibold tracking-tight">
          LeetCode Lab
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-zinc-600 hover:text-foreground dark:text-zinc-400">
            Chapters
          </Link>
          {session ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {session.avatar && <img src={session.avatar} alt="" className="size-6 rounded-full" />}
              <span className="text-zinc-600 dark:text-zinc-400">{session.login}</span>
              <a href="/api/auth/logout" className="text-zinc-500 underline-offset-2 hover:underline">
                Sign out
              </a>
            </div>
          ) : (
            <a
              href="/api/auth/login"
              className="rounded-md bg-foreground px-3 py-1.5 font-medium text-background hover:opacity-90"
            >
              Sign in with GitHub
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
