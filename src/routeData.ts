import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { findSection } from './data/menu';
import { getPages, langOf, readingOrder, slugOf, type Page } from './data/pages';

// Η αρχική (splash) δεν έχει sidebar. Οι σελίδες των ενοτήτων έχουν αριστερά τη λίστα της ενότητας,
// και μέσα σε αυτήν τα περιεχόμενα της τρέχουσας σελίδας (αντί για δεξιά στήλη).
export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute;
  const slug = slugOf(context.url.pathname);
  const splash = route.entry.data.template === 'splash';
  const section = findSection(slug);

  route.hasSidebar = !splash && Boolean(section);

  // Προηγούμενη/επόμενη σελίδα με την ίδια σειρά που δείχνει το sidebar, μέσα στην ίδια ενότητα.
  const link = (page: Page | undefined) =>
    page && { type: 'link' as const, label: page.title, href: page.href, isCurrent: false, badge: undefined, attrs: {} };
  const order = section?.dir ? readingOrder(await getPages(langOf(context.url.pathname)), section.dir) : [];
  const at = order.findIndex((page) => page.slug === slug);
  route.pagination = {
    prev: at > 0 ? link(order[at - 1]) : undefined,
    next: at >= 0 ? link(order[at + 1]) : undefined,
  };

  // Τα περιεχόμενα της σελίδας τα εμφανίζει το δικό μας Sidebar.
  (context.locals as any).gnToc = route.toc;
  if (route.hasSidebar) route.toc = undefined;
});
