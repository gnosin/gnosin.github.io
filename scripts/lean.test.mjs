// Δοκιμές της σύνδεσης των σελίδων με τη Lean: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bundle, compare, leanFileOf, placesOf, statementsOf } from './lean.mjs';

const source = `import Mathlib

/-! # Τίτλος -/

/-- > $\\lim_{x\\to a}f(x)=L$ means: for every
> $\\varepsilon>0$ there is a $\\delta>0$

Εξήγηση που δεν είναι στη σελίδα.

> The value at $a$ plays no part. -/
def HasLimit (f : ℝ → ℝ) : Prop := True

/-- Βοηθητικό, χωρίς φράση. -/
theorem helper : 1 = 1 := rfl

/-- > $$ x^2\\to 1 $$ -/
theorem square : 1 = 1 := by
  rfl
`;
const page = `## Limits

:::note[Definition]
Here $\\lim_{x\\to a}f(x)=L$ means: for every $\\varepsilon>0$
there is a $\\delta>0$ that works. The value at $a$ plays no part.
:::

$$
x^2\\to 1
$$
`;

test('το αρχείο ενός κεφαλαίου βγαίνει από τη διαδρομή του', () => {
  assert.equal(leanFileOf('mathematics/calculus-1/differentiation-rules'), 'lean/Gnosin/Calculus1/DifferentiationRules.lean');
});

test('διαβάζει τις φράσεις πάνω από κάθε πρόταση', () => {
  const [limit, helper, square] = statementsOf(source);
  assert.deepEqual([limit.name, limit.isProof], ['HasLimit', false]);
  assert.deepEqual(limit.quotes, [
    { line: 5, text: '$\\lim_{x\\to a}f(x)=L$ means: for every $\\varepsilon>0$ there is a $\\delta>0$' },
    { line: 10, text: 'The value at $a$ plays no part.' },
  ]);
  assert.deepEqual([helper.name, helper.quotes], ['helper', []]);
  assert.deepEqual([square.isProof, square.quotes[0].text], [true, '$$ x^2\\to 1 $$']);
});

test('βρίσκει μια φράση όπου κι αν αλλάζει γραμμή', () => {
  const [place] = placesOf('for every $\\varepsilon>0$ there is a $\\delta>0$', page);
  assert.equal(page.slice(place.from, place.to), 'for every $\\varepsilon>0$\nthere is a $\\delta>0$');
  assert.deepEqual(placesOf('$x^3$', page), []);
});

test('λέει όταν η σελίδα άλλαξε μετά την απόδειξη', () => {
  assert.deepEqual(compare(source, page).missing, []);
  const { missing } = compare(source, page.replace('x^2\\to 1', 'x^2\\to 2'));
  assert.deepEqual(missing, [{ name: 'square', line: 16, text: '$$ x^2\\to 1 $$' }]);
});

test('λέει ποιο θεώρημα της σελίδας δεν έχει πρόταση στη Lean', () => {
  assert.deepEqual(compare(source, page).bare, []);
  const more = `${page}\n:::note[Theorem]\nEvery limit is unique.\n:::\n\n:::note[Tip]\nRest.\n:::\n`;
  assert.deepEqual(compare(source, more).bare, [{ index: more.indexOf(':::note[Theorem]') }]);
});

test('ξέρει ποιοι τύποι έχουν πρόταση στη Lean', () => {
  const { covers } = compare(source, page);
  assert.equal(covers(page.indexOf('\\lim')), true);
  assert.equal(covers(page.indexOf('## Limits')), false);
});

test('στέλνει μόνο κώδικα, με τη σωστή σειρά, και βρίσκει ξανά τη γραμμή', () => {
  const files = {
    'lean/Gnosin/A.lean': 'import Mathlib\n\n/-- Σχόλιο\nσε δύο γραμμές -/\ntheorem Gnosin.a : 1 = 1 := rfl\n',
    'lean/Gnosin/B.lean': 'import Gnosin.A\n\ntheorem Gnosin.b : 2 = 2 := rfl\n',
  };
  const { text, placeOf } = bundle(['lean/Gnosin/B.lean', 'lean/Gnosin/A.lean'], (file) => files[file]);
  const lines = text.split('\n');
  assert.ok(!/Gnosin|Σχόλιο|import Chapter/.test(text));
  const [a, b] = ['theorem Chapter.a', 'theorem Chapter.b'].map((start) => lines.findIndex((line) => line.startsWith(start)) + 1);
  assert.ok(a < b);
  assert.deepEqual([placeOf(a), placeOf(b)], ['lean/Gnosin/A.lean:5', 'lean/Gnosin/B.lean:3']);
  assert.throws(() => bundle(['lean/Gnosin/C.lean'], (file) => files[file]), /C\.lean/);
});
