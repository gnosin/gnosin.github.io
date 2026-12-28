// Τυπώνει ό,τι χρειάζεται για να γραφτεί ένα κεφάλαιο, ώστε ο βοηθός να μη διαβάζει όλο το πρόγραμμα:
//   node scripts/chapter-brief.mjs mathematics/calculus-1/limits
// Χωρίς όρισμα δείχνει ποια κεφάλαια λείπουν. Τα κείμενα είναι στα αγγλικά γιατί πιάνουν λιγότερα tokens.
import { chapters, fileOf, pages } from './content.mjs';
import { leanFileOf, readFile } from './lean.mjs';

const slug = process.argv[2]?.replace(/^\/|\/$|\.mdx?$/g, '');
const state = (path, lang) => {
  const page = pages.get(lang === 'el' ? `el/${path}` : path);
  return !page ? 'not written' : page.draft ? 'draft' : `reviewed ${page.reviewed ?? '(no date)'}`;
};
const chapter = chapters.get(slug);
const isBasics = slug?.startsWith('basics/');

if (!chapter) {
  console.log(slug ? `No chapter "${slug}" in src/data/curriculum.ts. Chapters:` : 'Chapters (English / Greek):');
  for (const path of chapters.keys()) console.log(`  ${path}: ${state(path, 'en')} / ${state(path, 'el')}`);
} else {
  const siblings = [...chapters].filter(([, c]) => c.coursePath === chapter.coursePath);
  const names = (list) => list.map(([path, c]) => `${c.title.en} (${state(path, 'en')})`).join(', ') || 'none';
  console.log(`Chapter ${chapter.order} of ${siblings.length} in ${chapter.course.title.en}
Title: ${chapter.title.en} | Greek title: ${chapter.title.el}
Covers: ${chapter.covers}
${isBasics ? `Written for: ${chapter.system}` : `Interactive picture: ${chapter.interactive ?? 'your choice'}`}
Earlier chapters: ${names(siblings.slice(0, chapter.order - 1))}
Next chapter: ${names(siblings.slice(chapter.order, chapter.order + 1))}
Courses needed first: ${chapter.course.needs?.join(', ') ?? (isBasics ? 'none, the reader may be new to computers' : 'none, only school algebra')}
English file: ${fileOf(slug, 'en')} (${state(slug, 'en')})
Greek file: ${fileOf(slug, 'el')} (${state(slug, 'el')})
${isBasics ? '' : `Lean file: ${leanFileOf(slug)} (${readFile(leanFileOf(slug)) ? 'written' : 'not written'})\n`}Frontmatter:
---
title: ${chapter.title.en}
description: (one or two sentences, at most 160 characters)
sidebar:
  order: ${chapter.order}
${isBasics
    ? '# Draft until a person has done the steps on a computer. Then replace draft with, for example, reviewed: 2027-01-15 and tested: Windows 11 25H2'
    : '# Draft until a person has checked the mathematics. Then replace this line with, for example, reviewed: 2027-01-15'}
draft: true
---`);
}
