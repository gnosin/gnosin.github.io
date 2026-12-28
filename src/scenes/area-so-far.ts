// Το εμβαδόν από το a ως το x μεγαλώνει μαζί με το x και γράφει τη δική του γραφική παράσταση,
// με κλίση ίση με το ύψος της καμπύλης. Κεφάλαιο: το θεμελιώδες θεώρημα.
import type { Place } from '../lib/picture.ts';
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Το εμβαδόν με πρόσημο από το a ως το x. */
  A: Fn;
  a: number;
  x: Range;
  y: Range;
  /** Τα x όπου η f αλλάζει πρόσημο ή τελειώνει ένα τόξο: ο ρυθμιστής «κουμπώνει» πάνω τους. */
  stops: number[];
  /** Πού μπαίνουν τα γράμματα των δύο καμπυλών. */
  labels: { f: number; A: number; fPlace: Place; APlace: Place };
}
const shapes: Shape[] = [
  {
    tex: '\\sin x', f: Math.sin, A: (x) => 1 - Math.cos(x), a: 0,
    x: [-0.5, 6.8], y: [-1.4, 2.5], stops: [Math.PI, 2 * Math.PI], labels: { f: 4.2, A: 2.4, fPlace: 'ne', APlace: 'se' },
    set: { x: { min: 0, max: 6.3, start: 1 } },
  },
  {
    tex: 'x^2', f: (x) => x * x, A: (x) => x ** 3 / 3, a: 0,
    x: [-0.35, 2.4], y: [-0.5, 4.5], stops: [], labels: { f: 1.75, A: 1.85, fPlace: 'nw', APlace: 'nw' },
    set: { x: { min: 0, max: 2, start: 1 } },
  },
  {
    tex: '\\frac1x', f: (x) => (x > 0 ? 1 / x : NaN), A: Math.log, a: 1,
    x: [-0.4, 5], y: [-0.25, 2.1], stops: [], labels: { f: 0.75, A: 3.8, fPlace: 'ne', APlace: 'nw' },
    set: { x: { min: 1, max: 4.5, start: 2 } },
  },
];

export default defineScene({
  values: {
    shape: { options: shapes },
    x: { min: 0, max: 6.3, step: 0.05, start: 1 },
    tangent: false,
  },
  limit: ({ shape, x }) => ({ x: shape.stops.find((s) => Math.abs(x - s) < 0.03) ?? x }),
  draw: ({ shape: { f, A, a, x: range, y, stops, labels }, x, tangent }) => {
    const height = f(x);
    const area = A(x);
    // Τα κομμάτια του [a, x] με σταθερό πρόσημο, για να χρωματίζεται αλλιώς ό,τι είναι κάτω από τον άξονα.
    const cuts = [a, ...stops.filter((s) => s < x), x];
    const flat = Math.abs(height) < 0.001;
    return {
      x: range,
      y,
      areas: cuts.slice(1).map((to, i) => to > cuts[i] && { under: f, on: [cuts[i], to], color: f((cuts[i] + to) / 2) < 0 ? 'blue' : 'copper' }),
      curves: [
        { f, label: 'f', at: labels.f, place: labels.fPlace },
        x > a && { f: A, on: [a, x], color: 'copper', label: 'A', at: Math.min(x, labels.A), place: labels.APlace },
      ],
      lines: [
        !flat && { from: [x, 0], to: [x, height], color: 'ink' },
        tangent && { through: [x, area], slope: height, color: 'blue' },
      ],
      points: [
        { at: [x, height], color: 'ink' },
        { at: [x, area], color: 'copper', drag: (to) => ({ x: to }) },
        { at: [x, 0], x: 'x', color: 'copper', drag: (to) => ({ x: to }) },
      ],
      out: { area, height: flat ? 0 : height },
      when: {
        tangent,
        up: !flat && height > 0,
        down: !flat && height < 0,
        flat,
      },
    };
  },
});
