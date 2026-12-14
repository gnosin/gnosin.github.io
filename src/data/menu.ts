// Δομή του μενού πάνω-πάνω. Οι σελίδες κάθε ενότητας προκύπτουν αυτόματα
// από τα αρχεία στο src/content/docs, οπότε μια νέα σελίδα εμφανίζεται μόνη της.
export interface MenuSection {
  id: string;
  label: { el: string; en: string };
  /** Φάκελοι (πρώτο τμήμα του slug) που ανήκουν στην ενότητα. */
  dirs?: string[];
  /** Μεμονωμένες σελίδες που ανήκουν στην ενότητα. */
  pages?: string[];
}

export const menuSections: MenuSection[] = [
  { id: 'vasika', label: { el: 'Βασικά', en: 'Basics' }, dirs: ['vasika'] },
  { id: 'developers', label: { el: 'Για developers', en: 'For developers' }, dirs: ['developers'] },
  { id: 'gnosi', label: { el: 'Γνώση', en: 'Knowledge' }, dirs: ['gnosi'] },
  { id: 'nea', label: { el: 'Νέα', en: 'News' }, dirs: ['nea'] },
  {
    id: 'ai',
    label: { el: 'AI', en: 'AI' },
    dirs: ['themelia', 'praktiki', 'ergaleia', 'ereunites', 'ekpaideusi', 'enimerosi'],
  },
  {
    id: 'geniko',
    label: { el: 'Γενικά', en: 'General' },
    pages: ['glossario', 'piges', 'sxetika', 'symvolh'],
  },
];
