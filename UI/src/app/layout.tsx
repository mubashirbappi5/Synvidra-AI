import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Synvidra AI — Audio & Video Intelligence",
  description:
    "Transform YouTube videos and meeting recordings into clean summaries, action items, decisions, and interactive RAG Q&A.",
  icons: {
    icon: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased selection:bg-violet-500/25 dark:bg-[#09090b] dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
