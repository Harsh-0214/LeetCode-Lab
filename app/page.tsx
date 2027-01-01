import Home from "@/components/learn/Home";
import { getSession } from "@/lib/session";

export default async function Page() {
  return <Home signedIn={!!(await getSession())} />;
}
