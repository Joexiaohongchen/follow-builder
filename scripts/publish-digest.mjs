#!/usr/bin/env node
// ============================================================================
// Follow Builder — Publish Digest
// ============================================================================
// Writes a daily digest as a markdown file in content/digests/, then
// git add → commit → push. Vercel picks up the push and redeploys.
//
// Usage:
//   node scripts/publish-digest.mjs \
//     --date 2026-05-24 \
//     --body /tmp/fb-digest.txt \
//     [--meta /tmp/fb-meta.json] \
//     [--title "..."] \
//     [--summary "..."] \
//     [--language bilingual] \
//     [--no-push]
//
// --body is required and points to a UTF-8 text file with the digest markdown.
// --meta is optional and points to a JSON file with builders/podcasts/blogs
// arrays. Example:
//   { "builders": [{"name":"Aaron Levie","handle":"levie","count":3}],
//     "podcasts": [{"title":"...","source":"Latent Space","url":"https://..."}],
//     "blogs":    [{"title":"...","source":"Anthropic","url":"https://..."}] }
// ============================================================================

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIGESTS_DIR = join(ROOT, "content", "digests");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function yamlEscape(s) {
  if (s == null) return '""';
  const str = String(s);
  if (/^[\w\s.,!?—:/'-]+$/.test(str) && !str.includes("\n")) {
    return `"${str.replace(/"/g, '\\"')}"`;
  }
  return JSON.stringify(str);
}

function toYamlList(items, fields) {
  if (!items || items.length === 0) return "";
  return items
    .map((item) => {
      const parts = fields
        .filter((f) => item[f] != null && item[f] !== "")
        .map((f) => `${f}: ${yamlEscape(item[f])}`)
        .join(", ");
      return `  - { ${parts} }`;
    })
    .join("\n");
}

function buildFrontmatter({ date, title, summary, language, meta }) {
  const lines = ["---", `date: ${date}`];
  if (title) lines.push(`title: ${yamlEscape(title)}`);
  if (summary) lines.push(`summary: ${yamlEscape(summary)}`);
  if (language) lines.push(`language: ${language}`);

  if (meta?.builders?.length) {
    lines.push("builders:");
    lines.push(toYamlList(meta.builders, ["name", "handle", "url", "count"]));
  }
  if (meta?.podcasts?.length) {
    lines.push("podcasts:");
    lines.push(toYamlList(meta.podcasts, ["title", "source", "url"]));
  }
  if (meta?.blogs?.length) {
    lines.push("blogs:");
    lines.push(toYamlList(meta.blogs, ["title", "source", "url"]));
  }
  lines.push("---", "");
  return lines.join("\n");
}

function run(cmd, args, opts = {}) {
  return new Promise((resolveP, rejectP) => {
    const child = spawn(cmd, args, { cwd: ROOT, stdio: "inherit", ...opts });
    child.on("error", rejectP);
    child.on("exit", (code) => {
      if (code === 0) resolveP();
      else rejectP(new Error(`${cmd} ${args.join(" ")} exited with code ${code}`));
    });
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  const date = args.date || today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid --date: ${date} (expected YYYY-MM-DD)`);
  }

  if (!args.body) {
    throw new Error("--body <path-to-digest-text-file> is required");
  }
  const body = (await readFile(args.body, "utf-8")).trim();
  if (!body) throw new Error(`Body file is empty: ${args.body}`);

  let meta = {};
  if (args.meta) {
    meta = JSON.parse(await readFile(args.meta, "utf-8"));
  }

  const frontmatter = buildFrontmatter({
    date,
    title: args.title,
    summary: args.summary,
    language: args.language,
    meta,
  });

  await mkdir(DIGESTS_DIR, { recursive: true });
  const outPath = join(DIGESTS_DIR, `${date}.md`);
  const exists = existsSync(outPath);

  await writeFile(outPath, frontmatter + body + "\n", "utf-8");
  console.log(`${exists ? "Updated" : "Wrote"} ${outPath}`);

  if (args["no-push"]) {
    console.log("Skipping git push (--no-push)");
    return;
  }

  // Only attempt git operations if this is a git repo
  if (!existsSync(join(ROOT, ".git"))) {
    console.log("Not a git repo, skipping push");
    return;
  }

  await run("git", ["add", outPath]);

  // Skip commit if nothing staged
  const diffCheck = spawn("git", ["diff", "--cached", "--quiet"], { cwd: ROOT });
  const hasChanges = await new Promise((r) => diffCheck.on("exit", (c) => r(c !== 0)));
  if (!hasChanges) {
    console.log("No changes to commit");
    return;
  }

  const verb = exists ? "Update" : "Add";
  await run("git", ["commit", "-m", `${verb} digest for ${date}`]);
  await run("git", ["push"]);
  console.log("Pushed to remote");
}

main().catch((err) => {
  console.error("publish-digest failed:", err.message);
  process.exit(1);
});
