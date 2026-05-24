# Follow Builder

A static site that displays daily AI builder digests, fed by the
[`follow-builders`](https://github.com/zarazhangrui/follow-builders) Claude Code skill.

- **Stack:** Next.js 15 (App Router), Tailwind CSS v4, react-markdown
- **Content:** plain markdown files in `content/digests/YYYY-MM-DD.md`
- **Deploy:** Vercel (push to `main` → auto deploy)

## Local dev

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Publishing a new digest

The `follow-builders` skill ends each daily run by calling:

```bash
node scripts/publish-digest.mjs \
  --date 2026-05-24 \
  --body /tmp/fb-digest.txt \
  --meta /tmp/fb-meta.json \
  --title "AI Builders Digest — 2026-05-24" \
  --summary "今日要点 ..." \
  --language bilingual
```

This writes `content/digests/2026-05-24.md`, commits, and pushes. Vercel
deploys the new version automatically.

To publish without pushing (local preview only):

```bash
node scripts/publish-digest.mjs --date 2026-05-24 --body /tmp/fb-digest.txt --no-push
```

## Frontmatter

```yaml
---
date: 2026-05-24
title: "AI Builders Digest — 2026-05-24"
summary: "One-line preview shown on the card."
language: bilingual          # en | zh | bilingual
builders:
  - { name: "Andrej Karpathy", handle: "karpathy", url: "https://x.com/karpathy", count: 2 }
podcasts:
  - { title: "...", source: "Latent Space", url: "https://..." }
blogs:
  - { title: "...", source: "Anthropic Engineering", url: "https://..." }
---
```

Body is plain markdown.
