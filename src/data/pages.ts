// Κοινή λίστα σελίδων για το μενού, το sidebar και τους καταλόγους μαθημάτων.
// Τα αγγλικά βρίσκονται στη ρίζα και τα ελληνικά στον φάκελο el/ με τα ίδια ονόματα αρχείων.
import { getCollection } from 'astro:content';

export type Lang = 'en' | 'el';

export interface Page {
  /** Διαδρομή χωρίς γλώσσα, π.χ. `mathematics/calculus-1`. */
  slug: string;
  title: string;
  description: string;
  href: string;
  order: number;
}

/** Η γλώσσα μιας διεύθυνσης ή ενός id: ό,τι αρχίζει με `el/` είναι ελληνικό. */
export const langOf = (path: string): Lang => (/^\/?el(\/|$)/.test(path) ? 'el' : 'en');

/** `/el/basics/office/` ή `el/basics/office/index` → `basics/office` */
export const slugOf = (path: string): string =>
  path
    .replace(/^\//, '')
    .replace(/\/+$/, '')
    .replace(/^el(\/|$)/, '')
    .replace(/\/?index$/, '');

export const hrefOf = (lang: Lang, slug: string): string =>
  `${lang === 'el' ? '/el/' : '/'}${slug ? `${slug}/` : ''}`;

/** Οι σελίδες ακριβώς κάτω από μια άλλη, με τη σειρά του `sidebar.order`. */
export const childrenOf = (pages: Map<string, Page>, parent: string): Page[] =>
  [...pages.values()]
    .filter((p) => p.slug.startsWith(`${parent}/`) && !p.slug.slice(parent.length + 1).includes('/'))
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

/** Μια ενότητα με τη σειρά που διαβάζεται: εισαγωγή, μάθημα, τα κεφάλαιά του, επόμενο μάθημα. */
export const readingOrder = (pages: Map<string, Page>, slug: string): Page[] => {
  const page = pages.get(slug);
  return [...(page ? [page] : []), ...childrenOf(pages, slug).flatMap((child) => readingOrder(pages, child.slug))];
};

/**
 * Όλες οι σελίδες που βλέπει ο αναγνώστης σε μια γλώσσα. Στα ελληνικά, όπου λείπει μετάφραση,
 * μένει ο αγγλικός τίτλος, γιατί το Starlight δείχνει εκεί το αγγλικό κείμενο.
 */
export async function getPages(lang: Lang): Promise<Map<string, Page>> {
  // Όπως και στο Starlight, τα πρόχειρα (draft: true) υπάρχουν μόνο στο `npm run dev`.
  const docs = await getCollection('docs', ({ data }) => import.meta.env.MODE !== 'production' || !data.draft);
  const pages = new Map<string, Page>();
  for (const source of lang === 'el' ? (['en', 'el'] as const) : (['en'] as const)) {
    for (const { id, data } of docs) {
      if (langOf(id) !== source) continue;
      const slug = slugOf(id);
      pages.set(slug, {
        slug,
        title: data.title,
        description: data.description ?? '',
        href: hrefOf(lang, slug),
        order: data.sidebar.order ?? 999,
      });
    }
  }
  return pages;
}
