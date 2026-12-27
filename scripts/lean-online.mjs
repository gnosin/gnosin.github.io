// Ρωτά τη Lean αν στέκουν οι αποδείξεις, χωρίς να την εγκαταστήσουμε: στέλνει τον κώδικα του φακέλου lean/ στο AXLE,
// μια δωρεάν δημόσια υπηρεσία (https://axle.axiommath.ai), και τυπώνει την απάντηση.
//
//   npm run lean                                    όλα τα κεφάλαια
//   npm run lean -- mathematics/calculus-1/limits   ένα κεφάλαιο
//
// Είναι για γρήγορη δοκιμή όσο γράφουμε. Ο έλεγχος που μετράει γίνεται στο GitHub (.github/workflows/lean.yml).
import { bundle, leanFileOf, leanFiles, readFile, statementsOf } from './lean.mjs';

const stop = (text) => {
  console.log(`✗ ${text}`);
  process.exit(1);
};
const slugs = process.argv.slice(2).filter((a) => !a.startsWith('--')).map((a) => a.replace(/^\/|\/$/g, ''));
const files = slugs.length ? slugs.map(leanFileOf) : leanFiles();
for (const file of files) if (!readFile(file)) stop(`Δεν υπάρχει το αρχείο ${file}`);

const version = readFile('lean/lean-toolchain').trim().split(':v')[1];
const { text, placeOf } = bundle(files);
const answer = await fetch('https://axle.axiommath.ai/api/v1/check', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ content: text, environment: `lean-${version}`, timeout_seconds: 300, theorems_only: false }),
  signal: AbortSignal.timeout(330_000),
}).then((r) => r.json()).catch((e) => stop(`Το AXLE δεν απαντά (${e.cause?.code ?? e.name}). Δοκίμασε αργότερα.`));
if (!answer.lean_messages) stop(`Το AXLE δεν δέχτηκε την ερώτηση: ${JSON.stringify(answer).slice(0, 500)}`);

const ours = (message) => message.trim().replaceAll('Chapter', 'Gnosin').replace(/^-:(\d+):\d+(?:-\d+:\d+)?: \w+: /, (_, line) => `${placeOf(Number(line))}  `);
// Στο GitHub μια προειδοποίηση είναι κι αυτή αποτυχία, άρα και εδώ.
const problems = [...answer.lean_messages.errors, ...answer.lean_messages.warnings, ...answer.tool_messages.errors, ...answer.tool_messages.warnings];
for (const problem of problems) console.log(`✗ ${ours(problem)}`);
const proofs = files.flatMap((file) => statementsOf(readFile(file))).filter((s) => s.isProof).length;
console.log(problems.length ? `Lean ${version}: δεν πέρασε.` : `Lean ${version}: πέρασαν και οι ${proofs} αποδείξεις.`);
process.exitCode = problems.length ? 1 : 0;
