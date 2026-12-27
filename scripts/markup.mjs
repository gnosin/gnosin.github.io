// Διαβάζει το κείμενο μιας σελίδας .mdx: πού βρίσκεται κάθε τύπος και κάθε component. Κοινό για τους ελέγχους.

/** Σβήνει ένα κομμάτι κρατώντας τις γραμμές του, ώστε οι αριθμοί γραμμών να μένουν σωστοί. */
export const blank = (text) => text.replace(/[^\n]/g, ' ');

/** Το σώμα της σελίδας χωρίς κώδικα και σχόλια, ώστε τα παραδείγματα να μη διαβάζονται ως περιεχόμενο. */
export const withoutCode = (body) => body.replace(/^```[\s\S]*?^```|\{\/\*[\s\S]*?\*\/\}|`[^`\n]+`/gm, blank);

/** Όλοι οι τύποι με τη σειρά τους: $…$ και $$…$$. */
export const formulasOf = (text) => {
  const list = [];
  const rest = text.replace(/\$\$([\s\S]+?)\$\$/g, (all, tex, index) => {
    list.push({ tex: tex.trim(), index, end: index + all.length, display: true });
    return blank(all);
  });
  for (const m of rest.matchAll(/(?<![\\$])\$([^$]+?)\$/g))
    list.push({ tex: m[1], index: m.index, end: m.index + m[0].length, display: false });
  return list.sort((a, b) => a.index - b.index);
};

/** Πού τελειώνει η τιμή μιας ρύθμισης που αρχίζει στο i: "…" ή {…}, με ό,τι εισαγωγικά και σχόλια έχει μέσα. */
const endOfValue = (text, i) => {
  if (text[i] !== '{') return text.indexOf(text[i], i + 1) + 1;
  const token = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[{}]/g;
  token.lastIndex = i;
  for (let depth = 0, m; (m = token.exec(text)); ) {
    if (m[0] === '{') depth++;
    if (m[0] === '}' && --depth === 0) return token.lastIndex;
  }
  return text.length;
};

/** Τα components μιας σελίδας (<Plot … />): όνομα, θέση, η ετικέτα, οι ρυθμίσεις της ως κείμενο και ό,τι έχει μέσα. */
export const componentsOf = (body) =>
  [...body.matchAll(/^<([A-Z]\w*)\b/gm)].map(({ 0: open, 1: name, index }) => {
    const props = {};
    let i = index + open.length;
    while (i < body.length && body[i] !== '>') {
      const [prop] = body.slice(i).match(/^[\w:]+/) ?? [];
      i += prop?.length ?? 1;
      if (!prop || body[i] !== '=') continue;
      const end = endOfValue(body, i + 1);
      props[prop] = body.slice(i + 1, end);
      i = end;
    }
    const end = body[i - 1] === '/' ? -1 : body.indexOf(`</${name}>`, i);
    return { name, index, code: body.slice(index, i + 1), props, inner: end < 0 ? '' : body.slice(i + 1, end) };
  });

/** Το κείμενο χωρίς τις ετικέτες των components. Οι λεζάντες και τα περιεχόμενά τους μένουν. */
export const withoutTags = (text) =>
  componentsOf(text).reduce((t, { index, code }) => t.slice(0, index) + blank(code) + t.slice(index + code.length), text);
