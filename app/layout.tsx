import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "THE CRYPT | Horror movie recommendations",
  description:
    "A dark place to find your next horror film. Filter by subgenre and mood, or let the hand pick one for you.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <div className="grain" aria-hidden />
        <div className="fog" aria-hidden />
        <div className="vignette" aria-hidden />
        <Navbar />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 relative z-10">
          {children}
        </main>
        <footer className="relative z-10 border-t border-border py-6 text-center text-xs text-muted">
          THE CRYPT // built with Next.js 16 and Supabase
        </footer>
      </body>
    </html>
  );
}
