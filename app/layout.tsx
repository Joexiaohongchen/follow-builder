import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Follow Builders Daily / 每日 AI Builders 速读",
  description:
    "AI builders, podcasts, and engineering blogs — remixed into a daily bilingual digest.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen">
        <header className="border-b border-(--color-border)">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
            <Link href="/" className="group flex items-baseline gap-3">
              <span className="text-lg font-semibold tracking-tight">
                Follow Builders
              </span>
              <span className="text-sm text-(--color-muted) group-hover:text-(--color-fg) transition">
                每日 AI Builders 速读
              </span>
            </Link>
            <nav className="text-sm text-(--color-muted)">
              <a
                href="https://github.com/zarazhangrui/follow-builders"
                target="_blank"
                rel="noreferrer"
                className="hover:text-(--color-fg) transition"
              >
                Source / 源
              </a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
        <footer className="border-t border-(--color-border) mt-20">
          <div className="mx-auto max-w-5xl px-6 py-6 text-xs text-(--color-muted)">
            Powered by the{" "}
            <code className="rounded bg-(--color-surface) px-1.5 py-0.5">
              follow-builders
            </code>{" "}
            skill · Built with Next.js · Deployed on Vercel
          </div>
        </footer>
      </body>
    </html>
  );
}
