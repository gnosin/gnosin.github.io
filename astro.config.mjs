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
      sidebar: [
        {
          label: 'Βασικά',
          translations: { en: 'Basics' },
          items: [{ autogenerate: { directory: 'vasika' } }],
        },
        {
          label: 'Για developers',
          translations: { en: 'For developers' },
          items: [{ autogenerate: { directory: 'developers' } }],
        },
        {
          label: 'Γνώση',
          translations: { en: 'Knowledge' },
          items: [{ autogenerate: { directory: 'gnosi' } }],
        },
        {
          label: 'Νέα',
          translations: { en: 'News' },
          items: [{ autogenerate: { directory: 'nea' } }],
        },
        {
          label: 'Από το παλιό Gnosin',
          translations: { en: 'From earlier Gnosin' },
          collapsed: true,
          items: [
            {
              label: 'Θεμελιώδη AI',
              translations: { en: 'AI foundations' },
              items: [{ autogenerate: { directory: 'themelia' } }],
            },
            {
              label: 'Πρακτική χρήση',
              translations: { en: 'Using AI well' },
              items: [{ autogenerate: { directory: 'praktiki' } }],
            },
            {
              label: 'Εργαλεία',
              translations: { en: 'Dev tools' },
              items: [{ autogenerate: { directory: 'ergaleia' } }],
            },
            {
              label: 'AI για ερευνητές',
              translations: { en: 'AI for researchers' },
              items: [{ autogenerate: { directory: 'ereunites' } }],
            },
            {
              label: 'Εκπαίδευση μοντέλου',
              translations: { en: 'Build a model' },
              items: [{ autogenerate: { directory: 'ekpaideusi' } }],
            },
            {
              label: 'Ενημέρωση',
              translations: { en: 'Updates' },
              items: [{ autogenerate: { directory: 'enimerosi' } }],
            },
          ],
        },
        {
          label: 'Γενικά',
          translations: { en: 'General' },
          items: [
            { slug: 'glossario' },
            { slug: 'piges' },
            { slug: 'sxetika' },
            { slug: 'symvolh' },
          ],
        },
      ],
    }),
  ],
});
