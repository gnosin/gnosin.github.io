// Δομή του μενού πάνω-πάνω. Οι σελίδες κάθε ενότητας προκύπτουν αυτόματα
// από τα αρχεία στο src/content/docs, οπότε μια νέα σελίδα εμφανίζεται μόνη της.
import type { Lang } from './pages';

export interface MenuSection {
  id: string;
  label: Record<Lang, string>;
  /** Φάκελος της ενότητας: η εισαγωγή της, τα μαθήματα και τα κεφάλαιά τους. */
  dir?: string;
  /** Ή, αντί για φάκελο, μεμονωμένες σελίδες. */
  pages?: string[];
  /** Σελίδα στην οποία οδηγεί ο κόμβος του animation στην αρχική. */
  home: string;
}

export const menuSections: MenuSection[] = [
  { id: 'basics', label: { en: 'Computer basics', el: 'Χρήση υπολογιστή' }, dir: 'basics', home: 'basics' },
  { id: 'mathematics', label: { en: 'Mathematics', el: 'Μαθηματικά' }, dir: 'mathematics', home: 'mathematics' },
  {
    id: 'computer-science',
    label: { en: 'Computer science', el: 'Πληροφορική' },
    dir: 'computer-science',
    home: 'computer-science',
  },
  { id: 'ai', label: { en: 'AI', el: 'AI' }, dir: 'ai', home: 'ai' },
  {
    id: 'general',
    label: { en: 'General', el: 'Γενικά' },
    pages: ['glossary', 'sources', 'about', 'contributing'],
    home: 'glossary',
  },
];

/** Βρίσκει την ενότητα του μενού στην οποία ανήκει μια σελίδα (slug χωρίς γλώσσα). */
export function findSection(slug: string): MenuSection | undefined {
  const first = slug.split('/')[0];
  return menuSections.find((s) => s.dir === first || s.pages?.includes(slug));
}
