// Κοινά για τα scripts: διαβάζει τις σελίδες του site από τα αρχεία τους, χωρίς build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { curriculum } from '../src/data/curriculum.ts';

export const root = fileURLToPath(new URL('..', import.meta.url));
const docs = path.join(root, 'src/content/docs');

/** Πού βρίσκεται το αρχείο μιας σελίδας, σχετικά με τον φάκελο του project. */
export const fileOf = (slug, lang) => `src/content/docs/${lang === 'el' ? 'el/' : ''}${slug}.mdx`;

/** Τα κεφάλαια του προγράμματος (src/data/curriculum.ts): διαδρομή → τίτλοι, τι καλύπτει, θέση, μάθημα. */
export const chapters = new Map(
  Object.entries(curriculum).flatMap(([section, stages]) =>
    stages.flatMap((stage) => stage.courses).flatMap((course) =>
      (course.chapters ?? []).map((chapter, i) => [
        `${section}/${course.slug}/${chapter.slug}`,
        { ...chapter, course, coursePath: `${section}/${course.slug}`, order: i + 1 },
      ]),
    ),
  ),
);

/** Σβήνει ένα κομμάτι κρατώντας τις γραμμές του, ώστε οι αριθμοί γραμμών να μένουν σωστοί. */
export const blank = (text) => text.replace(/[^\n]/g, ' ');

const value = (yaml, key) =>
  yaml.match(new RegExp(`^\\s*${key}:[ \\t]*(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') || undefined;

/** Όλες οι σελίδες: `Map<'el/basics/windows' ή 'basics/windows', σελίδα>`. */
export const pages = new Map(
  fs.readdirSync(docs, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.mdx?$/.test(name))
    .map((name) => name.replaceAll('\\', '/'))
    .sort()
    .map((name) => {
      const source = fs.readFileSync(path.join(docs, name), 'utf8').replaceAll('\r\n', '\n');
      const head = source.match(/^---\n[\s\S]*?\n---\n/)?.[0] ?? '';
      const id = name.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
      const lang = /^el(\/|$)/.test(id) ? 'el' : 'en';
      return [id, {
        id,
        lang,
        slug: lang === 'el' ? id.slice(3) : id,
        file: `src/content/docs/${name}`,
        source,
        body: blank(head) + source.slice(head.length),
        title: value(head, 'title'),
        description: value(head, 'description'),
        order: Number(value(head, 'order')) || undefined,
        draft: value(head, 'draft') === 'true',
        reviewed: value(head, 'reviewed'),
      }];
    }),
);
