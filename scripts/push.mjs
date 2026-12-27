// Έλεγχος, commit και push με μία εντολή και λίγα λόγια, ώστε ο βοηθός να ξοδεύει λίγα tokens. Το ξεκινά το push.bat.
//
//   ./push.bat <<'EOF'            commit και push στον κλάδο όπου είσαι. Το μήνυμα του commit έρχεται από το stdin.
//   ./push.bat publish <<'EOF'    το ίδιο και στο main, δηλαδή το site δημοσιεύεται
//
// Στο commit μπαίνει ό,τι άλλαξε. Τα νέα αρχεία θέλουν πρώτα git add, για να μην ανέβει κάτι κατά λάθος. Αν κάτι δεν
// περνά τον έλεγχο, σταματά πριν από το commit.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const publish = process.argv[2] === 'publish';
const stop = (text) => {
  console.log(`✗ ${text}`);
  process.exit(1);
};
/** Τρέχει μια εντολή και δίνει ό,τι έγραψε. Αν αποτύχει, δείχνει τις τελευταίες γραμμές της και σταματά. */
const run = (command, input = '') => {
  const { status, stdout, stderr } = spawnSync(command, { shell: true, encoding: 'utf8', input });
  if (status !== 0) stop(`${command}\n${(stdout + stderr).trim().split('\n').slice(-40).join('\n')}`);
  return stdout.trim();
};

// ---------- Πριν από το commit ----------
const branch = run('git branch --show-current');
if (branch === 'main') stop('Είσαι στο main, που δημοσιεύεται αμέσως. Δούλεψε σε άλλο κλάδο.');
const unknown = run('git ls-files --others --exclude-standard');
if (unknown) stop(`Υπάρχουν νέα αρχεία. Όσα θέλεις βάλ’ τα με git add, τα άλλα στο .gitignore:\n${unknown}`);
const changed = run('git status --porcelain');
const message = changed && fs.readFileSync(0, 'utf8').trim();
if (changed && !message) stop('Λείπει το μήνυμα του commit.');

run('npm test');
const report = run('npm run -s check').split('\n');
console.log(report.filter((line, i) => line.startsWith('!') || i === report.length - 1).join('\n'));

// ---------- Commit και push ----------
if (changed) run('git commit -aqF -', message);
run(`git push -q --atomic origin HEAD${publish ? ' HEAD:main' : ''}`); // atomic: ή και τα δύο ή κανένα.
console.log(`✓ ${run('git show --shortstat --format=%h HEAD').replace(/\s+/g, ' ')} → ${branch}${publish ? ' και main' : ''}`);

// ---------- Τι λέει το GitHub ----------
// Περιμένει ως πέντε λεπτά. Ένα βίντεο αργεί περισσότερο και δεν το περιμένει.
const sha = run('git rev-parse HEAD');
let answer = {};
for (let i = 0; i < 15 && (i < 2 || answer.workflow_runs?.some(({ status }) => status !== 'completed')); i++) {
  await new Promise((done) => setTimeout(done, 20000));
  answer = await fetch(`https://api.github.com/repos/gnosin/gnosin.github.io/actions/runs?head_sha=${sha}`).then((r) => r.json()).catch((e) => ({ message: e.message }));
}
if (!answer.workflow_runs) stop(`Το push έγινε, αλλά το GitHub δεν απάντησε πώς πήγε: ${answer.message}`);
for (const { name, conclusion, html_url } of answer.workflow_runs) {
  console.log(conclusion === 'success' ? `✓ ${name}` : `${conclusion ? `✗ ${conclusion}` : 'Τρέχει ακόμη'}: ${name}, ${html_url}`);
  if (conclusion && conclusion !== 'success') process.exitCode = 1;
}
