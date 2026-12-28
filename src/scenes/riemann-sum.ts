// Το εμβαδόν κάτω από μια καμπύλη με όλο και περισσότερα ορθογώνια. Κεφάλαιο: το ολοκλήρωμα.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Μια συνάρτηση F με F' = f, για την ακριβή τιμή του εμβαδού. */
  F: Fn;
  on: Range;
  x: Range;
  y: Range;
}
const shapes: Shape[] = [
  { tex: 'x^2', f: (x) => x * x, F: (x) => x ** 3 / 3, on: [0, 2], x: [-0.35, 2.3], y: [-0.4, 4.4] },
  { tex: '\\sin x', f: Math.sin, F: (x) => -Math.cos(x), on: [0, Math.PI], x: [-0.5, 3.6], y: [-0.12, 1.2] },
  { tex: '\\frac1x', f: (x) => (x > 0 ? 1 / x : NaN), F: Math.log, on: [1, 3], x: [-0.4, 3.4], y: [-0.12, 1.3] },
];
interface Rule extends Option {
  /** Σε ποιο σημείο κάθε κομματιού μετράμε το ύψος: 0 η αριστερή άκρη, 1 η δεξιά. */
  at: number;
}
const rules: Rule[] = [{ name: 'left', at: 0 }, { name: 'middle', at: 0.5 }, { name: 'right', at: 1 }];

export default defineScene({
  values: {
    shape: { options: shapes },
    rule: { options: rules },
    n: { min: 1, max: 64, step: 1, start: 4 },
  },
  draw: ({ shape: { f, F, on: [a, b], x, y }, rule, n }) => {
    const width = (b - a) / n;
    const heights = Array.from({ length: n }, (_, i) => f(a + (i + rule.at) * width));
    const sum = heights.reduce((total, height) => total + height * width, 0);
    const area = F(b) - F(a);
    return {
      x,
      y,
      areas: heights.map((height, i) => ({ x: [a + i * width, a + (i + 1) * width], y: [0, height] })),
      curves: [{ f }],
      points: heights.map((height, i) => n <= 16 && { at: [a + (i + rule.at) * width, height], color: 'copper' }),
      out: { sum, area, error: sum - area },
    };
  },
  actions: {
    double: ({ n }) => ({ n: 2 * n <= 64 ? 2 * n : n }),
  },
});
