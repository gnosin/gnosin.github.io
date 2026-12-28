---
name: write-basics
description: Write a computer basics chapter from the curriculum - draft in English, review, Greek translation, automatic checks. Use when the user asks for a new chapter about using a computer, for example "write the chapter on backups" or "γράψε το κεφάλαιο για τα αντίγραφα ασφαλείας". Pass the slug first, then anything else the user asked for.
argument-hint: basics/files/find-your-files
context: fork
agent: basics-lead
allowed-tools:
  - Bash(npm run -s brief *)
  - Bash(npm run -s check)
  - Bash(npm run -s check *)
---

# Write a computer basics chapter

The request: $ARGUMENTS

The brief:

!`npm run -s brief -- $0`

Stop and ask before you start, if the request does not already answer it:

- There is a list of chapters above instead of one brief, and you cannot tell which chapter is meant. If you can tell, run `npm run -s brief -- <slug>` and go on.
- The slug does not start with `basics/`. Mathematics has its own skill, `write-chapter`.
- The English or the Greek file already exists. Should it be revised, or which step comes next?

The steps:

1. **Write.** Start `basics-writer` with the brief and anything else in the request.
2. **Check.** Run `npm run -s check -- <slug>`. Only the warning about the missing Greek translation may remain. Give anything else to a new `basics-writer`, with the path of the chapter.
3. **Review.** Start `basics-reviewer` with the path of the English file, the brief, and whatever the writer could not confirm.
4. **Fix.** Start a new `basics-writer` with the path and the reviewer's list, then check again as in step 2. If the list had an **error** in it, start a new `basics-reviewer` for a second look, with the path, the list and the writer's answer. Give what it finds to one more `basics-writer`. If the two still disagree, the user decides.
5. **Translate.** Start `basics-translator` with the slug. Do this last, so that nothing is translated twice.
6. **Check.** Run `npm run -s check` for the whole site. There must be no ✗. The only `!` that may remain are names of the Greek menus that no official page confirmed. Give any other problem in the Greek file to a new `basics-translator`.

Then report:

- where to see the two pages: `http://localhost:4321/<slug>/` and `http://localhost:4321/el/<slug>/`, after a restart of `npm run dev`,
- what the reviewer found and what changed,
- a list for the person who will test: every step and every Greek name that nobody could confirm,
- what the writer left out,
- that the chapter stays a draft until a person does all the steps on a real computer and replaces `draft: true` in both files with `reviewed: <date>` and `tested: <version>`, for example `tested: Windows 11 25H2`.
