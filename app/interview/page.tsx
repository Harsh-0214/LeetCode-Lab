import type { Metadata } from "next";
import Interview from "@/components/learn/Interview";

export const metadata: Metadata = { title: "Interview questions | LeetCode Lab" };

export default function Page() {
  return <Interview />;
}
