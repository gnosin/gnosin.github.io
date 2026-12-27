// Οι προτάσεις των κεφαλαίων στη Lean (φάκελος lean/). Πάνω από κάθε πρόταση, σε γραμμές με >, είναι αυτούσια η φράση
// της αγγλικής σελίδας που αποδεικνύει. Εδώ βλέπουμε αν οι φράσεις υπάρχουν ακόμη, ώστε μια αλλαγή στο κείμενο να μη
// μένει με παλιά απόδειξη. Τις ίδιες τις αποδείξεις τις ελέγχει η Lean: στο GitHub ή με το `npm run lean`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

const pascal = (name) => name.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join('');
/** Το αρχείο ενός κεφαλαίου: «mathematics/calculus-1/limits» → «lean/Gnosin/Calculus1/Limits.lean». */
export const leanFileOf = (slug) => `lean/Gnosin/${slug.split('/').slice(1).map(pascal).join('/')}.lean`;

/** Διαβάζει ένα αρχείο του project. Αν δεν υπάρχει, δίνει undefined. */
export const readFile = (file) => {
  const full = path.join(root, file);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8').replaceAll('\r\n', '\n') : undefined;
};

/** Τα αρχεία των κεφαλαίων που υπάρχουν στον φάκελο lean/. */
export const leanFiles = () =>
  fs.readdirSync(path.join(root, 'lean/Gnosin'), { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.lean'))
    .map((name) => `lean/Gnosin/${name.replaceAll('\\', '/')}`)
    .sort();

/** Οι προτάσεις και οι ορισμοί ενός αρχείου: όνομα και οι φράσεις (γραμμές με >) που έχουν από πάνω. */
export const statementsOf = (source) =>
  [...source.matchAll(/\/--((?:(?!-\/)[\s\S])*)-\/\s*(?:noncomputable\s+)?(theorem|lemma|def|abbrev)\s+(\S+)/g)].map((m) => ({
    name: m[3],
    isProof: m[2] === 'theorem' || m[2] === 'lemma',
    quotes: [...m[1].matchAll(/^[ \t]*>.*(?:\n[ \t]*>.*)*/gm)].map((quote) => ({
      line: source.slice(0, m.index + 3 + quote.index).split('\n').length,
      text: quote[0].replace(/^[ \t]*>/gm, '').replace(/\s+/g, ' ').trim(),
    })),
  }));

/** Όλα τα σημεία της σελίδας που έχουν μια φράση. Τα κενά και οι αλλαγές γραμμής δεν μετράνε. */
export const placesOf = (quote, text) => {
  const pattern = quote.split(' ').map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  return [...text.matchAll(new RegExp(pattern, 'g'))].map((m) => ({ from: m.index, to: m.index + m[0].length }));
};

/**
 * Συγκρίνει μια αγγλική σελίδα με το αρχείο της στη Lean.
 * missing: φράσεις που δεν υπάρχουν πια στη σελίδα. bare: ορισμοί και θεωρήματα της σελίδας χωρίς πρόταση στη Lean.
 * covers(i): αν το σημείο i της σελίδας είναι μέσα σε φράση που έχει πρόταση στη Lean.
 */
export function compare(source, body) {
  const statements = statementsOf(source);
  const missing = [];
  const covered = [];
  for (const { name, quotes } of statements)
    for (const quote of quotes) {
      const places = placesOf(quote.text, body);
      covered.push(...places);
      if (!places.length) missing.push({ ...quote, name });
    }
  const covers = (i) => covered.some((r) => r.from <= i && i < r.to);
  const bare = [...body.matchAll(/^:::note\[(?:Definition|Theorem)\][\s\S]*?^:::[ \t]*$/gm)]
    .filter((box) => !covered.some((r) => r.from < box.index + box[0].length && box.index < r.to))
    .map((box) => ({ index: box.index }));
  return { count: statements.filter((s) => s.isProof).length, missing, bare, covers };
}

/**
 * Βάζει αρχεία Lean σε ένα κείμενο, το καθένα μετά από όσα εισάγει, για να ελεγχθούν με μία ερώτηση.
 * Μένει μόνο ο κώδικας: χωρίς σχόλια και χωρίς το όνομα του site.
 * placeOf(n): σε ποιο αρχείο και σε ποια γραμμή του είναι η γραμμή n του κειμένου.
 */
export function bundle(files, read = readFile) {
  const parts = [];
  const add = (file) => {
    if (parts.some((part) => part.file === file)) return;
    const source = read(file);
    if (source === undefined) throw new Error(`Δεν υπάρχει το αρχείο ${file}`);
    for (const [, name] of source.matchAll(/^import (Gnosin\S*)/gm)) add(`lean/${name.replaceAll('.', '/')}.lean`);
    parts.push({ file, code: source.replace(/\/-[\s\S]*?-\//g, (comment) => comment.replace(/[^\n]/g, '')).replace(/^import .*$/gm, '') });
  };
  files.forEach(add);
  // Κάθε αρχείο σε δικό του section, ώστε τα open του να μην ισχύουν στα επόμενα. Έτσι είναι και στην κανονική Lean.
  const lines = ['import Mathlib', 'set_option autoImplicit false'];
  for (const part of parts) {
    part.from = lines.push('section');
    lines.push(...part.code.split('\n'), 'end');
  }
  const placeOf = (n) => {
    const part = parts.findLast((p) => p.from < n) ?? parts[0];
    return `${part.file}:${n - part.from}`;
  };
  return { text: lines.join('\n').replaceAll('Gnosin', 'Chapter'), placeOf };
}
