import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Synvidra AI — Audio & Video Intelligence",
  description:
    "Transform YouTube videos and meeting recordings into clean summaries, action items, decisions, and interactive RAG Q&A.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#09090b] text-zinc-100 antialiased selection:bg-violet-500/30 selection:text-violet-100">
        {children}
      </body>
    </html>
  );
}
