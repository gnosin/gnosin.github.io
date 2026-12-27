---
name: write-chapter
description: Write a mathematics chapter from the curriculum - draft in English, review, Greek translation, automatic checks. Use when the user asks for a new chapter, for example "write the chapter on limits" or "γράψε το κεφάλαιο για τα όρια". Pass the slug first, then anything else the user asked for.
argument-hint: mathematics/calculus-1/limits
context: fork
agent: chapter-lead
allowed-tools:
  - Bash(npm run -s brief *)
  - Bash(npm run -s check)
  - Bash(npm run -s check *)
---

# Write a chapter

The request: $ARGUMENTS

The brief:

!`npm run -s brief -- $0`

Stop and ask before you start, if the request does not already answer it:

- There is a list of chapters above instead of one brief, and you cannot tell which chapter is meant. If you can tell, run `npm run -s brief -- <slug>` and go on.
- The English or the Greek file already exists. Should it be revised, or which step comes next?
- The brief says that the interactive picture needs a component that does not exist yet.

The steps:

1. **Write.** Start `chapter-writer` with the brief and anything else in the request.
2. **Check.** Run `npm run -s check -- <slug>`. Only the warning about the missing Greek translation may remain. Give anything else to a new `chapter-writer`, with the path of the chapter.
3. **Review.** Start `chapter-reviewer` with the path of the English file, the path of its picture in `src/scenes/`, the brief, and whatever the writer was not sure about.
4. **Fix.** Start a new `chapter-writer` with the two paths and the reviewer's list, then check again as in step 2. If the list had an **error** in it, start a new `chapter-reviewer` for a second look, with the two paths, the list and the writer's answer. Give what it finds to one more `chapter-writer`. If the two still disagree, the user decides.
5. **Translate.** Start `translator-el` with the slug. Do this last, so that nothing is translated twice.
6. **Check.** Run `npm run -s check` for the whole site, because a picture can be in other pages too. There must be no ✗ and no !. Give a problem in the Greek file to a new `translator-el`.

Then report:

- where to see the two pages: `http://localhost:4321/<slug>/` and `http://localhost:4321/el/<slug>/`, after a restart of `npm run dev`,
- what the reviewer found and what changed,
- what to try in the interactive picture,
- what nobody could confirm (`npm run -s check -- <slug> --math` lists what the check could not), and what the writer left out,
- that the chapter stays a draft until a person checks the mathematics and replaces `draft: true` with `reviewed: <date>` in both files.
