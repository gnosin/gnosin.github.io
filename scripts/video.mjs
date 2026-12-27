// Φτιάχνει ένα βίντεο από το αρχείο του στο src/videos/, και στις δύο γλώσσες:
//
//   npm run video -- derivative               με φωνή (θέλει Python 3.11 έως 3.14 και: pip install supertonic==1.3.1)
//   npm run video -- derivative --silent      χωρίς φωνή, για να δεις γρήγορα την εικόνα
//   npm run video -- derivative --voice F4    με άλλη φωνή. Υπάρχουν δέκα: M1 … M5 και F1 … F5
//   npm run video -- derivative --mp4         και το τελικό αρχείο (θέλει FFmpeg και γερό υπολογιστή)
//
// Στον φάκελο out/<βίντεο>/<γλώσσα>/ βγαίνουν η σελίδα index.html, που παίζει το βίντεο με διπλό κλικ, ο ήχος, οι
// υπότιτλοι και το κείμενο για το YouTube. Το MP4 το γράφει από την ίδια σελίδα το HyperFrames, καρέ καρέ. Συνήθως
// γίνεται στο GitHub, με το .github/workflows/video.yml.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from 'vite';
import { chaptersOf, guess, linesOf, schedule, spoken, subtitles } from '../src/lib/video.ts';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const stop = (text) => {
  console.log(`✗ ${text}`);
  process.exit(1);
};
const { values: options, positionals: [name] } = parseArgs({
  allowPositionals: true,
  options: { silent: { type: 'boolean' }, voice: { type: 'string', default: 'F1' }, mp4: { type: 'boolean' } },
});
const films = fs.readdirSync('src/videos').map((file) => file.replace('.ts', ''));
if (!films.includes(name)) stop(`Γράψε ποιο βίντεο θέλεις: npm run video -- ${films.join(' ή ')}`);
const { default: film } = await import(`../src/videos/${name}.ts`);

// ---------- Ο ήχος ----------
/** Τα δείγματα ενός WAV των 16 bit και πόσα έχει το δευτερόλεπτο. */
const readWav = (file) => {
  const data = fs.readFileSync(file);
  return { rate: data.readUInt32LE(24), samples: new Int16Array(new Uint8Array(data.subarray(data.indexOf('data') + 8)).buffer) };
};
const writeWav = (file, { rate, samples }) => {
  const head = Buffer.from('RIFF\0\0\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\0\0\0\0\0\0\0\0\x02\0\x10\0data\0\0\0\0', 'latin1');
  head.writeUInt32LE(36 + samples.byteLength, 4);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2, 28);
  head.writeUInt32LE(samples.byteLength, 40);
  fs.writeFileSync(file, Buffer.concat([head, new Uint8Array(samples.buffer)]));
};

/** Ο ήχος κάθε πρότασης. Μένει στον φάκελο .cache/voice, οπότε η φωνή ξαναδιαβάζει μόνο όσες άλλαξαν. */
function record(texts, lang) {
  // Το level είναι η ένταση της ομιλίας: με 0.145 το MP4 βγαίνει περίπου στα −16 LUFS, κοντά σε ό,τι παίζει το YouTube.
  const how = { lang, voice: options.voice, speed: 1, steps: 12, level: 0.145 };
  const lines = texts.map((text) => ({ text, file: `.cache/voice/${createHash('sha256').update(JSON.stringify([how, text])).digest('hex').slice(0, 16)}.wav` }));
  const missing = lines.filter(({ file }) => !fs.existsSync(file));
  if (missing.length) {
    fs.mkdirSync('.cache/voice', { recursive: true });
    const { status } = spawnSync(process.env.PYTHON ?? 'python', ['scripts/video-voice.py'], {
      input: JSON.stringify({ ...how, lines: missing }),
      stdio: ['pipe', 'inherit', 'inherit'],
      env: { ...process.env, PYTHONUTF8: '1' },
    });
    if (status !== 0) stop('Η φωνή δεν γράφτηκε. Θέλει Python 3.11 έως 3.14 και: pip install supertonic==1.3.1. Για μόνο την εικόνα: --silent');
  }
  return lines.map(({ file }) => readWav(file));
}
/** Όλες οι προτάσεις στη θέση τους, σε ένα αρχείο όσο το βίντεο. */
function join(sounds, { parts, duration }) {
  const { rate } = sounds[0];
  const samples = new Int16Array(Math.round(duration * rate));
  parts.flatMap(({ lines }) => lines).forEach(({ from }, i) => samples.set(sounds[i].samples, Math.round(from * rate)));
  return { rate, samples };
}

// ---------- Η σελίδα και το κείμενο ----------
const page = (lang, duration) => `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <title>${film.title[lang]}</title>
    <link rel="icon" href="data:," />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&family=Source+Sans+3:wght@400;600&display=swap" />
    <link rel="stylesheet" href="files/video.css" />
  </head>
  <body>
    <main id="film" data-composition-id="film" data-start="0" data-duration="${duration}" data-width="1920" data-height="1080" data-no-timeline>
      <div id="stage"></div>
      <audio id="voice" src="voice.wav" data-start="0" data-duration="${duration}" data-track-index="0" data-volume="1"></audio>
    </main>
    <script src="files/video.js"></script>
  </body>
</html>
`;
const address = (lang) => `https://gnosin.github.io/${lang === 'el' ? 'el/' : ''}${film.chapter}/`;
const words = {
  en: ['The chapter, with an interactive graph and exercises:', 'The voice is synthetic (Supertonic 3). Text and pictures: Gnosin, CC BY-SA 4.0.'],
  el: ['Το κεφάλαιο, με διαδραστικό γράφημα και ασκήσεις:', 'Η φωνή είναι συνθετική (Supertonic 3). Κείμενο και εικόνες: Gnosin, CC BY-SA 4.0.'],
};
const about = (lang, plan) =>
  [film.title[lang], film.about[lang], `${words[lang][0]} ${address(lang)}`, chaptersOf(plan, lang), words[lang][1]].join('\n\n') + '\n';

// ---------- Κάθε γλώσσα ----------
for (const lang of ['en', 'el']) {
  const texts = linesOf(film, lang);
  const sounds = options.silent
    ? texts.map((text) => ({ rate: 8000, samples: new Int16Array(Math.round(guess(text) * 8000)) }))
    : record(texts.map(spoken), lang);
  const seconds = sounds.map(({ rate, samples }) => samples.length / rate);
  const plan = schedule(film, lang, seconds);

  const out = `out/${name}/${lang}`;
  fs.mkdirSync(out, { recursive: true });
  writeWav(`${out}/voice.wav`, join(sounds, plan));
  fs.writeFileSync(`${out}/captions.vtt`, subtitles(plan));
  fs.writeFileSync(`${out}/youtube.txt`, about(lang, plan));
  fs.writeFileSync(`${out}/index.html`, page(lang, plan.duration));

  // Ένα απλό script και όχι module, γιατί ο browser δεν φορτώνει modules από αρχείο που άνοιξε με διπλό κλικ.
  const entry = `.cache/video-${name}-${lang}.ts`;
  fs.mkdirSync('.cache', { recursive: true });
  fs.writeFileSync(entry, `import film from '../src/videos/${name}.ts';\nimport { play } from '../src/lib/player.ts';\nplay(film, '${lang}', ${JSON.stringify(seconds)});\n`);
  await build({
    configFile: false,
    logLevel: 'warn',
    base: './',
    publicDir: false,
    build: {
      outDir: `${out}/files`,
      emptyOutDir: true,
      assetsInlineLimit: 0,
      cssCodeSplit: false,
      rollupOptions: { input: entry, output: { format: 'iife', entryFileNames: 'video.js', assetFileNames: ({ names }) => (names[0].endsWith('.css') ? 'video.css' : '[name][extname]') } },
    },
  });
  const total = Math.round(plan.duration);
  console.log(`${out}/index.html  ${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}  ${options.silent ? 'χωρίς φωνή' : `φωνή ${options.voice}`}`);

  if (options.mp4) {
    const { status } = spawnSync(`npx --yes hyperframes@0.10.79 render ${out} --output ${out}/${name}-${lang}.mp4`, {
      shell: true,
      stdio: 'inherit',
      env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' },
    });
    if (status !== 0) stop('Το MP4 δεν γράφτηκε. Το HyperFrames θέλει FFmpeg και FFprobe. Για μόνο τη σελίδα, βγάλε το --mp4.');
  }
}
