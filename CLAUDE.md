# Gnosin

A bilingual learning site for people who learn on their own, from beginners to university students: computer basics, mathematics, computer science and AI. Built with Astro and Starlight, published at https://gnosin.github.io from `main`.

## Commands

- `npm run dev`: preview at http://localhost:4321, drafts included. Restart it after you add a new `.mdx` file, or the page gives an error.
- `npm run check`: translations, links, formulas and chapters, without a build. Run it after every change to the content. `npm run check -- <slug>` looks at one chapter or folder only.
- `npm run brief -- <slug>`: what a chapter has to cover. Without a slug it lists all chapters and their state.
- `npm run build`: the site as it will be published, without drafts.

## Where things are

- `src/content/docs/`: the pages. English at the root (`/…`), Greek at the same path under `el/` (`/el/…`).
- `src/data/curriculum.ts`: every course and chapter, written or planned, and what each chapter covers. The course lists on the site are made from it.
- `src/data/menu.ts`: the five sections. `src/data/redirects.mjs`: old addresses.
- `src/components/`: `Plot`, `Question`, `Video` and `DerivativeExplorer` for chapters, `CourseList` and `ChapterList` for section pages.
- `src/markdown/`: turns `$…$` and `$$…$$` into formulas during the build.
- `.claude/`: the chapter writer, reviewer and translator. To write a chapter, use the `write-chapter` skill.

## Rules

- English first, then Greek. A page and its translation have the same path and the same structure.
- A mathematics chapter keeps `draft: true` until a person has checked it. Only a person replaces that line with `reviewed: <date>`.
- Published pages do not link to drafts. `CourseList` and `ChapterList` take care of this on their own.
- The content is CC BY-SA 4.0. Text, pictures and exercises are our own. Link to other material; do not copy or translate it.
- When you rename a page, add its old address to `src/data/redirects.mjs`.
- Comments in the code are in Greek.
- Work on a branch and open a pull request. Commit or push only when you are asked to.
