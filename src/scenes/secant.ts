// Η τέμνουσα γίνεται εφαπτομένη όσο το h μικραίνει. Κεφάλαιο: η παράγωγος.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Η παράγωγος, ή undefined όπου δεν υπάρχει. */
  slope: (x: number) => number | undefined;
  x: Range;
  y: Range;
}
const shapes: Shape[] = [
  { tex: 'x^2', f: (x) => x * x, slope: (x) => 2 * x, x: [-2.8, 2.8], y: [-1.5, 6.6], set: { a: { start: 1 }, h: { start: 1 } } },
  { tex: '\\sin x', f: Math.sin, slope: Math.cos, x: [-4.2, 4.2], y: [-2.1, 2.1], set: { a: { start: 0, min: -4, max: 4 }, h: { start: 1.5 } } },
  { tex: 'x^3-3x', f: (x) => x ** 3 - 3 * x, slope: (x) => 3 * x * x - 3, x: [-2.7, 2.7], y: [-4.4, 4.4], set: { a: { start: 0.5, min: -2.2, max: 2.2 }, h: { start: 1 } } },
  { tex: '|x|', f: Math.abs, slope: (x) => (x === 0 ? undefined : Math.sign(x)), x: [-2.8, 2.8], y: [-1, 3], set: { a: { start: 0 }, h: { start: 1 } } },
];
/** Πού μπορεί να πάει το a, όταν η συνάρτηση δεν ορίζει κάτι άλλο. */
const range = { min: -2.5, max: 2.5, step: 0.1, start: 1 };

export default defineScene({
  values: {
    shape: { options: shapes },
    a: range,
    h: { min: -2.5, max: 2.5, step: 0.05, start: 1 },
    tangent: false,
  },
  // Και το δεύτερο σημείο μένει μέσα στην εικόνα.
  limit: ({ shape, a, h }) => {
    const { min, max } = { ...range, ...shape.set?.a };
    return { h: Math.min(max - a, Math.max(min - a, h)) };
  },
  draw: ({ shape: { f, slope, x, y }, a, h, tangent }) => {
    const [fa, fb] = [f(a), f(a + h)];
    const secant = (fb - fa) / h;
    const derivative = slope(a);
    return {
      x,
      y,
      curves: [{ f }],
      lines: [
        tangent && derivative !== undefined && { through: [a, fa], slope: derivative, color: 'blue' },
        ...(h === 0 ? [] : [
          { through: [a, fa], slope: secant },
          { from: [a, fa], to: [a + h, fa], label: h, place: fb > fa ? 's' : 'n', color: 'muted', dashed: true },
          { from: [a + h, fa], to: [a + h, fb], label: fb - fa, place: h < 0 ? 'w' : 'e', color: 'muted', dashed: true },
        ] as const),
      ],
      points: [
        { at: [a, fa], x: 'a', drag: (x) => ({ a: x }) },
        h !== 0 && { at: [a + h, fb], x: 'a+h', color: 'copper', drag: (x) => ({ h: x - a }) },
      ],
      out: {
        quotient: { top: [fb, '−', fa], bottom: h, digits: 6 },
        slope: h === 0 ? '0/0' : secant,
        derivative,
      },
      when: {
        tangent: tangent && derivative !== undefined,
        zero: h === 0,
        corner: h !== 0 && tangent && derivative === undefined,
      },
    };
  },
  actions: {
    shrink: ({ h }) => ({ h: Math.sign(h) * Math.max(0.001, Math.abs(h) / 10) }),
  },
});
