// Από LaTeX σε HTML, και πόσο χώρο πιάνει ένας τύπος. Το χρησιμοποιούν το math.mjs και ο έλεγχος του περιεχομένου.
import katex from 'katex';

/**
 * Λάθος στον τύπο (ή ελληνική λέξη μέσα σε τύπο) δίνει σφάλμα, αντί να ανέβει σπασμένος.
 * @param {string} tex
 * @param {{ displayMode?: boolean, output?: 'html' | 'htmlAndMathml' }} [options]
 */
export const renderFormula = (tex, { displayMode = false, output = 'htmlAndMathml' } = {}) =>
  // Μαζί με την εικόνα του τύπου μπαίνει και MathML, που το διαβάζουν οι αναγνώστες οθόνης.
  katex.renderToString(tex, { displayMode, output, throwOnError: true, strict: 'error' });

// Τα δέκα μεγέθη γραμμάτων του KaTeX (size1 … size11).
const SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488];
/** @param {string | undefined} length */
const em = (length) => (length?.endsWith('em') ? parseFloat(length) : 0);

/** @param {any} node @returns {number} */
const measure = (node) => {
  const classes = node.classes ?? [];
  const has = (/** @type {string} */ name) => classes.includes(name);
  if (has('katex-mathml') || has('katex-strut') || has('pstrut') || has('vlist-s')) return 0;
  if (has('nulldelimiter')) return 0.12;
  const children = (node.children ?? []).map(measure);
  // Όσα είναι το ένα πάνω από το άλλο (κλάσμα, εκθέτης, πίνακας) πιάνουν όσο το πιο πλατύ.
  const stacked = has('vlist') || has('vlist-t');
  let width = stacked ? Math.max(0, ...children) : children.reduce((/** @type {number} */ a, /** @type {number} */ b) => a + b, 0);
  if (typeof node.text === 'string') {
    // Διπλανά όμοια σύμβολα (π.χ. 2.048) είναι ένα κομμάτι, που κρατά το πλάτος του πρώτου μόνο.
    const [first, ...rest] = node.text;
    width = first === undefined ? 0 : node.width + node.italic;
    for (const c of rest) width += /[.,:;!∣]/.test(c) ? 0.28 : node.width;
  }
  const sizing = classes.join(' ').match(/reset-size(\d+) size(\d+)/);
  if (sizing) width *= SIZES[sizing[2] - 1] / SIZES[sizing[1] - 1];
  // Ο δείκτης της ρίζας μπαίνει μέσα στο σύμβολό της.
  if (has('katex-root')) width -= 0.28;
  const { marginLeft, marginRight, paddingLeft, minWidth, width: own } = node.style ?? {};
  return Math.max(width + em(paddingLeft), em(own), em(minWidth)) + em(marginLeft) + em(marginRight);
};

/**
 * Το πλάτος του τύπου σε em (1em = το μέγεθος των γραμμάτων του), χωρίς browser.
 * @param {string} tex
 */
export const formulaWidth = (tex, displayMode = false) =>
  measure(katex.__renderToDomTree(tex, { displayMode, output: 'html' }));
