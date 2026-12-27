---
name: write-chapter
description: Write a mathematics chapter from the curriculum - draft in English, review, Greek translation, automatic checks. Use when the user asks for a new chapter, for example "write the chapter on limits" or "γράψε το κεφάλαιο για τα όρια".
argument-hint: mathematics/calculus-1/limits
allowed-tools:
  - Bash(npm run -s brief *)
  - Bash(npm run -s check)
  - Bash(npm run -s check *)
---

# Write a chapter

The brief for `$ARGUMENTS`:

!`npm run -s brief -- $ARGUMENTS`

If there is a list of chapters above instead of one brief, find the chapter the user means and run `npm run -s brief -- <slug>`. If you cannot tell which one, ask. If the English or the Greek file already exists, ask whether to revise it or to carry on from the step that is missing. If the brief says that the interactive picture needs a component that does not exist yet, ask what to do about it.

You only pass the work on. Do not read the chapter yourself and do not paste its text anywhere: hand over paths, the brief and lists of problems. Each step needs the result of the one before it, so wait for each agent to finish.

1. **Write.** Start `chapter-writer` with the brief word for word, and anything else the user asked for.
2. **Check.** Run `npm run -s check -- <slug>`. Only the warning about the missing Greek translation may remain. Send anything else back to the same writer.
3. **Review.** Start `chapter-reviewer` with the path of the English file, the path of its picture in `src/scenes/` and the brief.
4. **Fix.** Send the reviewer's list to the same writer, which still has the chapter in its context. If the list had an **error** in it, ask the same reviewer to look at the changed places once more. If the two disagree, ask the user.
5. **Translate.** Start `translator-el` with the slug. Do this last, so that nothing is translated twice.
6. **Check.** Run `npm run -s check` for the whole site, because a picture can be in other pages too. There must be no ✗ and no !.

Then tell the user, in their language:

- where to see the two pages: `http://localhost:4321/<slug>/` and `http://localhost:4321/el/<slug>/`, after they restart `npm run dev`,
- what the reviewer found and what changed,
- what to try in the interactive picture,
- what nobody could confirm (with `npm run -s check -- <slug> --math` you get the list of the check), and what the writer left out,
- that the chapter stays a draft until a person checks the mathematics and replaces `draft: true` with `reviewed: <date>` in both files.

Do not commit.
