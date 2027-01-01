import type { Metadata } from "next";
import Review from "@/components/learn/Review";

export const metadata: Metadata = { title: "Review | LeetCode Lab" };

export default function Page() {
  return <Review />;
}
