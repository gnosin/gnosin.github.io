import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        /** Ημερομηνία που άνθρωπος έλεγξε τα μαθηματικά του κεφαλαίου. Χωρίς αυτήν μένει `draft: true`. */
        reviewed: z.date().optional(),
      }),
    }),
  }),
};
