// Πολυώνυμα που πλησιάζουν μια συνάρτηση όσο ανεβαίνει ο βαθμός τους. Κεφάλαιο: σειρές Taylor.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Ο συντελεστής του x^k στη σειρά Taylor της f στο 0. */
  coefficient: (k: number) => number;
  /** Πώς γράφεται ο όρος: x^k/k! ή x^k/k. */
  under: (k: number) => string;
  x: Range;
  y: Range;
}
const factorial = (k: number): number => (k < 2 ? 1 : k * factorial(k - 1));
const exponential = (derivatives: number[]) => ({
  coefficient: (k: number) => derivatives[k % derivatives.length] / factorial(k),
  under: (k: number) => `${k}!`,
});
const shapes: Shape[] = [
  { tex: '\\sin x', f: Math.sin, ...exponential([0, 1, 0, -1]), x: [-7, 7], y: [-2.4, 2.4], set: { x: { min: -6.5, max: 6.5, start: 2 }, n: { start: 1 } } },
  { tex: '\\cos x', f: Math.cos, ...exponential([1, 0, -1, 0]), x: [-7, 7], y: [-2.4, 2.4], set: { x: { min: -6.5, max: 6.5, start: 2 }, n: { start: 2 } } },
  { tex: 'e^x', f: Math.exp, ...exponential([1]), x: [-4.2, 2.6], y: [-2, 8.5], set: { x: { min: -4, max: 2, start: 1 }, n: { start: 1 } } },
  // Αυτές οι δύο έχουν ακτίνα σύγκλισης 1: έξω από το [−1, 1] ο μεγαλύτερος βαθμός χειροτερεύει την εκτίμηση.
  { tex: '\\ln(1+x)', f: Math.log1p, coefficient: (k) => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k), under: String, x: [-1.6, 3], y: [-3, 3], set: { x: { min: -0.9, max: 2.5, start: 0.5 }, n: { start: 1 } } },
  { tex: '\\arctan x', f: Math.atan, coefficient: (k) => (k % 2 === 0 ? 0 : (k % 4 === 1 ? 1 : -1) / k), under: String, x: [-2.6, 2.6], y: [-2.4, 2.4], set: { x: { min: -2, max: 2, start: 0.5 }, n: { start: 1 } } },
];

export default defineScene({
  values: {
    shape: { options: shapes },
    n: { min: 0, max: 13, step: 1, start: 1 },
    x: { min: -6.5, max: 6.5, step: 0.1, start: 2 },
  },
  draw: ({ shape: { f, coefficient, under, x: across, y }, n, x }) => {
    const terms = Array.from({ length: n + 1 }, (_, k) => ({ k, c: coefficient(k) })).filter(({ c }) => c !== 0);
    const T = (v: number) => terms.reduce((sum, { k, c }) => sum + c * v ** k, 0);
    // Το πολυώνυμο όπως γράφεται: x - x^3/3! + …
    const written = terms.map(({ k, c }, i) => {
      const power = k === 0 ? '1' : k === 1 ? 'x' : `\\frac{x^{${k}}}{${under(k)}}`;
      return `${c < 0 ? '-' : i ? '+' : ''}${power}`;
    });
    const shown = written.length > 4 ? [...written.slice(0, 2), '+\\cdots', written.at(-1)] : written;
    return {
      x: across,
      y,
      curves: [{ f }, { f: T, color: 'copper' }],
      points: [{ at: [x, f(x)], x: 'x', drag: (at) => ({ x: at }) }],
      out: { polynomial: { tex: shown.join('') || '0' }, value: f(x), estimate: T(x), error: Math.abs(T(x) - f(x)) },
    };
  },
});
