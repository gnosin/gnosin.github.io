// Η αντίστροφη συνάρτηση ως καθρέφτισμα στην ευθεία y = x. Κεφάλαιο: αριθμοί και συναρτήσεις.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  inverse: Fn;
  /** Το κομμάτι της f που κρατάμε, και το αντίστοιχο διάστημα της αντίστροφης. */
  on: Range;
  back: Range;
  /** Το μέρος του επιπέδου: το ίδιο στους δύο άξονες, ώστε η y = x να είναι στις 45°. */
  view: Range;
  /** Αν ολόκληρη η συνάρτηση δίνει την ίδια τιμή σε δύο διαφορετικά x. */
  repeats: boolean;
}
const shapes: Shape[] = [
  { tex: '2^x', f: (x) => 2 ** x, inverse: Math.log2, on: [-5, 9], back: [0.01, 9], view: [-5, 9], repeats: false, set: { t: { min: -4, max: 3, start: 2 } } },
  { tex: 'x^2', f: (x) => x * x, inverse: Math.sqrt, on: [0, 5], back: [0, 5], view: [-3, 5], repeats: true, set: { t: { min: 0, max: 2.2, start: 1.5 } } },
  { tex: '\\sin x', f: Math.sin, inverse: Math.asin, on: [-Math.PI / 2, Math.PI / 2], back: [-1, 1], view: [-3.5, 3.5], repeats: true, set: { t: { min: -1.5, max: 1.5, start: 1 } } },
  { tex: '\\tan x', f: Math.tan, inverse: Math.atan, on: [-1.5, 1.5], back: [-6, 6], view: [-6, 6], repeats: true, set: { t: { min: -1.4, max: 1.4, start: 1 } } },
];

/** Ολόκληρη η καμπύλη και το καθρέφτισμά της, από μικρά τμήματα. Το καθρέφτισμα μπορεί να μην είναι συνάρτηση. */
const whole = (f: Fn, [from, to]: Range) =>
  Array.from({ length: 240 }, (_, i) => [from + ((to - from) * i) / 240, from + ((to - from) * (i + 1)) / 240])
    // Εκεί που η εφαπτομένη πηδάει από το άπειρο στο μείον άπειρο δεν μπαίνει τμήμα.
    .filter(([s, u]) => Math.abs(f(u) - f(s)) < 4)
    .flatMap(([s, u]) => [
      { from: [s, f(s)] as const, to: [u, f(u)] as const, color: 'muted' as const },
      { from: [f(s), s] as const, to: [f(u), u] as const, color: 'muted' as const },
    ]);

export default defineScene({
  equal: true,
  values: {
    shape: { options: shapes },
    t: { min: -4, max: 3, step: 0.1, start: 2 },
    all: false,
  },
  draw: ({ shape: { f, inverse, on, back, view, repeats }, t, all }) => {
    const ft = f(t);
    return {
      x: view,
      y: view,
      curves: [{ f, on }, { f: inverse, on: back, color: 'blue' }],
      lines: [
        { through: [0, 0], slope: 1, color: 'muted', dashed: true, label: 'y=x', at: view[0] * 0.7, place: 'nw' },
        ...(all && repeats ? whole(f, view) : []),
        { from: [t, ft], to: [ft, t], color: 'copper', dashed: true },
      ],
      points: [
        { at: [t, ft], color: 'ink', drag: (x) => ({ t: x }) },
        { at: [ft, t], color: 'blue', drag: (_, y) => ({ t: y }) },
      ],
      out: { t, ft },
      when: { broken: all && repeats, fine: all && !repeats },
    };
  },
});
