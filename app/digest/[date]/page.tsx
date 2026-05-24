import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllDigests, getDigest, formatDate } from "@/lib/digests";

export const dynamicParams = false;

export async function generateStaticParams() {
  const digests = await getAllDigests();
  return digests.map((d) => ({ date: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const digest = await getDigest(date);
  if (!digest) return {};
  return {
    title: digest.title || `AI Builders Digest — ${digest.date}`,
    description: digest.summary,
  };
}

export default async function DigestPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const digest = await getDigest(date);
  if (!digest) notFound();

  const d = formatDate(digest.date);

  return (
    <article className="space-y-8">
      <header className="space-y-3 border-b border-(--color-border) pb-6">
        <Link
          href="/"
          className="text-xs text-(--color-muted) hover:text-(--color-fg)"
        >
          ← 返回 / Back
        </Link>
        <div className="flex flex-wrap items-baseline gap-3">
          <time
            dateTime={d.iso}
            className="text-sm uppercase tracking-wider text-(--color-muted)"
          >
            {d.iso}
          </time>
          <span className="text-sm text-(--color-muted)">· {d.cn}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {digest.title || `AI Builders Digest — ${d.en}`}
        </h1>
        {digest.summary && (
          <p className="text-base text-(--color-muted)">{digest.summary}</p>
        )}
      </header>

      <div className="prose prose-invert max-w-none prose-headings:tracking-tight prose-a:text-(--color-accent) prose-a:no-underline hover:prose-a:underline">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {digest.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
