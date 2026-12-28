// Το όριο ακολουθίας ως παιχνίδι: για ένα ε, βρες τον όρο n0 από τον οποίο όλοι μένουν στη λωρίδα. Κεφάλαιο: οι ακολουθίες.
import type { Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  a: (n: number) => number;
  y: Range;
}
const shapes: Shape[] = [
  { tex: '2-\\frac{2}{2^n}', a: (n) => 2 - 2 / 2 ** n, y: [-0.3, 3], set: { L: { min: 1, max: 2.5, start: 2 } } },
  { tex: '\\frac{1}{n}', a: (n) => 1 / n, y: [-0.6, 1.6], set: { L: { min: 0, max: 1, start: 0 } } },
  { tex: '1+\\frac{(-1)^n}{n}', a: (n) => 1 + (-1) ** n / n, y: [-1, 2.3], set: { L: { min: 0, max: 1.5, start: 1 } } },
  { tex: '(-1)^n', a: (n) => (n % 2 === 0 ? 1 : -1), y: [-2.2, 2.2], set: { L: { min: -1, max: 1, start: 1 } } },
];
/** Πόσοι όροι φαίνονται, και ως πού ελέγχουμε: οι όροι μετά το 30 δείχνουν τι κάνει η ακολουθία στο εξής. */
const SHOWN = 30;
const CHECKED = 40;

export default defineScene({
  values: {
    shape: { options: shapes },
    L: { min: -1, max: 2.5, step: 0.5, start: 2 },
    epsilon: { min: 0.05, max: 1.5, step: 0.05, start: 0.5 },
    n0: { min: 1, max: SHOWN, step: 1, start: 1 },
  },
  draw: ({ shape: { a, y }, L, epsilon, n0 }) => {
    // Το 1e-12 καλύπτει τα υπόλοιπα των πράξεων: απόσταση ίση με το ε δεν είναι μέσα.
    const inside = (n: number) => Math.abs(a(n) - L) < epsilon - 1e-12;
    const terms = Array.from({ length: SHOWN }, (_, i) => i + 1);
    const bad = Array.from({ length: CHECKED - n0 + 1 }, (_, i) => n0 + i).find((n) => !inside(n));
    const foot = y[0] + 0.1 * (y[1] - y[0]);
    return {
      x: [-1.5, SHOWN + 1.5] as const,
      y,
      areas: [{ y: [L - epsilon, L + epsilon] as const, color: 'blue' as const }],
      lines: [
        { y: L, label: 'L', color: 'blue' },
        L + epsilon < y[1] && { y: L + epsilon, color: 'blue', dashed: true },
        L - epsilon > y[0] && { y: L - epsilon, color: 'blue', dashed: true },
        { x: n0, label: 'n_0', color: 'copper', dashed: true },
      ],
      points: [
        ...terms.map((n) => ({
          at: [n, a(n)] as const,
          color: n < n0 ? ('muted' as const) : inside(n) ? ('ink' as const) : ('copper' as const),
          open: n >= n0 && !inside(n),
        })),
        { at: [n0, foot] as const, color: 'copper', drag: (x: number) => ({ n0: x }) },
      ],
      out: { n0, epsilon, L, bad, distance: bad === undefined ? undefined : Math.abs(a(bad) - L) },
      when: { works: bad === undefined, fails: bad !== undefined },
    };
  },
  actions: {
    shrink: ({ epsilon }) => ({ epsilon: Math.max(0.05, Math.round(epsilon * 10) / 20) }),
  },
});
