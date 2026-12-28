// Το ορθογώνιο του κανόνα του γινομένου: δύο λωρίδες και μια μικρή γωνία. Κεφάλαιο: κανόνες παραγώγισης.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Pair extends Option {
  u: Fn;
  v: Fn;
  /** Οι παράγωγοι των u και v. */
  du: Fn;
  dv: Fn;
  /** Το x από το πλάτος u, για όταν σέρνεται η γωνία. */
  from: Fn;
  x: Range;
  y: Range;
}
const pairs: Pair[] = [
  { tex: 'u=3+2x,\\;v=2+x', u: (x) => 3 + 2 * x, v: (x) => 2 + x, du: () => 2, dv: () => 1, from: (u) => (u - 3) / 2, x: [-0.9, 8.6], y: [-0.7, 5] },
  { tex: 'u=x,\\;v=x', u: (x) => x, v: (x) => x, du: () => 1, dv: () => 1, from: (u) => u, x: [-0.8, 3.8], y: [-0.5, 2.8] },
  { tex: 'u=x^2,\\;v=x', u: (x) => x * x, v: (x) => x, du: (x) => 2 * x, dv: () => 1, from: (u) => Math.sqrt(Math.max(0, u)), x: [-0.8, 6.8], y: [-0.5, 3] },
];

export default defineScene({
  equal: true,
  values: {
    pair: { options: pairs },
    x: { min: 0.5, max: 1.5, step: 0.1, start: 1 },
    h: { min: 0, max: 1, step: 0.05, start: 1 },
  },
  draw: ({ pair: { u, v, du, dv, from, x: across, y: up }, x, h }) => {
    const [u0, v0, u1, v1] = [u(x), v(x), u(x + h), v(x + h)];
    const [stepU, stepV] = [u1 - u0, v1 - v0];
    const over = (area: number) => (h === 0 ? '0/0' : area / h);
    // Ένα γράμμα δίπλα σε πολύ μικρό κομμάτι θα έπεφτε πάνω στο διπλανό του.
    const room = (across[1] - across[0]) / 20;
    return {
      x: across,
      y: up,
      xTicks: [],
      yTicks: [],
      areas: [
        { x: [u0, u1], y: [0, v0], color: 'blue' },
        { x: [0, u0], y: [v0, v1], color: 'copper' },
        { x: [u0, u1], y: [v0, v1], color: 'ink' },
      ],
      lines: [
        { from: [0, 0], to: [u0, 0], color: 'muted', label: 'u', place: 's' },
        { from: [0, 0], to: [0, v0], color: 'muted', label: 'v', place: 'w' },
        stepU > 0 && { from: [u0, 0], to: [u1, 0], color: 'blue', label: stepU > 2 * room ? '\\Delta u' : undefined, place: 's' },
        stepV > 0 && { from: [0, v0], to: [0, v1], color: 'copper', label: stepV > room ? '\\Delta v' : undefined, place: 'w' },
      ],
      points: [{ at: [u1, v1], color: 'copper', drag: (px) => ({ h: from(px) - x }) }],
      out: {
        area: u0 * v0,
        right: over(stepU * v0),
        top: over(u0 * stepV),
        corner: over(stepU * stepV),
        total: over(u1 * v1 - u0 * v0),
        limit: du(x) * v0 + u0 * dv(x),
      },
      when: { zero: h === 0 },
    };
  },
  actions: {
    shrink: ({ h }) => ({ h: h === 0 ? 0 : Math.max(0.001, h / 10) }),
  },
});
