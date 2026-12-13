# Gnosin

Ανοιχτός οδηγός και εγκυκλοπαίδεια για την υπεύθυνη και αποδοτική χρήση της Τεχνητής Νοημοσύνης, με έμφαση στους ερευνητές.
Ανεξάρτητο project, δεν συνδέεται με την Anthropic ή άλλον πάροχο AI.

- Site: https://gnosin.github.io/gnosin/
- Τεχνολογία: [Astro Starlight](https://starlight.astro.build)
- Γλώσσες: Ελληνικά (βασική), English (σε εξέλιξη)

## Τοπική εκτέλεση

```bash
npm install
npm run dev      # http://localhost:4321/gnosin/
npm run build    # παράγει τον φάκελο dist/
```

## Δομή

```
src/content/docs/        ελληνικό περιεχόμενο (βασική γλώσσα)
src/content/docs/en/     αγγλικές μεταφράσεις (ίδια δομή αρχείων)
astro.config.mjs         ρυθμίσεις site, γλωσσών και sidebar
.github/workflows/       αυτόματη δημοσίευση στο GitHub Pages
```

## Άδειες
- Περιεχόμενο: CC BY-SA 4.0
- Κώδικας: MIT
