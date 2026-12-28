// Δοκιμές του ελέγχου για τη «Χρήση υπολογιστή»: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkBasics, labelsOf, namesOf, stepsOf } from './check-basics.mjs';

const EN = `<Tested />

## Step by step

{/* source: https://support.microsoft.com/en-us/windows */}

1. Press **Win+E**.
2. Choose **View → Show**.

   You see a list.
3. Click **Downloads**.
`;
const EL = `<Tested />

{/* labels:
View = Προβολή | https://support.microsoft.com/el-gr/windows
Show = Εμφάνιση | https://support.microsoft.com/el-gr/windows
Downloads = Λήψεις | https://support.microsoft.com/el-gr/windows
*/}

## Βήμα βήμα

1. Πάτα **Win+E**.
2. Διάλεξε **Προβολή → Εμφάνιση**.

   Βλέπεις μια λίστα.
3. Κάνε κλικ στις **Λήψεις**.
`;
const draft = (body, more) => ({ body, draft: true, ...more });
const run = (en, el, more) => checkBasics({ english: en && draft(en, more), greek: el && draft(el, more) });
const texts = (list) => list.map((p) => `${p.sign} ${p.lang} ${p.text}`).join('\n');

test('ένα σωστό ζευγάρι σελίδων περνά', () => assert.equal(texts(run(EN, EL)), ''));

test('διαβάζει βήματα, ονόματα και labels', () => {
  assert.deepEqual(stepsOf(EN).map((s) => s.count), [3]);
  assert.deepEqual(namesOf('**Win+E** **Del** **Ctrl + C** **F5** **View → Show** **Copy**'), ['View', 'Show', 'Copy']);
  assert.equal(labelsOf(EL).length, 3);
  assert.equal(labelsOf(EN), undefined);
});

test('θέλει επίσημη πηγή πριν από τα βήματα', () => {
  assert.match(texts(run(EN.replace(/\{.*\}/, ''))), /source/);
  for (const bad of ['https://example.com/a', 'https://notmicrosoft.com/a', 'http://support.microsoft.com/a', 'https://microsoft.com.example.com/'])
    assert.match(texts(run(EN.replace(/https:\S+/, bad))), /επίσημη πηγή/, bad);
  assert.match(texts(run(EN.replace(/https:\S+/, 'same'))), /πιο πάνω/);
  assert.equal(texts(run(`${EN}\nAgain:\n\n{/* source: same */}\n\n1. Press **Win+E**.\n`)), '');
});

test('πολλές πηγές μπαίνουν όλες πριν από τη λίστα και δεν τη σπάνε', () => {
  const source = '{/* source: https://support.microsoft.com/en-us/windows */}';
  assert.equal(texts(run(EN.replace(source, `${source}\n${source}`), EL)), '');
  assert.match(texts(run(EN.replace(source, `${source}\n{/* source: https://example.com/ */}`))), /επίσημη πηγή/);
  assert.match(texts(run(EN.replace('\n3. ', `\n\n${source}\n\n3. `))), /δεν αρχίζει από το 1/);
});

test('βρίσκει βήμα και λίστα που χάθηκαν στη μετάφραση', () => {
  assert.match(texts(run(EN, EL.replace(/^3\. .*\n/m, ''))), /2 βήματα, στα αγγλικά 3/);
  assert.match(texts(run(EN, EL.replace(/^\d\. /gm, '- '))), /λίστες: 0, στα αγγλικά 1/);
});

test('κάθε όνομα μενού θέλει γραμμή στα labels', () => {
  assert.match(texts(run(EN, EL.replace(/^Show.*\n/m, ''))), /«Show» δεν έχει γραμμή/);
  assert.match(texts(run(EN, EL.replace('**Λήψεις**', '**Κατεβασμένα**'))), /«Κατεβασμένα» των βημάτων/);
  assert.match(texts(run(EN, EL.replace(/(Λήψεις \|) \S+/, '$1 ?'))), /^! el .*Δες το στην οθόνη/);
  assert.match(texts(run(EN, EL.replace('Show = ', 'Show: '))), /γράφεται/);
});

test('οι καρτέλες έχουν τις ίδιες εκδόσεις παντού', () => {
  const tabs = (body, ...names) => `${body}\n<Tabs syncKey="windows">\n${names.map((n) => `<TabItem label="${n}">\n\ntext\n\n</TabItem>\n`).join('')}</Tabs>\n`;
  const both = ['Windows 11', 'Windows 10'];
  assert.equal(texts(run(tabs(EN, ...both), tabs(EL, ...both))), '');
  assert.match(texts(run(tabs(EN, ...both), tabs(EL, 'Windows 11'))), /ίδιες με τις αγγλικές/);
  assert.match(texts(run(tabs(EN, ...both), EL)), /ίδιες με τις αγγλικές/);
  assert.match(texts(run(tabs(tabs(EN, ...both), 'Windows 11'))), /οι πρώτες της σελίδας/);
  assert.match(texts(run(tabs(EN, ...both).replace(' syncKey="windows"', ''))), /syncKey/);
});

test('ένα όνομα μπορεί να το είδε κάποιος στο πρόγραμμα', () => {
  assert.equal(texts(run(EN, EL.replace(/(Λήψεις \|) \S+/, '$1 seen:Windows-10-22H2'))), '');
  assert.match(texts(run(EN, EL.replace(/(Λήψεις \|) \S+/, '$1 seen:'))), /επίσημη πηγή/);
});

test('το tested πάει μαζί με το reviewed', () => {
  assert.match(texts(run(EN, EL, { draft: false, reviewed: '2027-01-15' })), /Λείπει το tested/);
  assert.equal(texts(run(EN, EL, { draft: false, reviewed: '2027-01-15', tested: 'Windows 11 25H2' })), '');
  assert.match(texts(run(EN, EL, { tested: 'Windows 11 25H2' })), /Όχι σε πρόχειρο/);
  assert.match(texts(run(EN.replace('<Tested />', ''))), /<Tested/);
});

test('η προειδοποίηση μπαίνει πριν από ό,τι δεν αναιρείται', () => {
  const risky = `${EN}\nPress Shift+Delete.\n`;
  assert.match(texts(run(risky)), /^! en Ενέργεια/);
  assert.match(texts(run(`${risky}\n:::caution\nCareful.\n:::\n`)), /Ενέργεια/);
  assert.equal(texts(run(`:::caution\nCareful.\n:::\n\n${risky}`)), '');
});
