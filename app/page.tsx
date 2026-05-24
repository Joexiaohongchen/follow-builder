import Link from "next/link";
import { getAllDigests, formatDate, type Digest } from "@/lib/digests";

export const revalidate = 3600;

export default async function HomePage() {
  const digests = await getAllDigests();

  if (digests.length === 0) {
    return (
      <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-10 text-center">
        <h2 className="text-xl font-semibold">还没有 digest / No digests yet</h2>
        <p className="mt-2 text-sm text-(--color-muted)">
          每天 follow-builders skill 会自动把当日内容推到这里。
          <br />
          Once your <code>follow-builders</code> skill runs, daily digests appear
          here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          最近的 Digest <span className="text-(--color-muted)">/ Recent</span>
        </h1>
        <p className="text-sm text-(--color-muted)">
          关注 builder，而不是 influencer。 / Follow builders, not influencers.
        </p>
      </section>
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {digests.map((d) => (
          <DigestCard key={d.slug} digest={d} />
        ))}
      </section>
    </div>
  );
}

function DigestCard({ digest }: { digest: Digest }) {
  const date = formatDate(digest.date);
  const builderCount = digest.builders?.length ?? 0;
  const podcastCount = digest.podcasts?.length ?? 0;
  const blogCount = digest.blogs?.length ?? 0;

  return (
    <Link
      href={`/digest/${digest.slug}`}
      className="group block rounded-xl border border-(--color-border) bg-(--color-surface) p-5 transition hover:border-(--color-accent) hover:bg-[#1a1a20]"
    >
      <div className="flex items-baseline justify-between">
        <time
          dateTime={date.iso}
          className="text-xs uppercase tracking-wider text-(--color-muted)"
        >
          {date.iso}
        </time>
        <span className="text-xs text-(--color-muted)">
          {date.cn}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold group-hover:text-(--color-accent)">
        {digest.title || `AI Builders Digest — ${date.en}`}
      </h3>
      {digest.summary && (
        <p className="mt-2 line-clamp-3 text-sm text-(--color-muted)">
          {digest.summary}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {builderCount > 0 && (
          <Badge label={`${builderCount} builders`} />
        )}
        {podcastCount > 0 && (
          <Badge label={`${podcastCount} podcast${podcastCount > 1 ? "s" : ""}`} />
        )}
        {blogCount > 0 && (
          <Badge label={`${blogCount} blog${blogCount > 1 ? "s" : ""}`} />
        )}
      </div>
      {digest.podcasts && digest.podcasts.length > 0 && (
        <div className="mt-4 space-y-1">
          {digest.podcasts.slice(0, 2).map((p) => (
            <div
              key={p.url}
              className="line-clamp-1 text-xs text-(--color-muted)"
            >
              🎙 {p.source ? `${p.source} — ` : ""}
              {p.title}
            </div>
          ))}
        </div>
      )}
    </Link>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-(--color-border) px-2 py-0.5 text-(--color-muted)">
      {label}
    </span>
  );
}
