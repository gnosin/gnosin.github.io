// Η ταχύτητα μιας στιγμής. Κεφάλαιο: η παράγωγος.
import { formatNumber, round } from '../lib/plot.ts';
import type { Point } from '../lib/picture.ts';
import { arrow, art, at, fade, fixed, formula, ink, line, math, over, plane, say, text } from '../lib/stage.ts';
import { defineVideo, part, progress } from '../lib/video.ts';

const title = { en: 'The derivative: speed at one instant', el: 'Η παράγωγος: η ταχύτητα μιας στιγμής' };
const words = {
  time: { en: 'time', el: 'χρόνος' },
  distance: { en: 'distance', el: 'απόσταση' },
  speed: { en: 'speed', el: 'ταχύτητα' },
  average: { en: 'average speed', el: 'μέση ταχύτητα' },
  noValue: { en: 'no value', el: 'δεν έχει τιμή' },
  speedAt: { en: 'speed at', el: 'ταχύτητα τη στιγμή' },
  slope: { en: 'slope', el: 'κλίση' },
  secant: { en: 'secant', el: 'τέμνουσα' },
  tangent: { en: 'tangent', el: 'εφαπτομένη' },
  down: { en: 'goes down', el: 'κατεβαίνει' },
  flat: { en: 'horizontal', el: 'οριζόντια' },
  ball: { en: 'the speed of the ball', el: 'η ταχύτητα της μπάλας' },
  right: { en: 'slope from the right', el: 'κλίση από δεξιά' },
  left: { en: 'slope from the left', el: 'κλίση από αριστερά' },
  corner: { en: 'no derivative at', el: 'δεν υπάρχει παράγωγος στο' },
  ofSecant: { en: 'slope of a secant', el: 'κλίση μιας τέμνουσας' },
  ofTangent: { en: 'slope of the tangent', el: 'κλίση της εφαπτομένης' },
  instant: { en: 'speed at one instant', el: 'ταχύτητα μιας στιγμής' },
  derivative: { en: 'derivative', el: 'παράγωγος' },
  name: { en: 'Gnosin', el: 'Γνῶσιν' },
  chapter: { en: 'Calculus I: The derivative', el: 'Απειροστικός Λογισμός Ι: Η παράγωγος' },
  credits: { en: 'Synthetic voice · CC BY-SA 4.0', el: 'Συνθετική φωνή · CC BY-SA 4.0' },
};
const derivativeOf = {
  en: `the derivative of ${math('f')} at ${math('a')}`,
  el: `η παράγωγος της ${math('f')} στο ${math('a')}`,
};

// ---------- Η μπάλα στην κατηφόρα ----------
/** Πόσα μέτρα έχει διανύσει η μπάλα σε t δευτερόλεπτα. */
const s = (t: number) => t * t;
/** Με αυτή την κλίση, περίπου 17 μοίρες, μια μπάλα που κυλά διανύει στ’ αλήθεια t² μέτρα: (5/7)·g·ημ θ = 2. */
const ANGLE = Math.asin((2 * 7) / (5 * 9.81));
const [COS, SIN] = [Math.cos(ANGLE), Math.sin(ANGLE)];

/** Μια κατηφόρα που αρχίζει στο σημείο (x, y), με `metre` pixel το μέτρο, και μια μπάλα με ακτίνα r. */
function hill(x: number, y: number, metre: number, r: number, bottom: number) {
  /** Το σημείο που απέχει `down` μέτρα από την αρχή και `up` pixel από το έδαφος. */
  const on = (down: number, up = 0): Point => [x + down * metre * COS + up * SIN, y + down * metre * SIN - up * COS];
  const [start, end] = [on(-0.3), on(4.4)];
  const half = (side: number) => `M0 0L0 ${side * r}A${r} ${r} 0 0 1 ${-side * r} 0Z`;
  return {
    on,
    ground: `<path class="ground" d="M${at(start)}L${at(end)}V${bottom}H${round(start[0])}Z"/>${line(start, end)}${[0, 1, 2, 3, 4].map((m) => line(on(m), on(m, -r / 3), 'thin')).join('')}`,
    ball: (down: number, kind = '') =>
      `<g class="ball ${kind}" transform="translate(${at(on(down, r))}) rotate(${round(((down * metre) / r) * (180 / Math.PI))})"><circle r="${r}"/><path d="${half(1)}${half(-1)}"/></g>`,
  };
}
const R = 30;
const is = '&thinsp;=&thinsp;';
const [big, small] = [hill(80, 200, 287, R, 720), hill(856, 126, 82, 14, 248)];
/** Οι αριθμοί των μέτρων κάτω από την κατηφόρα. Το `lit` λέει ποιοι ξεχωρίζουν. */
const metres = (lit: Record<number, number> = {}) =>
  [0, 1, 2, 3, 4].flatMap((m) => [
    text(...big.on(m, -34), `${m} m`, { size: 26, align: 'center', color: 'muted', show: 1 - (lit[m] ?? 0) }),
    text(...big.on(m, -34), `${m} m`, { size: 30, align: 'center', color: 'copper', bold: true, show: lit[m] ?? 0 }),
  ]);
/** Μια γραμμή με όνομα, αριθμό και μονάδα. */
const reading = (x: number, y: number, name: string, value: string, unit: string, show = 1, color: 'ink' | 'copper' | 'blue' = 'ink') => [
  text(x, y, name, { align: 'right', color: 'muted', show }),
  text(x + 138, y, value, { align: 'right', size: 36, color, bold: color !== 'ink', show }),
  text(x + 150, y, unit, { color: 'muted', show }),
];

/** Οι μετρήσεις του πίνακα: διάστημα, απόσταση, μέση ταχύτητα. */
const table = [1, 0.5, 0.1, 0.01].map((h) => [h, s(1 + h) - s(1), (s(1 + h) - s(1)) / h]);
const columns = [708, 884, 1104];

// ---------- Τα γραφήματα ----------
const motion = plane({ left: 64, top: 84, width: 720, height: 564, x: [-0.3, 2.35], y: [-0.6, 4.6], xTicks: [1, 2], yTicks: [1, 2, 3, 4] });
const general = plane({ left: 64, top: 100, width: 620, height: 530, x: [-1.3, 5.2], y: [-0.8, 5.2] });
const parabola = plane({ left: 64, top: 84, width: 580, height: 564, x: [-2.3, 2.3], y: [-1.3, 4.6], xTicks: [-1, 1] });
const corner = plane({ left: 64, top: 100, width: 640, x: [-2.2, 2.2], y: [-1.1, 2.4], xTicks: [-1, 1] });
const [before, after] = [64, 676].map((left) => plane({ left, top: 92, width: 540, height: 390, x: [-0.35, 2.4], y: [-0.7, 4.7] }));

/** Μια καμπύλη που δεν είναι παραβολή, για τον γενικό ορισμό, και η παράγωγός της. */
const f = (x: number) => 2.4 + 1.3 * Math.sin(0.95 * x - 1.9) + 0.22 * x;
const slopeOf = (x: number) => 1.3 * 0.95 * Math.cos(0.95 * x - 1.9) + 0.22;
const A = 0.75;

export default defineVideo({
  chapter: 'mathematics/calculus-1/derivative',
  title,
  about: {
    en: 'How fast is a ball moving at exactly one second? From average speed to the tangent of a curve and the definition of the derivative.',
    el: 'Πόσο γρήγορα κινείται μια μπάλα σε μία μόνο στιγμή; Από τη μέση ταχύτητα στην εφαπτομένη μιας καμπύλης και στον ορισμό της παραγώγου.',
  },
  parts: [
    part({
      title: { en: 'The question', el: 'Το ερώτημα' },
      values: { title: 1, t: 0, one: 0, four: 0, law: 0, ask: 0, ratio: 0, top: 0, bottom: 0, none: 0 },
      lines: [
        {
          en: 'A ball | starts rolling down a slope.',
          el: 'Μια μπάλα | αρχίζει να κυλά σε μια κατηφόρα.',
          to: [{}, { t: 2, over: 2, steady: true }],
        },
        {
          en: 'After one second | it has travelled one metre.',
          el: 'Σε ένα δευτερόλεπτο | έχει διανύσει ένα μέτρο.',
          to: [{ t: 1, title: 0, over: 0.8 }, { one: 1 }],
        },
        {
          en: 'After two seconds, | four metres.',
          el: 'Σε δύο δευτερόλεπτα, | τέσσερα μέτρα.',
          to: [{ t: 2, over: 1, steady: true }, { four: 1 }],
        },
        {
          en: 'The distance | is the square of the time.',
          el: 'Η απόσταση | είναι το τετράγωνο του χρόνου.',
          to: [{}, { law: 1 }],
          wait: 0.8,
        },
        {
          en: 'How fast is it moving | exactly one second after the start?',
          el: 'Πόσο γρήγορα κινείται | ακριβώς ένα δευτερόλεπτο μετά την αρχή;',
          to: [{ four: 0 }, { t: 1, ask: 1, over: 0.8 }],
          wait: 1,
        },
        {
          en: 'Speed is distance divided by time. But at a single instant the ball covers | no distance, and | no time passes.',
          el: 'Ταχύτητα είναι η απόσταση διά τον χρόνο. Σε μία μόνο στιγμή όμως η μπάλα δεν διανύει | καμία απόσταση, και δεν περνά | καθόλου χρόνος.',
          to: [{ ratio: 1 }, { top: 1 }, { bottom: 1 }],
        },
        {
          en: 'That gives zero over zero, | which has no value.',
          el: 'Βγαίνει μηδέν διά μηδέν. | Αυτό δεν έχει τιμή.',
          to: [{}, { none: 1 }],
          wait: 0.9,
        },
      ],
      draw: ({ title: name, t, one, four, law, ask, ratio, top, bottom, none }, lang) => {
        const w = say(words, lang);
        const [first, second] = title[lang].split(': ');
        const gap = (along: number): Point => {
          const [x, y] = big.on(s(t), R);
          return [x + along * COS, y + along * SIN];
        };
        return [
          art(
            big.ground,
            // Πού ήταν η μπάλα κάθε μισό δευτερόλεπτο.
            ...[0, 0.5, 1, 1.5].map((past) => past < t && big.ball(s(past), 'past')),
            big.ball(s(t)),
            arrow(gap(R + 14), gap(R + 150), 'copper', ask),
          ),
          text(...gap(R + 182), '?', { size: 56, color: 'copper', bold: true, align: 'center', show: ask }),
          ...metres({ 1: one, 4: four }),
          text(80, 560, `<span class="name">${first}</span>`, { size: 76, show: name }),
          text(80, 628, `<span class="name">${second}</span>`, { size: 44, color: 'muted', show: name }),
          ...reading(1010, 118, `${w.time} ${math('t')}`, fixed(t, lang), 's'),
          ...reading(1010, 170, `${w.distance} ${math('s(t)')}`, fixed(s(t), lang), 'm'),
          formula(1190, 262, 's(t)=t^2', { size: 58, align: 'right', show: law }),
          text(80, 584, `${w.speed} ${is} ${over(w.distance, w.time)} ${fade(top, `${is} ${over('0', fade(bottom, '0'))}`, none > 0.5 ? 'copper' : 'ink')}`, { size: 42, show: ratio }),
          text(lang === 'el' ? 720 : 610, 584, w.noValue, { size: 42, color: 'copper', bold: true, show: none }),
        ];
      },
    }),

    part({
      title: { en: 'A short interval', el: 'Ένα μικρό διάστημα' },
      values: { h: 0, name: 0, cell: 0, ask: 0, two: 0 },
      lines: [
        {
          en: 'So let’s measure over | a short time instead. | We call it [h](aitch).',
          el: 'Ας μετρήσουμε λοιπόν | σε ένα μικρό διάστημα. | Θα το λέμε [h](eitch).',
          to: [{}, { h: 0.6, over: 1 }, { name: 1 }],
        },
        {
          en: 'If [h](aitch) is one second, | the ball covers three metres. | Its average speed is three metres per second.',
          el: 'Αν το [h](eitch) είναι ένα δευτερόλεπτο, | η μπάλα διανύει τρία μέτρα. | Η μέση ταχύτητά της είναι τρία μέτρα το δευτερόλεπτο.',
          to: [{ h: 1, cell: 1 }, { cell: 2 }, { cell: 3 }],
        },
        {
          en: 'If it is half a second, | the average speed is [2.5](two point five).',
          el: 'Αν είναι μισό δευτερόλεπτο, | η μέση ταχύτητα είναι [2,5](δύο κόμμα πέντε).',
          to: [{ h: 0.5, cell: 4 }, { cell: 6, over: 1.2 }],
        },
        {
          en: 'A tenth of a second | gives [2.1](two point one).',
          el: 'Ένα δέκατο του δευτερολέπτου | δίνει [2,1](δύο κόμμα ένα).',
          to: [{ h: 0.1, cell: 7 }, { cell: 9, over: 0.8 }],
        },
        {
          en: 'A hundredth | gives [2.01](two point zero one).',
          el: 'Ένα εκατοστό | δίνει [2,01](δύο κόμμα μηδέν ένα).',
          to: [{ h: 0.01, cell: 10 }, { cell: 12, over: 0.8 }],
        },
        {
          en: 'Which number are the average speeds approaching? | Take a guess.',
          el: 'Ποιον αριθμό πλησιάζουν οι μέσες ταχύτητες; | Μάντεψε.',
          to: [{ ask: 1 }],
          wait: 3,
        },
        {
          en: 'It looks like two. Let’s see why.',
          el: 'Μοιάζει να είναι το δύο. Ας δούμε γιατί.',
          to: [{ two: 1 }],
        },
      ],
      draw: ({ h, name, cell, ask, two }, lang) => {
        const w = say(words, lang);
        const [a, b] = [s(1), s(1 + h)];
        const [near, far] = [big.on(a, 92), big.on(b, 92)];
        const apart = cell > 0 ? 1 : progress(h, 0, 0.3);
        const shown = (row: number, column: number) => progress(cell, row * 3 + column, row * 3 + column + 1);
        return [
          art(
            big.ground,
            big.ball(a, 'first'),
            big.ball(b),
            line(big.on(a, -72), big.on(b, -72), 'copper', apart),
            line(big.on(a, -62), big.on(a, -82), 'copper', apart),
            line(big.on(b, -62), big.on(b, -82), 'copper', apart),
            line([660, 138], [1216, 138], 'thin muted', shown(0, 0)),
            arrow([columns[2], 318], [columns[2], 344], 'thin muted', ask),
          ),
          ...metres(),
          formula(near[0] - 4, near[1], 't=1', { size: 34, align: 'right' }),
          // Στο τέλος της κατηφόρας η ετικέτα μένει μέσα στην εικόνα.
          formula(Math.min(far[0] + 4, 1062), far[1], 't=1+h', { size: 34, color: 'copper', show: name }),
          text(...big.on((a + b) / 2, -106), `${fixed(b - a, lang, h < 0.05 ? 4 : 2)} m`, { color: 'copper', bold: true, align: 'center', show: apart }),
          ...[`${math('h')} (s)`, `${w.distance} (m)`, `${w.average} (m/s)`].map((head, column) =>
            text(columns[column], 112, head, { size: 26, color: 'muted', align: 'center', show: shown(0, 0) })),
          ...table.flatMap((row, i) =>
            row.map((value, column) => text(columns[column], 166 + 42 * i, formatNumber(value, lang), { size: 32, align: 'center', bold: column === 2, show: shown(i, column) }))),
          text(columns[2], 374, '?', { size: 48, color: 'copper', bold: true, align: 'center', show: ask * (1 - two) }),
          text(columns[2], 374, '2', { size: 48, color: 'blue', bold: true, align: 'center', show: two }),
        ];
      },
    }),

    part({
      title: { en: 'Why it is two', el: 'Γιατί είναι δύο' },
      values: { name: 0, top: 0, less: 0, by: 0, open: 0, strike: 0, rest: 0, nonzero: 0, sum: 0, count: 0, k: 0, limit: 0, when: 0, two: 0 },
      lines: [
        {
          en: 'From time one to time one plus [h](aitch), | the ball covers one plus [h](aitch), all squared, | minus one squared. | We divide by [h](aitch).',
          el: 'Από τη στιγμή ένα έως τη στιγμή ένα συν [h](eitch), | η μπάλα διανύει ένα συν [h](eitch), όλο στο τετράγωνο, | μείον ένα στο τετράγωνο. | Διαιρούμε με το [h](eitch).',
          to: [{ name: 1 }, { top: 1 }, { less: 1 }, { by: 1 }],
        },
        {
          en: 'We expand the square. | The ones cancel, | and two [h](aitch) plus [h](aitch) squared is left.',
          el: 'Αναπτύσσουμε το τετράγωνο. | Οι μονάδες φεύγουν, | και μένει δύο [h](eitch) συν [h](eitch) στο τετράγωνο.',
          to: [{ open: 1 }, { strike: 1 }, { rest: 1 }],
        },
        {
          en: '[h](Aitch) is not zero, so we can divide by it. | We get two plus [h](aitch).',
          el: 'Το [h](eitch) δεν είναι μηδέν, άρα μπορούμε να διαιρέσουμε με αυτό. | Βγαίνει δύο συν [h](eitch).',
          to: [{ nonzero: 1 }, { sum: 1 }],
        },
        {
          en: 'As [h](aitch) gets | closer to zero, two plus [h](aitch) gets | closer to two.',
          el: 'Όσο το [h](eitch) | πλησιάζει το μηδέν, το δύο συν [h](eitch) | πλησιάζει το δύο.',
          to: [{ count: 1 }, { k: -3, over: 3.5, steady: true }, { limit: 1 }],
        },
        {
          en: 'So we say that one second after the start, | the ball is moving at exactly | two metres per second.',
          el: 'Λέμε λοιπόν ότι ένα δευτερόλεπτο μετά την αρχή, | η μπάλα κινείται με ακριβώς | δύο μέτρα το δευτερόλεπτο.',
          to: [{ when: 1 }, {}, { two: 1 }],
          wait: 1.2,
        },
      ],
      draw: ({ name, top, less, by, open, strike, rest, nonzero, sum, count, k, limit, when, two }, lang) => {
        const w = say(words, lang);
        const h = 10 ** k;
        const one = `\\textcolor{#c45c26${Math.round(strike * 255).toString(16).padStart(2, '0')}}{\\cancel{${ink('1', 1 - 0.5 * strike)}}}`;
        const x = 400;
        return [
          text(x - 14, 160, w.average, { size: 34, align: 'right', show: name }),
          formula(x, 160, `=${ink(`\\frac{${ink('(1+h)^2', top)}${ink('-1^2', less)}}{h}`, by)}`, { size: 38, show: name }),
          formula(x, 280, `=\\frac{${one}+2h+h^2-${one}}{h}`, { size: 38, show: open }),
          formula(x, 400, '=\\frac{2h+h^2}{h}', { size: 38, show: rest }),
          formula(x + 226, 400, 'h\\neq 0', { size: 32, color: 'muted', show: nonzero }),
          formula(x, 502, '=2+h', { size: 38, show: sum }),
          formula(x, 578, '\\to 2', { size: 38, color: 'blue', show: limit }),
          art(small.ground, small.ball(s(1), 'first'), small.ball(s(1 + h))),
          formula(...small.on(1, 52), 't=1', { size: 26, align: 'center' }),
          formula(Math.min(small.on(s(1 + h), 52)[0], 1168), small.on(s(1 + h), 52)[1], 't=1+h', { size: 26, color: 'copper', align: 'center', show: progress(h, 0.35, 0.7) }),
          formula(1020, 338, 'h=', { size: 38, align: 'right', show: count }),
          text(1034, 338, fixed(h, lang, 3), { size: 42, show: count }),
          formula(1020, 398, '2+h=', { size: 38, align: 'right', show: count }),
          text(1034, 398, fixed(2 + h, lang, 3), { size: 42, color: 'copper', bold: true, show: count }),
          text(1017, 494, `${w.speedAt} ${math('t=1')}`, { size: 32, color: 'muted', align: 'center', show: when }),
          text(1017, 568, '2 m/s', { size: 92, color: 'blue', bold: true, align: 'center', show: two }),
        ];
      },
    }),

    part({
      title: { en: 'On a graph', el: 'Σε ένα γράφημα' },
      values: { t: 0, curve: 0, time: 0, up: 0, a: 0, b: 0, pair: 0, secant: 0, legs: 0, average: 0, k: 0, tangent: 0, two: 0, left: 0, n: 0 },
      lines: [
        {
          en: 'Here is the same ball on a graph. | Time runs to the right, | and distance goes up.',
          el: 'Δες τώρα την ίδια μπάλα σε ένα γράφημα. | Ο χρόνος πάει προς τα δεξιά, | και η απόσταση προς τα πάνω.',
          to: [{ t: 2, curve: 2, over: 2, steady: true }, { time: 1 }, { up: 1, time: 0 }],
        },
        {
          en: 'Take the point at one second, | and a second point a little later. | The line through them is called a secant.',
          el: 'Πάρε το σημείο στο ένα δευτερόλεπτο, | και ένα δεύτερο λίγο αργότερα. | Η ευθεία που περνά και από τα δύο λέγεται τέμνουσα.',
          to: [{ a: 1, t: 1, up: 0 }, { pair: 1, b: 1, over: 1 }, { secant: 1 }],
        },
        {
          en: 'Its slope is distance divided by time. | That is exactly the average speed.',
          el: 'Η κλίση της είναι η απόσταση διά τον χρόνο. | Είναι ακριβώς η μέση ταχύτητα.',
          to: [{ legs: 1 }, { average: 1 }],
          wait: 0.8,
        },
        {
          en: 'Now watch the line | as [h](aitch) gets smaller.',
          el: 'Κοίτα τώρα την ευθεία, | όσο το [h](eitch) μικραίνει.',
          to: [{}, { k: -2, over: 6.5, steady: true }],
        },
        {
          en: 'It turns, and settles on one line: | the tangent. | Its slope is two.',
          el: 'Στρέφεται, και καταλήγει σε μία ευθεία: | την εφαπτομένη. | Η κλίση της είναι δύο.',
          to: [{}, { tangent: 1, pair: 0 }, { two: 1 }],
          wait: 0.8,
        },
        {
          en: 'If the second point comes from the other side, | the line settles in the same place.',
          el: 'Κι αν το δεύτερο σημείο έρθει από την άλλη πλευρά, | η ευθεία καταλήγει στην ίδια θέση.',
          to: [{ left: 1 }, { n: -2, over: 4.5, steady: true }],
          wait: 1,
        },
      ],
      draw: ({ t, curve, time, up, a, b, pair, secant, legs, average, k, tangent, two, left, n }, lang) => {
        const w = say(words, lang);
        // Το δεύτερο σημείο: πρώτα από δεξιά και στο τέλος από αριστερά.
        const h = left > 0 ? -(10 ** n) : b * 10 ** k;
        const show = left > 0 ? left : pair;
        const [end, top] = [motion.at(2.35, 0), motion.at(0, 4.6)];
        const axis = (x: number, y: number, name: string, lit: number, align: 'left' | 'right') => [
          text(x, y, name, { size: 28, color: 'muted', align, show: 1 - lit }),
          text(x, y, name, { size: 28, color: 'copper', bold: true, align, show: lit }),
        ];
        return [
          motion.draw(lang, { curves: [{ f: s, on: [0, curve] }] }),
          ...axis(end[0], end[1] + 64, `${w.time} (s)`, time, 'right'),
          ...axis(top[0] + 14, top[1] + 6, `${w.distance} (m)`, up, 'left'),
          motion.layer(lang, tangent, { lines: [{ through: [1, 1], slope: 2, color: 'blue' }] }),
          h !== 0 && motion.layer(lang, show * secant, { lines: [{ through: [1, 1], slope: 2 + h }] }),
          motion.layer(lang, show * legs, {
            lines: [
              { from: [1, 1], to: [1 + h, 1], color: 'muted', dashed: true },
              { from: [1 + h, 1], to: [1 + h, s(1 + h)], color: 'muted', dashed: true },
            ],
          }),
          motion.layer(lang, show, { points: [{ at: [1 + h, s(1 + h)], color: 'copper' }] }),
          motion.layer(lang, a, { points: [{ at: [1, 1] }] }),
          text(...motion.at(1.56, 3.05), w.secant, { color: 'copper', bold: true, align: 'right', show: pair * secant * progress(h, 0.5, 0.9) }),
          text(...motion.at(1.72, 2.08), w.tangent, { color: 'blue', bold: true, show: tangent }),
          text(...motion.at(1 + h / 2, 0.72), w.time, { size: 26, color: 'muted', align: 'center', show: pair * legs * progress(h, 0.35, 0.6) }),
          text(...motion.at(1.03 + h, 1 + h * 0.8), w.distance, { size: 26, color: 'muted', show: pair * legs * progress(h, 0.35, 0.6) }),

          art(small.ground, a > 0 && small.ball(s(1), 'first'), small.ball(show > 0 ? s(1 + h) : s(t))),
          ...reading(1000, 326, w.distance, fixed(s(1 + h) - s(1), lang, 4), 'm', legs),
          ...reading(1000, 376, `${w.time} ${math('h')}`, fixed(h, lang), 's', legs),
          art(line([860, 408], [1210, 408], 'thin muted', legs)),
          ...reading(1000, 444, w.slope, fixed(2 + h, lang), '', legs, 'copper'),
          text(1150, 444, 'm/s', { color: 'muted', show: average }),
          text(1210, 492, `= ${w.average}`, { color: 'copper', align: 'right', show: average * (1 - tangent) }),
          text(1108, 562, w.ofTangent, { color: 'blue', align: 'right', show: two }),
          text(1138, 562, '2', { size: 36, color: 'blue', bold: true, align: 'right', show: two }),
          text(1150, 562, 'm/s', { color: 'muted', show: two }),
        ];
      },
    }),

    part({
      title: { en: 'The definition', el: 'Ο ορισμός' },
      values: { curve: 0, a: 0, b: 0, rise: 0, run: 0, lim: 0, k: 0, tangent: 0, prime: 0 },
      lines: [
        {
          en: 'We can do this for any function [f](eff), | at any point [a](ay).',
          el: 'Το ίδιο κάνουμε για κάθε συνάρτηση [f](εφ), | σε κάθε σημείο [a](άλφα).',
          to: [{ curve: 1, over: 1.4 }, { a: 1 }],
        },
        {
          en: 'We take the change in [f](eff), | divide it by the step [h](aitch), | and let [h](aitch) | approach zero.',
          el: 'Παίρνουμε τη μεταβολή της [f](εφ), | τη διαιρούμε με το βήμα [h](eitch), | και αφήνουμε το [h](eitch) | να πλησιάσει το μηδέν.',
          to: [{ b: 1, rise: 1, over: 1 }, { run: 1 }, { lim: 1 }, { k: -2.3, over: 3.5, steady: true }],
        },
        {
          en: 'If the result is one real number, | we call it the derivative of [f](eff) at [a](ay).',
          el: 'Αν βγει ένας πραγματικός αριθμός, | τον λέμε παράγωγο της [f](εφ) στο [a](άλφα).',
          to: [{ tangent: 1 }, { prime: 1 }],
          wait: 1.6,
        },
      ],
      draw: ({ curve, a, b, rise, run, lim, k, tangent, prime }, lang) => {
        const h = 2.2 * b * 10 ** k;
        const [low, high] = [f(A), f(A + h)];
        return [
          general.draw(lang, { curves: [{ f, on: [0.15, 0.15 + 5.05 * curve] }] }),
          general.layer(lang, tangent, { lines: [{ through: [A, low], slope: slopeOf(A), color: 'blue' }] }),
          h > 0 && general.layer(lang, run * (1 - tangent), { lines: [{ through: [A, low], slope: (high - low) / h }] }),
          general.layer(lang, rise * (1 - tangent), {
            lines: [{ from: [A + h, low], to: [A + h, high], color: 'copper' }, { from: [A, low], to: [A + h, low], color: 'muted', dashed: true }],
            points: [{ at: [A + h, high], color: 'copper' }],
          }),
          // Τα γράμματα του δεύτερου σημείου φεύγουν πριν πέσουν πάνω στα γράμματα του πρώτου.
          general.layer(lang, rise * progress(h, 0.6, 1), {
            lines: [run > 0.5 && { from: [A, low], to: [A + h, low], label: 'h', place: 's', color: 'muted', dashed: true }],
            points: [{ at: [A + h, high], x: 'a+h', y: 'f(a+h)', color: 'copper' }],
          }),
          general.layer(lang, a, { points: [{ at: [A, low], x: 'a', y: 'f(a)' }] }),
          formula(966, 300, `${ink("f'(a)=", prime, 'blue')}${ink('\\lim_{h\\to 0}', lim, 'blue')}${ink(`\\frac{${ink('f(a+h)-f(a)', rise)}}{h}`, run)}`, { align: 'center' }),
          text(966, 410, derivativeOf[lang], { size: 34, color: 'blue', align: 'center', show: prime }),
        ];
      },
    }),

    part({
      title: { en: 'Every point has its own slope', el: 'Κάθε σημείο έχει τη δική του κλίση' },
      values: { a: 1.6, rule: 0, first: 0, down: 0, second: 0, flat: 0, third: 0, ball: 0 },
      lines: [
        {
          en: 'For [x²](ex squared), | the derivative at [a](ay) | is [2a](two ay).',
          el: 'Για τη συνάρτηση [x²](χι στο τετράγωνο), | η παράγωγος στο [a](άλφα) | είναι [2a](δύο άλφα).',
          to: [{}, { a: -1.6, over: 3, steady: true }, { rule: 1 }],
        },
        {
          en: 'So every point has its own slope. | At minus one it is minus two, | and the curve goes down.',
          el: 'Κάθε σημείο έχει λοιπόν τη δική του κλίση. | Στο μείον ένα είναι μείον δύο, | και η καμπύλη κατεβαίνει.',
          to: [{}, { a: -1, first: 1 }, { down: 1 }],
        },
        {
          en: 'At zero it is zero, | and the tangent is horizontal.',
          el: 'Στο μηδέν είναι μηδέν, | και η εφαπτομένη είναι οριζόντια.',
          to: [{ a: 0, second: 1, over: 1 }, { flat: 1 }],
        },
        {
          en: 'And at one it is two, | the speed of our ball.',
          el: 'Και στο ένα είναι δύο, | όσο η ταχύτητα της μπάλας μας.',
          to: [{ a: 1, third: 1, over: 1 }, { ball: 1 }],
          wait: 1.2,
        },
      ],
      draw: ({ a, rule, first, down, second, flat, third, ball }, lang) => {
        const w = say(words, lang);
        const row = (y: number, value: string, show: number, note: string, seen: number) => [
          formula(700, y, value, { color: 'blue', show }),
          text(944, y, note, { size: 28, color: 'muted', show: seen }),
        ];
        return [
          parabola.draw(lang, {
            curves: [{ f: s }],
            lines: [{ through: [a, s(a)], slope: 2 * a, color: 'blue' }],
            points: [{ at: [a, s(a)], x: 'a' }],
          }),
          formula(700, 160, 'f(x)=x^2', { size: 42 }),
          formula(700, 232, "f'(a)=2a", { size: 42, color: 'blue', show: rule }),
          ...row(356, "f'(-1)=-2", first, w.down, down),
          ...row(426, "f'(0)=0", second, w.flat, flat),
          ...row(496, "f'(1)=2", third, w.ball, ball),
        ];
      },
    }),

    part({
      title: { en: 'A corner', el: 'Μια γωνία' },
      values: { curve: 0, a: 0, right: 0, p: 1.7, one: 0, left: 0, q: 1.7, minus: 0, differ: 0, none: 0 },
      lines: [
        {
          en: 'At some points there is no derivative. | Look at the absolute value of [x](ex), | at zero.',
          el: 'Σε μερικά σημεία δεν υπάρχει παράγωγος. | Δες την απόλυτη τιμή του [x](χι), | στο μηδέν.',
          to: [{}, { curve: 1, over: 1.2 }, { a: 1 }],
        },
        {
          en: 'From the right, | the slope is | always one.',
          el: 'Από δεξιά, | η κλίση είναι | πάντα ένα.',
          to: [{ right: 1 }, { p: 0.15, over: 2, steady: true }, { one: 1 }],
        },
        {
          en: 'From the left, | it is | always minus one.',
          el: 'Από αριστερά, | είναι | πάντα μείον ένα.',
          to: [{ left: 1 }, { q: 0.15, over: 2, steady: true }, { minus: 1 }],
        },
        {
          en: 'The two sides never agree, | so there is no derivative at the corner.',
          el: 'Οι δύο πλευρές δεν συμφωνούν ποτέ, | άρα στη γωνία δεν υπάρχει παράγωγος.',
          to: [{ differ: 1 }, { none: 1 }],
          wait: 1.2,
        },
      ],
      draw: ({ curve, a, right, p, one, left, q, minus, differ, none }, lang) => {
        const w = say(words, lang);
        const side = (to: number, show: number) =>
          corner.layer(lang, show, { lines: [{ through: [0, 0], slope: Math.sign(to) }], points: [{ at: [to, Math.abs(to)], color: 'copper' }] });
        const row = (y: number, name: string, value: string, show: number) => [
          text(1080, y, name, { size: 34, color: 'muted', align: 'right', show }),
          formula(1104, y, value, { size: 42, color: 'copper', show }),
        ];
        return [
          corner.draw(lang, { curves: [{ f: Math.abs, on: [-2.2, -2.2 + 4.4 * curve] }] }),
          side(p, right),
          side(-q, left),
          corner.layer(lang, a, { points: [{ at: [0, 0] }] }),
          formula(760, 150, 'f(x)=|x|', { size: 42, show: curve }),
          ...row(262, w.right, '1', one),
          ...row(330, w.left, '-1', minus),
          formula(975, 430, '1\\neq -1', { size: 42, align: 'center', show: differ }),
          text(975, 510, `${w.corner} ${math('0')}`, { size: 34, color: 'copper', bold: true, align: 'center', show: none }),
        ];
      },
    }),

    part({
      title: { en: 'Summary', el: 'Με δυο λόγια' },
      values: { secant: 0, average: 0, tangent: 0, instant: 0, prime: 0, card: 0 },
      lines: [
        {
          en: 'To sum up: | the slope of a secant | is an average speed.',
          el: 'Με δυο λόγια: | η κλίση μιας τέμνουσας | είναι μέση ταχύτητα.',
          to: [{}, { secant: 1 }, { average: 1 }],
        },
        {
          en: 'The slope of the tangent | is the speed at one instant. | That is the derivative.',
          el: 'Η κλίση της εφαπτομένης | είναι η ταχύτητα μιας στιγμής. | Αυτή είναι η παράγωγος.',
          to: [{ tangent: 1 }, { instant: 1 }, { prime: 1 }],
          wait: 1.4,
        },
        {
          en: 'In the chapter you can drag the points yourself, and learn to find derivatives step by step.',
          el: 'Στο κεφάλαιο μπορείς να σύρεις εσύ τα σημεία, και να μάθεις να βρίσκεις παραγώγους βήμα βήμα.',
          to: [{ card: 1, over: 0.8 }],
        },
      ],
      draw: ({ secant, average, tangent, instant, prime, card }, lang) => {
        const w = say(words, lang);
        const curves = [{ f: s, on: [0, 2.4] as const }];
        return [
          before.draw(lang, { curves }, secant),
          before.layer(lang, secant, { lines: [{ through: [1, 1], slope: 3 }], points: [{ at: [1, 1] }, { at: [2, 4], color: 'copper' }] }),
          text(334, 530, w.ofSecant, { size: 34, color: 'copper', bold: true, align: 'center', show: secant }),
          text(334, 578, `= ${w.average}`, { size: 34, align: 'center', show: average }),
          after.draw(lang, { curves }, tangent),
          after.layer(lang, tangent, { lines: [{ through: [1, 1], slope: 2, color: 'blue' }], points: [{ at: [1, 1] }] }),
          text(946, 530, w.ofTangent, { size: 34, color: 'blue', bold: true, align: 'center', show: tangent }),
          text(946, 578, `= ${w.instant}`, { size: 34, align: 'center', show: instant }),
          text(946, 626, `= ${w.derivative}`, { size: 34, color: 'blue', bold: true, align: 'center', show: prime }),
          card > 0 && `<div class="card" style="opacity:${round(card)}">${[
            text(640, 260, `<span class="name">${w.name}</span>`, { size: 110, align: 'center' }),
            text(640, 360, 'gnosin.github.io', { size: 44, color: 'copper', bold: true, align: 'center' }),
            text(640, 420, w.chapter, { size: 32, color: 'muted', align: 'center' }),
            text(640, 610, w.credits, { size: 24, color: 'muted', align: 'center' }),
          ].join('')}</div>`,
        ];
      },
    }),
  ],
});
