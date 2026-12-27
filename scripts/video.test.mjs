// Δοκιμές των βίντεο: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { formula } from '../src/lib/stage.ts';
import { chaptersOf, frameAt, marksIn, schedule, spoken, subtitles, survey, valuesAt, written } from '../src/lib/video.ts';

/** Ένα μικρό βίντεο χωρίς λάθη: δύο κομμάτια, τρεις προτάσεις. */
const good = {
  chapter: 'mathematics/calculus-1/derivative',
  title: { en: 'Title', el: 'Τίτλος' },
  about: { en: 'About', el: 'Περίληψη' },
  parts: [
    {
      title: { en: 'First', el: 'Πρώτο' },
      values: { x: 0, y: 0 },
      lines: [
        { en: 'We call it [h](aitch), | and it moves.', el: 'Το λέμε [h](έιτς), | και κινείται.', to: [{ y: 1 }, { x: 4, over: 6, steady: true }] },
        { en: 'It comes back.', el: 'Γυρίζει πίσω.', to: [{ x: 0.1, over: 1 }] },
      ],
      draw: ({ x, y }) => [formula(x * 100, 50, 'h^2', { show: y })],
    },
    { title: { en: 'Second', el: 'Δεύτερο' }, values: {}, lines: [{ en: 'The end.', el: 'Τέλος.' }], draw: () => [false, 'end'] },
  ],
};
const plan = schedule(good, 'en', [2, 1, 1]);
const [first, second] = plan.parts[0].lines;
const problemsOf = (change) => survey({ ...good, parts: [{ ...good.parts[0], ...change }] }).map(({ text }) => text).join('\n');

test('άλλο γράφεται, άλλο διαβάζεται, και τα σημάδια δεν φαίνονται πουθενά', () => {
  assert.equal(written(good.parts[0].lines[0].el), 'Το λέμε h, και κινείται.');
  assert.equal(spoken(good.parts[0].lines[0].el), 'Το λέμε έιτς, και κινείται.');
  const [start, mark] = marksIn('one two, | one two.');
  assert.equal(start, 0);
  assert.ok(mark > 0.5 && mark < 0.7, `το κόμμα μετρά για παύση: ${mark}`);
});

test('μια μεγάλη κίνηση κρατά την επόμενη πρόταση ώσπου να τελειώσει', () => {
  const [, move] = first.moves;
  assert.ok(move.from > first.from && move.from < first.until);
  assert.equal(move.until - move.from, 6);
  assert.ok(second.from > move.until, 'η δεύτερη πρόταση περιμένει την κίνηση');
  assert.ok(plan.parts[1].start >= second.until);
  assert.ok(plan.duration > plan.parts[1].lines[0].until);
});

test('οι τιμές φτάνουν ακριβώς εκεί που ζητήθηκε', () => {
  const at = (t) => valuesAt(plan.parts[0], t);
  assert.deepEqual(at(0), { x: 0, y: 0 });
  const [, move] = first.moves;
  assert.ok(Math.abs(at((move.from + move.until) / 2).x - 2) < 1e-9, 'σταθερή ταχύτητα: στη μισή ώρα ο μισός δρόμος');
  assert.deepEqual(at(move.until), { x: 4, y: 1 });
  assert.deepEqual(at(99), { x: 0.1, y: 1 });
});

test('κάθε στιγμή δείχνει το δικό της κομμάτι', () => {
  assert.match(frameAt(plan, 1, 'el'), /^<section style="opacity:1\.000"><h1>Πρώτο<\/h1>.*katex/);
  assert.match(frameAt(plan, plan.duration, 'en'), /^<section style="opacity:1\.000"><h1>Second<\/h1>end<\/section>$/);
  assert.match(frameAt(plan, plan.parts[1].start, 'en'), /^<section style="opacity:0\.000">/);
});

test('υπότιτλοι και κεφάλαια στη μορφή που διαβάζει το YouTube', () => {
  const [head, one] = subtitles(plan).split('\n\n');
  assert.equal(head, 'WEBVTT');
  assert.equal(one, '00:00:00.700 --> 00:00:02.700\nWe call it h, and it moves.');
  assert.match(chaptersOf(plan, 'el'), /^0:00 Πρώτο\n0:1\d Δεύτερο$/);
});

test('λάθη που πρέπει να πιαστούν σε ένα βίντεο', () => {
  const [line] = good.parts[0].lines;
  assert.deepEqual(survey(good), []);
  for (const [what, change, message] of [
    ['σημάδι που λείπει από τη μία γλώσσα', { lines: [{ ...line, el: 'Το λέμε h, και κινείται.' }] }, /είναι 1 στα αγγλικά και 0 στα ελληνικά/],
    ['αλλαγή χωρίς σημάδι', { lines: [{ ...line, to: [{}, {}, { x: 1 }] }] }, /στο to είναι 3, αλλά η πρόταση έχει θέση για 2/],
    ['σημάδι κολλημένο σε λέξη', { lines: [{ ...line, en: 'We call it h,| and it moves.' }] }, /θέλει κενό/],
    ['τύπος που δεν γράφεται', { draw: () => [formula(0, 0, '\\frac{1}')] }, /βγάζει σφάλμα/],
    ['τιμή που δεν υπάρχει', { draw: ({ z }) => [formula(z, 0, 'h')] }, /έχει μέσα της NaN/],
    ['σφάλμα μόνο στη μέση μιας κίνησης', { draw: ({ x }) => (x > 1 && x < 3 ? missing : []) }, /missing is not defined/],
  ]) assert.match(problemsOf(change), message, what);
});
