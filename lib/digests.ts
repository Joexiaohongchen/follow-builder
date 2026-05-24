import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import matter from "gray-matter";

export type Builder = {
  name: string;
  handle?: string;
  url?: string;
  count?: number;
};

export type ContentItem = {
  title: string;
  source?: string;
  url: string;
};

export type DigestFrontmatter = {
  date: string;
  title?: string;
  language?: "en" | "zh" | "bilingual";
  summary?: string;
  builders?: Builder[];
  podcasts?: ContentItem[];
  blogs?: ContentItem[];
};

export type Digest = DigestFrontmatter & {
  slug: string;
  content: string;
};

const DIGESTS_DIR = join(process.cwd(), "content", "digests");

async function safeReaddir(dir: string): Promise<string[]> {
  try {
    return await readdir(dir);
  } catch {
    return [];
  }
}

export async function getAllDigests(): Promise<Digest[]> {
  const files = await safeReaddir(DIGESTS_DIR);
  const digests = await Promise.all(
    files
      .filter((f) => f.endsWith(".md"))
      .map(async (filename) => {
        const slug = filename.replace(/\.md$/, "");
        const raw = await readFile(join(DIGESTS_DIR, filename), "utf-8");
        const { data, content } = matter(raw);
        const fm = data as DigestFrontmatter;
        return {
          slug,
          content,
          ...fm,
          date: fm.date || slug,
        } satisfies Digest;
      })
  );
  return digests.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getDigest(slug: string): Promise<Digest | null> {
  const all = await getAllDigests();
  return all.find((d) => d.slug === slug) ?? null;
}

export function formatDate(date: string): { iso: string; cn: string; en: string } {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) {
    return { iso: date, cn: date, en: date };
  }
  const iso = d.toISOString().slice(0, 10);
  const cn = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  const en = d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return { iso, cn, en };
}
