# Nick Rossetti's blog

A minimal Jekyll site published by GitHub Pages at https://nrossetti.com.
No local software or build commands are needed. GitHub builds and publishes changes committed to `master`.

## Publish AoC Day 1 through GitHub

1. Open `_drafts/aoc-day-01.md` and click the pencil to edit.
2. Change its path to `_posts/YYYY-MM-DD-aoc-day-01.md`, replacing `YYYY-MM-DD` with your publication date (for example, `2026-12-01`).
3. Keep the front matter between the `---` lines, write your post below it, and remove the instructional comments.
4. Commit to `master` (or open and merge a pull request). GitHub Pages publishes it automatically; check the Actions tab for build status.

Drafts stay unpublished while they are under `_drafts/`. Future-dated posts are hidden until a build runs after their date; Pages does not schedule a build for that date. Use today's date when publishing now.

## Add another post

Use **Add file → Create new file** and name it `_posts/YYYY-MM-DD-short-title.md`:

```markdown
---
title: "My post title"
tags: [aoc, python]
description: "An optional short summary for the homepage."
---

Write Markdown here.
```

Tags automatically appear on posts and on `/tags/`; no separate tag files or manual lists needed. Reuse the same lowercase, hyphenated tag names (such as `aoc-2026`) consistently. The homepage shows the latest post. `/blog/` lists posts newest first, 10 per page, with links to older/newer pages. A collapsible year/month archive and tag list appear beside blog listings and individual posts, and below them on narrow screens. These lists update automatically.

Use fenced code blocks with a language name for code highlighting:

````markdown
```python
print("hello")
```
````

Upload images under `assets/images/` and embed them with `![Description](/assets/images/file.png)`.

## Projects and other pages

Add `_projects/my-project.md` with `title` and optional `description` front matter, then write Markdown below. It appears automatically on `/projects/`. See `_projects/snake.md` for an example.

Edit `about.md` for your bio. For another standalone page, add a `.md` file at the root with `layout: page`, `title`, and `permalink` in its front matter. Add its navigation link in `_layouts/default.html` if desired.

## Structure

- `_config.yml`: site title, URL, default layouts, and project collection.
- `_layouts/` and `_includes/`: shared HTML.
- `assets/css/main.css`: site styles: warm paper palette, fixed header/footer, and responsive content scrolling.
- `assets/fonts/`: self-hosted IBM Plex Mono and its SIL Open Font License.
- `CNAME`: custom domain; keep this when publishing.
- `snake/`: existing game, served at `/snake/snake.html`.

The blog uses only `assets/css/main.css` and `favicon.ico`; unused legacy homepage assets have been removed. The Snake game is independent of the blog and retains its existing source and bundled JavaScript. Its esbuild development dependency is only needed when changing the game, never for writing or publishing posts. To rebuild the game, run `npm ci` followed by `npm run build` inside `snake/`, then commit the updated `bundle.js`.
