// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { redirects } from './src/data/redirects.mjs';
import { mathPlugin } from './src/markdown/math.mjs';

// https://gnosin.github.io/
export default defineConfig({
  site: 'https://gnosin.github.io',
  // Η μπάρα εργαλείων του Astro εμφανίζεται μόνο στο `npm run dev`· δεν υπάρχει ποτέ στο site που ανεβαίνει.
  devToolbar: { enabled: false },
  redirects,
  markdown: {
    processor: satteri({ features: { math: true }, mdastPlugins: [mathPlugin] }),
  },
  integrations: [
    starlight({
      title: { en: 'Gnosin', el: 'Γνῶσιν' },
      description:
        'A free guide for people who learn on their own: computer basics, mathematics, computer science and AI.',
      // Τα αγγλικά είναι στη ρίζα (/) και τα ελληνικά στο /el/.
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        el: { label: 'Ελληνικά', lang: 'el' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/gnosin/gnosin.github.io' },
      ],
      editLink: { baseUrl: 'https://github.com/gnosin/gnosin.github.io/edit/main/' },
      lastUpdated: true,
      customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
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
