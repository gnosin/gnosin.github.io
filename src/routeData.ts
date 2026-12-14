import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

// Η πλοήγηση γίνεται από τη μπάρα πάνω-πάνω, άρα δεν υπάρχει πλαϊνό sidebar.
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  route.hasSidebar = false;
  route.pagination = { prev: undefined, next: undefined };
});
