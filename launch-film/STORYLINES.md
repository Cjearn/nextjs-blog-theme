# Storylines — Next.js Blog Theme launch film

No brief was supplied, so the subject is the product in this repository: the Next.js Blog
Theme (Next.js + Tailwind + MDX, 5 colour themes and 3 font stacks in `themes.js`, a light/dark
toggle, posts as `.mdx` files in `/posts`). Every screen in the film is a real capture of the
running theme (`assets/captures/`), produced by `capture.mjs` against a copy of this repo with
one demo post added.

## A — "One file in, a blog out"  (RECOMMENDED, built)
Device: one object across apps. Form: object-to-object chain.
One real post (`my-first-post.mdx`) travels from a Markdown file → its raw, unstyled HTML →
the styled post → the home page list → light mode → five colour themes on one env variable.
First 2 s: a white desk, a big MDX file with front matter mid-type; "One Markdown file." lands.
Beats: hook (file) → tension (raw HTML) → reveal (theme wipes on, the H1 names the product) →
proof (listed, light/dark) → payoff (BLOG_THEME rolls through 5 themes on the drop) → claim → end card.
Look: cool white desk world ↔ the product's own dark gradient UI ↔ flat theme-colour floods.
Sound: sparse pluck under the file and raw page; the beat opens when the theme lands; drop on the theme montage.
Why: a stranger follows one post from text to designed blog, and every claim is shown on screen.

## B — "Five blogs, one folder"
Device: the result first. Form: split screen to one.
Five themed blogs play side by side, collapse into one, then pull back to the single `.mdx` file
that feeds them all. Risk: opens on panels, which reads as a template wall.

## C — "Raw to ready" (bold)
Device: life before and after. Form: one frame that rebuilds.
The browser's default Times-New-Roman render of a post rebuilds itself in place, element by
element, into the themed post; never leaves one frame. Risk: needs element-level rebuild of the
real DOM, longer to build, less variety of worlds.
