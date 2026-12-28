import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        /** Ημερομηνία που άνθρωπος έλεγξε τα μαθηματικά ή έκανε τα βήματα του κεφαλαίου. Χωρίς αυτήν μένει `draft: true`. */
        reviewed: z.date().optional(),
        /** Στη χρήση υπολογιστή: πού έκανε άνθρωπος τα βήματα, π.χ. `Windows 11 25H2`. Μπαίνει μαζί με το `reviewed`. */
        tested: z.string().optional(),
      }),
    }),
  }),
};
