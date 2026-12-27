// Ο ορισμός του ορίου ως παιχνίδι: για ένα ε, βρες δ ώστε η καμπύλη να μη βγαίνει από τη λωρίδα. Κεφάλαιο: τα όρια.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Το σημείο a και ο αριθμός L που δοκιμάζουμε ως όριο. */
  a: number;
  L: number;
  x: Range;
  y: Range;
}
const shapes: Shape[] = [
  { tex: 'x^2', f: (x) => x * x, a: 1, L: 1, x: [-0.6, 2.6], y: [-0.7, 3] },
  { tex: '\\frac{x^2-1}{x-1}', f: (x) => (x === 1 ? NaN : x + 1), a: 1, L: 2, x: [-0.6, 2.6], y: [-0.5, 3.8] },
  { tex: '\\frac{|x|}{x}', f: (x) => (x === 0 ? NaN : Math.sign(x)), a: 0, L: 1, x: [-1.8, 1.8], y: [-1.8, 2.6] },
];

export default defineScene({
  values: {
    shape: { options: shapes },
    epsilon: { min: 0.1, max: 1.5, step: 0.05, start: 0.5 },
    delta: { min: 0.01, max: 1.5, step: 0.01, start: 0.5 },
  },
  draw: ({ shape: { f, a, L, x, y }, epsilon, delta }) => {
    // Πόσο μακριά από το L φτάνει η f όταν το x απέχει από το a λιγότερο από δ.
    const steps = Array.from({ length: 100 }, (_, i) => ((i + 1) / 100) * delta);
    const farthest = Math.max(...steps.flatMap((d) => [Math.abs(f(a - d) - L), Math.abs(f(a + d) - L)]));
    const works = farthest <= epsilon + 1e-9;
    return {
      x,
      y,
      areas: [
        { y: [L - epsilon, L + epsilon], color: 'blue' },
        { x: [a - delta, a + delta] },
      ],
      curves: [{ f }, { f, on: [a - delta, a - 1e-6], color: 'copper' }, { f, on: [a + 1e-6, a + delta], color: 'copper' }],
      lines: [
        { y: L + epsilon, label: 'L+\\varepsilon', color: 'blue', dashed: true },
        { y: L - epsilon, label: 'L-\\varepsilon', color: 'blue', dashed: true },
        { x: a - delta, label: 'a-\\delta', dashed: true },
        { x: a + delta, label: 'a+\\delta', dashed: true },
      ],
      points: [
        { at: [a, L], x: 'a', y: 'L', open: !Number.isFinite(f(a)) },
        { at: [a, L + epsilon], color: 'blue', drag: (_, y) => ({ epsilon: y - L }) },
        { at: [a + delta, L], color: 'copper', drag: (x) => ({ delta: x - a }) },
      ],
      out: { farthest, epsilon },
      when: { works, fails: !works },
    };
  },
  actions: {
    halve: ({ epsilon }) => ({ epsilon: Math.max(0.1, epsilon / 2) }),
  },
});
