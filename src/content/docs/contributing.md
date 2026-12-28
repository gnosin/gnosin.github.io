---
title: Contributing
description: How you can help with corrections and translations.
---

The project is open on [GitHub](https://github.com/gnosin/gnosin.github.io).

## Ways to contribute
- **Corrections:** every page has an "Edit page" link at the bottom.
- **Translations:** the English text is in `src/content/docs/` and the Greek text in `src/content/docs/el/`, with the same folders and file names. A page that has no Greek version yet appears in English on the Greek site.
- **Ideas and errors:** open an *issue*.

## Rules for content
1. No prices or limits without a date and a source.
2. Every installation guide has been tested and gives the version and the date.
3. Link to official sources where they exist.
4. A mathematics chapter stays a draft (`draft: true`) until a person has checked it. After the check, the date takes the place of that line, for example `reviewed: 2027-01-15`.
5. A computer basics chapter stays a draft until a person has done its steps on a real computer. The date and the version take the place of that line, for example `reviewed: 2027-01-15` and `tested: Windows 11 25H2`.
6. Before you send a change, run `npm run check`. It finds links that lead nowhere, mistakes in formulas, and translations that do not match the English text.
