// Δοκιμές των σχημάτων: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { drawPicture } from '../src/lib/picture.ts';
import { settle, startOf, survey, writeOut } from '../src/lib/scene.ts';
import { checkMath } from './check-math.mjs';
import { overlapsIn, picturesOf, scenes } from './pictures.mjs';

const tex = (formula) => ({ html: `[${formula}]`, width: formula.length * 0.6 });
const slider = { min: 0, max: 4, step: 0.5, start: 1 };
/** Ένα μικρό σχήμα χωρίς λάθη: ένα σημείο που σέρνεται, ένα κουτάκι, ένα κουμπί. */
const good = {
  x: [-1, 5],
  y: [-1, 3],
  values: { a: slider, more: false },
  draw: ({ a, more }) => ({
    points: [{ at: [a, 1], x: 'a', drag: (x) => ({ a: x }) }],
    out: { square: a * a, half: more ? a / 2 : undefined },
    when: { more },
  }),
  actions: { next: ({ a }) => ({ a: a + 1 }) },
};
const words = `<label for="a">Point</label><label for="more">More</label><label for="next">Next</label>
  <p>The square is <output name="square" />.</p>
  <p data-when="more">Half of it is <output name="half" />.</p>`;
const problemsOf = (change, text = words) => survey({ ...good, ...change }, text).problems.join('\n');

test('ένα σωστό σχήμα δεν έχει προβλήματα, και οι τύποι του μαζεύονται', () => {
  const { problems, formulas } = survey(good, words);
  assert.deepEqual(problems, []);
  assert.deepEqual([...formulas], ['a']);
});

test('λάθη που πρέπει να πιαστούν σε ένα διαδραστικό σχήμα', () => {
  const point = (dot) => ({ draw: (state) => ({ ...good.draw(state), points: [{ at: [state.a, 1], ...dot(state) }] }) });
  for (const [what, change, message] of [
    ['το drag δίνει άλλη τιμή από αυτήν που έχει το σημείο', point(() => ({ drag: (x) => ({ a: x - 1 }) })), /Το drag δεν συμφωνεί/],
    ['σημείο που χάνεται έξω από την εικόνα', { x: [-1, 3] }, /βγαίνει από την εικόνα/],
    ['drag σε τιμή χωρίς ρυθμιστικό', point(() => ({ drag: () => ({ b: 1 }) })), /δεν έχει ρυθμιστικό/],
    ['σημείο χωρίς θέση', point(({ a }) => ({ at: [a, 1 / (a - 2) - 1 / (a - 2)] })), /NaN.*a=2/],
    ['σφάλμα μόνο για κάποια τιμή', { draw: ({ a }) => (a === 4 ? missing : good.draw({ a })) }, /missing is not defined \(με a=4/],
    ['αρχή έξω από τα όρια', { values: { ...good.values, a: { ...slider, start: 9 } } }, /ξεκινά από 9/],
    ['αρχή που δεν ταιριάζει στο βήμα', { values: { ...good.values, a: { ...slider, start: 1.2 } } }, /δεν είναι πολλαπλάσιό του/],
    ['ανάποδο διάστημα', { y: [3, -1] }, /ανάποδα/],
    ['λάθος όνομα ρύθμισης', point(() => ({ colour: 'copper' })), /Στο points δεν υπάρχει «colour»/],
    ['χρώμα που δεν υπάρχει', point(() => ({ color: 'red' })), /Το color δεν μπορεί να είναι «red»/],
    ['λίστα που δεν είναι λίστα', { draw: () => ({ points: false }) }, /είναι πάντα λίστα/],
    ['λάθος όνομα στο ίδιο το σχήμα', { limits: () => ({}) }, /δεν έχει ρύθμιση «limits»/],
    ['επιλογή χωρίς όνομα', { values: { ...good.values, f: { options: [{ f: Math.sin }] } } }, /ούτε tex ούτε name/],
    ['επιλογή που ορίζει κάτι που δεν υπάρχει', { values: { ...good.values, f: { options: [{ tex: 'x', set: { b: { start: 1 } } }] } } }, /ορίζει με το set το b/],
    ['τιμή που φαίνεται και δεν υπάρχει', { draw: (state) => ({ ...good.draw(state), out: { square: NaN, half: 1 } }) }, /Το out\.square φαίνεται/],
  ]) assert.match(problemsOf(change), message, what);
});

test('τα λόγια και το σχήμα έχουν τα ίδια ονόματα', () => {
  assert.match(problemsOf({}, words.replace(/<label for="a">.*?<\/label>/, '')), /Λείπει από τα λόγια το <label for="a">/);
  assert.match(problemsOf({}, words.replace('name="square"', 'name="cube"')), /Λείπει.*square[\s\S]*Τα λόγια έχουν <output name="cube" \/>/);
  assert.match(problemsOf({}, words.replaceAll('data-when="more"', 'data-when="less"')), /Τα λόγια έχουν data-when="less"/);
  const rules = { values: { ...good.values, rule: { options: [{ name: 'left' }, { name: 'right' }] } } };
  assert.match(problemsOf(rules, `${words}<label for="rule">Rule</label><label for="left">left</label>`), /^Λείπει από τα λόγια το <label for="right">\.$/);
});

test('οι τιμές μένουν στα όρια και στα βήματά τους', () => {
  const start = startOf(good);
  assert.deepEqual(start, { a: 1, more: false });
  assert.equal(settle(good, start, { a: 2.26 }, true).a, 2.5);
  assert.equal(settle(good, start, { a: 2.26 }).a, 2.26);
  assert.equal(settle(good, start, { a: 99 }, true).a, 4);
  assert.equal(settle(good, start, { a: 0.1 + 0.2 }).a, 0.3);
  assert.equal(settle({ ...good, limit: ({ a }) => ({ a: Math.min(a, 2) }) }, start, { a: 3 }).a, 2);
  // Κάθε επιλογή μπορεί να έχει τα δικά της όρια.
  const options = [{ tex: 'x' }, { tex: 'x^2', set: { a: { max: 2, start: 0.5 } } }];
  const scene = { ...good, values: { ...good.values, f: { options } } };
  assert.equal(startOf(scene, { f: options[1] }).a, 0.5);
  assert.equal(settle(scene, startOf(scene), { f: options[1], a: 3 }).a, 2);
});

test('πώς γράφονται οι τιμές', () => {
  const write = (out, lang = 'en') => writeOut(out, lang, tex);
  assert.deepEqual(write(2.5), { html: '2.5', rounded: false });
  assert.deepEqual(write(2 / 3), { html: '0.6667', rounded: true });
  assert.deepEqual(write(-2.5, 'el'), { html: '−2,5', rounded: false });
  assert.deepEqual(write([0.36, '−', -1.2]), { html: '0.36 − (−1.2)', rounded: false });
  assert.deepEqual(write('a < b & c'), { html: 'a &lt; b &amp; c', rounded: false });
  assert.deepEqual(write({ tex: 'x^2' }), { html: '[x^2]', rounded: false });
  assert.deepEqual(write({ top: [1.002001, '−', 1], bottom: 0.001, digits: 6 }), { html: '<span class="frac"><span>1.002001 − 1</span><span>0.001</span></span>', rounded: false });
  assert.equal(write(undefined).html, '');
});

test('η εικόνα: ετικέτες που δεν πέφτουν η μία πάνω στην άλλη και χωρούν κάτω από τον άξονα', () => {
  const draw = (points, more) => drawPicture({ x: [-1, 5], y: [0, 3], points, ...more }, { width: 400, lang: 'en', tex, live: true });
  const lefts = ({ labels }) => [...labels.matchAll(/left:([\d.]+)%/g)].map((m) => Number(m[1]) * 4);
  const [a, b] = lefts(draw([{ at: [2, 1], x: 'a' }, { at: [2.01, 1], x: 'a+h' }]));
  assert.ok(b - a > ((tex('a').width + tex('a+h').width) / 2) * 17, 'τα a και a+h απέχουν όσο χρειάζεται');
  assert.ok(Math.abs((a + b) / 2 - draw([]).view.X(2)) < 5, 'και μένουν γύρω από τη θέση τους');
  const { view, height } = draw([{ at: [2, 1], x: 'a' }]);
  assert.ok(height - view.Y(0) > 40, 'χωρούν οι αριθμοί και τα γράμματα');
  assert.ok(Math.abs(view.fromX(view.X(1.3)) - 1.3) < 1e-9 && Math.abs(view.fromY(view.Y(0.7)) - 0.7) < 1e-9);
  // Ένας αριθμός πάνω σε πολύ μικρό τμήμα κρύβεται.
  const line = (to) => draw([], { lines: [{ from: [0, 1], to: [to, 1], label: 7 }] }).labels;
  assert.match(line(2), />7</);
  assert.equal(line(0.1), '');
});

test('ετικέτες που δεν διαβάζονται καθαρά', () => {
  const said = (picture) => overlapsIn({ x: [-0.15, 1.6], y: [-0.15, 1.2], equal: true, xTicks: [], yTicks: [], ...picture }).join('\n');
  const circle = [{ f: (x) => Math.sqrt(1 - x * x), on: [0, 1] }];
  const P = (place) => [{ at: [0.6967, 0.7174], label: 'P', place }];
  assert.match(said({ curves: circle, points: P('nw') }), /^Η ετικέτα P πέφτει πάνω σε γραμμή/);
  assert.equal(said({ curves: circle, points: P('ne') }), '');
  assert.match(said({ xTicks: [1], points: [{ at: [1, 0], label: 'A', place: 's' }] }), /^Η ετικέτα A πέφτει πάνω στον αριθμό 1 /);
  assert.equal(said({ xTicks: [1], points: [{ at: [1, 0], label: 'A', place: 'ne' }] }), '');
  const two = (gap) => [{ at: [0.5, 0.5], label: 'P', place: 'n' }, { at: [0.5 + gap, 0.5], label: 'Q', place: 'n' }];
  assert.equal(said({ points: two(0.02) }), 'Οι ετικέτες P και Q πέφτουν η μία πάνω στην άλλη.');
  // Στο κινητό η εικόνα μικραίνει και τα γράμματα όχι.
  assert.equal(said({ points: two(0.07) }), 'Σε κινητό: Οι ετικέτες P και Q πέφτουν η μία πάνω στην άλλη.');
  assert.equal(said({ points: two(0.3) }), '');
  assert.match(said({ points: [{ at: [1.5, 0.5], label: 'f(x)=x^2+1', place: 'e' }] }), /βγαίνει από την εικόνα/);
});

test('τα σχήματα μιας σελίδας', () => {
  const page = (body) => picturesOf({ body }).flatMap(({ problems }) => problems).join('\n');
  assert.equal(page('<Plot x={[0, 1]} y={[0, 1]} equal alt="A > B" curves={[{ f: (x) => x, label: `y=x` }]} />'), '');
  assert.match(page('<Plot x={[0, 1]} y={[0, 1]} alt="" lines={[{ from: [0, 0], to: [1, 1], colour: "blue" }]} />'), /Στο lines δεν υπάρχει «colour»/);
  assert.match(page('<Plot x={[0, 1} y={[0, 1]} alt="" />'), /δεν διαβάζονται/);
  assert.match(page('<Plot x={[0, 1]} alt="" />'), /Λείπει το x ή το y/);
  assert.match(page('<Plot x={[0, 1]} y={[0, 1]} alt="" points={[{ at: [0, 0], x: "a_{1" }]} />'), /Λάθος στην ετικέτα a_{1/);
  assert.match(page('<Explore scene="nothing" alt="">\n</Explore>'), /src\/scenes\/nothing\.ts: δεν υπάρχει/);
  assert.equal(page('```mdx\n<Explore scene="nothing" alt="">\n```'), '');

  scenes.set('test', { scene: { ...good, values: { ...good.values, f: { options: [{ tex: 'x^2', f: (x) => x ** 2 }, { tex: '\\sin x', f: Math.cos }] } } } });
  const body = `<Explore scene="test" alt="">\n${words}<label for="f">Function</label>\n</Explore>`;
  assert.equal(page(body), '');
  const { problems, verified } = checkMath({ body });
  assert.equal(verified, 1);
  assert.match(problems[0].text, /ο τύπος \\sin x δεν είναι η καμπύλη/);
  scenes.set('test', { scene: { ...good, draw: (state) => ({ ...good.draw(state), curves: [{ f: Math.sin, label: '\\sin{x' }] }) } });
  assert.match(page(body.replace(/<label for="f">.*/, '')), /Λάθος στην ετικέτα/);
});
