// Ένα διαδραστικό σχήμα ως δεδομένα: ποιες τιμές αλλάζει ο αναγνώστης και τι δείχνει το σχήμα για κάθε τιμή τους.
//
// Κάθε σχήμα είναι ένα αρχείο στο src/scenes/, κοινό για τις δύο γλώσσες. Στη σελίδα μπαίνει με το
// <Explore scene="όνομα">, που έχει μέσα τα λόγια του. Εδώ δεν υπάρχει τίποτα από τον browser, ώστε το
// ίδιο αρχείο να το τρέχουν το site, το build και το `npm run check`.
import { clamp, formatNumber } from './plot.ts';
import { mistakesIn, some, type Picture, type Tex } from './picture.ts';

/** Αριθμός με ρυθμιστικό. */
export interface Slider {
  min: number;
  max: number;
  step: number;
  start: number;
}
/** Μια επιλογή φαίνεται ως τύπος (`tex`) ή με λόγια από το `<label for="name">`. Ό,τι άλλο έχει, το διαβάζει το draw. */
export interface Option {
  tex?: string;
  name?: string;
  /** Οι τιμές που παίρνουν τα ρυθμιστικά όταν διαλέξει κάποιος αυτή την επιλογή. */
  set?: Record<string, Partial<Slider>>;
}
export interface Choice<O extends Option = Option> {
  options: readonly O[];
}
/** Ρυθμιστικό, επιλογή, κουτάκι (true/false), ή ένας αριθμός που αλλάζει μόνο με κουμπιά. */
export type Value = Slider | Choice | boolean | number;
export type Values = Record<string, Value>;
type Current<V> = { [K in keyof V]: V[K] extends Choice<infer O> ? O : V[K] extends boolean ? boolean : number };

type Text = number | string | readonly (number | string)[];
/** Τι γράφει ένα `<output>`: αριθμός, κομμάτια στη σειρά `[2.25, '−', 1]`, κλάσμα `{ top, bottom }` ή τύπος `{ tex }`. */
export type Out = Text | { top: Text; bottom: Text; digits?: number } | { tex: string } | undefined;

export interface Drawing extends Omit<Picture, 'x' | 'y'>, Partial<Pick<Picture, 'x' | 'y'>> {
  /** Οι τιμές για τα `<output name="…">` του κειμένου. */
  out?: Record<string, Out>;
  /** Πότε φαίνονται όσα έχουν `data-when="…"`. */
  when?: Record<string, boolean>;
}

export interface Scene<V extends Values = Values> {
  /** Το μέρος του επιπέδου που φαίνεται. Μπορεί να το αλλάζει και το draw. */
  x?: Picture['x'];
  y?: Picture['y'];
  height?: number;
  equal?: boolean;
  values: V;
  /** Διορθώνει τιμές που δεν ταιριάζουν μεταξύ τους, π.χ. ένα σημείο που θα έβγαινε από την εικόνα. */
  limit?: (values: Current<V>) => Partial<Current<V>>;
  draw: (values: Current<V>) => Drawing;
  /** Κουμπιά: τι τιμές δίνει το καθένα. */
  actions?: Record<string, (values: Current<V>) => Partial<Current<V>>>;
}
/** Ορίζει ένα σχήμα. Το μόνο που κάνει είναι να ξέρει ο editor τι τύπο έχει κάθε τιμή μέσα στο draw. */
export const defineScene = <V extends Values>(scene: Scene<V>) => scene;

// Από εδώ και κάτω οι τιμές είναι οποιεσδήποτε: ο κώδικας δουλεύει για κάθε σχήμα.
export type AnyScene = Scene<any>;
export type State = Record<string, any>;

export const isChoice = (value: Value): value is Choice => typeof value === 'object' && 'options' in value;
export const isSlider = (value: Value): value is Slider => typeof value === 'object' && 'step' in value;
/** Χωρίς τα υπόλοιπα των πράξεων του υπολογιστή: 0.30000000000000004 → 0.3. */
const clean = (v: number) => Number(v.toFixed(6)) || 0;

/** Τα ρυθμιστικά όπως τα έχει αλλάξει η επιλογή του αναγνώστη. */
export function slidersOf(scene: AnyScene, state: State): Map<string, Slider> {
  const chosen = Object.entries<Value>(scene.values).flatMap(([name, value]) => (isChoice(value) ? [(state[name] ?? value.options[0]) as Option] : []));
  return new Map(Object.entries<Value>(scene.values).flatMap(([name, value]) =>
    isSlider(value) ? [[name, Object.assign({}, value, ...chosen.map((o) => o.set?.[name]))] as const] : []));
}

/** Οι αρχικές τιμές. Αν δοθούν επιλογές (`chosen`), αυτές μένουν. */
export function startOf(scene: AnyScene, chosen: State = {}): State {
  const sliders = slidersOf(scene, chosen);
  return Object.fromEntries(Object.entries<Value>(scene.values).map(([name, value]) => [
    name,
    isChoice(value) ? (chosen[name] ?? value.options[0]) : (sliders.get(name)?.start ?? value),
  ]));
}

/** Οι επόμενες τιμές, μέσα στα όριά τους. `snap`: με τα βήματα των ρυθμιστικών, όπως όταν σέρνεις ένα σημείο. */
export function settle(scene: AnyScene, state: State, change: State, snap = false): State {
  const next: State = { ...state, ...change };
  for (const [name, { min, max, step }] of slidersOf(scene, next)) {
    if (snap && name in change) next[name] = Math.round(next[name] / step) * step;
    next[name] = clamp(next[name], [min, max]);
  }
  Object.assign(next, scene.limit?.(next));
  for (const name in next) if (typeof next[name] === 'number') next[name] = clean(next[name]);
  return next;
}
export const isSame = (a: State, b: State) => Object.keys(a).every((name) => a[name] === b[name]);

// ---------- Τα λόγια του σχήματος ----------
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

/** Μια τιμή όπως γράφεται στη σελίδα, και αν έχει στρογγυλευτεί (τότε μπροστά της μπαίνει ≈ αντί για =). */
export function writeOut(out: Out, lang: string, tex: Tex): { html: string; rounded: boolean } {
  if (out === undefined) return { html: '', rounded: false };
  if (typeof out === 'object' && 'tex' in out) return { html: tex(out.tex).html, rounded: false };
  const isFraction = typeof out === 'object' && 'top' in out;
  const digits = (isFraction && out.digits) || 4;
  const parts = isFraction ? [out.top, out.bottom] : [out];
  let rounded = false;
  const [top, bottom] = parts.map((text) =>
    (Array.isArray(text) ? text : [text]).map((piece: number | string, i) => {
      if (typeof piece === 'string') return escape(piece);
      if (Math.abs(piece - Number(piece.toFixed(digits))) > 1e-9) rounded = true;
      const written = formatNumber(piece, lang, digits);
      return i && piece < 0 ? `(${written})` : written;
    }).join(' '));
  return { html: isFraction ? `<span class="frac"><span>${top}</span><span>${bottom}</span></span>` : top, rounded };
}

/** Τα ονόματα που έχουν τα λόγια του σχήματος, είτε από το .mdx είτε από το έτοιμο HTML. */
function namesIn(words: string) {
  const all = (pattern: RegExp) => [...words.matchAll(pattern)].map((m) => m[1]);
  // Ένα <output> μέσα σε κάτι που κρύβεται χρειάζεται τιμή μόνο όσο εκείνο φαίνεται.
  const hidden = [...words.matchAll(/<(\w+)\b[^>]*?\bdata-when="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)].flatMap((m) =>
    [...m[3].matchAll(/<output\b[^>]*?\bname="([^"]*)"/g)].map((o) => [o[1], m[2]] as const));
  return {
    labels: all(/<label\b[^>]*?\bfor="([^"]*)"/g),
    outs: all(/<output\b[^>]*?\bname="([^"]*)"/g),
    whens: all(/\bdata-when="([^"]*)"/g),
    onlyWhen: new Map(hidden),
  };
}

// ---------- Έλεγχος ----------
/** Ως τόσους συνδυασμούς τιμών δοκιμάζει ο έλεγχος. */
const LIMIT = 4000;

/** Οι αρχικές τιμές για κάθε συνδυασμό επιλογών. */
export function startsOf(scene: AnyScene): State[] {
  let choices: State[] = [{}];
  for (const [name, value] of Object.entries<Value>(scene.values))
    if (isChoice(value)) choices = choices.flatMap((state) => value.options.map((option) => ({ ...state, [name]: option })));
  return choices.map((chosen) => startOf(scene, chosen));
}

/** Οι συνδυασμοί των τιμών: όλοι, ή όσο πυκνά γίνεται αν είναι πάρα πολλοί. Μαζί και ό,τι φτιάχνουν τα κουμπιά. */
function statesOf(scene: AnyScene): State[] {
  const starts = startsOf(scene);
  const states = starts.flatMap((start) => {
    const lists: { name: string; list: unknown[] }[] = [];
    for (const [name, value] of Object.entries<Value>(scene.values)) if (typeof value === 'boolean') lists.push({ name, list: [false, true] });
    for (const [name, { min, max, step }] of slidersOf(scene, start))
      lists.push({ name, list: Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => clean(min + i * step)) });
    // Αν είναι πολλοί, αραιώνουμε την πιο μακριά λίστα. Οι άκρες, η αρχή και το 0 μένουν: εκεί γίνονται τα περισσότερα λάθη.
    while (lists.reduce((product, { list }) => product * list.length, starts.length) > LIMIT) {
      const longest = lists.reduce((a, b) => (b.list.length > a.list.length ? b : a));
      const thin = longest.list.filter((v, i, { length }) => i % 2 === 0 || i === length - 1 || v === start[longest.name] || v === 0);
      if (thin.length === longest.list.length) break;
      longest.list = thin;
    }
    return lists.reduce((made, { name, list }) => made.flatMap((state) => list.map((v): State => ({ ...state, [name]: v }))), [start]);
  });

  const pressed = [...starts];
  const seen = new Set(pressed.map((state) => JSON.stringify(state)));
  for (const state of pressed)
    for (const action of Object.values(scene.actions ?? {})) {
      const next = settle(scene, state, action(state));
      const key = JSON.stringify(next);
      if (seen.size > 300 || seen.has(key)) continue;
      seen.add(key);
      pressed.push(next);
    }
  return [...states.map((state) => settle(scene, state, {})), ...pressed];
}

/**
 * Περνά το σχήμα από όλους τους συνδυασμούς των τιμών του και συγκρίνει τα ονόματά του με τα λόγια της σελίδας.
 * formulas: όλοι οι τύποι που μπορεί να χρειαστεί. problems: ό,τι δεν πάει καλά, μία φορά το καθένα.
 */
export function survey(scene: AnyScene, words: string): { formulas: Set<string>; problems: string[] } {
  const formulas = new Set<string>();
  const problems = new Map<string, string>();
  const add = (text: string, state?: State) => {
    if (problems.has(text)) return;
    const where = Object.entries(state ?? {}).map(([name, v]) => `${name}=${v?.name ?? v?.tex ?? v}`).join(', ');
    problems.set(text, where ? `${text} (με ${where})` : text);
  };
  const done = () => ({ formulas, problems: [...problems.values()] });

  // ---------- Οι τιμές ----------
  const values = Object.entries<Value>(scene.values ?? {});
  const options = values.flatMap(([, value]) => (isChoice(value) ? value.options : []));
  for (const name of Object.keys(scene)) if (!['x', 'y', 'height', 'equal', 'values', 'limit', 'draw', 'actions'].includes(name)) add(`Ένα σχήμα δεν έχει ρύθμιση «${name}».`);
  for (const { tex, name: word, set } of options) {
    if (!tex && !word) add('Μια επιλογή δεν έχει ούτε tex ούτε name, οπότε δεν φαίνεται τι είναι.');
    for (const name in set) if (!isSlider(scene.values[name] ?? 0)) add(`Μια επιλογή ορίζει με το set το ${name}, που δεν είναι ρυθμιστικό.`);
  }
  for (const [name, value] of values)
    if (isSlider(value))
      for (const { min, max, step, start } of [value, ...options.flatMap(({ set }) => (set?.[name] ? [{ ...value, ...set[name] }] : []))]) {
        if (!(min <= start && start <= max)) add(`Το ${name} ξεκινά από ${start}, έξω από τα όριά του (${min} ως ${max}).`);
        for (const v of [min, max, start]) if (Math.abs(v / step - Math.round(v / step)) > 1e-6) add(`Το ${name} έχει βήμα ${step}, αλλά το ${v} δεν είναι πολλαπλάσιό του. Το ρυθμιστικό δεν θα το έδειχνε σωστά.`);
      }
  if (problems.size) return done();

  // ---------- Κάθε συνδυασμός τους ----------
  const { labels, outs, whens, onlyWhen } = namesIn(words);
  const drawn = { out: new Set<string>(), when: new Set<string>() };
  let last: State = {};
  try {
    for (const state of statesOf(scene)) {
      last = state;
      const picture = scene.draw(state);
      for (const mistake of mistakesIn(picture, ['out', 'when'])) add(mistake);
      if (problems.size) return done();
      const { x = scene.x, y = scene.y, out = {}, when = {} } = picture;
      const [areas, curves, lines, points] = [some(picture.areas), some(picture.curves), some(picture.lines), some(picture.points)];
      if (!x || !y || !(x[0] < x[1] && y[0] < y[1])) {
        add('Λείπει ή είναι ανάποδα το x ή το y, το μέρος του επιπέδου που φαίνεται.', state);
        return done();
      }

      const numbers = [
        ...points.flatMap(({ at }) => at),
        ...lines.flatMap(({ from, to, through, slope = 0, x: v = 0, y: h = 0 }) => [...(from ?? []), ...(to ?? []), ...(through ?? []), slope, v, h]),
        ...areas.flatMap((area) => [...(area.x ?? []), ...(area.y ?? []), ...(area.on ?? [])]),
      ];
      if (!numbers.every(Number.isFinite)) add('Ένα σημείο, μια ευθεία ή μια περιοχή δεν έχει κανονική θέση (NaN ή άπειρο).', state);

      for (const { label } of [...curves, ...lines, ...points]) if (typeof label === 'string') formulas.add(label);
      for (const point of points) for (const letter of [point.x, point.y]) if (letter) formulas.add(letter);
      for (const tick of [...(picture.xTicks ?? []), ...(picture.yTicks ?? [])]) if (typeof tick !== 'number') formulas.add(tick[1]);

      for (const name in out) drawn.out.add(name);
      for (const name in when) drawn.when.add(name);
      for (const name of outs) {
        const condition = onlyWhen.get(name);
        if (!(name in out) || (condition && !when[condition])) continue;
        const value = out[name];
        if (typeof value === 'object' && 'tex' in value) formulas.add(value.tex);
        else if ([value].flatMap((v) => (typeof v === 'object' && 'top' in v ? [v.top, v.bottom] : [v])).flat().some((v) => v === undefined || Number.isNaN(v))) add(`Το out.${name} φαίνεται στη σελίδα, αλλά δεν έχει τιμή.`, state);
      }

      for (const { at: [px, py], drag } of points) {
        if (!drag) continue;
        if (px < x[0] || px > x[1] || py < y[0] || py > y[1]) add('Ένα σημείο που σέρνεται βγαίνει από την εικόνα, οπότε ο αναγνώστης το χάνει. Βάλε όριο με το limit ή μεγάλωσε το x ή το y.', state);
        // Αν ο αναγνώστης αφήσει ένα σημείο εκεί που είναι, δεν πρέπει να αλλάξει τίποτα.
        const moved = drag(px, py);
        const back = settle(scene, state, moved);
        for (const name in moved)
          if (!isSlider(scene.values[name] ?? 0)) add(`Το drag αλλάζει το ${name}, που δεν έχει ρυθμιστικό. Χωρίς ρυθμιστικό δεν αλλάζει από το πληκτρολόγιο.`);
          else if (Math.abs(back[name] - state[name]) > 1e-4) add(`Το drag δεν συμφωνεί με τη θέση του σημείου: το ${name} θα πηδούσε από ${state[name]} σε ${back[name]}.`, state);
      }
    }
  } catch (e) {
    add(`Το σχήμα σταματά με σφάλμα: ${(e as Error).message}`, last);
    return done();
  }

  // ---------- Τα λόγια ----------
  // Κάθε όνομα που βλέπει ο αναγνώστης έχει τα λόγια του, και τα λόγια δεν έχουν ονόματα που δεν υπάρχουν.
  const spoken = [...values.flatMap(([name, value]) => (typeof value === 'number' ? [] : [name])), ...options.flatMap(({ tex, name }) => (tex || !name ? [] : [name])), ...Object.keys(scene.actions ?? {})];
  for (const [tag, inScene, inWords] of [
    ['<label for="…">', spoken, labels],
    ['<output name="…" />', [...drawn.out], outs],
    ['data-when="…"', [...drawn.when], whens],
  ] as const) {
    for (const name of new Set(inScene)) if (!inWords.includes(name)) add(`Λείπει από τα λόγια το ${tag.replace('…', name)}.`);
    for (const name of new Set(inWords)) if (!inScene.includes(name)) add(`Τα λόγια έχουν ${tag.replace('…', name)}, που δεν υπάρχει στο σχήμα.`);
  }
  return done();
}
