// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://gnosin.github.io/
// Αν μετονομάσεις το repo σε "gnosin.github.io", σβήσε τη γραμμή base.
export default defineConfig({
  site: 'https://gnosin.github.io',
  integrations: [
    starlight({
      title: { el: 'Gnosin', en: 'Gnosin' },
      description:
        'Ανοιχτός οδηγός και εγκυκλοπαίδεια για την υπεύθυνη και αποδοτική χρήση της Τεχνητής Νοημοσύνης στην έρευνα.',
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
      sidebar: [
        {
          label: 'Θεμελιώδη',
          translations: { en: 'Foundations' },
          items: [{ autogenerate: { directory: 'themelia' } }],
        },
        {
          label: 'Πρακτική χρήση',
          translations: { en: 'Using AI well' },
          items: [{ autogenerate: { directory: 'praktiki' } }],
        },
        {
          label: 'Εργαλεία προγραμματισμού',
          translations: { en: 'Dev tools' },
          items: [{ autogenerate: { directory: 'ergaleia' } }],
        },
        {
          label: 'AI για ερευνητές',
          translations: { en: 'AI for researchers' },
          items: [{ autogenerate: { directory: 'ereunites' } }],
        },
        {
          label: 'Εκπαιδεύοντας μοντέλο',
          translations: { en: 'Build a model' },
          items: [{ autogenerate: { directory: 'ekpaideusi' } }],
        },
        {
          label: 'Ενημέρωση',
          translations: { en: 'News & updates' },
          items: [{ autogenerate: { directory: 'enimerosi' } }],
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
