// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://gnosin.github.io/
export default defineConfig({
  site: 'https://gnosin.github.io',
  // Η μπάρα εργαλείων του Astro εμφανίζεται μόνο στο `npm run dev`· δεν υπάρχει ποτέ στο site που ανεβαίνει.
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: { el: 'Γνῶσιν', en: 'Gnosin' },
      description:
        'Ο απόλυτος οδηγός επιβίωσης στον ψηφιακό κόσμο — από τα βασικά μέχρι AI, open source και ανάπτυξη.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Ελληνικά', lang: 'el' },
        en: { label: 'English', lang: 'en' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/gnosin/gnosin.github.io' },
      ],
      editLink: { baseUrl: 'https://github.com/gnosin/gnosin.github.io/edit/main/' },
      lastUpdated: true,
      customCss: ['./src/styles/custom.css'],
      head: [
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.googleapis.com',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: true,
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap',
          },
        },
      ],
      components: {
        Header: './src/components/Header.astro',
        Hero: './src/components/Hero.astro',
        Sidebar: './src/components/Sidebar.astro',
        MobileMenuToggle: './src/components/Empty.astro',
      },
      routeMiddleware: './src/routeData.ts',
    }),
  ],
});
