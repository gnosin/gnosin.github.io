// Τα υλικά με τα οποία σχεδιάζεται ένα βίντεο: λόγια, τύποι, γραφήματα και SVG πάνω σε μια σκηνή 1280×720.
// Κάθε συνάρτηση δίνει ένα κομμάτι HTML. Η εμφάνισή τους είναι στο src/styles/video.css.
import { formulaWidth, renderFormula } from '../markdown/formula.mjs';
import { drawPicture, type Color, type Picture, type Point } from './picture.ts';
import { clamp, round, type Range } from './plot.ts';
import type { Lang, Words } from './video.ts';

interface Look {
  /** Ύψος των γραμμάτων. Κάτω από 24 δεν διαβάζεται σε κινητό. */
  size?: number;
  color?: Color;
  /** Πόσο φαίνεται, από 0 έως 1. */
  show?: number;
  /** Τι είναι το x για το κείμενο: η αρχή του, η μέση ή το τέλος. Το y είναι πάντα η μέση του ύψους. */
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
}

// ---------- Λόγια ----------
/** Όλα τα λόγια των εικόνων στη μία γλώσσα. */
export const say = <T extends Record<string, Words>>(words: T, lang: Lang) =>
  Object.fromEntries(Object.entries(words).map(([name, both]) => [name, both[lang]])) as Record<keyof T, string>;
export const text = (x: number, y: number, html: string, { size = 30, color = 'ink', show = 1, align = 'left', bold }: Look = {}) =>
  show > 0 && `<div class="text ${align} ${color}${bold ? ' bold' : ''}" style="left:${round(x)}px;top:${round(y)}px;font-size:${size}px;opacity:${round(show)}">${html}</div>`;
/** Μέρος ενός κειμένου που εμφανίζεται σιγά σιγά. */
export const fade = (show: number, html: string, color: Color | '' = '') => `<span class="${color}" style="opacity:${round(show)}">${html}</span>`;
/** Κλάσμα με λέξεις, που δεν μπαίνουν σε τύπο. */
export const over = (top: string, bottom: string) => `<span class="over"><span>${top}</span><span>${bottom}</span></span>`;

/** Αριθμός με σταθερό πλήθος ψηφίων, για να μην τρεμοπαίζει όσο αλλάζει. */
export const fixed = (value: number, lang: Lang, digits = 2) =>
  value.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace(/^-(?=[0.,]*$)/, '').replace('-', '−');

// ---------- Τύποι ----------
const ready = new Map<string, { html: string; width: number }>();
/** Ο τύπος έτοιμος για τη σελίδα. Τα γράμματά του μένουν στη μνήμη, γιατί ο ίδιος τύπος χρειάζεται σε κάθε καρέ. */
const tex = (formula: string) => {
  const known = ready.get(formula) ?? { html: renderFormula(`\\displaystyle ${formula}`, { output: 'html' }), width: formulaWidth(formula) };
  ready.set(formula, known);
  return known;
};
/** Ένας τύπος μέσα σε κείμενο. */
export const math = (latex: string) => tex(latex).html;
export const formula = (x: number, y: number, latex: string, look?: Look) => text(x, y, math(latex), { size: 36, ...look });

const HEX: Record<Color, string> = { ink: '#1a1714', copper: '#c45c26', blue: '#2b6f9e', muted: '#6a6358' };
/** Μέρος ενός τύπου που εμφανίζεται σιγά σιγά, ή με άλλο χρώμα. Ο χώρος του είναι κρατημένος από την αρχή. */
export const ink = (latex: string, show = 1, color: Color = 'ink') =>
  `\\textcolor{${HEX[color]}${Math.round(clamp(show, [0, 1]) * 255).toString(16).padStart(2, '0')}}{${latex}}`;

// ---------- Σχέδιο ----------
export const at = ([x, y]: Point) => `${round(x)} ${round(y)}`;
/** SVG σε όλη τη σκηνή. */
export const art = (...parts: (string | false)[]) => `<svg class="art" viewBox="0 0 1280 720">${parts.filter(Boolean).join('')}</svg>`;
export const line = (from: Point, to: Point, kind = '', show = 1) =>
  show > 0 && `<path class="line ${kind}" style="opacity:${round(show)}" d="M${at(from)}L${at(to)}"/>`;
/** Βέλος από ένα σημείο προς ένα άλλο. */
export function arrow(from: Point, to: Point, kind = '', show = 1) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const size = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [(dx / size) * 16, (dy / size) * 16];
  const wing = (side: number): Point => [to[0] - ux + side * uy * 0.6, to[1] - uy - side * ux * 0.6];
  return show > 0 && `<path class="line ${kind}" style="opacity:${round(show)}" d="M${at(from)}L${at(to)}M${at(wing(1))}L${at(to)}L${at(wing(-1))}"/>`;
}

// ---------- Γραφήματα ----------
/** Πόσο μεγαλύτερα είναι τα γράμματα και οι γραμμές ενός γραφήματος από όσο στις σελίδες του site. */
const ZOOM = 1.9;
interface Plane {
  left: number;
  top: number;
  width: number;
  /** Χωρίς ύψος, οι δύο άξονες έχουν την ίδια κλίμακα. */
  height?: number;
  x: Range;
  y: Range;
  xTicks?: readonly number[];
  yTicks?: readonly number[];
}
type Things = Omit<Picture, 'x' | 'y' | 'xTicks' | 'yTicks' | 'height' | 'equal'>;

/**
 * Ένα επίπεδο με άξονες, σε μια θέση της σκηνής. Το `plane.draw` το σχεδιάζει μαζί με τους άξονές του, το `plane.layer`
 * βάζει από πάνω κάτι που εμφανίζεται σιγά σιγά, και το `plane.at` λέει πού στη σκηνή πέφτει ένα σημείο του.
 */
export function plane({ left, top, width, height, xTicks = [], yTicks = [], ...ranges }: Plane) {
  const size = { width: width / ZOOM, height: height && height / ZOOM };
  const base = { ...ranges, xTicks, yTicks, height: size.height, equal: !height };
  const make = (things: Things, lang: Lang) => drawPicture({ ...base, ...things }, { width: size.width, lang, tex, live: true });
  const { view } = make({}, 'en');
  const wrap = (things: Things, lang: Lang, kind: string, show: number) => {
    const { svg, labels, height } = make(things, lang);
    return `<div class="gn-picture ${kind}" style="left:${left}px;top:${top}px;width:${round(size.width)}px;opacity:${round(show)};transform:scale(${ZOOM})"><svg viewBox="0 0 ${round(size.width)} ${round(height)}">${svg}</svg><div>${labels}</div></div>`;
  };
  return {
    draw: (lang: Lang, things: Things = {}, show = 1) => show > 0 && wrap(things, lang, '', show),
    layer: (lang: Lang, show: number, things: Things) => show > 0 && wrap(things, lang, 'layer', show),
    at: (x: number, y: number): Point => [left + view.X(x) * ZOOM, top + view.Y(y) * ZOOM],
  };
}
