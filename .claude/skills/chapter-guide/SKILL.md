---
name: chapter-guide
description: How a mathematics chapter of this site is built - sections, style, formulas, components, sources. Use when you write, edit or review a page under src/content/docs/mathematics.
user-invocable: false
---

# How a chapter is built

The reader learns alone. There is no teacher to ask, the screen is often a phone, and school may be years ago. So a chapter starts from a problem, shows it in a picture, and only then gives the definition.

The model is `src/content/docs/mathematics/calculus-1/derivative.mdx`.

## Sections

Use these headings in this order. Leave a section out only when it has nothing to say.

| Heading | What goes in it |
|---|---|
| none | "After this chapter you will be able to:" and 3–5 abilities. Then what the reader needs to know first. |
| `## The problem` | One concrete situation with numbers. The reader guesses before the answer comes. |
| `## The picture` | The same idea in a picture the reader moves (`Explore`), with two or three things to try. Answers in `<details>`. |
| `## The definition` | A reminder of what it builds on, then `:::note[Definition]` or `:::note[Theorem]`. Proofs in `<details>` with the summary "Proof". |
| `## A worked example` | Every step, numbered in bold: `**1. Write the difference quotient.**` |
| `## Your turn` | `### With hints`: one `<details>` per hint, then the answer. `### On your own`: the solution in `<details>`. |
| its own heading | Special cases, or where the idea stops working. |
| `## Common mistakes` | `:::caution[Watch out for these]` with 2–4 mistakes and what to do instead. |
| `## Check yourself` | 3–5 questions. At least one goes back to an earlier chapter and starts with "From earlier material:". |
| `## Where it is used` | A real use in computing or AI, with numbers. A few lines of Python when they help. |
| `## Summary` | 3–5 points, then one sentence about the next chapter. |
| `## Watch and read more` | One video and two or three links. |

The model chapter is about 380 lines. Stay near that length. If the brief does not fit, say so instead of squeezing it in.

## Style

- British spelling: metres, colour, travelled.
- Short sentences and everyday words. Explain a term the first time it appears, then keep using the same word for it.
- "You" for what the reader does, "we" for what we work out together.
- Give the reason for a step: "We may divide by $h$, because $h\neq 0$."
- Leave out "simply", "obviously", "of course" and "easy". They make a stuck reader feel worse.
- No numbers without a source or a calculation, no invented quotes, no history you have not checked.

## Formulas

- `$…$` inside a sentence. For a formula on its own, put `$$` alone on the line before it and on the line after it.
- No words inside a formula, so no `\text`. Units stay outside: `$2.1$ m/s`.
- A formula on its own has to fit on a phone, about 18em. The check tells you when it doesn't. Split it with `\begin{aligned}`, one `=` per line, and `\\[2ex]` after a line with fractions.
- Decimals with a point. Steps of a sequence with arrows: `$4\to 3.2\to 2.56$`.
- `\ln` for the natural logarithm. `\log` would mean base 10.
- In a table write `\lvert x\rvert`, because `|` ends the cell.
- In the text, `{` and `<` break the page. Put them in a formula or in backticks.

## Components

Import only what the chapter uses: `import Plot from '@components/Plot.astro';`

### Plot

A graph drawn during the build. No image file.

```mdx
<Plot
  x={[-2, 2]}
  y={[-1.5, 1.5]}
  height={280}
  yTicks={[-1, 1]}
  alt="Graph of the cube root of x. At 0 the curve is vertical for an instant."
  curves={[{ f: Math.cbrt, label: 'y=\\sqrt[3]{x}', at: 1.3, place: 'se' }]}
  lines={[{ from: [0, -1.4], to: [0, 1.4], color: 'blue', dashed: true }]}
  points={[{ at: [0, 0], color: 'copper' }]}
>
The dashed line is the tangent at $0$. It is vertical, so it has no slope.
</Plot>
```

- `x` and `y` are the visible part of the plane. `alt` tells someone who cannot see the graph what matters in it. The caption is optional; without one, close with `/>`.
- A curve takes `f` (JavaScript), `label`, `at` (the x where the label sits), `place` (`n ne e se s sw w nw`), `on: [from, to]` to draw a part of it, and `color`. Draw a function with a jump as two curves.
- A point takes `at: [x, y]`, `label`, `place`, `color`, and `open: true` for a hollow point. `x: 'a'` and `y: 'L'` write a letter on the axis, next to the point.
- A line takes `from` and `to`, or `through` and `slope`, or only `x` or `y` for a line across the whole picture with its label on the axis. Also `label`, `place`, `color`, `dashed`.
- `areas` are coloured parts: `{ x: [1, 2] }` a strip, `{ x: [1, 2], y: [0, 3] }` a box, `{ under: f, on: [0, 2] }` the area under a curve.
- Labels are formulas without `$`, with every backslash doubled.
- Colours mean something: `ink` the function, `copper` what changes or what we look at, `blue` the tangent or the limit, `muted` helper lines.
- `equal` gives both axes the same scale. Use it when slopes or angles matter. Otherwise set `height`; the width is 480.
- `xTicks` and `yTicks` take numbers, or `[1.5, 'a+h']` for a label of your own. Use few, and none where a curve would cross them.

### Question

```mdx
<Question>
What is the derivative of $f(x)=x^2+1$ at $a$?

- [ ] $2a+1$
  - The $1$ is in both $f(a+h)$ and $f(a)$, so it cancels when you subtract.
- [x] $2a$
- [ ] $a^2+1$
  - That is the value $f(a)$, not the slope.

Adding $1$ moves the whole graph up without changing any slope.
</Question>
```

Exactly one `[x]`, not always in the same place. Every wrong option is a mistake people really make, and its inner line answers that mistake without giving the solution away. The last paragraph appears after the right answer.

### Video

`<Video youtube="9vKqVkMQHKk" title="The paradox of the derivative" by="3Blue1Brown" minutes={17} />`

It loads only when the reader presses play. Before you use a video, check that it exists and that the title, the channel and the length are right:

```bash
curl -s "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=ID"
curl -s "https://www.youtube.com/watch?v=ID" | grep -o '"lengthSeconds":"[0-9]*"' | head -1
```

### Explore

A picture that the reader moves, with sliders, buttons and points to drag. Every mathematics chapter has at least one, about its main idea. The drawing is its scene, one file in `src/scenes/` that both languages share. The page has only the words:

```mdx
<Explore scene="secant" alt="Interactive picture: the secant line through two points of a curve">
  <label for="a">Point $a$</label>
  <label for="h">Step $h$</label>
  <label for="shrink">Make $h$ 10 times smaller</label>

  <p class="copper">Slope of the secant = **<output name="slope" />**</p>
  <p data-when="zero">With $h=0$ the two points become one.</p>
</Explore>
```

- `<label for="…">` names a slider, a choice, a checkbox or a button.
- `<output name="…" />` is a value that changes. The `=` before it becomes `≈` when the value is rounded.
- A line with `data-when="…"` is there only while that is true. Use it to say what the reader sees at that moment.
- `class="copper"`, `"blue"` or `"ink"` puts the colour of a curve in front of the line.

A scene has this form. A complete one is `src/scenes/secant.ts`; read it before you write your first.

```ts
// Η τέμνουσα γίνεται εφαπτομένη όσο το h μικραίνει. Κεφάλαιο: η παράγωγος.
import { defineScene } from '../lib/scene.ts';

const f = (x: number) => x * x;

export default defineScene({
  x: [-2.8, 2.8],
  y: [-1.5, 6.6],
  values: {
    a: { min: -1.5, max: 1.5, step: 0.1, start: 1 },
    h: { min: -1, max: 1, step: 0.05, start: 1 },
  },
  draw: ({ a, h }) => {
    const slope = (f(a + h) - f(a)) / h;
    return {
      curves: [{ f }],
      lines: [h !== 0 && { through: [a, f(a)], slope }],
      points: [
        { at: [a, f(a)], x: 'a', drag: (x) => ({ a: x }) },
        { at: [a + h, f(a + h)], x: 'a+h', color: 'copper', drag: (x) => ({ h: x - a }) },
      ],
      out: { slope: h === 0 ? '0/0' : slope },
      when: { zero: h === 0 },
    };
  },
  actions: {
    shrink: ({ h }) => ({ h: h / 10 }),
  },
});
```

- `values` are what the reader changes: a slider as above (`min`, `max` and `start` are multiples of `step`), `true` or `false` for a checkbox, or `{ options: [ … ] }` for a choice. An option has `tex: 'x^2'`, or `name: 'left'` with its word in `<label for="left">`, and whatever `draw` needs from it, such as `f`. With `set: { a: { start: 0 } }` it also changes sliders.
- `draw` gets the current values and returns what a `Plot` takes, with `out` and `when` for the words. It can also return `x` and `y`. A point with `drag` can be dragged. In a list, `false` is left out.
- `out` takes a number, a text, `{ top, bottom }` for a fraction or `{ tex }` for a formula.
- `actions` are the buttons. `limit` corrects values that do not go together.
- The same values always give the same picture: no time, no random numbers, nothing kept from the last call.
- Every value that a point drags has a slider too, for people who use a keyboard.
- One idea in each picture and at most four things to change. Ask for a guess before it.

### Comments for the check

`npm run -s check -- <slug>` works out both sides of the equations, limits, derivatives and integrals of the English page, the labels of the curves, and the tables that have a formula in every heading. It learns what `$f$` is from the text, so write `$f(x)=x^2$` first. It also tries every scene with up to 4,000 combinations of its values. Three comments help it, and the reader never sees them:

- `{/* check: $4-0.1\cdot 8=3.2$ */}` for a calculation that the text gives in words.
- `{/* check: $h$ | $s(1+h)-s(1)$ | $\frac{s(1+h)-s(1)}{h}$ */}` right before a table: the formula of each column, first the letter.
- `{/* condition: $x^2=2x$ */}` for an equation to solve, because it is not true for every $x$.

With `--math` at the end it lists what it could not work out. It cannot see wrong logic, such as a theorem the wrong way round or a missing condition, or a wrong number inside a sentence.

### Lean

A chapter can have a file in `lean/Gnosin/`, such as `Calculus1/Limits.lean` for `calculus-1/limits`. There Lean has proved its definitions, theorems and examples. The lines with `>` above a statement quote the English page word for word, and the check says when a quoted sentence is no longer on the page. If only the wording changed, change the quote. If the mathematics changed, change the statement and its proof too, and run `npm run -s lean -- <slug>`.

Lean says that a statement is true, not that it says the same as the page.

## Facts and sources

- Work out every number and run every piece of code with Python. Write down what it really printed.
- Open every link before you use it.
- The site is CC BY-SA 4.0. Write your own text, examples, exercises and pictures. OpenStax Calculus and MIT OpenCourseWare are CC BY-NC-SA, so link to them and do not copy, adapt or translate them.
