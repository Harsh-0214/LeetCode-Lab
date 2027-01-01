import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import Header from "@/components/Header";
import Nav from "@/components/Nav";
import SyncBar from "@/components/SyncBar";
import { getSession } from "@/lib/session";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LeetCode Lab",
  description: "Find your level, then learn to code and solve LeetCode problems a little every day.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    <html lang="en" data-user={session?.id} className={`${display.variable} ${body.variable} ${code.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        {session && <SyncBar />}
        <main className="flex-1 pb-16 sm:pb-0">{children}</main>
        <Nav bottom />
      </body>
    </html>
  );
}
