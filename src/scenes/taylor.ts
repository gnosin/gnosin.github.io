// Πολυώνυμα που πλησιάζουν μια συνάρτηση όσο ανεβαίνει ο βαθμός τους. Κεφάλαιο: σειρές Taylor.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Οι παράγωγοι της f στο 0, κυκλικά: για το sin είναι 0, 1, 0, −1, 0, 1, … */
  derivatives: number[];
  x: Range;
  y: Range;
}
const shapes: Shape[] = [
  { tex: '\\sin x', f: Math.sin, derivatives: [0, 1, 0, -1], x: [-7, 7], y: [-2.4, 2.4], set: { x: { min: -6.5, max: 6.5, start: 2 }, n: { start: 1 } } },
  { tex: '\\cos x', f: Math.cos, derivatives: [1, 0, -1, 0], x: [-7, 7], y: [-2.4, 2.4], set: { x: { min: -6.5, max: 6.5, start: 2 }, n: { start: 2 } } },
  { tex: 'e^x', f: Math.exp, derivatives: [1], x: [-4.2, 2.6], y: [-2, 8.5], set: { x: { min: -4, max: 2, start: 1 }, n: { start: 1 } } },
];
const factorial = (k: number): number => (k < 2 ? 1 : k * factorial(k - 1));

export default defineScene({
  values: {
    shape: { options: shapes },
    n: { min: 0, max: 13, step: 1, start: 1 },
    x: { min: -6.5, max: 6.5, step: 0.1, start: 2 },
  },
  draw: ({ shape: { f, derivatives, x: across, y }, n, x }) => {
    const terms = Array.from({ length: n + 1 }, (_, k) => ({ k, d: derivatives[k % derivatives.length] })).filter(({ d }) => d !== 0);
    const T = (v: number) => terms.reduce((sum, { k, d }) => sum + (d * v ** k) / factorial(k), 0);
    // Το πολυώνυμο όπως γράφεται: x - x^3/3! + …
    const written = terms.map(({ k, d }, i) => {
      const power = k === 0 ? '1' : k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}!}`;
      return `${d < 0 ? '-' : i ? '+' : ''}${power}`;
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
