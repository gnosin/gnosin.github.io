// Ένα κουτί από χαρτόνι: κόβουμε τετράγωνα από τις γωνίες και ψάχνουμε τον μεγαλύτερο όγκο. Κεφάλαιο: μελέτη συνάρτησης.
import { defineScene } from '../lib/scene.ts';

/** Ο όγκος του κουτιού από φύλλο 16 × 10 cm με τετράγωνα πλευράς c. */
const volume = (c: number) => c * (16 - 2 * c) * (10 - 2 * c);
const slope = (c: number) => 12 * c * c - 104 * c + 160;

// Η γραφική παράσταση πάνω από τον άξονα: οριζόντια 1 cm κοπής = SX μονάδες, κατακόρυφα SY cm³ = 1 μονάδα.
const SX = 3.2;
const SY = 24;
// Το φύλλο κάτω από τον άξονα: κλίμακα, αριστερή και πάνω άκρη.
const S = 0.65;
const LEFT = 2;
const TOP = -2.1;

export default defineScene({
  x: [-2, 17.4],
  y: [-10.9, 6.9],
  equal: true,
  values: {
    x: { min: 0, max: 5, step: 0.1, start: 1 },
    graph: false,
    tangent: false,
  },
  draw: ({ x: c, graph, tangent }) => {
    // Η εφαπτομένη χρειάζεται τη γραφική παράσταση, γι' αυτό τη δείχνει και μόνη της.
    const shown = graph || tangent;
    const [right, bottom] = [LEFT + 16 * S, TOP - 10 * S];
    const cut = c * S;
    const [l, r, t, b] = [LEFT + cut, right - cut, TOP - cut, bottom + cut];
    const [px, py] = [c * SX, volume(c) / SY];
    const k = slope(c) / SY / SX;
    // Το τμήμα της εφαπτομένης έχει περίπου σταθερό μήκος, ώστε να μη φτάνει ως το φύλλο.
    const half = 2 / Math.sqrt(1 + k * k);
    const top = c === 2;
    return {
      xTicks: shown ? [1, 2, 3, 4, 5].map((n) => [n * SX, String(n)] as const) : [],
      yTicks: shown ? [50, 100, 150].map((n) => [n / SY, String(n)] as const) : [],
      areas: [
        { x: [l, r], y: [b, t], color: 'ink' },
        { x: [LEFT, l], y: [t, TOP], color: 'copper' },
        { x: [r, right], y: [t, TOP], color: 'copper' },
        { x: [LEFT, l], y: [bottom, b], color: 'copper' },
        { x: [r, right], y: [bottom, b], color: 'copper' },
      ],
      curves: [shown && { f: (at: number) => volume(at / SX) / SY, on: [0, 5 * SX] as const, label: 'V(x)', at: 4, place: 'nw' }],
      lines: [
        // Το περίγραμμα του φύλλου και οι γραμμές όπου διπλώνει.
        { from: [LEFT, TOP], to: [right, TOP], color: 'muted' },
        { from: [right, TOP], to: [right, bottom], color: 'muted' },
        { from: [right, bottom], to: [LEFT, bottom], color: 'muted' },
        { from: [LEFT, bottom], to: [LEFT, TOP], color: 'muted' },
        c > 0 && { from: [l, t], to: [r, t], color: 'muted', dashed: true },
        { from: [l, b], to: [r, b], color: 'muted', dashed: true },
        c > 0 && c < 5 && { from: [l, t], to: [l, b], color: 'muted', dashed: true },
        c > 0 && c < 5 && { from: [r, t], to: [r, b], color: 'muted', dashed: true },
        c > 0 && { from: [LEFT, TOP], to: [LEFT, t], color: 'copper', label: 'x', place: 'w' },
        // Οι διαστάσεις της βάσης, έξω από το φύλλο.
        { from: [l, bottom - 0.5], to: [r, bottom - 0.5], color: 'ink', label: '16-2x', place: 's' },
        c < 5 && { from: [right + 0.5, b], to: [right + 0.5, t], color: 'ink', label: '10-2x', place: 'e' },
        shown && { from: [px, 0], to: [px, py], color: 'muted', dashed: true },
        shown && tangent && { from: [px - half, py - k * half], to: [px + half, py + k * half], color: 'blue' },
      ],
      points: [
        { at: [l, t], color: 'copper', drag: (at) => ({ x: (at - LEFT) / S }) },
        shown && { at: [px, py], color: 'copper', drag: (at) => ({ x: at / SX }) },
      ],
      out: {
        length: 16 - 2 * c,
        width: 10 - 2 * c,
        volume: volume(c),
        slope: slope(c),
      },
      when: {
        flat: c === 0,
        closed: c === 5,
        tangent: shown && tangent,
        rising: shown && tangent && c < 2,
        best: shown && tangent && top,
        falling: shown && tangent && c > 2 && c < 5,
      },
    };
  },
});
