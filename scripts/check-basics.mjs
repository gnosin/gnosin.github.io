// Έλεγχος ενός κεφαλαίου της «Χρήσης υπολογιστή», χωρίς AI. Τρέχει μέσα από το `npm run check`.
//
// Πιάνει βήματα χωρίς επίσημη πηγή, ονόματα μενού που δεν έχουν ελεγμένη μετάφραση, βήμα που χάθηκε στη μετάφραση,
// επικίνδυνη ενέργεια χωρίς προειδοποίηση και σελίδα που δημοσιεύεται χωρίς να γράφει πού δοκιμάστηκε. Δεν ξέρει αν
// τα βήματα δουλεύουν: αυτό το βλέπει μόνο άνθρωπος, μπροστά σε υπολογιστή.
//
// Σχόλια που έχει το .mdx. Δεν φαίνονται στο site:
//   {/* source: https://support.microsoft.com/… */}   στα αγγλικά, ακριβώς πριν από κάθε αριθμημένη λίστα, μία ή περισσότερες
//   {/* source: same */}                              όταν τα βήματα στηρίζονται στην προηγούμενη πηγή
//   {/* labels:                                       στα ελληνικά, μία φορά: πώς λέγεται κάθε κουμπί και μενού
//   Downloads = Λήψεις | https://support.microsoft.com/el-gr/…
//   Pin to = Καρφίτσωμα | ?                           το ? σημαίνει ότι δεν βρέθηκε και θα το δει άνθρωπος
//   Browse Folders = Αναζήτηση φακέλων | seen:Windows-10-22H2   κάποιος το είδε στο ίδιο το πρόγραμμα, σε αυτή την έκδοση
//   */}
//
// Όταν τα βήματα διαφέρουν ανά έκδοση, μπαίνουν σε καρτέλες: <Tabs syncKey="windows"> με ένα <TabItem label="…"> για καθεμία.
import { withoutCode } from './markup.mjs';

/** Όσοι φτιάχνουν τα προγράμματα. Μια πηγή είναι δεκτή όταν ανήκει σε αυτούς. */
const OFFICIAL = ['microsoft.com', 'support.google.com', 'mozilla.org', 'libreoffice.org', 'documentfoundation.org', 'ubuntu.com', 'linuxmint.com', 'linuxmint-user-guide.readthedocs.io', 'fedoraproject.org', 'gnome.org', 'videolan.org', 'gimp.org', '7-zip.org', 'cyber.gov.gr', 'europa.eu'];
const KEY = /^(?:Win|Windows|Ctrl|Alt|Shift|Enter|Esc|Tab|Delete|Del|Backspace|Space|Home|End|PrtScn|F\d{1,2}|[A-Z0-9])(?:\s*\+\s*(?:Ctrl|Alt|Shift|Enter|Esc|Tab|Delete|Space|PrtScn|F\d{1,2}|[A-Z0-9]))*$/;
/** Ενέργειες που δεν αναιρούνται. */
const DANGER = /Shift\s*\+\s*Delete|empty (?:the )?recycle bin|permanently delete|\bformat (?:the|your|a) |reset this pc|factory reset/i;

const isOfficial = (url) => {
  const host = URL.canParse(url) ? new URL(url).hostname : '';
  return url.startsWith('https://') && OFFICIAL.some((name) => host === name || host.endsWith(`.${name}`));
};
/** Οι καρτέλες της σελίδας: θέση και ποιες εκδόσεις έχει καθεμία, π.χ. «Windows 11, Windows 10». */
export const tabsOf = (body) =>
  [...withoutCode(body).matchAll(/^<Tabs\b([^>]*)>([\s\S]*?)^<\/Tabs>/gm)].map((m) => ({
    index: m.index,
    synced: /syncKey="\w+"/.test(m[1]),
    versions: [...m[2].matchAll(/^<TabItem label="([^"]+)"/gm)].map((t) => t[1]).join(', '),
  }));

const same = (a, b) => a.trim().toLocaleLowerCase('el') === b.trim().toLocaleLowerCase('el');

/** Οι αριθμημένες λίστες, δηλαδή τα βήματα: πού αρχίζει η καθεμία, το κείμενό της και πόσα βήματα έχει. */
export const stepsOf = (body) =>
  [...withoutCode(body).matchAll(/^\d+\. .*(?:\n(?:\d+\. .*| {2,}.*|[ \t]*(?=\n(?:\d+\. | {2,}\S))))*/gm)].map((m) => ({
    index: m.index,
    text: m[0],
    count: m[0].match(/^\d+\. /gm).length,
  }));

/** Τα έντονα ονόματα μέσα σε ένα κείμενο, χωρίς τα πλήκτρα. Το «Α → Β» είναι δύο ονόματα. */
export const namesOf = (text) =>
  [...text.matchAll(/\*\*(.+?)\*\*/g)].flatMap((m) => m[1].split('→')).map((name) => name.trim()).filter((name) => name && !KEY.test(name));

/** Ο πίνακας των ονομάτων στην ελληνική σελίδα. */
export const labelsOf = (body) => {
  const block = body.match(/\{\/\* labels:([\s\S]*?)\*\/\}/);
  if (!block) return undefined;
  const start = block.index + block[0].indexOf(block[1]);
  return [...block[1].matchAll(/^[ \t]*(\S.*)$/gm)].map((m) => {
    const [, en, el, url] = m[1].match(/^(.+?) = (.+?) \| (\S+)\s*$/) ?? [];
    return { index: start + m.index, line: m[1].trim(), en, el, url };
  });
};

/**
 * Ελέγχει τις δύο σελίδες ενός κεφαλαίου. Κάθε σελίδα είναι { body, draft, reviewed, tested } και μπορεί να λείπει.
 * Δίνει όσα βρέθηκαν: { sign, lang, index, text }.
 */
export function checkBasics({ english, greek }) {
  const problems = [];
  const report = (sign, lang, index, text) => problems.push({ sign, lang, index, text });

  for (const [lang, page] of [['en', english], ['el', greek]]) {
    if (!page) continue;
    if (page.reviewed && !page.tested) report('✗', lang, undefined, 'Λείπει το tested: σε ποια έκδοση έκανε άνθρωπος τα βήματα, π.χ. tested: Windows 11 25H2');
    if (page.draft && page.tested) report('✗', lang, undefined, 'Το tested μπαίνει μαζί με το reviewed, αφού άνθρωπος κάνει τα βήματα. Όχι σε πρόχειρο.');
    if (!/^<Tested \/>/m.test(page.body)) report('✗', lang, undefined, 'Λείπει το <Tested />, που λέει στον αναγνώστη πού δοκιμάστηκαν τα βήματα.');
  }
  if (!english) return problems;

  const tabs = tabsOf(english.body);
  for (const { index, synced, versions } of tabs) {
    if (!synced) report('✗', 'en', index, 'Οι καρτέλες θέλουν syncKey, για να αλλάζουν όλες μαζί.');
    if (versions !== tabs[0].versions) report('✗', 'en', index, `Οι καρτέλες έχουν «${versions}», οι πρώτες της σελίδας «${tabs[0].versions}».`);
  }

  const steps = stepsOf(english.body);
  for (const { index, text } of steps) if (!text.startsWith('1. ')) report('✗', 'en', index, 'Η λίστα δεν αρχίζει από το 1. Κάτι τη σπάει στη μέση, ίσως ένα σχόλιο.');
  if (!steps.length) report('✗', 'en', undefined, 'Το κεφάλαιο δεν έχει βήματα (αριθμημένη λίστα).');
  let known = false;
  for (const { index } of steps) {
    const comments = english.body.slice(0, index).match(/(?:\{\/\* source: \S+ \*\/\}\s*)+$/)?.[0] ?? '';
    const sources = [...comments.matchAll(/source: (\S+)/g)].map((m) => m[1]);
    if (!sources.length) report('✗', 'en', index, 'Τα βήματα θέλουν ακριβώς από πάνω {/* source: … */} με επίσημη σελίδα.');
    for (const source of sources) {
      if (source === 'same') known || report('✗', 'en', index, 'Το «source: same» θέλει μια πηγή πιο πάνω.');
      else if (!isOfficial(source)) report('✗', 'en', index, `Δεν είναι επίσημη πηγή: ${source}`);
      else known = true;
    }
  }

  const text = withoutCode(english.body);
  const danger = text.search(DANGER);
  const box = text.search(/^:::(?:caution|danger)/m);
  if (danger >= 0 && (box < 0 || box > danger)) report('!', 'en', danger, 'Ενέργεια που δεν αναιρείται. Η προειδοποίηση (:::caution) μπαίνει πριν από αυτήν.');

  if (!greek) return problems;
  const greekTabs = tabsOf(greek.body);
  if (greekTabs.map((t) => t.versions).join(' | ') !== tabs.map((t) => t.versions).join(' | ')) report('✗', 'el', greekTabs[0]?.index, 'Οι καρτέλες δεν είναι ίδιες με τις αγγλικές.');
  const greekSteps = stepsOf(greek.body);
  steps.forEach(({ count }, i) => {
    if (greekSteps[i] && greekSteps[i].count !== count) report('✗', 'el', greekSteps[i].index, `Η λίστα έχει ${greekSteps[i].count} βήματα, στα αγγλικά ${count}.`);
  });
  if (greekSteps.length !== steps.length) report('✗', 'el', undefined, `Αριθμημένες λίστες: ${greekSteps.length}, στα αγγλικά ${steps.length}.`);

  const labels = labelsOf(greek.body) ?? [];
  const shown = namesOf(withoutCode(greek.body));
  for (const { index, line, en, el, url } of labels) {
    if (!en) report('✗', 'el', index, `Το «${line}» γράφεται: English = Ελληνικά | https://…`);
    else if (url === '?') report('!', 'el', index, `Το «${el}» (${en}) δεν βρέθηκε σε επίσημη σελίδα. Δες το στην οθόνη.`);
    else if (!/^seen:\w+(?:[-.]\w+)+$/.test(url) && !isOfficial(url)) report('✗', 'el', index, `Δεν είναι επίσημη πηγή: ${url}`);
    if (en && !shown.some((name) => same(name, el))) report('✗', 'el', index, `Το «${el}» είναι στα labels αλλά όχι με έντονα στη σελίδα.`);
  }
  const missing = new Set(steps.flatMap((s) => namesOf(s.text)).filter((name) => !labels.some((l) => l.en && same(l.en, name))));
  for (const name of missing) report('✗', 'el', undefined, `Το «${name}» δεν έχει γραμμή στα labels.`);
  for (const name of new Set(greekSteps.flatMap((s) => namesOf(s.text)).filter((name) => !labels.some((l) => l.el && same(l.el, name)))))
    report('✗', 'el', undefined, `Το «${name}» των βημάτων δεν υπάρχει στα labels.`);
  return problems;
}
