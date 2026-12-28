---
name: basics-guide
description: How a computer basics chapter of this site is built - sections, style, steps, sources, warnings. Use when you write, edit or review a chapter under src/content/docs/basics that is in the curriculum.
user-invocable: false
---

# How a chapter is built

The reader learns alone and may be afraid of breaking something. There is nobody to ask. So a chapter starts from something they want to get done, says what they should see after each step, and says what to do when they see something else.

## Sections

Use these headings in this order. Leave a section out only when it has nothing to say.

| Heading | What goes in it |
|---|---|
| none | `<Tested />`, then "After this chapter you will be able to:" and 3–4 abilities. Then what the reader needs, such as a program or a USB drive. |
| `## The problem` | One everyday situation, in a few lines. |
| `## How it works` | The idea behind the steps, so that the reader can manage when the screen looks different. A tree of folders in a code block or a small table helps. |
| `## Step by step` | The work itself. One `###` for each task, at most 7 steps in each. |
| `## If something goes wrong` | 2–5 things that really happen, each a `<details>` with what the reader sees as the summary. |
| `## Your turn` | One or two small tasks on their own computer, with files they make for it. How they know that it worked. Help in `<details>`. |
| `## Common mistakes` | `:::caution[Watch out for these]` with 2–4 mistakes and what to do instead. |
| `## Check yourself` | 3–4 questions about situations, not about names of menus. From the second chapter on, one starts with "From earlier material:". |
| `## Summary` | 3–5 points, then one sentence about the next chapter. |
| `## Read more` | One to three official pages. |

A chapter is 120 to 220 lines, or up to 320 when it has tabs for two versions. If the brief does not fit, say so instead of squeezing it in.

## Steps

```mdx
### Open the Downloads folder

{/* source: https://support.microsoft.com/en-us/… */}

1. Press **Win+E**. A window with your folders opens. This is File Explorer.
2. On the left, click **Downloads**. The newest files are at the top.
```

- One action in each step. After it, what the reader sees.
- Numbered lists are only for steps on the computer. Everything else has bullets.
- Right before each numbered list comes a comment with the official page you read. Two pages get two comments, one below the other, never one in the middle of the list. When the steps rest on the page above, write `{/* source: same */}`.
- Inside steps, bold is only for names on the screen and for keys: **Downloads**, **Ctrl+S**, **View → Show**. The Greek translation looks up every one of them, so write them exactly as the program does, without words such as "button".
- Names that the reader types or that change from one computer to another go in backticks: `budget.xlsx`.
- Say "click", "double-click" and "right-click". Say where on the screen to look.
- Give one way to do a thing. A shortcut can come after it, in one sentence.

### Windows 11 and Windows 10

When the steps differ, each version gets its own complete list, in tabs. The reader chooses once and every tab on the page follows. Steps that are the same in both versions stay outside the tabs, once.

```mdx
<Tabs syncKey="windows">
<TabItem label="Windows 11">

{/* source: https://support.microsoft.com/en-us/… */}

1. Press **Win+E**. File Explorer opens on a page called **Home**.

</TabItem>
<TabItem label="Windows 10">

{/* source: https://support.microsoft.com/en-us/… */}

1. Press **Win+E**. File Explorer opens on a page called **Quick access**.

</TabItem>
</Tabs>
```

- Always both tabs, in this order, with nothing indented. Import them with `import { TabItem, Tabs } from '@astrojs/starlight/components';`.
- Inside a tab, never mention the other version.
- Check that the source is about that version. Many Microsoft pages have a part for each.

## Danger

- Before anything that deletes, overwrites, installs, pays or shares, put `:::caution[Before you start]` with what can be lost and how to go back.
- Exercises use files that the reader makes for the exercise, never their real ones.
- Never ask the reader to turn off the antivirus, updates or a security warning, and never to paste a command they do not understand.
- No phone numbers for technical support. Support scams use them.

## Style

- British spelling: colour, organise. Names on the screen stay as the program writes them.
- Short sentences and everyday words. Explain a term the first time it appears, then keep using the same word for it.
- "You" for what the reader does.
- Leave out "simply", "just", "obviously", "of course" and "easy". They make a stuck reader feel worse.
- No prices or limits without a date and a source. No "the newest version" without its number.
- In the text, `{` and `<` break the page. Put them in backticks.

## Questions

Import with `import Question from '@components/Question.astro';` and `import Tested from '@components/Tested.astro';`.

```mdx
<Question>
You saved a letter yesterday and cannot find it. What do you try first?

- [ ] Write it again
  - The file is most likely still there. You have not looked for it yet.
- [x] Open the program and look at its recent files

The program remembers what you opened last, whatever folder it is in.
</Question>
```

Exactly one `[x]`, not always in the same place. Every wrong option is a mistake people really make, and its inner line answers that mistake without giving the solution away. The last paragraph appears after the right answer.

## Pictures and videos

Do not add screenshots or videos. They grow old, and a person adds them. `Explore` and `Plot` draw graphs of functions, so they have no place here.

## Sources

- Official pages only: the company or the project that makes the program, or a public authority. The check has the list, in `scripts/check-basics.mjs`.
- Open every page before you use it, and read the part for the right version.
- The site is CC BY-SA 4.0. Write your own text. Do not copy or translate the official page: take from it the facts and the names of the buttons.
