// Τα σχήματα μιας σελίδας .mdx, όπως θα βγουν στο site: οι ρυθμίσεις κάθε <Plot> και το αρχείο κάθε <Explore>.
// Τρέχει τον ίδιο κώδικα με το site, οπότε ό,τι περνά από εδώ περνά και από το build.
import fs from 'node:fs';
import vm from 'node:vm';
import { mistakesIn } from '../src/lib/picture.ts';
import { startsOf, survey } from '../src/lib/scene.ts';
import { renderFormula } from '../src/markdown/formula.mjs';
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

/**
 * Κάθε σχήμα της σελίδας: η θέση του, τα λάθη του (`problems`) και οι εικόνες που βγάζει (`drawn`).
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
      found.push({ name, index, drawn: [picture], problems: mistakesIn(picture, ['alt']) });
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
