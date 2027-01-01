import Link from "next/link";
import Nav, { Hud } from "@/components/Nav";
import { getSession } from "@/lib/session";

export default async function Header() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/80 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="LeetCode Lab" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span
            aria-hidden
            className="grid size-7 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-lg [&>i]:bg-[#9d8cff] [&>i:nth-child(2)]:bg-[#ffd43b] [&>i:nth-child(3)]:bg-[#5eead4] [&>i:nth-child(4)]:bg-[#ff7a85]"
          >
            <i /><i /><i /><i />
          </span>
          <span className="hidden min-[420px]:inline sm:hidden lg:inline">LeetCode Lab</span>
        </Link>
        <Nav />
        <div className="flex items-center gap-4 text-sm">
          <Hud />
          {session ? (
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {session.avatar && <img src={session.avatar} alt="" className="size-6 rounded-full" />}
              <span className="hidden text-muted sm:inline">{session.login}</span>
              <a href="/api/auth/logout" className="text-muted underline-offset-2 hover:text-ink hover:underline">Sign out</a>
            </div>
          ) : (
            <a href="/api/auth/login" className="rounded-lg bg-blue px-3.5 py-1.5 font-semibold text-[#0c0d12] hover:brightness-110">
              Sign in<span className="hidden md:inline"> with GitHub</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
