// Έλεγχος των μαθηματικών ενός κεφαλαίου με αριθμούς, χωρίς AI. Τρέχει μέσα από το `npm run check`.
//
// Πιάνει λάθος πράξη ή πρόσημο, λάθος όριο, παράγωγο ή ολοκλήρωμα, λάθος αριθμό σε πίνακα, δύο σωστές επιλογές
// σε ερώτηση και τύπο σχήματος που δεν ταιριάζει με την καμπύλη. Δεν πιάνει λάθος στη λογική: ένα θεώρημα γραμμένο
// ανάποδα ή μια συνθήκη που λείπει. Αυτά τα πιάνει η Lean (φάκελος lean/) και τα βλέπει άνθρωπος.
//
// Σχόλια που μπορεί να έχει το .mdx. Δεν φαίνονται στο site:
//   {/* check: $4-0.1\cdot 8=3.2$ */}       μια πράξη που το κείμενο τη λέει με λόγια
//   {/* check: $h$ | $s(1+h)-s(1)$ */}      ακριβώς πριν από πίνακα: τι είναι κάθε στήλη. Η πρώτη είναι το γράμμα
//   {/* condition: $x^2=2x$ */}             εξίσωση ή συνθήκη, που δεν ισχύει για όλες τις τιμές και δεν πρέπει
import { some } from '../src/lib/picture.ts';
import { claimsOf, definitionOf, equal, isInequality, isLetter, judge, show, unitOf, valueOf, withDefinitions } from './judge.mjs';
import { blank, formulasOf, withoutCode, withoutTags } from './markup.mjs';
import { picturesOf } from './pictures.mjs';

const ranges = (text, pattern) => [...text.matchAll(pattern)].map((m) => ({ from: m.index, to: m.index + m[0].length, text: m[0] }));
const inside = (list, i) => list.find((r) => r.from <= i && i < r.to);
const short = (tex) => tex.replace(/\s+/g, ' ').trim().slice(0, 70);
const plain = (tex) => tex.replace(/\s+/g, '');
const cellsOf = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
/** Ο τύπος ενός κελιού που δεν έχει τίποτε άλλο μέσα: «$x^2$» → «x^2». */
const formulaIn = (cell) => cell?.match(/^\$([^$]+)\$$/)?.[1];

/**
 * Ελέγχει μια αγγλική σελίδα. Στα ελληνικά οι τύποι είναι οι ίδιοι, και αυτό το ελέγχει το check-content.mjs.
 * problems: όσα βρέθηκαν, με τη θέση τους στο κείμενο. verified: πόσες ισότητες και αριθμοί επιβεβαιώθηκαν.
 * open: οι ισότητες που δεν κρίνονται με αριθμούς, για να τις δει άνθρωπος.
 */
export function checkMath({ body }) {
  const problems = [];
  const open = [];
  let verified = 0;
  const report = (sign, index, text) => problems.push({ sign, index, text });

  const structure = withoutCode(body);
  const text = withoutTags(structure);
  const questions = ranges(structure, /^<Question>[\s\S]*?^<\/Question>/gm);
  const wrong = ranges(structure, /^- \[ \].*(?:\n {2,}.*)*/gm);
  const theory = ranges(structure, /^:::note[\s\S]*?^:::[ \t]*$/gm);
  const caution = ranges(structure, /^:::(?:caution|danger)[\s\S]*?^:::[ \t]*$/gm);
  const headings = [...structure.matchAll(/^(#{2,6}) /gm)].map((m) => ({ index: m.index, level: m[1].length }));
  const formulas = formulasOf(text).map((f) => ({ ...f, claims: claimsOf(f.tex) }));

  // ---------- Τι έχει ορίσει το κείμενο ως ένα σημείο ----------
  // Κάθε ορισμός ισχύει ως την επόμενη επικεφαλίδα του ίδιου ή ανώτερου επιπέδου, ή ως το τέλος της ερώτησης.
  const scopeOf = (i) => {
    const level = headings.findLast((h) => h.index < i)?.level ?? 6;
    const end = headings.find((h) => h.index > i && h.level <= level)?.index ?? body.length;
    return inside(wrong, i) ?? inside(questions, i) ?? inside(theory, i) ?? { to: end };
  };
  const definitions = formulas.flatMap(({ index, claims }) =>
    claims.flatMap((claim, j) => {
      const found = definitionOf(claim);
      return found ? [{ ...found, index: index + j / 100, scope: scopeOf(index) }] : [];
    }));
  const definedAt = (i, before = i) => {
    // Μέσα σε ορισμό ή θεώρημα (:::note) η f είναι οποιαδήποτε f, όχι αυτή του παραδείγματος πιο πάνω.
    const box = inside(theory, i);
    const latest = new Map();
    for (const d of definitions.filter((d) => d.index < before && i < d.scope.to && (!box || d.scope === box))) {
      latest.delete(d.name);
      latest.set(d.name, d);
    }
    return [...latest.values()];
  };

  // ---------- Σχόλια: check και condition ----------
  const comments = [...body.replace(/^```[\s\S]*?^```|`[^`\n]+`/gm, blank).matchAll(/\{\/\*\s*(check|condition):([\s\S]*?)\*\/\}/g)].map((m) => ({
    kind: m[1],
    index: m.index,
    end: m.index + m[0].length,
    text: m[2],
    formulas: formulasOf(m[2]).map((f) => f.tex),
  }));
  const conditionOf = (tex) => comments.find((c) => c.kind === 'condition' && c.formulas.some((t) => plain(t) === plain(tex)));
  for (const c of comments.filter((c) => c.kind === 'condition'))
    for (const tex of c.formulas)
      if (!formulas.some((f) => plain(f.tex) === plain(tex))) report('!', c.index, `Το condition γράφει $${short(tex)}$, που δεν υπάρχει στη σελίδα.`);

  // ---------- Οι ισότητες του κειμένου ----------
  // Η πρόταση ενός τύπου, για να βρούμε τη συνθήκη που γράφει δίπλα του: «για x>0».
  const masked = formulas.reduce((t, f) => t.slice(0, f.index) + t.slice(f.index, f.end).replace(/[^\n]/g, '_') + t.slice(f.end), text);
  const stops = ranges(masked, /[.!?](?=\s)|\n(?=\s*(?:[-*|#]|\d+\. ))|\n\n(?=[A-Z<:])/g).map((r) => r.to);
  const sentenceOf = ({ index, end, tex }) => ({
    from: stops.findLast((s) => s <= index) ?? 0,
    to: /[.!?]$/.test(tex) ? end : (stops.find((s) => s >= end) ?? text.length),
  });

  for (const f of formulas) {
    const { from, to } = sentenceOf(f);
    const conditions = formulas.filter((g) => g.index >= from && g.index < to).flatMap((g) => g.claims).filter((c) => c.signs.every(isInequality));
    const equation = /\b(?:solv|equation|root|solution)/i.test(masked.slice(from, to));
    const option = inside(wrong, f.index);
    const mayBeFalse = option ?? inside(caution, f.index) ?? conditionOf(f.tex);

    f.claims.forEach((claim, j) => {
      const at = f.index + j / 100;
      const known = definedAt(at);
      const own = definitions.find((d) => d.index === at);
      // Το a_9=0.9 δίνει μια τιμή, εκτός αν η ακολουθία έχει ήδη οριστεί. Τότε είναι ισχυρισμός.
      const defines = own && !(own.kind === 'value' && known.some((d) => d.kind === 'sequence' && own.name.startsWith(`${d.letter}_`)));
      const part = { chain: claim.signs.length > 1, assigned: defines && own.kind === 'value', sides: claim.sides.slice(defines ? 1 : 0), signs: claim.signs.slice(defines ? 1 : 0) };
      const pairs = part.signs.length ? judge(part, { definitions: known, conditions }) : [];
      // Η ίδια συνάρτηση ξαναγραμμένη: f(x)=x^2-1 και μετά f(x)=(x-1)(x+1). Αν δεν είναι ίσες, το κείμενο μιλά για άλλη.
      if (own?.kind === 'function' && known.some((d) => d.name === own.name)) pairs.push(...judge({ sides: claim.sides.slice(0, 2), signs: ['='] }, { definitions: known }).filter((p) => p.status === 'ok'));
      // «Η παράγωγος είναι f'(x)=2x, αφού f(x)=x^2»: ο ορισμός μπορεί να έρχεται μετά, στην ίδια πρόταση.
      if (pairs.some((p) => p.status !== 'ok') && definitions.some((d) => d.index > at && d.index < to))
        judge(part, { definitions: definedAt(at, to), conditions }).forEach((p, i) => p.status === 'ok' && (pairs[i] = p));

      for (const { left, right, sign, status, why } of pairs) {
        const claimed = `$${short(left)} ${sign} ${short(right)}$`;
        if (status === 'ok') {
          verified++;
          if (option && !body.slice(option.from, f.index).includes('\n')) report('!', f.index, `Η επιλογή [ ] γράφει κάτι που ισχύει: ${claimed}`);
        } else if (mayBeFalse) continue;
        else if (status === 'false') report('✗', f.index, `Δεν ισχύει: ${claimed} (${why})`);
        else if (status === 'partly' && !equation) report('!', f.index, `Ισχύει για όλες τις τιμές; ${claimed} (${why}). Αν είναι εξίσωση ή συνθήκη, γράψε από πάνω {/* condition: $${short(f.tex)}$ */}`);
        else if (!isInequality(sign) && (sign === '=' || sign === '\\approx')) open.push({ index: f.index, text: `${claimed}: ${status === 'partly' ? 'εξίσωση' : why}` });
      }
    });
  }

  // ---------- Πίνακες ----------
  const tables = ranges(structure, /(?:^\|.*(?:\n|$))+/gm).map((table) => {
    let index = table.from;
    const lines = table.text.split('\n').filter(Boolean).map((line) => {
      const row = { index, cells: cellsOf(line) };
      index += line.length + 1;
      return row;
    });
    return { ...table, head: lines[0].cells, rows: lines.slice(2) };
  });
  /** columns: ο τύπος κάθε στήλης, πρώτα το γράμμα. strict: παράπονο και όταν μια στήλη δεν υπολογίζεται. */
  const checkTable = (columns, rows, strict) =>
    withDefinitions(definedAt(rows[0]?.index ?? 0).filter((d) => d.kind !== 'value'), ({ read }) => {
      const letter = read(columns[0]).symbol;
      const expressions = columns.map((tex) => (tex ? read(tex) : undefined));
      for (const { index, cells } of rows) {
        const sample = { [letter]: valueOf(read(cells[0].replaceAll('$', ''))) };
        expressions.forEach((expression, c) => {
          const cell = cells[c]?.replaceAll('$', '').trim() ?? '';
          if (!c || !expression || !/\d/.test(cell)) return;
          const printed = cell.replace(/^(?:≈|\\approx)\s*/, '');
          const [value, written] = [valueOf(expression, sample), valueOf(read(printed))];
          const place = `$${short(columns[c])}$ για ${letter}=${cells[0].replaceAll('$', '')}`;
          if (Number.isNaN(value) || Number.isNaN(written)) return void (strict && report('✗', index, `Το check του πίνακα δεν υπολογίζεται: ${place}`));
          // Ένας δεκαδικός μπορεί να είναι στρογγυλεμένος. Ένας ακέραιος είναι ακριβής, εκτός αν έχει μπροστά ≈.
          const rounded = printed.includes('.') || printed !== cell;
          if (rounded ? Math.abs(value - written) <= (unitOf(printed) ?? 0) * 0.500001 : equal(value, written, true)) verified++;
          else report('✗', index, `Ο πίνακας γράφει ${printed}, αλλά ${place} δίνει ${show(value)}`);
        });
      }
    });

  const explained = new Set();
  for (const c of comments.filter((c) => c.kind === 'check')) {
    const parts = c.text.match(/\$[^$]*\$|\|/g) ?? [];
    if (parts.includes('|')) {
      const table = tables.find((t) => t.from >= c.end && !body.slice(c.end, t.from).trim());
      if (!table) report('✗', c.index, 'Μετά από ένα check με στήλες πρέπει να ακολουθεί αμέσως ο πίνακας.');
      else {
        const columns = [undefined];
        for (const part of parts) part === '|' ? columns.push(undefined) : (columns[columns.length - 1] = formulaIn(part));
        explained.add(table);
        checkTable(columns, table.rows, true);
      }
    } else
      for (const { left, right, sign, status, why } of c.formulas.flatMap(claimsOf).flatMap((claim) => judge(claim, { definitions: definedAt(c.index) })))
        if (status === 'ok') verified++;
        else report('✗', c.index, `Το check δεν επιβεβαιώνεται: $${short(left)} ${sign} ${short(right)}$ (${why})`);
  }
  // Πίνακας με έναν τύπο σε κάθε επικεφαλίδα, | $x$ | $x^2$ |, ελέγχεται μόνος του. Το ίδιο κι αν είναι στραμμένος.
  for (const table of tables.filter((t) => !explained.has(t))) {
    const { head, rows, from } = table;
    if (!isLetter(formulaIn(head[0]))) continue;
    if (head.every(formulaIn)) checkTable(head.map(formulaIn), rows, false);
    else if (rows.every(({ cells }) => formulaIn(cells[0])))
      checkTable([head[0], ...rows.map(({ cells }) => cells[0])].map(formulaIn), head.slice(1).map((cell, i) => ({ index: from, cells: [cell, ...rows.map(({ cells }) => cells[i + 1])] })), false);
  }

  // ---------- Ερωτήσεις: μόνο μία επιλογή μπορεί να είναι σωστή ----------
  for (const question of questions) {
    const options = [...question.text.matchAll(/^- \[(x| )\] (.*)$/gm)].map((m) => {
      const [formula, more] = formulasOf(m[2]);
      const sides = formula && !more ? (claimsOf(formula.tex)[0]?.sides ?? [formula.tex]) : [];
      return { right: m[1] === 'x', index: question.from + m.index, text: m[2], words: m[2].replace(/\$[^$]*\$/g, '$'), start: sides.slice(0, -1).map(plain).join('='), answer: sides.at(-1) };
    });
    const right = options.find((o) => o.right);
    for (const o of options.filter((o) => !o.right && o.answer && o.words === right?.words && o.start === right.start)) {
      const definitions = definedAt(o.index).filter((d) => d.kind !== 'value');
      if (judge({ sides: [o.answer, right.answer], signs: ['='] }, { definitions })[0].status === 'ok') report('✗', o.index, `Η επιλογή «${o.text}» είναι ίση με τη σωστή, «${right.text}».`);
    }
  }

  // ---------- Σχήματα: ο τύπος που γράφουν πρέπει να είναι η συνάρτηση που σχεδιάζουν ----------
  for (const { name, index, drawn } of picturesOf({ body })) {
    const seen = new Set();
    for (const { x, curves, options = [] } of drawn)
      for (const { f, label, tex = label, on = x } of [...some(curves), ...options]) {
        const [, letter = 'x', formula = tex] = (typeof tex === 'string' && tex.match(/^(?:y|[a-zA-Z]\((\w)\))\s*=\s*(.*)$/)) || [];
        // Ένα σκέτο γράμμα πάνω σε καμπύλη (f, ή x δίπλα στο τόξο μιας γωνίας) είναι όνομα, όχι τύπος.
        if (typeof formula !== 'string' || !on || seen.has(tex) || isLetter(label)) continue;
        seen.add(tex);
        withDefinitions(definedAt(index).filter((d) => d.kind !== 'value'), ({ read }) => {
          const expression = read(formula);
          const points = [0.13, 0.31, 0.57, 0.77, 0.91].map((t) => on[0] + t * (on[1] - on[0])).map((v) => ({ v, drawn: f(v), said: valueOf(expression, { [letter]: v }) })).filter(({ drawn, said }) => Number.isFinite(drawn + said));
          const off = points.find(({ drawn, said }) => !equal(drawn, said, true));
          if (off) report('✗', index, `Στο <${name}> ο τύπος ${tex} δεν είναι η καμπύλη που σχεδιάζεται: για ${letter}=${show(off.v)} η καμπύλη δίνει ${show(off.drawn)} και ο τύπος ${show(off.said)}`);
          else if (points.length) verified++;
        });
      }
  }
  return { problems, verified, open };
}
