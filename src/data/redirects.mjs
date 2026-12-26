// Παλιές διευθύνσεις → νέες, ώστε να μη χαλάσει κανένας σύνδεσμος που έχει ήδη μοιραστεί.
// Πριν τον Δεκέμβριο του 2026 τα ελληνικά ήταν στη ρίζα (/vasika/) και τα αγγλικά στο /en/.
const moved = {
  vasika: 'basics',
  'vasika/windows': 'basics/windows',
  'vasika/office': 'basics/office',
  'vasika/office/word': 'basics/office/word',
  'vasika/office/excel': 'basics/office/excel',
  'vasika/office/powerpoint': 'basics/office/powerpoint',
  'vasika/linux': 'basics/linux',
  'vasika/anoikto-logismiko': 'basics/open-source',
  'vasika/ai-gia-olous': 'basics/ai-for-everyone',
  gnosi: 'mathematics',
  developers: 'computer-science',
  themelia: 'ai/fundamentals',
  'themelia/ti-einai-ena-glossiko-montelo': 'ai/fundamentals/what-is-a-language-model',
  praktiki: 'ai/practical-use',
  'praktiki/oikonomia-tokens': 'ai/practical-use/token-economy',
  ergaleia: 'ai/programming-tools',
  ereunites: 'ai/research',
  ekpaideusi: 'ai/training',
  glossario: 'glossary',
  piges: 'sources',
  sxetika: 'about',
  symvolh: 'contributing',
  // Δεν δημοσιεύονται προς το παρόν (draft)· οδηγούν στην αρχική.
  nea: '',
  enimerosi: '',
};

/** @type {Record<string, string>} */
export const redirects = { '/en': '/' };
for (const [from, to] of Object.entries(moved)) {
  const path = to && `${to}/`;
  redirects[`/${from}`] = `/el/${path}`;
  redirects[`/en/${from}`] = `/${path}`;
}
