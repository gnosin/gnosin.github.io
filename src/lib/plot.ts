// Γεωμετρία για γραφικές παραστάσεις. Τη χρησιμοποιούν το Plot.astro (στο build)
// και τα διαδραστικά σχήματα (στον browser), ώστε όλα τα γραφήματα να βγαίνουν ίδια.
export type Fn = (x: number) => number;
export type Range = readonly [number, number];

export interface Frame {
  x: Range;
  y: Range;
  width: number;
  height: number;
  /** Περιθώριο γύρω από το γράφημα, σε pixel. */
  pad: number;
}

/** Από συντεταγμένες του επιπέδου σε pixel, και πίσω για τον άξονα x. */
export function scales({ x, y, width, height, pad }: Frame) {
  const w = width - 2 * pad;
  const h = height - 2 * pad;
  return {
    X: (v: number) => pad + ((v - x[0]) / (x[1] - x[0])) * w,
    Y: (v: number) => height - pad - ((v - y[0]) / (y[1] - y[0])) * h,
    fromX: (px: number) => x[0] + ((px - pad) / w) * (x[1] - x[0]),
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Στρογγυλά σημάδια άξονα (βήμα 1, 2 ή 5 επί δύναμη του 10), χωρίς το 0 όπου τέμνονται οι άξονες. */
export function ticks([min, max]: Range, target = 6): number[] {
  const raw = (max - min) / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  const list: number[] = [];
  for (let i = Math.ceil(min / step); i * step <= max; i++) if (i !== 0) list.push(Number((i * step).toPrecision(12)));
  return list;
}

/**
 * Η καμπύλη y = f(x) ως διαδρομή SVG. Όπου στρίβει απότομα (γωνία, κατακόρυφη εφαπτομένη)
 * παίρνει πιο πυκνά σημεία, ώστε να φαίνεται σωστά· όπου η f δεν ορίζεται, η γραμμή διακόπτεται.
 */
export function curvePath(f: Fn, [from, to]: Range, X: Fn, Y: Fn): string {
  type P = [number, number];
  const at = (x: number): P => [X(x), Y(f(x))];
  const ok = (p: P) => Number.isFinite(p[1]) && Math.abs(p[1]) < 1e5;
  const out: string[] = [];
  let pen = false;
  const add = (p: P) => {
    if (!ok(p)) return void (pen = false);
    out.push(`${pen ? 'L' : 'M'}${round(p[0])} ${round(p[1])}`);
    pen = true;
  };
  const refine = (x0: number, p0: P, x1: number, p1: P, depth: number) => {
    const xm = (x0 + x1) / 2;
    const pm = at(xm);
    const bend = Math.abs(pm[1] - (p0[1] + p1[1]) / 2);
    if (depth > 0 && !(bend < 0.1)) {
      refine(x0, p0, xm, pm, depth - 1);
      refine(xm, pm, x1, p1, depth - 1);
    } else add(p1);
  };
  const n = 48;
  let x0 = from;
  let p0 = at(x0);
  add(p0);
  for (let i = 1; i <= n; i++) {
    const x1 = from + ((to - from) * i) / n;
    const p1 = at(x1);
    refine(x0, p0, x1, p1, 10);
    [x0, p0] = [x1, p1];
  }
  return out.join('');
}

/** Αριθμός για αναγνώστες: υποδιαστολή της γλώσσας, κανονικό «−», χωρίς περιττά μηδενικά. */
export const formatNumber = (value: number, lang: string, digits = 4): string =>
  (Number(value.toFixed(digits)) || 0)
    .toLocaleString(lang, { maximumFractionDigits: digits, useGrouping: false })
    .replace('-', '−');
