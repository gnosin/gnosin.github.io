// Η καμπύλη y = a·f(x − h) + k: τι κάνει στο σχήμα και στον τύπο κάθε αριθμός. Κεφάλαιο: αριθμοί και συναρτήσεις.
import type { Fn } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Ο τύπος του f(x − h), με το εσωτερικό του έτοιμο: «x» ή «x-1». */
  inside: (u: string, moved: boolean) => string;
}
const shapes: Shape[] = [
  { tex: 'x^2', f: (x) => x * x, inside: (u, moved) => (moved ? `(${u})^2` : 'x^2') },
  { tex: '|x|', f: Math.abs, inside: (u) => `|${u}|` },
  { tex: '2^x', f: (x) => 2 ** x, inside: (u) => `2^{${u}}` },
  { tex: '\\sin x', f: Math.sin, inside: (u, moved) => (moved ? `\\sin(${u})` : '\\sin x') },
];
/** Τα μισά ως κλάσμα, ώστε ο τύπος να γράφεται το ίδιο σε κάθε γλώσσα. */
const half = (v: number) => (Number.isInteger(v) ? `${v}` : `\\frac{${2 * v}}{2}`);
const range = { min: -3, max: 3, step: 0.5 };

export default defineScene({
  x: [-6.6, 6.6],
  y: [-6.6, 6.6],
  height: 420,
  values: {
    shape: { options: shapes },
    a: { ...range, start: 1 },
    k: { ...range, start: 0 },
    // Το h μένει τελευταίο: έτσι ο έλεγχος δοκιμάζει όλες τις τιμές του και έχει έτοιμο κάθε τύπο.
    h: { ...range, start: 0 },
  },
  draw: ({ shape: { f, inside }, a, h, k }) => {
    const g = (x: number) => a * f(x - h) + k;
    const u = h === 0 ? 'x' : `x${h > 0 ? '-' : '+'}${half(Math.abs(h))}`;
    const size = Math.abs(a);
    return {
      curves: [{ f, color: 'muted', dashed: true }, { f: g, color: 'copper' }],
      points: [{ at: [h, g(h)], color: 'copper', drag: (x, y) => ({ h: x, k: y - a * f(0) }) }],
      out: {
        factor: size === 1 ? (a < 0 ? '−' : '') : [a < 0 ? '−' : '', size, '·'],
        inner: { tex: inside(u, h !== 0) },
        shift: k === 0 ? '' : [k > 0 ? '+' : '−', Math.abs(k)],
        k,
      },
      when: { curve: a !== 0, flat: a === 0, flipped: a < 0 },
    };
  },
});
