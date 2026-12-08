# angelosntousis.github.io

My personal site: static HTML generated from Markdown, deployed to GitHub Pages on every push to `main`.

```sh
npm install
npm run dev      # http://localhost:8080
npm run check    # types and lint
npm run build    # output in dist/
```

## Editing

- **Bio, papers, experience, projects:** `src/content/site.ts`
- **New post:** add `src/content/posts/my-post.md`. The file name becomes the URL.

```md
---
title: "Title"
date: "2026-12-08"
summary: "One sentence."
---

Text, with $inline$ and $$display$$ math, and fenced code blocks.
```

`design/` holds original artwork; it stays on my machine and is not committed.
