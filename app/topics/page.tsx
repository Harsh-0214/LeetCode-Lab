import type { Metadata } from "next";
import Topics from "@/components/learn/Topics";

export const metadata: Metadata = { title: "LeetCode topics | LeetCode Lab" };

export default function Page() {
  return <Topics />;
}
