// Ένα βίντεο ως δεδομένα: τι λέει η φωνή σε κάθε γλώσσα και τι αλλάζει στην εικόνα όσο μιλά.
//
// Κάθε βίντεο είναι ένα αρχείο στο src/videos/. Πόσο κρατά κάθε πρόταση το λέει η φωνή, και από εκεί βγαίνει όλος
// ο χρόνος. Η εικόνα εξαρτάται μόνο από τη στιγμή, οπότε την ίδια σελίδα την παίζει ο browser και τη γράφει καρέ
// καρέ το HyperFrames.
import { clamp } from './plot.ts';

export type Lang = 'en' | 'el';
/** Τα ίδια λόγια στις δύο γλώσσες. */
export type Words = Readonly<Record<Lang, string>>;
export type Numbers = Record<string, number>;

/** Μια αλλαγή στην εικόνα: οι νέες τιμές, σε πόσα δευτερόλεπτα φτάνουν εκεί, και αν πάνε με σταθερή ταχύτητα. */
export type Move<V> = Partial<V> & { over?: number; steady?: boolean };
/**
 * Μια πρόταση. Το `[a](άλφα)` γράφεται «a» και διαβάζεται «άλφα». Κάθε `|` είναι η στιγμή μιας αλλαγής:
 * η πρώτη του `to` γίνεται στην αρχή της πρότασης, οι επόμενες στα `|`, που είναι ίδια σε πλήθος στις δύο γλώσσες.
 */
export interface Line<V = Numbers> extends Words {
  to?: readonly Move<V>[];
  /** Σιωπή μετά την πρόταση, σε δευτερόλεπτα. */
  wait?: number;
}
/** Ένα κομμάτι του βίντεο με τη δική του εικόνα. Οι τίτλοι γίνονται τα κεφάλαια του YouTube. */
export interface Part<V extends Numbers = Numbers> {
  title: Words;
  /** Οι τιμές της εικόνας στην αρχή του κομματιού. */
  values: V;
  lines: readonly Line<V>[];
  draw: (values: V, lang: Lang) => readonly (string | false)[];
}
export interface Video {
  /** Το κεφάλαιο στο οποίο ανήκει, π.χ. mathematics/calculus-1/derivative. */
  chapter: string;
  title: Words;
  about: Words;
  parts: readonly Part<any>[];
}
/** Δεν κάνει κάτι. Λέει στον editor ποιες τιμές έχει κάθε κομμάτι. */
export const part = <V extends Numbers>(p: Part<V>) => p;
export const defineVideo = (video: Video) => video;

// ---------- Τα λόγια ----------
const reading = /\[([^\]]*)\]\(([^)]*)\)/g;
/** Όπως γράφεται στους υπότιτλους. */
export const written = (text: string) => text.replaceAll('| ', '').replace(reading, '$1');
/** Όπως το διαβάζει η φωνή. */
export const spoken = (text: string) => text.replaceAll('| ', '').replace(reading, '$2');
/** Όλες οι προτάσεις του βίντεο με τη σειρά. */
export const linesOf = (video: Video, lang: Lang): string[] => video.parts.flatMap(({ lines }) => lines.map((line) => line[lang]));

/** Περίπου πόση ώρα θέλει ένα κείμενο για να διαβαστεί, με μονάδα το ένα γράμμα. Στη στίξη η φωνή σταματά. */
const length = (text: string) => [...text].reduce((sum, c) => sum + (/[.:;?!]/.test(c) ? 8 : c === ',' ? 4 : 1), 0);
/** Σε ποιο μέρος της πρότασης, από 0 έως 1, πέφτει κάθε αλλαγή: η αρχή της και κάθε `|`. */
export function marksIn(text: string): number[] {
  const pieces = text.replace(reading, '$2').slice(0, -1).split('| ').map(length);
  const whole = pieces.reduce((a, b) => a + b);
  return pieces.map((_, i) => pieces.slice(0, i).reduce((a, b) => a + b, 0) / whole);
}
/** Πόσο θα κρατούσε περίπου η φωνή, για δοκιμές χωρίς ήχο. */
export const guess = (text: string) => length(spoken(text)) / 14;

// ---------- Ο χρόνος ----------
/** Πόσο πριν από την πρώτη πρόταση εμφανίζεται ένα κομμάτι, πόσο κρατά η αλλαγή στο επόμενο, και πόσο μένει το τέλος. */
const LEAD = 0.7;
const FADE = 0.35;
const END = 5;

/** Πότε αρχίζει και πότε τελειώνει το κάθε τι. `seconds`: πόσο κρατά η φωνή σε κάθε πρόταση. */
export function schedule(video: Video, lang: Lang, seconds: readonly number[]) {
  let now = 0;
  let i = 0;
  const parts = video.parts.map(({ lines, ...rest }) => {
    const start = now;
    now += LEAD;
    const timed = lines.map(({ to = [], wait = 0.45, [lang]: text }) => {
      const from = now;
      const until = from + seconds[i++];
      const marks = marksIn(text);
      const moves = to.map(({ over = 0.6, steady = false, ...values }, k) => {
        const start = from + marks[k] * (until - from);
        return { values: values as Numbers, steady, from: start, until: start + over };
      });
      now = Math.max(until, ...moves.map((move) => move.until)) + wait;
      return { text, from, until, moves };
    });
    now += FADE;
    return { ...rest, start, end: now, lines: timed };
  });
  return { parts, duration: Math.round((now + END) * 10) / 10 };
}
export type Schedule = ReturnType<typeof schedule>;

/** Πόσο έχει προχωρήσει κάτι ανάμεσα σε δύο τιμές, από 0 έως 1. */
export const progress = (v: number, from: number, until: number) => clamp((v - from) / (until - from), [0, 1]);
const ease = (p: number) => p * p * (3 - 2 * p);

/** Οι τιμές ενός κομματιού μια στιγμή. */
export function valuesAt({ values, lines }: Schedule['parts'][number], t: number): Numbers {
  const now: Numbers = { ...values };
  for (const { values: goal, from, until, steady } of lines.flatMap((line) => line.moves)) {
    const p = progress(t, from, until);
    // Στο τέλος ακριβώς η τιμή που ζητήθηκε, χωρίς υπόλοιπα από τις πράξεις.
    for (const name in goal) now[name] = p === 1 ? goal[name] : now[name] + (goal[name] - now[name]) * (steady ? p : ease(p));
  }
  return now;
}

/** Η εικόνα μιας στιγμής, ως HTML. Τα κομμάτια σβήνουν το ένα μέσα στο άλλο, αλλά το βίντεο δεν αρχίζει ούτε τελειώνει με άδεια εικόνα. */
export function frameAt({ parts }: Schedule, t: number, lang: Lang): string {
  const part = parts.findLast(({ start }) => start <= t) ?? parts[0];
  const from = part === parts[0] ? 1 : progress(t, part.start, part.start + FADE);
  const until = part === parts.at(-1) ? 1 : 1 - progress(t, part.end - FADE, part.end);
  const show = Math.min(from, until);
  return `<section style="opacity:${show.toFixed(3)}"><h1>${part.title[lang]}</h1>${part.draw(valuesAt(part, t), lang).filter(Boolean).join('')}</section>`;
}

// ---------- Για το YouTube ----------
const clock = (seconds: number, digits: number) => {
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  const two = (n: number) => String(n).padStart(2, '0');
  return digits ? `${two(h)}:${two(m)}:${s.toFixed(digits).padStart(3 + digits, '0')}` : `${m}:${two(Math.floor(s))}`;
};
/** Οι υπότιτλοι σε μορφή WebVTT. */
export const subtitles = ({ parts }: Schedule) =>
  ['WEBVTT', ...parts.flatMap(({ lines }) => lines).map(({ from, until, text }) => `${clock(from, 3)} --> ${clock(until, 3)}\n${written(text)}`)].join('\n\n') + '\n';
/** Τα κεφάλαια όπως τα διαβάζει το YouTube στην περιγραφή. */
export const chaptersOf = ({ parts }: Schedule, lang: Lang) => parts.map(({ start, title }) => `${clock(start, 0)} ${title[lang]}`).join('\n');

// ---------- Για τον έλεγχο ----------
/**
 * Τα λάθη ενός βίντεο: λόγια που δεν ταιριάζουν στις δύο γλώσσες, αλλαγές χωρίς σημάδι, εικόνες που δεν σχεδιάζονται.
 * Το `line` είναι η πρόταση στην οποία βρέθηκε το καθένα.
 */
export function survey(video: Video): { text: string; line: string }[] {
  const found = new Map<string, string>();
  const add = (text: string, line: string) => found.has(text) || found.set(text, line);
  for (const { en, el, to = [] } of video.parts.flatMap((part) => part.lines)) {
    const [marks, other] = [en, el].map((text) => text.split('| ').length - 1);
    if (/\|(?! )|(?<! )\|/.test(en + el)) add(`Το | θέλει κενό πριν και μετά: ${en}`, en);
    else if (marks !== other) add(`Τα σημάδια | είναι ${marks} στα αγγλικά και ${other} στα ελληνικά: ${en}`, en);
    else if (to.length > marks + 1) add(`Οι αλλαγές στο to είναι ${to.length}, αλλά η πρόταση έχει θέση για ${marks + 1}: ${en}`, en);
  }
  if (found.size) return [...found].map(([text, line]) => ({ text, line }));

  for (const lang of ['en', 'el'] as const) {
    const plan = schedule(video, lang, linesOf(video, lang).map(guess));
    for (const { text, from, until, moves } of plan.parts.flatMap((part) => part.lines))
      for (const t of [from, until, ...moves.flatMap((move) => [(move.from + move.until) / 2, move.until])])
        try {
          const [broken] = frameAt(plan, t, lang).match(/NaN|undefined|Infinity/) ?? [];
          if (broken) add(`Η εικόνα (${lang}) έχει μέσα της ${broken}: ${written(text)}`, text);
        } catch (e) {
          add(`Η εικόνα (${lang}) βγάζει σφάλμα: ${(e as Error).message.split('\n')[0]}`, text);
        }
  }
  return [...found].map(([text, line]) => ({ text, line }));
}
