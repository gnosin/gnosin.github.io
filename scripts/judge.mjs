// Κρίνει με αριθμούς αν ισχύει μια ισότητα: βάζει τιμές στα γράμματα, υπολογίζει τις δύο πλευρές και τις συγκρίνει.
// Τους τύπους τους διαβάζει και τους υπολογίζει η βιβλιοθήκη Compute Engine. Χρειάζεται μόνο για τον έλεγχο
// και δεν μπαίνει στο site.
import { ComputeEngine } from '@cortex-js/compute-engine';

const engine = new ComputeEngine();

// ---------- Από τον τύπο στους ισχυρισμούς του ----------

/** Γραφές που η μηχανή δεν διαβάζει, ή τις διαβάζει αλλιώς από εμάς. */
const tidy = (tex) =>
  tex
    .replaceAll('{,}', '.')
    .replaceAll('\\mathrm{d}', 'd')
    .replace(/(?<=\d)\\,(?=\d{3})/g, '')
    .replace(/\\[dt]frac(?![a-zA-Z])/g, '\\frac')
    .replace(/\\(?:[bB]igg?[lrm]?|displaystyle|textstyle|limits|nolimits)(?![a-zA-Z])/g, '')
    // Το Δx είναι ένα γράμμα, όχι Δ επί x.
    .replace(/\\Delta\s*([a-zA-Z])/g, '\\delta_{$1}')
    // Τα φ, γ, D και N είναι για τη μηχανή η χρυσή τομή, η σταθερά του Euler και δύο εντολές της.
    .replace(/\\varphi(?![a-zA-Z])/g, '\\phi')
    .replace(/\\gamma(?![a-zA-Z])/g, '\\gamma_0')
    .replace(/(?<![a-zA-Z\\_])([DN])(?![a-zA-Z_])/g, '$1_$1')
    // Η στίξη στο τέλος μιας γραμμής ή ενός κλάδου.
    .replace(/[,.;]\s*(?=&|\\\\|\\end)/g, ' ')
    // [F(x)]_a^b
    .replace(/(?:\\left)?\[([^[\]]*?)(?:\\right)?\](?=_)/g, '\\left.$1\\right|');

const RELATION =
  /^(?:[=<>]|\\(?:approx|neq?|leq?|geq?|lt|gt|to|(?:long)?rightarrow|mapsto|equiv|sim|propto|(?:not)?in|subset(?:eq)?|colon))$/;
const BETWEEN = /^(?:[,;]|\\(?:q?quad|(?:Long)?[rR]ightarrow|implies|iff|Leftrightarrow|land|lor))$/;

/** Χωρίζει έναν τύπο στα σύμβολα mark που δεν βρίσκονται μέσα σε παρένθεση, αγκύλη ή περιβάλλον. */
const split = (tex, mark) => {
  const parts = [{ sign: '', tex: '' }];
  let depth = 0;
  for (const [token] of tex.matchAll(/\\(?:[a-zA-Z]+|[^])|[^]/g)) {
    if (/^(?:\\(?:left|begin|lfloor|lceil|\{)|[{([])$/.test(token)) depth++;
    if (/^(?:\\(?:right|end|rfloor|rceil|\})|[})\]])$/.test(token)) depth--;
    if (depth === 0 && mark.test(token)) parts.push({ sign: token, tex: '' });
    else parts.at(-1).tex += token;
  }
  return parts;
};

/** Οι ισχυρισμοί ενός τύπου. Το «a=b\approx c» γίνεται { sides: ['a', 'b', 'c'], signs: ['=', '\\approx'] }. */
export const claimsOf = (tex) => {
  const claims = [];
  const body = tidy(tex.trim()).replace(/^\\begin\{(aligned|gathered)\}([^]*)\\end\{\1\}\s*[.,;]?$/, '$2');
  for (const { tex: row } of split(body, /^\\\\$/)) {
    const line = split(row.replace(/^\s*\[[^\]]*\]/, ''), /^&$/).map((cell) => cell.tex).join(' ');
    let list = false;
    for (const { sign, tex: piece } of split(line, BETWEEN)) {
      const parts = split(piece, RELATION);
      const sides = parts.map((part) => part.tex.replace(/\\[,;!]/g, ' ').trim().replace(/\s*[.,;:]+$/, ''));
      const signs = parts.slice(1).map((part) => part.sign);
      if (!sign && !sides[0] && signs.length && claims.length) {
        // Γραμμή που αρχίζει με «=» συνεχίζει την προηγούμενη.
        claims.at(-1).sides.push(...sides.slice(1));
        claims.at(-1).signs.push(...signs);
      } else if (signs.length && !list) claims.push({ sides, signs });
      // Στο «a, b>0» το b>0 δεν στέκει μόνο του.
      else if (sides[0]) list = true;
    }
  }
  return claims;
};

// ---------- Τι ορίζει το κείμενο ----------

const CALL = /^(\\(?:phi|psi|sigma|rho|tau|Phi|Psi)|[a-ce-hj-zA-Z](?:_(?:\w|\{\w+\}))?)\(([a-zA-Z]|\\[a-z]+)\)$/;
const TERM = /^([a-zA-Z])_(?:([kmn])|\{([kmn])\})$/;
const SYMBOL = /^(?!e$|\\pi$|\\infty$)(?:[a-zA-Z]|\\[a-zA-Z]+)(?:_(?:\w|\{[^{}]*\}))?$/;
/** Γράμματα που πριν από παρένθεση είναι συνάρτηση ακόμη κι αν δεν τη γνωρίζουμε. Τα υπόλοιπα είναι παράγοντες. */
const FUNCTIONS = 'fgFGHPQSTsuvw';

/** Είναι ο τύπος ένα γράμμα, με ή χωρίς δείκτη; */
export const isLetter = (tex) => SYMBOL.test(tex ?? '');

/** Έχει ο τύπος μέσα του τη συνάρτηση name, π.χ. f(-x) ή f'(x); */
const mentions = (tex, name) => {
  const plain = tex.replace(/\\left(?![a-zA-Z])/g, '');
  // Το t του \sqrt( δεν είναι η συνάρτηση t.
  return new RegExp(`${name.replace(/[\\{}]/g, '\\$&')}'*\\(`).test(name.startsWith('\\') ? plain : plain.replace(/\\[a-zA-Z]+/g, ' '));
};

/** Τι ορίζει ένας ισχυρισμός: συνάρτηση f(x)=…, ακολουθία a_n=… ή τιμή x_0=4. */
export const definitionOf = ({ sides: [first, second], signs: [sign] }) => {
  if (sign !== '=') return undefined;
  const name = (tex) => tex.replace(/[\\{}]/g, '');
  const [call, term] = [first.match(CALL), first.match(TERM)];
  const letters = second.replace(/\\[a-zA-Z]+/g, ' ');
  // Ένα f(x)=0 χωρίς x δεξιά είναι μάλλον εξίσωση, και ένα f(x)=f(-x) ιδιότητα. Δεν ορίζουν την f.
  if (call && second.includes(call[2]) && !mentions(second, call[1]))
    return { kind: 'function', name: name(call[1]), tex: `${call[2]}\\mapsto ${second}` };
  const index = term?.[2] ?? term?.[3];
  if (term && letters.includes(index) && !letters.includes(`${term[1]}_`))
    return { kind: 'sequence', name: `seq${term[1]}`, letter: term[1], tex: `${index}\\mapsto ${second}` };
  if (isLetter(first) && !/\\pm|\\[lc]?dots/.test(second)) return { kind: 'value', name: first, tex: second };
  return undefined;
};

// ---------- Από το LaTeX στις παραστάσεις της μηχανής ----------

/** Το σώμα μιας ανώνυμης συνάρτησης: ["Function", ["Block", F], "x"] → F. */
const bodyOf = (json) => {
  const body = json?.[0] === 'Function' ? json[1] : json;
  return body?.[0] === 'Block' ? body[1] : body;
};

/** Η (x^2)' και η y' ως παράγωγοι ως προς x, όπως τις υπολογίζει η μηχανή. */
const withDerivatives = (json) => {
  if (!Array.isArray(json)) return json;
  const [head, ...rest] = json.map(withDerivatives);
  const anonymous = head === 'Derivative' && rest[0]?.[0] === 'Function';
  if (head !== 'Prime' && !anonymous) return [head, ...rest];
  const letters = anonymous ? rest[0].slice(2) : ['x'];
  const letter = ['x', 't'].find((l) => letters.includes(l)) ?? letters[0];
  let result = bodyOf(rest[0]);
  for (let i = 0; i < (rest[1] ?? 1); i++) result = ['D', result, letter];
  return result;
};

/** Οι μεταβλητές των αόριστων ολοκληρωμάτων: ["Integrate", F, "x"] ή ["Integrate", F, ["Limits", "x", "Nothing", "Nothing"]]. */
const variablesOf = (json) => {
  if (!Array.isArray(json)) return [];
  const [, , limits] = json[0] === 'Integrate' ? json : [];
  const variable = typeof limits === 'string' ? limits : limits?.[2] === 'Nothing' ? limits[1] : undefined;
  return [...(variable ? [variable] : []), ...json.flatMap(variablesOf)];
};
/** Η παράγωγος μιας παράστασης με αόριστα ολοκληρώματα. Έτσι δεν παίζει ρόλο ποια αρχική διάλεξε κανείς. */
const derivativeOf = (json, x) => {
  if (!variablesOf(json).length) return ['D', json, x];
  const [head, ...rest] = json;
  if (head === 'Integrate') return bodyOf(rest[0]);
  if (head === 'Add' || head === 'Negate') return [head, ...rest.map((part) => derivativeOf(part, x))];
  // Σταθερά επί ολοκλήρωμα. Οτιδήποτε άλλο δεν υπολογίζεται και μένει ανοιχτό.
  if (head === 'Multiply') return [head, ...rest.map((part) => (variablesOf(part).length ? derivativeOf(part, x) : part))];
  return 'Undefined';
};

/**
 * Τρέχει το work με όσα έχει ορίσει το κείμενο, και μετά τα ξεχνά. Το work παίρνει:
 *   read(tex)     τον τύπο ως παράσταση
 *   hiddenIn(e)   τα γράμματα που κρύβονται στις συναρτήσεις της: a και b, όταν f(x)=ax+b
 *   values        όσα γράμματα έχουν πάρει τιμή
 */
export const withDefinitions = (definitions, work) => {
  engine.pushScope();
  try {
    // Χωρίς αυτό το c(b-a) θα διαβαζόταν ως συνάρτηση c.
    for (const letter of 'abcdhjklmnopqrtxyzABCEIJKLMORUVWXYZ')
      if (!definitions.some((d) => d.kind === 'function' && d.name === letter)) engine.declare(letter, 'number');
    const sequences = definitions.filter((d) => d.kind === 'sequence').map((d) => d.letter).join('');
    const terms = sequences && new RegExp(`(?<![a-zA-Z\\\\])([${sequences}])_(?:\\{([^{}]*)\\}|(\\w))`, 'g');
    const read = (tex) => {
      const source = terms ? tidy(tex).replace(terms, (all, name, long, one) => `\\operatorname{seq${name}}(${long ?? one})`) : tidy(tex);
      const expression = engine.parse(source);
      return /"Prime"|"Derivative",\["Function"/.test(JSON.stringify(expression.json)) ? engine.expr(withDerivatives(expression.json)) : expression;
    };
    const hidden = new Map();
    const hiddenIn = (expression) => {
      const json = JSON.stringify(expression.json);
      return [...hidden].flatMap(([name, letters]) => (json.includes(`"${name}"`) ? letters : []));
    };
    const values = {};
    for (const { kind, name, tex } of definitions) {
      const body = read(tex);
      if (kind === 'value') {
        const letter = read(name).symbol;
        if (letter && body.isValid && !body.unknowns.includes(letter)) values[letter] = body;
      } else {
        hidden.set(name, [...body.unknowns, ...hiddenIn(body)]);
        engine.assign(name, body);
      }
    }
    return work({ read, hiddenIn, values });
  } finally {
    engine.popScope();
  }
};

// ---------- Αριθμοί ----------

const SIZES = [0.37, 1.83, 0.71, 1.59, 0.53, 2.23, 0.61, 1.37, 0.29, 0.83, 2.3, 3.1, 2.7];
const COUNTS = [3, 5, 2, 8, 4, 6, 7];
/** Πέντε σύνολα τιμών: μικρές, μεγάλες, αρνητικές. Πάντα τα ίδια, ώστε ο έλεγχος να βγάζει κάθε φορά το ίδιο. */
const samplesFor = (names) =>
  [0, 1, 2, 3, 4].map((k) =>
    Object.fromEntries(
      names.map((name, i) => {
        if (/^[ijkmn](_|$)|^N_/.test(name)) return [name, COUNTS[(k * 3 + i) % COUNTS.length]];
        const size = SIZES[(k * 3 + i) % SIZES.length];
        if (/^(epsilon|delta|eta)/.test(name)) return [name, size / 10];
        return [name, k < 2 || (k > 2 && (i + k) % 2) ? size : -size];
      }),
    ),
  );

/** Η τιμή μιας παράστασης, ή NaN όταν δεν έχει (ρίζα αρνητικού, όριο που δεν υπάρχει, άγνωστο σύμβολο). */
export const valueOf = (expression, sample = {}) => {
  try {
    const { re, im } = expression.subs(sample).N();
    return Math.abs(im) < 1e-9 ? re : NaN;
  } catch {
    return NaN;
  }
};

/** Ίσοι αριθμοί. Όρια, ολοκληρώματα και παράγωγοι υπολογίζονται κατά προσέγγιση, άρα θέλουν μεγαλύτερο περιθώριο. */
export const equal = (a, b, rough = false) => {
  const size = Math.max(Math.abs(a), Math.abs(b));
  return a === b || (Number.isFinite(size) && Math.abs(a - b) <= Math.max(1e-12, (rough ? 1e-6 : 1e-9) * size));
};

/** Η αξία του τελευταίου ψηφίου, όπως είναι γραμμένος ο αριθμός: 2.01 → 0.01, 1500 → 100, 6\cdot 10^{-3} → 0.001. */
export const unitOf = (tex) => {
  const m = tex.replaceAll(' ', '').match(/^-?(\d+)(?:\.(\d+))?(?:\\(?:cdot|times)10\^(?:\{(-?\d+)\}|(\d)))?$/);
  if (!m) return undefined;
  const zeros = m[1] === '0' ? 0 : m[1].match(/0*$/)[0].length;
  return 10 ** (Number(m[3] ?? m[4] ?? 0) + (m[2] ? -m[2].length : zeros));
};

export const show = (v) => (Number.isFinite(v) ? String(Number(v.toPrecision(6))) : v > 0 ? '∞' : '−∞');

// ---------- Η κρίση ----------

const INEQUALITY = {
  '<': (a, b) => a < b, '\\lt': (a, b) => a < b, '>': (a, b) => a > b, '\\gt': (a, b) => a > b,
  '\\le': (a, b) => a <= b, '\\leq': (a, b) => a <= b, '\\ge': (a, b) => a >= b, '\\geq': (a, b) => a >= b,
  '\\ne': (a, b) => a !== b, '\\neq': (a, b) => a !== b,
};
export const isInequality = (sign) => sign in INEQUALITY;

/** Υπολογισμός με όνομα: όριο, άθροισμα, ολοκλήρωμα, παράγωγος. Μια ισότητα που αρχίζει έτσι δεν είναι εξίσωση. */
const NAMED = /^\["(?:Limit|Integrate|Sum|Product|D)"|^\["Apply",\["Derivative"/;
const ROUGH = /"(?:Limit|Integrate|Sum|Product|D|Derivative)"/;
/** dy/dx ή y', όπου το y είναι σκέτο γράμμα. */
const DERIVED = /\["D","\w+","\w+"\]/;
/** Συναρτήσεις για να δοκιμαστεί μια σχέση που το κείμενο τη λέει για κάθε f. */
const ANY = ['\\sin x+\\frac{x^2}{5}+2', 'e^{\\frac{x}{3}}+x', '\\frac{x^3}{7}-\\cos 2x+3', '\\frac{x^2}{3}+\\sin 2x+4'];

/** Υπολογίζει δύο παραστάσεις στα ίδια σημεία. `few`: λιγότερα σημεία. */
const compare = (left, right, hiddenIn, few) => {
  const letters = [left, right].map((e) => new Set([...e.unknowns, ...hiddenIn(e)]));
  const hidden = [...hiddenIn(left), ...hiddenIn(right)];
  const names = [...new Set([...letters[0], ...letters[1]])].sort();
  const json = [left, right].map((e) => JSON.stringify(e.json));
  const rough = json.some((j) => ROUGH.test(j));
  const points = [];
  for (const sample of names.length ? samplesFor(names) : [{}]) {
    for (const name of hidden) engine.assign(name, sample[name]);
    const [x, y] = [valueOf(left, sample), valueOf(right, sample)];
    // Με γράμματα μέσα, το άπειρο σημαίνει ότι πέσαμε εκεί όπου η σχέση δεν ορίζεται.
    if (names.length ? !Number.isFinite(x + y) : Number.isNaN(x) || Number.isNaN(y)) continue;
    points.push({ sample, x, y, same: equal(x, y, rough) });
    // Τα όρια αργούν, και μια σύμπτωση εκεί είναι απίθανη: φτάνουν λίγα σημεία.
    if (rough && points.length === (few ? 2 : 3)) break;
  }
  const enough = points.length >= (names.length ? 2 : 1);
  return { letters, names, json, points: enough ? points : [], wrong: points.filter((p) => !p.same) };
};

const giving = ({ sample, x, y }) => {
  const at = Object.entries(sample).map(([name, v]) => `${name}=${v}`).join(', ');
  return `${at ? `για ${at} ` : ''}δίνουν ${show(x)} και ${show(y)}`;
};
const open = (why) => ({ status: 'open', why });

/** Σκέτοι αριθμοί με ≈, <, > ή με αποσιωπητικά: 1.414\ldots */
const judgeNumbers = (sign, [left, right], { names, points: [point] }) => {
  if (names.length || !point) return open(isInequality(sign) ? 'ανισότητα με γράμματα' : 'προσέγγιση με γράμματα');
  const { x, y } = point;
  if (isInequality(sign)) return { status: INEQUALITY[sign](x, y) ? 'ok' : 'false', why: giving(point) };
  const cut = [left, right].map((tex) => tex.match(/^(.*\d)\s*\\[lc]?dots$/)?.[1]).find(Boolean);
  const unit = cut ? unitOf(cut) : (unitOf(right) ?? unitOf(left));
  if (!unit) return open('προσέγγιση χωρίς δεκαδικό αριθμό');
  const gap = Math.abs(x - y) / unit;
  // Ένας κομμένος αριθμός διαφέρει ως μία μονάδα του τελευταίου ψηφίου, ένας στρογγυλεμένος ως μισή.
  if (gap <= (cut ? 1 : 0.5) + 1e-6) return { status: 'ok' };
  return gap < 1 ? { status: 'partly', why: `${giving(point)}, άρα στρογγυλεύει σε άλλο ψηφίο` } : { status: 'false', why: giving(point) };
};

/**
 * Κρίνει έναν ισχυρισμό, κάθε ζευγάρι πλευρών χωριστά. Κάθε κρίση έχει status:
 *   ok      οι πλευρές είναι ίσες
 *   false   δεν είναι
 *   partly  είναι ίσες μόνο για κάποιες τιμές, ή είναι εξίσωση με έναν άγνωστο
 *   open    δεν κρίνεται με αριθμούς· το why λέει τον λόγο
 *
 * claim.chain: μέρος μιας σειράς πράξεων. claim.assigned: η σειρά υπολογίζει ένα γράμμα, x_1=…=3.2
 * definitions: όσα έχει ορίσει το κείμενο ως εκεί. conditions: οι ανισότητες της ίδιας πρότασης.
 */
export const judge = (claim, { definitions = [], conditions = [], any = false } = {}) => {
  const { sides, signs, chain = signs.length > 1, assigned = false } = claim;

  // Συναρτήσεις που το κείμενο δεν έχει ορίσει: η σχέση δοκιμάζεται με δύο άσχετες μεταξύ τους.
  const all = sides.join(' ');
  const unknown = [...FUNCTIONS, ...(/(?<![a-zA-Z\\])h'/.test(all) ? 'h' : '')].filter(
    (name) => new RegExp(`(?<![a-zA-Z\\\\_])${name}'*(?:\\\\left)?\\(`).test(all) && !definitions.some((d) => d.name === name),
  );
  if (unknown.length) {
    const attempt = (turn) =>
      judge(claim, {
        conditions,
        any: true,
        definitions: [...definitions, ...unknown.map((name, i) => ({ kind: 'function', name, tex: `x\\mapsto ${ANY[(i + turn * 2) % ANY.length]}` }))],
      });
    const first = attempt(0);
    const second = first.some((pair) => pair.status === 'ok') ? attempt(1) : first;
    return first.map((pair, i) => (pair.status === 'ok' && second[i].status === 'ok' ? pair : { ...pair, ...open(`δεν ισχύει για κάθε ${unknown.join(', ')}`) }));
  }

  return withDefinitions(definitions, ({ read, hiddenIn, values }) => {
    const expressions = sides.map((tex) => (tex ? read(tex.replace(/\s*\\[lc]?dots$/, '')) : undefined));

    const judgePair = (sign, texts, [a, b]) => {
      if (sign !== '=' && sign !== '\\approx' && !isInequality(sign)) return open('σχέση που δεν υπολογίζεται');
      if (!a?.isValid || !b?.isValid) return open('δεν διαβάζεται από τη μηχανή');
      const [x, other] = new Set([a, b].flatMap((e) => variablesOf(e.json)));
      if (other) return open('ολοκληρώματα με άλλη μεταβλητή');
      const [left, right] = x ? [a, b].map((e) => engine.expr(derivativeOf(e.json, x))) : [a, b];

      let result = compare(left, right, hiddenIn, any);
      if (sign !== '=' || (!result.names.length && texts.some((tex) => /\\[lc]?dots$/.test(tex)))) return judgeNumbers(sign, texts, result);

      // Ό,τι δεν ισχύει γενικά, μπορεί να ισχύει για τις τιμές που έδωσε το κείμενο: με η=0.1 και x_0=4.
      const given = Object.fromEntries(result.names.filter((name) => values[name]).map((name) => [name, values[name]]));
      if (Object.keys(given).length && (result.wrong.length || !result.points.length)) {
        const again = compare(left.subs(given), right.subs(given), hiddenIn, any);
        if (again.points.length && !again.wrong.length) return { status: 'ok' };
        // Εδώ οι τιμές είναι δεδομένες και δεν πρόκειται για εξίσωση: x_1=x_0-\eta f'(x_0)=3.4, ή dy/dx=3x με γνωστό y.
        if (again.wrong.length && (assigned ? !again.names.length : DERIVED.test(result.json.join()))) return { status: 'false', why: giving(again.wrong[0]) };
      }

      const { letters, names, json, points, wrong } = result;
      if (!points.length) return open('δεν υπολογίζεται');
      if (!wrong.length) return { status: 'ok' };
      const why = giving(wrong[0]);
      if (!names.length) return { status: 'false', why };
      if (wrong.length < points.length) {
        // Οι τιμές που απέτυχαν μπορεί να είναι αυτές που αποκλείει η ίδια η πρόταση: «για x>0».
        const excluded = ({ sample }) =>
          conditions.some((c) => c.signs.some((s, i) => {
            const [p, q] = [valueOf(read(c.sides[i]), sample), valueOf(read(c.sides[i + 1]), sample)];
            return !Number.isNaN(p + q) && !INEQUALITY[s](p, q);
          }));
        return wrong.every(excluded) ? { status: 'ok' } : { status: 'partly', why: `${why}, ενώ για άλλες τιμές είναι ίσα` };
      }
      if (letters.some((set) => !set.size)) return open('εξίσωση ή συνθήκη');
      if (DERIVED.test(json.join())) return open('παράγωγος συνάρτησης που δεν έχει δοθεί');
      const shared = [...letters[0]].filter((name) => letters[1].has(name)).length;
      if (shared < Math.min(letters[0].size, letters[1].size)) return open('σχέση ανάμεσα σε διαφορετικά γράμματα');
      return { status: chain || shared > 1 || json.some((j) => NAMED.test(j)) ? 'false' : 'partly', why };
    };

    return signs.map((sign, i) => {
      const [left, right] = [sides[i], sides[i + 1]];
      return { left, right, sign, ...judgePair(sign, [left, right], [expressions[i], expressions[i + 1]]) };
    });
  });
};
