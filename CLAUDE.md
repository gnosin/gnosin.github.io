# Gnosin

A bilingual learning site for people who learn on their own, from beginners to university students: computer basics, mathematics, computer science and AI. Built with Astro and Starlight, published at https://gnosin.github.io from `main`.

## Commands

- `npm run dev`: preview at http://localhost:4321, drafts included. Restart it after you add a new `.mdx` file, or the page gives an error.
- `npm run check`: translations, links, formulas, calculations, pictures and chapters, without a build. Run it after every change to the content. `npm run check -- <slug>` looks at one chapter or folder only, and `--math` lists the equations it could not work out.
- `npm test`: tests of the check itself. Run it after a change in `scripts/` or `src/lib/`.
- `npm run brief -- <slug>`: what a chapter has to cover. Without a slug it lists all chapters and their state.
- `npm run lean -- <slug>`: asks Lean whether the proofs of a chapter hold, in a few seconds. It sends the code to AXLE, a free public service. The check that counts runs on GitHub.
- `npm run video -- <name>`: a video as a page that plays in the browser, `out/<name>/<lang>/index.html`. With `--silent` it needs no Python and takes a few seconds. GitHub writes the MP4.
- `./push.bat <<'EOF'`: tests, check, commit and push in one step that prints a few lines. The heredoc is the commit message. `./push.bat publish` also moves `main` to the same commit, which puts the site online. New files need `git add` first. Use it for every commit, to save tokens.
- `npm run build`: the site as it will be published, without drafts.

## Where things are

- `src/content/docs/`: the pages. English at the root (`/…`), Greek at the same path under `el/` (`/el/…`).
- `src/data/curriculum.ts`: every course and chapter, written or planned, what each chapter covers and an idea for its interactive picture. The course lists on the site are made from it.
- `src/data/menu.ts`: the five sections. `src/data/redirects.mjs`: old addresses.
- `src/components/`: `Explore`, `Plot`, `Question` and `Video` for chapters, `CourseList` and `ChapterList` for section pages.
- `src/scenes/`: the interactive pictures, one file each, shared by both languages. A page shows one with `<Explore scene="…">` and has only its words. `src/lib/` draws all pictures.
- `src/videos/`: the videos, one file each: what the voice says in both languages and what changes in the picture. `README.md` explains the two marks in the text, `[a](ay)` and `|`.
- `src/markdown/`: turns `$…$` and `$$…$$` into formulas during the build.
- `lean/`: the statements of the chapters, proved in Lean 4 with Mathlib, one file for each chapter. Above each statement, lines with `>` quote the English page. `lean/README.md` explains the rest.
- `.claude/`: the chapter writer, reviewer and translator. To write a mathematics chapter, use the `write-chapter` skill. Computer basics has its own four, `basics-*`, and the `write-basics` skill.

## Rules

- English first, then Greek. A page and its translation have the same path and the same structure.
- Every mathematics chapter has an interactive picture.
- A mathematics chapter keeps `draft: true` until a person has checked it. Only a person replaces that line with `reviewed: <date>`.
- A computer basics chapter keeps `draft: true` until a person has done its steps on a real computer. Only a person replaces that line with `reviewed: <date>` and `tested: <version>`.
- In computer basics, every list of steps names its official page and every Greek menu name has a line in `labels`. `scripts/check-basics.mjs` explains the comments.
- Published pages do not link to drafts. `CourseList` and `ChapterList` take care of this on their own.
- The content is CC BY-SA 4.0. Text, pictures and exercises are our own. Link to other material; do not copy or translate it.
- A sentence that is quoted in `lean/` and the statement below it say the same thing. When one changes, change the other.
- The voice of a video is synthetic, and the video and its description say so.
- When you rename a page, add its old address to `src/data/redirects.mjs`.
- Comments in the code are in Greek.
- Work on a branch and open a pull request. Commit, push or publish only when you are asked to, and with `push.bat`.
