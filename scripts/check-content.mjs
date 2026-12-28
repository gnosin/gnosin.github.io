// Έλεγχος του περιεχομένου χωρίς AI και χωρίς build: μεταφράσεις, σύνδεσμοι, τύποι, σχήματα, κεφάλαια, βίντεο, μαθηματικά.
//
//   npm run check                                    όλο το site
//   npm run check -- mathematics/calculus-1/limits   μόνο όσα αφορούν ένα κεφάλαιο ή έναν φάκελο
//   npm run check -- --math                          και ποιες ισότητες δεν μπόρεσε να ελέγξει
//   npm run check -- --links                         και οι εξωτερικοί σύνδεσμοι (θέλει δίκτυο)
//
// ✗ = πρέπει να διορθωθεί (ο έλεγχος αποτυγχάνει), ! = δες το.
import fs from 'node:fs';
import path from 'node:path';
import { linesOf, survey, written as asWritten } from '../src/lib/video.ts';
import { formulaWidth, renderFormula } from '../src/markdown/formula.mjs';
import { checkBasics } from './check-basics.mjs';
import { chapters, pages, root } from './content.mjs';
import { compare, leanFileOf, leanFiles, readFile } from './lean.mjs';
import { blank, componentsOf, formulasOf, withoutCode, withoutTags } from './markup.mjs';
import { picturesOf, scenes } from './pictures.mjs';

/** Σελίδες που υπάρχουν επίτηδες σε μία μόνο γλώσσα. */
const ONLY_GREEK = ['news', 'news/digest', 'samples'];
/** Ως αυτό το πλάτος (em) χωρά ένας τύπος σε κινητό. */
const PHONE = 18;
/** Λέξεις που δεν έχουν λόγο να είναι δύο φορές στη σειρά. Το «του του» και το «της της» είναι σωστά ελληνικά. */
const DOUBLED = /(?<!\p{L})(και|να|θα|το|τα|τη|την|τον|στο|στα|στη|στην|στον|οι|με|σε|από|για|που|the|an?|of|to|and|with|for)[ \n]\1(?!\p{L})/giu;
/** Ελληνικά και λατινικά γράμματα που μοιάζουν (ο/o, Α/A) μέσα στην ίδια λέξη. */
const MIXED = /(?=\p{L}*[a-z])(?=\p{L}*[α-ωά-ώ])\p{L}+/giu;

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith('--'))?.replace(/^\/|\/$/g, '');
const isWanted = (page) => !only || page.slug === only || page.slug.startsWith(`${only}/`);
const found = [];
const lineOf = (page, index = 0) => page.body.slice(0, index).split('\n').length;
const add = (sign, page, index, text) => found.push({ sign, page, line: lineOf(page, index), text });
const error = (page, index, text) => add('✗', page, index, text);
const warn = (page, index, text) => add('!', page, index, text);

/** Ίδιος τύπος στις δύο γλώσσες = ίδιος αφού η ελληνική υποδιαστολή {,} γίνει τελεία. */
const sameIn = (tex) => tex.replaceAll('{,}', '.').replace(/\s+/g, ' ');

const anchorsOf = (page) =>
  [...withoutCode(page.body).matchAll(/^#{2,6} (.+)$/gm)].map((m) =>
    m[1].toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-'));

// ---------- Κάθε σελίδα ----------
const used = new Set();
for (const page of pages.values()) {
  const text = withoutCode(page.body);
  if (!page.title) error(page, undefined, 'Λείπει το title.');
  if (!page.description) error(page, undefined, 'Λείπει το description. Φαίνεται στα μενού και στις μηχανές αναζήτησης.');
  if (page.lang === 'en' && !pages.has(page.slug ? `el/${page.slug}` : 'el')) warn(page, undefined, 'Δεν έχει ελληνική μετάφραση.');
  if (page.lang === 'el' && !pages.has(page.slug) && !ONLY_GREEK.includes(page.slug)) error(page, undefined, 'Δεν υπάρχει η αγγλική σελίδα.');

  // Εσωτερικοί σύνδεσμοι: η σελίδα υπάρχει, είναι στη σωστή γλώσσα και θα είναι και στο site που ανεβαίνει.
  const links = page.source.matchAll(/(?:\]\(|href=["']|link: *)(\/[^\s)"'#]*)(#[^\s)"']+)?/g);
  for (const { 1: href, 2: hash, index } of links) {
    if (/\.\w+$/.test(href)) {
      if (!fs.existsSync(path.join(root, 'public', href))) error(page, index, `Δεν υπάρχει το αρχείο public${href}`);
      continue;
    }
    const id = href.replace(/^\/|\/$/g, '');
    const target = pages.get(id) ?? (id.startsWith('el') ? pages.get(id.replace(/^el\/?/, '')) : undefined);
    if (!target) error(page, index, `Ο σύνδεσμος ${href} δεν οδηγεί πουθενά.`);
    // Σωστό είναι να αλλάζει γλώσσα μόνο όταν δείχνει την ίδια σελίδα στην άλλη γλώσσα.
    else if (/^el(\/|$)/.test(id) !== (page.lang === 'el') && target.slug !== page.slug) error(page, index, `Ο σύνδεσμος ${href} πάει στην άλλη γλώσσα.`);
    else if (target.draft && !page.draft) error(page, index, `Ο σύνδεσμος ${href} πάει σε πρόχειρη σελίδα, που δεν ανεβαίνει στο site.`);
    else if (hash && !anchorsOf(target).includes(decodeURIComponent(hash.slice(1)))) error(page, index, `Δεν υπάρχει η επικεφαλίδα ${hash} στη σελίδα ${href}`);
    if (!href.endsWith('/')) warn(page, index, `Ο σύνδεσμος ${href} θέλει / στο τέλος.`);
  }

  for (const { tex, index, display } of formulasOf(withoutTags(text))) {
    if (/\\text/.test(tex)) error(page, index, 'Οι λέξεις μένουν έξω από τους τύπους (χωρίς \\text).');
    try {
      renderFormula(tex, { displayMode: display });
      const width = formulaWidth(tex, display);
      if (display && width > PHONE) warn(page, index, `Ο τύπος δεν χωρά σε κινητό (${width.toFixed(0)}em, χωρούν ${PHONE}). Σπάσ' τον σε γραμμές με aligned.`);
    } catch (e) {
      error(page, index, `Λάθος στον τύπο: ${e.message.split('\n')[0]}`);
    }
    if (page.lang === 'en' && tex.includes('{,}')) error(page, index, 'Στα αγγλικά η υποδιαστολή είναι τελεία: 2.1');
    if (page.lang === 'el' && /\d\.\d/.test(tex)) error(page, index, 'Στα ελληνικά η υποδιαστολή μέσα σε τύπο γράφεται {,} : 2{,}1');
  }

  for (const { index, scene, problems, notes = [] } of picturesOf(page)) {
    used.add(scene);
    for (const problem of problems) error(page, index, problem);
    for (const note of notes) warn(page, index, note);
  }

  for (const m of withoutTags(text).matchAll(DOUBLED)) warn(page, m.index, `Η λέξη «${m[1]}» είναι γραμμένη δύο φορές.`);

  if (page.lang === 'el') {
    const prose = text.replace(/\$[^$]*\$|<[^>]*>|\]\([^)]*\)|https?:\S+/g, blank);
    for (const m of prose.matchAll(MIXED)) error(page, m.index, `Η λέξη «${m[0]}» έχει ελληνικά και λατινικά γράμματα μαζί.`);
  }
}

for (const name of scenes.keys())
  if (!only && !used.has(name)) found.push({ sign: '!', page: { file: `src/scenes/${name}.ts` }, line: 1, text: 'Το σχήμα δεν μπαίνει σε καμία σελίδα.' });

// ---------- Κεφάλαια ----------
/** Ο σκελετός ενός κεφαλαίου. Πρέπει να είναι ίδιος στις δύο γλώσσες. */
const skeleton = (page) =>
  [...page.body.matchAll(/^(#{2,4}) |^(:::\w+)|^(<details>|<Question>|<Plot|<Video|<Explore)|^(```\w*)|^- \[(x| )\]|^(\$\$)$/gm)].map((m) => ({
    kind: m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[6] ?? (m[5] === 'x' ? 'σωστή επιλογή [x]' : 'επιλογή [ ]'),
    index: m.index,
  }));
/** Οι ρυθμίσεις των σχημάτων και των βίντεο, χωρίς το κείμενό τους. */
const settings = (page) =>
  componentsOf(page.body).map(({ code, index }) => ({ code: code.replace(/alt="[^"]*"/, ''), index }));
/** Οι αριθμοί κάθε γραμμής πίνακα. Οι τύποι συγκρίνονται χωριστά. */
const tableNumbers = (page) =>
  [...withoutCode(page.body).matchAll(/^\|.*$/gm)].map((m) => ({
    index: m.index,
    numbers: (m[0].replace(/\$[^$]*\$/g, '').match(/\d[\d.,]*/g) ?? []).map((n) => (page.lang === 'el' ? n.replaceAll('.', '').replace(',', '.') : n.replaceAll(',', ''))).join(' '),
  }));

for (const [slug, chapter] of chapters) {
  const english = pages.get(slug);
  const greek = pages.get(`el/${slug}`);
  for (const page of [english, greek]) {
    if (!page) continue;
    if (page.draft === Boolean(page.reviewed)) error(page, undefined, 'Θέλει ή draft: true ή reviewed: ημερομηνία (όχι και τα δύο, όχι κανένα).');
    if (page.reviewed && !/^\d{4}-\d{2}-\d{2}$/.test(page.reviewed)) error(page, undefined, 'Το reviewed γράφεται ως 2027-01-15.');
    if (page.order !== chapter.order) error(page, undefined, `Το sidebar.order πρέπει να είναι ${chapter.order}, όσο η θέση του στο πρόγραμμα.`);
    if (page.title !== chapter.title[page.lang]) error(page, undefined, `Ο τίτλος στο πρόγραμμα είναι «${chapter.title[page.lang]}».`);
    if (page.description?.length > 160) warn(page, undefined, `Το description έχει ${page.description.length} χαρακτήρες. Κράτα το ως 160.`);
    for (const m of page.body.matchAll(/^<Question>[\s\S]*?^<\/Question>/gm)) {
      const right = m[0].match(/^- \[x\]/gm)?.length ?? 0;
      if (right !== 1) error(page, m.index, `Σωστές επιλογές [x] στην ερώτηση: ${right}. Θέλει ακριβώς μία.`);
      if (/^- \[ \].*\n(?! {2}- )/m.test(m[0])) warn(page, m.index, 'Μια λάθος επιλογή δεν εξηγεί γιατί είναι λάθος.');
    }
    // Κάθε κεφάλαιο μαθηματικών έχει κάτι που το κινεί ο αναγνώστης.
    if (slug.startsWith('mathematics/') && !/^<Explore\b/m.test(page.body)) error(page, undefined, 'Λείπει το διαδραστικό σχήμα (<Explore>).');
    if (page.lang === 'el') {
      const prose = withoutTags(withoutCode(page.body)).replace(/\$[^$]*\$|\]\([^)]*\)/g, blank);
      for (const m of prose.matchAll(/\d+\.\d+/g)) warn(page, m.index, `«${m[0]}»: στα ελληνικά η υποδιαστολή είναι κόμμα.`);
    }
  }
  if (slug.startsWith('basics/'))
    for (const { sign, lang, index, text } of checkBasics({ english, greek })) add(sign, lang === 'el' ? greek : english, index, text);
  if (greek && !english) error(greek, undefined, 'Το κεφάλαιο γράφεται πρώτα στα αγγλικά.');
  if (!english || !greek) continue;

  const [a, b] = [skeleton(english), skeleton(greek)];
  const at = a.findIndex((x, i) => x.kind !== b[i]?.kind);
  if (at >= 0 || b.length > a.length) {
    const i = at < 0 ? a.length : at;
    const line = a[i] ? `, γραμμή ${english.body.slice(0, a[i].index).split('\n').length}` : '';
    error(greek, b[i]?.index, `Διαφορετική δομή: εδώ «${b[i]?.kind ?? 'τέλος'}», στα αγγλικά «${a[i]?.kind ?? 'τέλος'}»${line}.`);
  }
  const count = (list) => list.reduce((map, { tex }) => map.set(sameIn(tex), (map.get(sameIn(tex)) ?? 0) + 1), new Map());
  const [inEnglish, inGreek] = [english, greek].map((p) => formulasOf(withoutTags(withoutCode(p.body))));
  const [left, right] = [count(inEnglish), count(inGreek)];
  for (const [list, own, other, page, where] of [[inGreek, right, left, greek, 'στα αγγλικά'], [inEnglish, left, right, english, 'στα ελληνικά']]) {
    for (const [tex, n] of own) {
      const m = other.get(tex) ?? 0;
      if (n > m) error(page, list.find((f) => sameIn(f.tex) === tex).index, `Ο τύπος $${tex.slice(0, 60)}$ δεν ταιριάζει: εδώ ×${n}, ${where} ×${m}.`);
    }
  }
  const [s, t] = [settings(english), settings(greek)];
  s.forEach(({ code }, i) => t[i] && t[i].code !== code && error(greek, t[i].index, 'Οι ρυθμίσεις του σχήματος διαφέρουν από τα αγγλικά. Μόνο το alt μεταφράζεται.'));
  const [rows, other] = [tableNumbers(english), tableNumbers(greek)];
  rows.forEach(({ numbers }, i) => other[i] && other[i].numbers !== numbers && error(greek, other[i].index, `Οι αριθμοί του πίνακα διαφέρουν: εδώ ${other[i].numbers || 'κανένας'}, στα αγγλικά ${numbers || 'κανένας'}.`));
}

// ---------- Βίντεο ----------
for (const name of fs.readdirSync(path.join(root, 'src/videos'))) {
  const file = `src/videos/${name}`;
  const source = readFile(file).split('\n');
  const { default: film, broken } = await import(`../${file}`).catch((e) => ({ broken: e.message }));
  const tell = (text, near) => found.push({ sign: '✗', page: { file, slug: film?.chapter ?? '' }, line: source.findIndex((line) => line.includes(near)) + 1 || 1, text });
  if (broken) {
    tell(`Το αρχείο δεν διαβάζεται: ${broken}`);
    continue;
  }
  if (!chapters.has(film.chapter)) tell(`Δεν υπάρχει στο πρόγραμμα το κεφάλαιο ${film.chapter}`, 'chapter:');
  for (const { text, line } of survey(film)) tell(text, line);
  for (const line of linesOf(film, 'el')) for (const [word] of asWritten(line).matchAll(MIXED)) tell(`Η λέξη «${word}» έχει ελληνικά και λατινικά γράμματα μαζί.`, line);
}

// ---------- Μαθηματικά ----------
const math = [];
// Στη χρήση υπολογιστή δεν υπάρχουν μαθηματικά, και το `$A$1` του Excel δεν είναι τύπος.
const written = [...chapters.keys()].filter((slug) => !slug.startsWith('basics/')).map((slug) => pages.get(slug)).filter((page) => page && isWanted(page));
if (written.length) {
  const { checkMath } = await import('./check-math.mjs').catch((e) => {
    if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e;
    console.log('✗ Για τον έλεγχο των μαθηματικών λείπει ένα πακέτο. Τρέξε πρώτα: npm install');
    process.exit(1);
  });
  for (const page of written) {
    const { problems, verified, open } = checkMath(page);
    for (const { sign, index, text } of problems) add(sign, page, index, text);
    const source = readFile(leanFileOf(page.slug));
    const lean = source && compare(source, page.body);
    // Όσα δεν κρίνονται με αριθμούς μπορεί να τα έχει αποδείξει η Lean.
    const left = open.filter((o) => !lean?.covers(o.index));
    math.push(`Μαθηματικά, ${page.slug}: ${verified} επιβεβαιώθηκαν με αριθμούς, ${left.length} όχι.${lean ? ` Στη Lean: ${lean.count} αποδείξεις.` : ''}`);
    if (args.includes('--math')) math.push(...left.map((o) => `  ${page.file}:${lineOf(page, o.index)}  ${o.text}`));
    if (!lean) continue;
    const file = { file: leanFileOf(page.slug), slug: page.slug };
    for (const { line, name, text } of lean.missing) found.push({ sign: '!', page: file, line, text: `Η σελίδα δεν γράφει πια «${text}». Δες αν το ${name} λέει ακόμη το ίδιο με τη σελίδα και άλλαξε τη φράση.` });
    for (const { index } of lean.bare) warn(page, index, `Το πλαίσιο δεν έχει πρόταση στο ${file.file}`);
  }
}

// Η Lean ελέγχει μόνο όσα αρχεία μπαίνουν στο Gnosin.lean.
const proofs = readFile('lean/Gnosin.lean');
const known = new Set([...chapters.keys()].map(leanFileOf));
for (const file of leanFiles()) {
  const name = file.slice('lean/'.length, -'.lean'.length).replaceAll('/', '.');
  const tell = (text) => only || found.push({ sign: '✗', page: { file }, line: 1, text });
  if (!proofs.split('\n').includes(`import ${name}`)) tell(`Λείπει το «import ${name}» από το lean/Gnosin.lean, άρα δεν ελέγχεται.`);
  if (!known.has(file)) tell('Δεν αντιστοιχεί σε κεφάλαιο του προγράμματος.');
}

// ---------- Εξωτερικοί σύνδεσμοι ----------
if (args.includes('--links')) {
  const urls = new Map();
  for (const page of pages.values())
    for (const m of page.source.matchAll(/https?:\/\/[^\s)"'<>]+/g))
      if (isWanted(page)) urls.set(m[0], urls.get(m[0]) ?? { page, index: m.index });
  const queue = [...urls];
  const visit = async () => {
    for (let next; (next = queue.shift()); ) {
      const [url, { page, index }] = next;
      const status = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) })
        .then((r) => (r.body?.cancel(), r.status), (e) => e.cause?.code ?? e.name);
      if (status === 404 || status === 410 || status === 'ENOTFOUND') error(page, index, `Δεν υπάρχει πια: ${url}`);
      else if (!(status >= 200 && status < 400)) warn(page, index, `Δεν επιβεβαιώθηκε (${status}): ${url}`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, visit));
  console.log(`Εξωτερικοί σύνδεσμοι που ελέγχθηκαν: ${urls.size}`);
}

// ---------- Αποτέλεσμα ----------
const shown = found.filter(({ page }) => !only || isWanted(page));
shown.sort((a, b) => a.page.file.localeCompare(b.page.file) || a.line - b.line);
for (const { sign, page, line, text } of shown) console.log(`${sign} ${page.file}:${line}  ${text}`);
for (const line of math) console.log(line);
const errors = shown.filter((f) => f.sign === '✗').length;
console.log(`${only ?? `${pages.size} σελίδες`}. Λάθη: ${errors}. Προειδοποιήσεις: ${shown.length - errors}.`);
process.exitCode = errors ? 1 : 0;
