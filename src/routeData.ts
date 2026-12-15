import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { findSection } from './data/menu';

// Η αρχική (splash) δεν έχει sidebar. Οι σελίδες των ενοτήτων έχουν αριστερά τη λίστα της ενότητας,
// και μέσα σε αυτήν τα περιεχόμενα της τρέχουσας σελίδας (αντί για δεξιά στήλη).
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const slug = route.entry.id
    .replace(/\.mdx?$/, '')
    .replace(/^en(\/|$)/, '')
    .replace(/\/?index$/, '');
  const splash = route.entry.data.template === 'splash';

  route.hasSidebar = !splash && Boolean(findSection(slug));
  route.pagination = { prev: undefined, next: undefined };

  // Τα περιεχόμενα της σελίδας τα εμφανίζει το δικό μας Sidebar.
  (context.locals as any).gnToc = route.toc;
  if (route.hasSidebar) route.toc = undefined;
});
