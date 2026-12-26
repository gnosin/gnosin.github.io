// Τύποι μέσα στο κείμενο: $…$ στη γραμμή και $$…$$ σε δική τους γραμμή.
// Μετατρέπονται σε HTML την ώρα του build, οπότε ο αναγνώστης δεν κατεβάζει JavaScript γι' αυτούς.
import { formulaWidth, renderFormula } from './formula.mjs';

/** Ως αυτό το πλάτος (em) ένας τύπος μέσα στο κείμενο δεν σπάει σε δύο γραμμές. */
const SHORT = 9;

/**
 * @param {string} tag
 * @param {string} className
 * @param {string} html
 * @param {string} sourceFormat
 * @returns {any}
 */
const element = (tag, className, html, sourceFormat) => {
  if (sourceFormat !== 'mdx') return { type: 'html', value: `<${tag} class="${className}">${html}</${tag}>` };
  // Στα .mdx το έτοιμο HTML περνά με set:html· αλλιώς θα ξαναδιαβαζόταν ως Markdown και θα χαλούσε.
  return {
    type: tag === 'div' ? 'mdxJsxFlowElement' : 'mdxJsxTextElement',
    name: tag,
    attributes: [
      { type: 'mdxJsxAttribute', name: 'class', value: className },
      { type: 'mdxJsxAttribute', name: 'set:html', value: html },
    ],
    children: [],
  };
};

/**
 * Κόβει από το διπλανό κείμενο τη στίξη που ακουμπά στον τύπο, για να μπει μαζί του.
 * Αλλιώς ο browser μπορεί να αφήσει μια τελεία μόνη της στην αρχή της επόμενης γραμμής.
 * @param {any} ctx
 * @param {any} node
 * @param {-1 | 1} side
 */
const touching = (ctx, node, side) => {
  const parent = ctx.parent(node);
  const text = parent?.children[ctx.indexOf(node) + side];
  if (text?.type !== 'text') return '';
  // Ένα κείμενο ανάμεσα σε δύο τύπους μπορεί να κοπεί και από τις δύο πλευρές· κρατάμε τι έχει μείνει.
  const left = (ctx.data.mathText ??= new Map());
  const value = left.get(text) ?? text.value;
  const found = value.match(side > 0 ? /^[.,;:!?)\]»·…]+/ : /[(\[«]+$/)?.[0] ?? '';
  if (!found) return '';
  const rest = side > 0 ? value.slice(found.length) : value.slice(0, -found.length);
  left.set(text, rest);
  ctx.setProperty(text, 'value', rest);
  return found;
};

/** @satisfies {NonNullable<import('@astrojs/markdown-satteri').SatteriProcessorOptions['mdastPlugins']>[number]} */
export const mathPlugin = {
  name: 'gnosin-math',
  math: (node, ctx) => element('div', 'gn-math-block', renderFormula(node.value, { displayMode: true }), ctx.sourceFormat),
  inlineMath: (node, ctx) => {
    const html = renderFormula(node.value);
    if (formulaWidth(node.value) > SHORT) return element('span', 'gn-math', html, ctx.sourceFormat);
    const [before, after] = [touching(ctx, node, -1), touching(ctx, node, 1)];
    return element('span', 'gn-math is-short', before + html + after, ctx.sourceFormat);
  },
};
