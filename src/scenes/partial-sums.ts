// Προσθέτουμε τους όρους μιας σειράς έναν έναν και βλέπουμε αν τα μερικά αθροίσματα μένουν κάτω από ένα ταβάνι. Κεφάλαιο: οι σειρές.
import type { Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Series extends Option {
  a: (n: number) => number;
  y: Range;
}
const series: Series[] = [
  { tex: '\\sum\\frac{1}{n}', a: (n) => 1 / n, y: [-0.4, 6.6], set: { M: { min: 0.5, max: 6, start: 3 } } },
  { tex: '\\sum\\frac{1}{n^2}', a: (n) => 1 / n ** 2, y: [-0.15, 2.3], set: { M: { min: 0.25, max: 2, start: 2 } } },
  { tex: '\\sum\\frac{1}{2^n}', a: (n) => 1 / 2 ** n, y: [-0.1, 1.5], set: { M: { min: 0.25, max: 1.25, start: 1 } } },
  { tex: '\\sum\\frac{(-1)^{n+1}}{n}', a: (n) => (n % 2 === 0 ? -1 : 1) / n, y: [-0.1, 1.4], set: { M: { min: 0.25, max: 1.25, start: 0.75 } } },
];
const MOST = 100;
/** Ένας αριθμός πολύ κοντά στο 0 ή στο 1 να γράφεται με ≈ και όχι με =, αφού δεν είναι ίσος με αυτό. */
const TINY = 2e-9;

export default defineScene({
  height: 300,
  values: {
    shape: { options: series },
    N: { min: 1, max: MOST, step: 1, start: 4 },
    M: { min: 0.25, max: 6, step: 0.25, start: 3 },
  },
  draw: ({ shape: { a, y }, N, M }) => {
    const sums: number[] = [];
    let total = 0;
    for (let n = 1; n <= N; n++) sums.push((total += a(n)));
    const passed = sums.findIndex((s) => s > M) + 1;
    const geometric = a(1) === 0.5;
    const width = Math.max(20, N);
    return {
      x: [-0.05 * width, 1.06 * width] as const,
      y,
      lines: [{ y: M, label: 'M', color: 'blue', dashed: true }],
      points: sums.map((s, i) => ({
        at: [i + 1, s] as const,
        color: i + 1 === N ? ('copper' as const) : ('ink' as const),
      })),
      out: {
        M,
        term: geometric ? Math.max(a(N), TINY) : a(N),
        sum: geometric ? Math.min(total, 1 - TINY) : total,
        first: passed || undefined,
      },
      when: { passed: passed > 0, below: passed === 0 },
    };
  },
  actions: {
    add: ({ N }) => ({ N: N + 1 }),
    double: ({ N }) => ({ N: 2 * N }),
  },
});
