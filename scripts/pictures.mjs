// Τα σχήματα μιας σελίδας .mdx, όπως θα βγουν στο site: οι ρυθμίσεις κάθε <Plot> και το αρχείο κάθε <Explore>.
// Τρέχει τον ίδιο κώδικα με το site, οπότε ό,τι περνά από εδώ περνά και από το build.
import fs from 'node:fs';
import vm from 'node:vm';
import { drawPicture, formulasIn, mistakesIn } from '../src/lib/picture.ts';
import { startsOf, survey } from '../src/lib/scene.ts';
import { formulaWidth, renderFormula } from '../src/markdown/formula.mjs';
import { blank, componentsOf } from './markup.mjs';

const folder = new URL('../src/scenes/', import.meta.url);
/** Τα διαδραστικά σχήματα: όνομα → το σχήμα, ή το σφάλμα που βγάζει το αρχείο του. */
export const scenes = new Map(await Promise.all(
  fs.readdirSync(folder).filter((file) => file.endsWith('.ts')).map((file) =>
    import(new URL(file, folder)).then((module) => [file.slice(0, -3), { scene: module.default }], (e) => [file.slice(0, -3), { broken: e.message }]))));

const run = (code) => (code.startsWith('{') ? vm.runInNewContext(`(${code.slice(1, -1)})`, { Math }) : code.slice(1, -1));
const formulaProblems = (formulas) =>
  [...formulas].flatMap((tex) => {
    try {
      renderFormula(tex);
      return [];
    } catch (e) {
      return [`Λάθος στην ετικέτα ${tex}: ${e.message.split('\n')[0]}`];
    }
  });

// ---------- Ετικέτες που πέφτουν πάνω σε κάτι ----------
const [WIDTH, PHONE] = [480, 326];
const [LETTER, LINE] = [17, 20.4];
const isApart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
/** Πόσα pixel μιας γραμμής περνούν μέσα από το πλαίσιο. */
const lengthInside = ([[x1, y1], [x2, y2]], { left, right, top, bottom }) => {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) || 1;
  let inside = 0;
  for (let i = 0; i <= steps; i++) {
    const [x, y] = [x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps];
    if (x > left && x < right && y > top && y < bottom) inside++;
  }
  return inside;
};

/**
 * Ποιες ετικέτες ενός Plot δεν διαβάζονται καθαρά. Σχεδιάζει την εικόνα όπως το site και υπολογίζει πού μπαίνει κάθε γράμμα
 * (οι αποστάσεις είναι από το picture.css), σε υπολογιστή και σε κινητό, όπου η εικόνα μικραίνει και τα γράμματα όχι.
 */
export function overlapsIn(picture) {
  const { svg, labels, height } = drawPicture(picture, { width: WIDTH, lang: 'en', tex: (formula) => ({ html: encodeURIComponent(formula), width: formulaWidth(formula) }) });
  const paths = [
    ...[...svg.matchAll(/<path class="curve[^>]* d="([^"]*)"/g)].flatMap(([, d]) => d.split('M').slice(1).flatMap((part) => {
      const points = part.split('L').map((p) => p.split(' ').map(Number));
      return points.slice(1).map((p, i) => [points[i], p]);
    })),
    ...[...svg.matchAll(/<line class="curve[^>]* x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/g)].map(([, ...n]) => [[+n[0], +n[1]], [+n[2], +n[3]]]),
  ];
  const found = new Map();
  for (const scale of [1, PHONE / WIDTH]) {
    const add = (text) => found.has(text) || found.set(text, scale < 1 ? `Σε κινητό: ${text}` : text);
    const lines = paths.map((ends) => ends.map(([x, y]) => [x * scale, y * scale]));
    const numbers = [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)">([^<]*)</g)].map(([, x, y, anchor, text]) => {
      const width = text.length * (scale < 1 ? 6 : 7);
      const left = x * scale - (anchor === 'end' ? width : width / 2);
      return { text, left, right: left + width, top: y * scale - 9, bottom: y * scale };
    });
    const boxes = [...labels.matchAll(/<span class="label (\w+)([^"]*)" style="left:([^%]*)%;top:([^%]*)%">([^<]*)</g)].map(([, place, kind, x, y, html]) => {
      const text = decodeURIComponent(html);
      const width = kind.includes('number') ? text.length * 7.5 : formulaWidth(text) * LETTER;
      const left = (x / 100) * WIDTH * scale + (place === 'e' ? 12 : place === 'w' ? -width - 12 : /e/.test(place) ? 8 : /w/.test(place) ? -width - 8 : -width / 2);
      const top = (y / 100) * height * scale + (/n/.test(place) ? -LINE - 6 : /s/.test(place) ? 6 : -LINE / 2);
      // Μόνο το ύψος των γραμμάτων, χωρίς το κενό της γραμμής πάνω και κάτω.
      return { text, left, right: left + width, top: top + 4, bottom: top + LINE - 4 };
    });
    boxes.forEach((box, i) => {
      if (lines.some((line) => lengthInside(line, box) > 3)) add(`Η ετικέτα ${box.text} πέφτει πάνω σε γραμμή. Άλλαξε το place της.`);
      for (const other of boxes.slice(i + 1)) if (!isApart(box, other)) add(`Οι ετικέτες ${box.text} και ${other.text} πέφτουν η μία πάνω στην άλλη.`);
      for (const number of numbers) if (!isApart(box, number)) add(`Η ετικέτα ${box.text} πέφτει πάνω στον αριθμό ${number.text} του άξονα. Άλλαξε το place της, ή βγάλε τον αριθμό με τα xTicks και yTicks.`);
      if (box.left < -6 || box.right > WIDTH * scale + 6) add(`Η ετικέτα ${box.text} βγαίνει από την εικόνα.`);
    });
  }
  return [...found.values()];
}

/**
 * Κάθε σχήμα της σελίδας: η θέση του, τα λάθη του (`problems`), όσα θέλουν μια ματιά (`notes`) και οι εικόνες που βγάζει (`drawn`).
 * Ένα διαδραστικό σχήμα έχει μία εικόνα για κάθε επιλογή του αναγνώστη.
 */
export function picturesOf({ body }) {
  const found = [];
  for (const { name, index, props, inner } of componentsOf(body.replace(/^```[\s\S]*?^```/gm, blank))) {
    if (name === 'Plot') {
      let picture;
      try {
        picture = Object.fromEntries(Object.entries(props).map(([key, code]) => [key, run(code)]));
      } catch (e) {
        found.push({ name, index, drawn: [], problems: [`Οι ρυθμίσεις του <Plot> δεν διαβάζονται: ${e.message}`] });
        continue;
      }
      const problems = mistakesIn(picture, ['alt']);
      if (!picture.x || !picture.y) problems.push('Λείπει το x ή το y, το μέρος του επιπέδου που φαίνεται.');
      if (!problems.length) problems.push(...formulaProblems(formulasIn(picture)));
      found.push({ name, index, drawn: [picture], problems, notes: problems.length ? [] : overlapsIn(picture) });
    }
    if (name === 'Explore') {
      const file = props.scene && run(props.scene);
      const { scene, broken } = scenes.get(file) ?? { broken: 'δεν υπάρχει' };
      if (!scene) {
        found.push({ name, index, drawn: [], problems: [`src/scenes/${file}.ts: ${broken}`] });
        continue;
      }
      const { formulas, problems } = survey(scene, inner);
      const drawn = problems.length ? [] : startsOf(scene).map((start) => ({
        ...scene,
        ...scene.draw(start),
        // Οι επιλογές που έχουν και τύπο και συνάρτηση, π.χ. { tex: 'x^2', f: (x) => x * x }.
        options: Object.values(start).filter((option) => typeof option?.f === 'function' && option.tex),
      }));
      found.push({ name: `Explore scene="${file}"`, scene: file, index, drawn, problems: [...problems.map((p) => `Σχήμα ${file}: ${p}`), ...formulaProblems(formulas)] });
    }
  }
  return found;
}
