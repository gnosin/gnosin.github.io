// Μια ευθεία παράλληλη προς τη χορδή γλιστρά ώσπου να αγγίξει την καμπύλη. Κεφάλαιο: το θεώρημα μέσης τιμής.
import type { Fn, Range } from '../lib/plot.ts';
import { defineScene, type Option } from '../lib/scene.ts';

interface Shape extends Option {
  f: Fn;
  /** Τα x όπου η εφαπτομένη έχει κλίση m. */
  tangents: (m: number) => number[];
  /** Σημείο όπου η συνάρτηση έχει γωνία, αν έχει. */
  corner?: number;
  x: Range;
  y: Range;
}

/** Η διαδρομή του αυτοκινήτου: χιλιόμετρα μετά από t λεπτά. */
const car = (t: number) => t + (3 * t * t) / 5 - (2 * t ** 3) / 25;

const shapes: Shape[] = [
  {
    name: 'car',
    f: car,
    // s'(t) = 1 + 6t/5 − 6t²/25 = m
    tangents: (m) => {
      const d = 900 - 600 * (m - 1);
      return d < 0 ? [] : [(30 - Math.sqrt(d)) / 12, (30 + Math.sqrt(d)) / 12];
    },
    x: [-0.4, 5.5],
    y: [-1.4, 11.6],
    set: { a: { min: 0, max: 5, start: 0 }, b: { min: 0, max: 5, start: 5 }, k: { min: -1.2, max: 1.2 } },
  },
  {
    tex: 'x^2',
    f: (x) => x * x,
    tangents: (m) => [m / 2],
    x: [-2.6, 3.1],
    y: [-3.4, 7],
    set: { a: { min: -2, max: 2.5, start: -1 }, b: { min: -2, max: 2.5, start: 2 }, k: { min: -5.2, max: 1 } },
  },
  {
    tex: '|x|',
    f: Math.abs,
    tangents: () => [],
    corner: 0,
    x: [-2.6, 3.1],
    y: [-2.2, 3.4],
    set: { a: { min: -2, max: 2.5, start: -1 }, b: { min: -2, max: 2.5, start: 2 }, k: { min: -2.4, max: 1 } },
  },
];

/** Η χορδή από το a ως το b, και πόσο απέχει από αυτήν η καμπύλη. */
function chordOf(f: Fn, a: number, b: number) {
  const m = (f(b) - f(a)) / (b - a);
  const line = (x: number) => f(a) + m * (x - a);
  return { m, line, gap: (x: number) => f(x) - line(x) };
}

/** Οι μετατοπίσεις όπου η ευθεία αγγίζει την καμπύλη: στα c του θεωρήματος, ή στη γωνία. */
function touches({ f, tangents, corner }: Shape, a: number, b: number) {
  const { m, gap } = chordOf(f, a, b);
  const inside = (x: number) => x > a + 1e-9 && x < b - 1e-9;
  // Ευθύγραμμο κομμάτι: η καμπύλη είναι η ίδια η χορδή.
  const straight = [0.25, 0.5, 0.75].every((p) => Math.abs(gap(a + p * (b - a))) < 1e-9);
  const smooth = straight ? [] : tangents(m).filter(inside).map((c) => ({ c, g: gap(c), corner: false }));
  const sharp = !straight && corner !== undefined && inside(corner) ? [{ c: corner, g: gap(corner), corner: true }] : [];
  return { straight, list: [...smooth, ...sharp] };
}

/** Κοντά σε επαφή η ευθεία «κουμπώνει» πάνω της. */
const near = (k: number, g: number) => Math.abs(k - g) <= Math.min(0.05, Math.abs(g) / 2);

/** Τα σημεία ανάμεσα στο a και στο b όπου η ευθεία τέμνει την καμπύλη. */
function crossings(gap: Fn, k: number, a: number, b: number): number[] {
  const n = 200;
  const at = (i: number) => a + ((b - a) * i) / n;
  const found: number[] = [];
  for (let i = 0; i < n; i++) {
    let [l, r] = [at(i), at(i + 1)];
    const left = gap(l) - k;
    if (Math.abs(left) < 1e-9) found.push(l);
    else if (left * (gap(r) - k) < 0 && Math.abs(gap(r) - k) >= 1e-9) {
      for (let j = 0; j < 30; j++) {
        const mid = (l + r) / 2;
        if ((gap(mid) - k) * left > 0) l = mid;
        else r = mid;
      }
      found.push(l);
    }
  }
  return found;
}

/** Σε ποιο μέρος του [a, b] μπαίνει η λαβή της ευθείας. */
const GRIP = 0.62;

export default defineScene({
  values: {
    shape: { options: shapes },
    k: { min: -5.2, max: 1, step: 0.02, start: 0 },
    a: { min: 0, max: 5, step: 0.1, start: 0 },
    b: { min: 0, max: 5, step: 0.1, start: 5 },
  },
  // Το b μένει τουλάχιστον 0.5 δεξιά από το a, και η λαβή της ευθείας μέσα στην εικόνα.
  limit: ({ shape, k, a, b }) => {
    let [left, right] = [a, b];
    if (b - a < 0.5 - 1e-9) {
      right = Math.min(shape.set!.b!.max!, a + 0.5);
      left = right - 0.5;
    }
    const at = chordOf(shape.f, left, right).line(left + GRIP * (right - left));
    const [low, high] = shape.y;
    return { a: left, b: right, k: Math.min(high - 0.2 - at, Math.max(low + 0.2 - at, k)) };
  },
  draw: ({ shape, k, a, b }) => {
    const { f, x, y } = shape;
    const { m, line, gap } = chordOf(f, a, b);
    const { straight, list } = touches(shape, a, b);
    const hit = list.find((t) => near(k, t.g));
    const shift = hit ? hit.g : k;
    const chord = !hit && Math.abs(shift) < 1e-9;
    const cross = hit || chord ? [] : crossings(gap, shift, a, b);
    const smooth = hit !== undefined && !hit.corner;
    const grip = a + GRIP * (b - a);
    return {
      x,
      y,
      curves: [{ f }],
      lines: [
        { from: [a, f(a)], to: [b, f(b)], color: 'muted', dashed: true },
        { through: [a, f(a) + shift], slope: m, color: smooth ? 'blue' : 'copper' },
      ],
      points: [
        { at: [a, f(a)], x: 'a', drag: (to) => ({ a: to }) },
        { at: [b, f(b)], x: 'b', drag: (to) => ({ b: to }) },
        ...cross.map((c) => ({ at: [c, f(c)], color: 'copper' }) as const),
        hit !== undefined && { at: [hit.c, f(hit.c)], x: hit.corner ? undefined : 'c', color: smooth ? 'blue' : 'copper' },
        // Η λαβή μένει στην τιμή του k, ώστε να μην πηδά όσο η ευθεία είναι «κουμπωμένη».
        { at: [grip, line(grip) + k], color: 'copper', open: true, drag: (px, py) => ({ k: py - line(px) }) },
      ],
      out: {
        chord: { top: [f(b), '−', f(a)], bottom: [b, '−', a], digits: 4 },
        m,
        speed: m * 60,
        c: hit?.c,
        tangent: smooth ? m : undefined,
      },
      when: {
        car: shape.name === 'car',
        start: chord && !straight,
        crossing: cross.length > 0,
        missing: !hit && !chord && !straight && cross.length === 0,
        touching: smooth,
        second: smooth && list.length > 1,
        corner: hit !== undefined && hit.corner,
        straight,
      },
    };
  },
  actions: {
    // Γλιστρά την ευθεία ως την επόμενη θέση επαφής.
    touch: ({ shape, k, a, b }) => {
      const { list } = touches(shape, a, b);
      const goals = list.map((t) => t.g).sort((p, q) => q - p);
      if (!goals.length) return {};
      const now = goals.findIndex((g) => near(k, g));
      return { k: goals[(now + 1) % goals.length] };
    },
  },
});
