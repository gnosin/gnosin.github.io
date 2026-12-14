// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://gnosin.github.io/
export default defineConfig({
  site: 'https://gnosin.github.io',
  integrations: [
    starlight({
      title: { el: 'Gnosin', en: 'Gnosin' },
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
      },
      routeMiddleware: './src/routeData.ts',
    }),
  ],
});
