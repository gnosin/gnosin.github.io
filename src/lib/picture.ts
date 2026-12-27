// Σχεδιάζει ένα σχήμα: από δεδομένα (καμπύλες, ευθείες, σημεία, περιοχές) σε SVG και ετικέτες.
// Το χρησιμοποιούν το Plot.astro στο build και το Explore.astro στο build και στον browser, ώστε όλα τα σχήματα
// να βγαίνουν ίδια. Τα χρώματα και οι γραμματοσειρές τους είναι στο src/styles/picture.css.
import { clamp, curvePath, formatNumber, round, scales, ticks, type Fn, type Range } from './plot.ts';

/** ink: η συνάρτηση. copper: ό,τι αλλάζει ή ό,τι κοιτάμε. blue: η εφαπτομένη ή το όριο. muted: βοηθητικά. */
export type Color = 'ink' | 'copper' | 'blue' | 'muted';
/** Από ποια μεριά μπαίνει η ετικέτα, όπως στην πυξίδα. */
export type Place = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
export type Point = readonly [number, number];
/** Σημάδι σε άξονα: τιμή, ή τιμή με δική της ετικέτα, `[1.5, 'a+h']`. */
export type Tick = number | readonly [number, string];

interface Look {
  /** Τύπος σε LaTeX χωρίς τα $ ('y=\\sqrt{x}', 'x_0'), ή αριθμός. */
  label?: string | number;
  place?: Place;
  color?: Color;
}
/** Η καμπύλη y = f(x). `on`: το διάστημα στο οποίο σχεδιάζεται. `at`: σε ποιο x μπαίνει η ετικέτα. */
export interface Curve extends Look {
  f: Fn;
  on?: Range;
  at?: number;
  dashed?: boolean;
}
/**
 * Τμήμα `{ from, to }`, ευθεία από σημείο με κλίση `{ through, slope }`, κατακόρυφη `{ x }` ή οριζόντια `{ y }`.
 * Στις δύο τελευταίες η ετικέτα μπαίνει πάνω στον άξονα.
 */
export interface Line extends Look {
  from?: Point;
  to?: Point;
  through?: Point;
  slope?: number;
  x?: number;
  y?: number;
  at?: number;
  dashed?: boolean;
}
export interface Dot extends Look {
  at: Point;
  /** Κούφιο σημείο: δεν ανήκει στην καμπύλη. */
  open?: boolean;
  /** Γράμμα στον άξονα, κάτω ή αριστερά από το σημείο, με λεπτή γραμμή ως εκεί. */
  x?: string;
  y?: string;
  /** Μόνο στα διαδραστικά: ποιες τιμές αλλάζουν όταν ο αναγνώστης σέρνει το σημείο στο (x, y). */
  drag?: (x: number, y: number) => Record<string, number>;
}
/**
 * Χρωματισμένη περιοχή: κατακόρυφη λωρίδα `{ x }`, οριζόντια `{ y }`, ορθογώνιο `{ x, y }`,
 * ή ό,τι είναι ανάμεσα στην καμπύλη `under` και στην `over` (αλλιώς στον άξονα x) στο διάστημα `on`.
 */
export interface Area {
  x?: Range;
  y?: Range;
  under?: Fn;
  over?: Fn;
  on?: Range;
  color?: Color;
}

/** Μια λίστα μπορεί να έχει και false ή undefined, ώστε να γράφεται `h !== 0 && { … }`. */
type Some<T> = readonly (T | false | null | undefined)[];
export interface Picture {
  x: Range;
  y: Range;
  areas?: Some<Area>;
  curves?: Some<Curve>;
  lines?: Some<Line>;
  points?: Some<Dot>;
  /** Σημάδια στους άξονες. Χωρίς αυτά μπαίνουν μόνα τους· με `[]` δεν μπαίνει κανένα. */
  xTicks?: readonly Tick[];
  yTicks?: readonly Tick[];
  height?: number;
  /** Ίδια κλίμακα στους δύο άξονες, ώστε η κλίση 1 να φαίνεται 45°. Τότε το ύψος βγαίνει μόνο του. */
  equal?: boolean;
}

/** Ένας τύπος έτοιμος για τη σελίδα, και το πλάτος του σε em. */
export type Tex = (formula: string) => { html: string; width: number };
interface Frame {
  width: number;
  lang: string;
  tex: Tex;
  /** Διαδραστικό σχήμα: οι άξονες φτάνουν ως την άκρη, χωρίς σημάδια και ονόματα. */
  live?: boolean;
}

/** Το μέγεθος των γραμμάτων πάνω στο σχήμα, σε pixel. */
const LETTER = 17;
/** Η λίστα χωρίς τα false και undefined της. */
export const some = <T>(list: Some<T> = []) => list.filter(Boolean) as T[];
const isNumber = (t: Tick) => typeof t === 'number';
const valueOf = (t: Tick) => (typeof t === 'number' ? t : t[0]);

/** Πόσο περιθώριο θέλει ένας άξονας, ώστε να χωρούν δίπλα του οι αριθμοί και τα γράμματα (`need`). */
const margin = (need: number, size: number, opposite: number, range: Range, least: number) => {
  const before = (clamp(0, range) - range[0]) / (range[1] - range[0]);
  return before < 1 ? Math.max(least, (need - before * (size - opposite)) / (1 - before)) : least;
};

/** Ανοίγει τις ετικέτες που θα έπεφταν η μία πάνω στην άλλη, μετακινώντας τες όσο γίνεται λιγότερο. */
function spread<T extends { at: number; size: number }>(items: T[]): T[] {
  const join = (list: T[]) => {
    let size = 0;
    let start = 0;
    for (const item of list) {
      start += (item.at - item.size / 2 - size) / list.length;
      size += item.size;
    }
    return { list, start, end: start + size };
  };
  const groups: ReturnType<typeof join>[] = [];
  for (const item of [...items].sort((a, b) => a.at - b.at)) {
    let group = join([item]);
    while (groups.length && groups.at(-1)!.end > group.start) group = join([...groups.pop()!.list, ...group.list]);
    groups.push(group);
  }
  return groups.flatMap(({ list, start }) =>
    list.map((item) => {
      const at = start + item.size / 2;
      start += item.size;
      return { ...item, at };
    }));
}

export function drawPicture(picture: Picture, { width, lang, tex, live = false }: Frame) {
  const { x, y, xTicks = ticks(x), yTicks = ticks(y) } = picture;
  const [areas, curves, lines, points] = [some(picture.areas), some(picture.curves), some(picture.lines), some(picture.points)];
  const num = (v: number) => formatNumber(v, lang);
  const write = (label: string | number) => (typeof label === 'number' ? { html: num(label), width: 0 } : tex(label));

  // Τα γράμματα των αξόνων (a, a+h) έρχονται από τα σημεία και από τις ευθείες που είναι κάθετες σε άξονα.
  const lettersOn = (axis: 'x' | 'y') => [
    ...points.flatMap((p) => (p[axis] ? [{ at: p.at[axis === 'x' ? 0 : 1], label: p[axis] }] : [])),
    ...lines.flatMap((l) => (l[axis] !== undefined && l.label !== undefined ? [{ at: l[axis], label: l.label }] : [])),
  ];
  const [xLetters, yLetters] = [lettersOn('x'), lettersOn('y')];
  /** Τα γράμματα πάνε κάτω από τους αριθμούς του άξονα x, αν έχει. */
  const row = xTicks.some(isNumber) ? 15 : 0;

  // ---------- Κλίμακα ----------
  const least = live ? 18 : 26;
  const pad = { left: least, right: least, top: least, bottom: least };
  if (live) {
    const widest = Math.max(0, ...yTicks.filter(isNumber).map((t) => num(valueOf(t)).length * 7), ...yLetters.map((l) => write(l.label).width * LETTER + 4));
    pad.left = margin(widest + 12, width, pad.right, x, least);
  }
  let height = picture.equal ? ((width - pad.left - pad.right) * (y[1] - y[0])) / (x[1] - x[0]) + 2 * least : (picture.height ?? (live ? 330 : 300));
  if (live) {
    pad.bottom = margin(xLetters.length ? row + 28 : row ? 24 : 0, height, pad.top, y, least);
    if (picture.equal) height += pad.bottom - least;
  }
  const view = scales({ x, y, width, height, pad });
  const X = (v: number) => round(view.X(v));
  const Y = (v: number) => round(view.Y(v));
  // Οι άξονες περνούν από το 0, ή από την άκρη αν το 0 είναι εκτός εικόνας.
  const x0 = X(clamp(0, x));
  const y0 = Y(clamp(0, y));
  /** Ως πού φτάνουν οι άξονες, οι λωρίδες και οι ευθείες που είναι κάθετες σε άξονα. */
  const edge = live
    ? { left: 0, right: width, top: 0, bottom: height }
    : { left: pad.left, right: width - pad.right, top: pad.top / 2, bottom: height - pad.bottom / 2 };
  /** Ό,τι βγαίνει από το γράφημα κόβεται. Στα διαδραστικά το κόβει η ίδια η άκρη της εικόνας. */
  const clipped = (parts: string[]) => {
    const [w, h] = [edge.right - edge.left, edge.bottom - edge.top];
    return live || !parts.length ? parts.join('') : `<svg x="${edge.left}" y="${edge.top}" width="${w}" height="${h}" viewBox="${edge.left} ${edge.top} ${w} ${h}">${parts.join('')}</svg>`;
  };

  // ---------- Ετικέτες: κανονικοί τύποι πάνω από την εικόνα ----------
  const labels: string[] = [];
  const label = (text: string | number, px: number, py: number, place: Place, kind = typeof text === 'number' ? ' number' : '') =>
    labels.push(`<span class="label ${place}${kind}" style="left:${((px / width) * 100).toFixed(2)}%;top:${((py / height) * 100).toFixed(2)}%">${write(text).html}</span>`);

  const area = ({ x: across, y: up, under, over = () => 0, on = x, color = 'copper' }: Area) => {
    if (under) return `<path class="area ${color}" d="${curvePath(under, on, X, Y)}${curvePath(over, [on[1], on[0]], X, Y).replace('M', 'L')}Z"/>`;
    const [left, right] = across ? across.map(X) : [edge.left, edge.right];
    const [bottom, top] = up ? up.map(Y) : [edge.bottom, edge.top];
    return `<rect class="area ${color}${across && up ? ' box' : ''}" x="${Math.min(left, right)}" y="${Math.min(top, bottom)}" width="${round(Math.abs(right - left))}" height="${round(Math.abs(bottom - top))}"/>`;
  };

  const curve = ({ f, on = x, color = 'ink', dashed, label: text, at = x[1], place = 'ne' }: Curve) => {
    if (text !== undefined) label(text, X(at), Y(f(at)), place);
    return `<path class="curve ${color}${dashed ? ' dashed' : ''}" d="${curvePath(f, on, X, Y)}"/>`;
  };

  const line = ({ from, to, through, slope = 0, x: vx, y: hy, at = x[1], color = 'copper', dashed, label: text, place = 'ne' }: Line) => {
    const along = (v: number): Point => [X(v), Y(through![1] + slope * (v - through![0]))];
    const [a, b]: [Point, Point] =
      from && to ? [[X(from[0]), Y(from[1])], [X(to[0]), Y(to[1])]]
      : through ? [along(x[0]), along(x[1])]
      : vx !== undefined ? [[X(vx), edge.top], [X(vx), edge.bottom]]
      : [[edge.left, Y(hy!)], [edge.right, Y(hy!)]];
    const [w, h] = [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])];
    // Ένας αριθμός πάνω σε πολύ μικρό τμήμα δεν χωρά, οπότε κρύβεται.
    if (text !== undefined && (typeof text === 'string' || (w > h ? w > 34 : h > 26))) {
      if (from) label(text, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, place);
      else if (through) label(text, ...along(at), place);
    }
    return `<line class="curve ${color}${dashed ? ' dashed' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  };

  const point = ({ at, color = 'ink', open, drag, label: text, place = 'ne' }: Dot) => {
    if (text !== undefined) label(text, X(at[0]), Y(at[1]), place);
    return `<circle class="point ${color}${open ? ' open' : ''}" cx="${X(at[0])}" cy="${Y(at[1])}" r="${drag ? 6 : 5}"/>`;
  };

  // ---------- Άξονες ----------
  for (const { at, label: text } of spread(xLetters.map((l) => ({ ...l, at: X(l.at), size: write(l.label).width * LETTER + 10 })))) label(text!, at, y0 + row, 's', ' letter');
  const beside = spread(yLetters.map((l) => ({ ...l, at: Y(l.at), size: 20 })));
  for (const { at, label: text } of beside) label(text!, x0 + 4, at, 'w', ' letter');
  for (const t of xTicks) if (typeof t !== 'number') label(t[1], X(t[0]), y0, 's');
  for (const t of yTicks) if (typeof t !== 'number') label(t[1], x0, Y(t[0]), 'w');
  const axes = [
    `<line x1="${edge.left}" x2="${edge.right}" y1="${y0}" y2="${y0}"/><line x1="${x0}" x2="${x0}" y1="${edge.top}" y2="${edge.bottom}"/>`,
    ...(live ? [] : [...xTicks.map((t) => `<line x1="${X(valueOf(t))}" x2="${X(valueOf(t))}" y1="${y0 - 3}" y2="${y0 + 3}"/>`), ...yTicks.map((t) => `<line x1="${x0 - 3}" x2="${x0 + 3}" y1="${Y(valueOf(t))}" y2="${Y(valueOf(t))}"/>`)]),
  ];
  const numbers = [
    ...(live ? [] : [`<text class="name" x="${edge.right + 6}" y="${y0 + 5}">x</text><text class="name" x="${x0 + 8}" y="${edge.top + 5}">y</text>`]),
    ...xTicks.filter(isNumber).map(valueOf).map((v) => `<text x="${X(v)}" y="${y0 + 18}" text-anchor="middle">${num(v)}</text>`),
    // Ένας αριθμός του άξονα y κρύβεται όσο ένα γράμμα είναι στη θέση του.
    ...yTicks.filter(isNumber).map(valueOf).filter((v) => beside.every((l) => Math.abs(l.at - Y(v)) > 16)).map((v) => `<text x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end">${num(v)}</text>`),
  ];
  const guides = points.map(({ at, x: down, y: left }) => `${down ? `M${X(at[0])} ${Y(at[1])}V${y0}` : ''}${left ? `M${X(at[0])} ${Y(at[1])}H${x0}` : ''}`).join('');

  const svg = [
    clipped(areas.map(area)),
    `<g class="axes">${axes.join('')}</g>`,
    guides && `<path class="guide" d="${guides}"/>`,
    clipped([...curves.map(curve), ...lines.map(line)]),
    `<g class="axes">${numbers.join('')}</g>`,
    ...points.map(point),
  ].join('');
  return { svg, labels: labels.join(''), height, view };
}

// ---------- Για τον έλεγχο ----------
/** Όλοι οι τύποι που γράφει ένα σχήμα: ετικέτες, γράμματα πάνω στους άξονες, δικά του σημάδια. */
export const formulasIn = ({ curves, lines, points, xTicks = [], yTicks = [] }: Omit<Picture, 'x' | 'y'>) =>
  [
    ...[...some(curves), ...some(lines), ...some(points)].map(({ label }) => label),
    ...some(points).flatMap((point) => [point.x, point.y]),
    ...[...xTicks, ...yTicks].map((tick) => (typeof tick === 'number' ? tick : tick[1])),
  ].filter((text): text is string => typeof text === 'string');

const LOOK = ['label', 'place', 'color'];
const NAMES: Record<string, string[]> = {
  areas: ['x', 'y', 'under', 'over', 'on', 'color'],
  curves: ['f', 'on', 'at', 'dashed', ...LOOK],
  lines: ['from', 'to', 'through', 'slope', 'x', 'y', 'at', 'dashed', ...LOOK],
  points: ['at', 'open', 'x', 'y', 'drag', ...LOOK],
};
const VALUES: Record<string, unknown[]> = {
  color: [undefined, 'ink', 'copper', 'blue', 'muted'],
  place: [undefined, 'n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'],
};

/** Ονόματα και τιμές που δεν υπάρχουν. Ένα λάθος όνομα (π.χ. colour) δεν βγάζει σφάλμα μόνο του, απλώς δεν κάνει τίποτα. */
export function mistakesIn(picture: object, others: string[] = []): string[] {
  const known = ['x', 'y', 'xTicks', 'yTicks', 'height', 'equal', ...Object.keys(NAMES), ...others];
  return Object.entries(picture).flatMap(([kind, items]) => {
    if (!known.includes(kind)) return [`Δεν υπάρχει ρύθμιση «${kind}». Υπάρχουν: ${known.join(', ')}.`];
    if (!NAMES[kind] || items === undefined) return [];
    if (!Array.isArray(items)) return [`Το ${kind} είναι πάντα λίστα: [ … ].`];
    return some<Record<string, unknown>>(items).flatMap((item) => Object.entries(item).flatMap(([name, value]) =>
      !NAMES[kind].includes(name) ? [`Στο ${kind} δεν υπάρχει «${name}». Υπάρχουν: ${NAMES[kind].join(', ')}.`]
      : VALUES[name] && !VALUES[name].includes(value) ? [`Το ${name} δεν μπορεί να είναι «${value}». Υπάρχουν: ${VALUES[name].slice(1).join(', ')}.`]
      : []));
  });
}
