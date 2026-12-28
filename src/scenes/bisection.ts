// Παγίδευση μιας ρίζας: κόβουμε το διάστημα στη μέση και κρατάμε το μισό όπου αλλάζει το πρόσημο. Κεφάλαιο: η συνέχεια.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Εκεί όπου η συνάρτηση κάνει άλμα, αν κάνει. */
  jump?: number;
  y: Range;
}
const shapes: Shape[] = [
  { tex: 'x^3+x^2-1', f: (x) => x ** 3 + x * x - 1, y: [-1.3, 1.3] },
  { tex: '\\cos x-x', f: (x) => Math.cos(x) - x, y: [-0.8, 1.3] },
  { name: 'jump', f: (x) => (x < 0.6 ? x - 1 : x), jump: 0.6, y: [-1.3, 1.3] },
];

/** Το διάστημα μετά από n διχοτομήσεις του [0, 1]. */
function halve(f: Fn, n: number): Range {
  let [a, b] = [0, 1];
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2;
    if (f(a) * f(m) < 0) b = m;
    else a = m;
  }
  return [a, b];
}

export default defineScene({
  values: {
    shape: { options: shapes },
    n: { min: 0, max: 12, step: 1, start: 0 },
    zoom: false,
  },
  draw: ({ shape: { f, jump, y }, n, zoom }) => {
    const [a, b] = halve(f, n);
    const [fa, fb, m] = [f(a), f(b), (a + b) / 2];
    const fm = f(m);
    const left = fa * fm < 0;
    const width = b - a;
    // Στη μεγέθυνση φαίνονται το διάστημα, οι δύο άκρες του και ο άξονας.
    const [low, high] = [Math.min(fa, fb), Math.max(fa, fb)];
    const named = zoom || n <= 2;
    return {
      x: zoom ? [a - width / 4, b + width / 4] : [-0.1, 1.1],
      y: zoom ? [low - (high - low) / 4, high + (high - low) / 4] : y,
      areas: [{ x: [a, b] }],
      curves: jump === undefined ? [{ f }] : [{ f, on: [-1, jump - 1e-9] }, { f, on: [jump, 2] }],
      lines: [{ from: [m, 0], to: [m, fm], color: 'copper', dashed: true }],
      points: [
        jump !== undefined && { at: [jump, jump - 1], open: true },
        jump !== undefined && { at: [jump, jump] },
        { at: [a, fa], x: named ? 'a' : undefined },
        { at: [b, fb], x: named ? 'b' : undefined },
        { at: [m, fm], color: 'copper' },
      ],
      out: { a, b, length: n === 0 ? 1 : { top: 1, bottom: 2 ** n }, m, fm },
      when: {
        left,
        right: !left,
        near: Math.abs(fm) < 5e-5,
        trapped: jump === undefined && n >= 10,
        empty: jump !== undefined && n >= 6,
      },
    };
  },
  actions: {
    once: ({ n }) => ({ n: n + 1 }),
  },
});
