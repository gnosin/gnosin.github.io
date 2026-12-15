// Δομή του μενού πάνω-πάνω. Οι σελίδες κάθε ενότητας προκύπτουν αυτόματα
// από τα αρχεία στο src/content/docs, οπότε μια νέα σελίδα εμφανίζεται μόνη της.
export interface MenuSection {
  id: string;
  label: { el: string; en: string };
  /** Φάκελοι (πρώτο τμήμα του slug) που ανήκουν στην ενότητα. */
  dirs?: string[];
  /** Μεμονωμένες σελίδες που ανήκουν στην ενότητα. */
  pages?: string[];
  /** Σελίδα στην οποία οδηγεί ο κόμβος του animation στην αρχική. */
  home?: string;
}

export const menuSections: MenuSection[] = [
  { id: 'vasika', label: { el: 'Βασικά', en: 'Basics' }, dirs: ['vasika'], home: 'vasika' },
  { id: 'developers', label: { el: 'Για developers', en: 'For developers' }, dirs: ['developers'], home: 'developers' },
  { id: 'gnosi', label: { el: 'Γνώση', en: 'Knowledge' }, dirs: ['gnosi'], home: 'gnosi' },
  { id: 'nea', label: { el: 'Νέα', en: 'News' }, dirs: ['nea'], home: 'nea' },
  {
    id: 'ai',
    label: { el: 'AI', en: 'AI' },
    dirs: ['themelia', 'praktiki', 'ergaleia', 'ereunites', 'ekpaideusi', 'enimerosi'],
    home: 'themelia',
  },
  {
    id: 'geniko',
    label: { el: 'Γενικά', en: 'General' },
    pages: ['glossario', 'piges', 'sxetika', 'symvolh'],
    home: 'glossario',
  },
];

/** Βρίσκει την ενότητα του μενού στην οποία ανήκει μια σελίδα (slug χωρίς γλώσσα). */
export function findSection(slug: string): MenuSection | undefined {
  const first = slug.split('/')[0];
  return menuSections.find((s) => s.dirs?.includes(first) || s.pages?.includes(slug));
}
