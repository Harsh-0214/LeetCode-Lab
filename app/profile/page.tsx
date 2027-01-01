import type { Metadata } from "next";
import Profile from "@/components/learn/Profile";
import { solutionsRepo } from "@/lib/github";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Profile | LeetCode Lab" };

export default async function Page() {
  const session = await getSession();
  return <Profile login={session?.login ?? null} repo={solutionsRepo()} />;
}
