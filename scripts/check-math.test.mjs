// Δοκιμές του ελέγχου των μαθηματικών: npm test
//
// Το πρώτο μέρος έχει τύπους όπως γράφονται στα κεφάλαια του Απειροστικού Ι. Αν ο έλεγχος βγάλει ψεύτικη
// ειδοποίηση ή αφήσει κάποιο λάθος να περάσει, πρόσθεσε εδώ τον τύπο και μετά διόρθωσε το judge.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkMath } from './check-math.mjs';
import { componentsOf, formulasOf, withoutCode, withoutTags } from './markup.mjs';

const R = String.raw;
const check = (text) => checkMath({ body: `## Section\n\n${text}\n` });
const said = ({ problems, open }) => [...problems.map((p) => `${p.sign} ${p.text}`), ...open.map((o) => `? ${o.text}`)].join('\n');

// ---------- Σωστοί τύποι: επιβεβαιώνονται όλοι, χωρίς καμία ειδοποίηση ----------
const RIGHT = {
  numbers: [
    R`$|-3|=3$`, R`$\sqrt{x^2}=|x|$`, R`$(x-2)(x+3)=x^2+x-6$`, R`$a^{x+y}=a^xa^y$ for $a>0$`, R`$\ln(xy)=\ln x+\ln y$`,
    R`$\ln x^2=2\ln|x|$`, R`$\log_2 8=3$`, R`$\sin^2x+\cos^2x=1$`, R`$\sin 2x=2\sin x\cos x$`, R`$\arcsin\frac12=\frac{\pi}{6}$`,
    R`$\cos\left(x+\frac{\pi}{2}\right)=-\sin x$`, R`$e^{\ln x}=x$ for $x>0$`, R`$\frac{x^2-1}{x-1}=x+1$`, R`$x^2-6x+5=(x-3)^2-4$`,
    R`$\sqrt2\approx 1.414$`, R`$\pi=3.14159\ldots$`, R`$0.999\ldots=1$`, R`$0.\overline{3}=\frac13$`, R`$2^{10}\approx 1000$`,
    R`Let $f(x)=2x+1$ and $g(x)=x^2$. Then $f(g(x))=2x^2+1$ and $g(f(x))=(2x+1)^2=4x^2+4x+1$.`,
    R`$|x|=x$ for $x\ge 0$ and $|x|=-x$ for $x<0$.`,
    R`Let $\sigma(x)=\frac{1}{1+e^{-x}}$. Then $\sigma(0)=0.5$, $\sigma(5)\approx 0.9933$ and $\sigma(-x)=1-\sigma(x)$.`,
  ],
  sequences: [
    R`Let $a_n=\frac{n}{n+1}$. Then $a_1=\frac12$, $a_{99}=0.99$ and $1-a_n=\frac{1}{n+1}$.`, R`$\lim_{n\to\infty}\frac{n}{n+1}=1$`,
    R`$\lim_{n\to\infty}\left(1+\frac1n\right)^n=e\approx 2.718$`, R`$\lim_{n\to\infty}\frac{3n^2+n}{2n^2-5}=\frac32$`, R`$\lim_{n\to\infty}\sqrt[n]{n}=1$`,
    R`$\lim_{n\to\infty}\left(\sqrt{n+1}-\sqrt n\right)=0$`, R`$\frac{1}{n}-\frac{1}{n+1}=\frac{1}{n(n+1)}$`,
    R`With $a_1=1$ we get $a_2=\sqrt{2+a_1}=\sqrt3\approx 1.732$.`,
  ],
  limits: [
    R`$\lim_{x\to 2}(3x-1)=5$`, R`$\lim_{x\to 0}\frac{\sin x}{x}=1$`, R`$\lim_{x\to 0^+}\frac1x=\infty$`, R`$\lim_{x\to 0^-}\frac{|x|}{x}=-1$`,
    R`$\lim_{x\to\infty}\frac{2x+1}{x}=2$`, R`$|(3x-1)-5|=|3x-6|=3|x-2|$`, R`$\lim_{x\to 3}\frac{x^2-9}{x-3}=\lim_{x\to 3}(x+3)=6$`,
    R`$\lim_{x\to 0}x\sin\frac1x=0$`, R`For $f(x)=x^2$ we have $|f(x)-4|=|x-2|\,|x+2|$.`, R`$\lim_{x\to a}x^2=a^2$`,
  ],
  continuity: [
    R`Let $f(x)=x^3-x-1$. Then $f(1)=-1<0$ and $f(2)=5>0$.`,
    R`$f(x)=\begin{cases}x^2,&x\le 1\\2-x,&x>1\end{cases}$ has $f(1)=1$ and $f(3)=-1$.`,
  ],
  derivatives: [
    R`$(x^2)'=2x$`, R`$(\sin x)'=\cos x$`, R`$(e^{3x})'=3e^{3x}$`, R`$\frac{d}{dx}\ln x=\frac1x$`, R`$(x^n)'=nx^{n-1}$`, R`$(\tan x)'=1+\tan^2x$`,
    R`$\frac{d}{dx}\left(x^2\sin x\right)=2x\sin x+x^2\cos x$`, R`$\left(\frac{x}{x+1}\right)'=\frac{1}{(x+1)^2}$`, R`$(\arctan x)'=\frac{1}{1+x^2}$`,
    R`Let $f(x)=\sqrt{1+x^2}$. Then $f'(x)=\frac{x}{\sqrt{1+x^2}}$.`, R`Let $f(x)=x^4$. Then $f''(x)=12x^2$ and $f'''(x)=24x$.`,
    R`For $y=x^3$ we get $\frac{dy}{dx}=3x^2$ and $y'=3x^2$.`, R`The derivative is $f'(x)=2x$, because $f(x)=x^2$.`,
    R`$f'(a)=\lim_{h\to 0}\frac{f(a+h)-f(a)}{h}$`, R`$\left(f(x)g(x)\right)'=f'(x)g(x)+f(x)g'(x)$`, R`$\frac{d}{dx}f(g(x))=f'(g(x))g'(x)$`,
    R`With $\eta=0.1$, $x_0=4$ and $f(x)=x^2$ we get $x_1=x_0-\eta f'(x_0)=3.2$.`,
  ],
  applications: [
    R`Let $f(x)=x^3-3x$. Then $f'(x)=3x^2-3=3(x-1)(x+1)$, $f''(x)=6x$, $f(1)=-2$ and $f(-1)=2$.`,
    R`The volume is $V(x)=x(12-2x)^2$, so $V'(x)=(12-2x)(12-6x)$ and $V(2)=128$.`,
    R`$\lim_{x\to 0}\frac{e^x-1}{x}=\lim_{x\to 0}\frac{e^x}{1}=1$`, R`$\lim_{x\to 0^+}x\ln x=0$`, R`$\lim_{x\to\infty}\frac{\ln x}{x}=0$`,
  ],
  integrals: [
    R`$\sum_{k=1}^{n}k^2=\frac{n(n+1)(2n+1)}{6}$`, R`$\int_0^1x^2\,dx=\frac13$`, R`$\int_a^bc\,dx=c(b-a)$`, R`$\int_1^{\infty}\frac{1}{x^2}\,dx=1$`,
    R`$\frac1n\sum_{k=1}^{n}\left(\frac kn\right)^2=\frac{(n+1)(2n+1)}{6n^2}$`, R`$\int_0^{\pi}\sin x\,dx=\left[-\cos x\right]_0^{\pi}=2$`,
    R`$\int_1^2\frac1x\,dx=\ln 2\approx 0.693$`, R`$\int x^2\,dx=\frac{x^3}{3}+C$`, R`$\int\frac1x\,dx=\ln|x|+C$`, R`$\frac{d}{dx}\int_0^x t^2\,dt=x^2$`,
    R`$\int x\cos x\,dx=x\sin x-\int\sin x\,dx=x\sin x+\cos x+C$`, R`$\frac{1}{x^2-1}=\frac12\left(\frac{1}{x-1}-\frac{1}{x+1}\right)$`,
    R`$\int_0^1xe^x\,dx=\left[xe^x\right]_0^1-\int_0^1e^x\,dx=1$`,
  ],
  series: [
    R`$\sum_{n=0}^{\infty}\left(\frac12\right)^n=2$`, R`$\sum_{n=0}^{\infty}x^n=\frac{1}{1-x}$ for $|x|<1$`, R`$\sum_{n=1}^{\infty}\frac{1}{n(n+1)}=1$`,
    R`$\sum_{n=1}^{\infty}\frac{1}{n^2}=\frac{\pi^2}{6}$`, R`$\sum_{n=1}^{\infty}\frac1n=\infty$`, R`$s_n=1-\frac{1}{n+1}$, so $s_9=0.9$.`,
    R`$e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}$`, R`$\sin x=\sum_{n=0}^{\infty}\frac{(-1)^nx^{2n+1}}{(2n+1)!}$`,
    R`Let $T_2(x)=1+x+\frac{x^2}{2}$. Then $T_2(0.1)=1.105$ and $e^{0.1}\approx 1.10517$.`,
  ],
};
for (const [topic, list] of Object.entries(RIGHT))
  test(`σωστοί τύποι: ${topic}`, () => {
    for (const text of list) {
      const result = check(text);
      assert.equal(said(result), '', text);
      assert.ok(result.verified > 0, `Δεν επιβεβαιώθηκε τίποτα: ${text}`);
    }
  });

// ---------- Λάθη: πιάνονται όλα ----------
const WRONG = [
  R`$|-3|=-3$`, R`$(x-2)(x+3)=x^2-x-6$`, R`$(a+b)^2=a^2+b^2$`, R`$\ln(x+y)=\ln x+\ln y$`, R`$\log_2 8=4$`, R`$\sin 2x=2\sin x$`, R`$\sqrt{x^2}=x$`,
  R`$\sqrt2\approx 1.424$`, R`$\pi=3.14259\ldots$`, R`$\pi=3.14$`, R`$\frac13=0.33$`, R`Let $a_n=\frac{n}{n+1}$. Then $a_{99}=0.98$.`,
  R`Let $a_n=\frac{n}{n+1}$. Then $1-a_n=\frac{1}{n}$.`, R`$\lim_{n\to\infty}\frac{3n^2+n}{2n^2-5}=3$`, R`$\lim_{x\to 0}\frac{\sin x}{x}=0$`,
  R`$\lim_{x\to 0^-}\frac1x=\infty$`, R`$|(3x-1)-5|=|3x-6|=2|x-3|$`, R`Let $f(x)=x^3-x-1$. Then $f(2)=6$.`, R`Let $f(x)=x^3-x-1$. Then $f(1)=-1>0$.`,
  R`$(x^2)'=x$`, R`$(\cos x)'=\sin x$`, R`$(e^{3x})'=e^{3x}$`, R`$(x^n)'=nx^{n+1}$`, R`$\frac{d}{dx}\left(x^2\sin x\right)=2x\cos x$`,
  R`Let $f(x)=\sqrt{1+x^2}$. Then $f'(x)=\frac{1}{2\sqrt{1+x^2}}$.`, R`For $y=x^3$ we get $\frac{dy}{dx}=3x$.`,
  R`Let $f(x)=x^3-3x$. Then $f'(x)=3x^2-3=3(x-1)^2$.`, R`$\sum_{k=1}^{n}k=\frac{n(n-1)}{2}$`, R`$\int_0^1x^2\,dx=\frac12$`,
  R`$\int_0^{\pi}\sin x\,dx=\left[\cos x\right]_0^{\pi}=2$`, R`$\int x^2\,dx=\frac{x^3}{2}+C$`, R`$\int_1^2\frac1x\,dx=\ln 2\approx 0.683$`,
  R`$\int x\cos x\,dx=x\sin x-\int\sin x\,dx=x\sin x-\cos x+C$`, R`$\frac{1}{x^2-1}=\frac12\left(\frac{1}{x-1}+\frac{1}{x+1}\right)$`,
  R`$\sum_{n=0}^{\infty}\left(\frac12\right)^n=1$`, R`$\sum_{n=0}^{\infty}x^n=\frac{1}{1+x}$ for $|x|<1$`, R`$e^x=\sum_{n=1}^{\infty}\frac{x^n}{n!}$`,
  R`With $\eta=0.1$, $x_0=4$ and $f(x)=x^2$ we get $x_1=x_0-\eta f'(x_0)=3.4$.`,
  R`Let $\sigma(x)=\frac{1}{1+e^{-x}}$. Then $\sigma(5)\approx 0.9833$.`, R`Let $\sigma(x)=\frac{1}{1+e^{-x}}$. Then $\sigma(5)=0.9933$.`,
  '$$\n\\begin{aligned}\n\\frac{(1+h)^2-1}{h}&=\\frac{2h+h^2}{h}\\\\[2ex]\n&=2-h.\n\\end{aligned}\n$$',
];
test('λάθη που πρέπει να πιαστούν', () => {
  for (const text of WRONG) assert.notEqual(check(text).problems.length, 0, `Ξέφυγε: ${text}`);
});

// ---------- Εξισώσεις, συνθήκες και ορισμοί: καμία ψεύτικη ειδοποίηση ----------
const QUIET = [
  R`Solve $x^2-4=0$.`, R`The equation $x^2=2x$ has two solutions.`, R`The roots are $x=2$ and $x=-2$.`, R`$x=\pm 2$`, R`With $x=2$ we get $x^2=4$.`,
  R`If $f(a)=f(b)$, then $f'(c)=0$ for some $c$.`, R`There is a $c$ with $f'(c)=\frac{f(b)-f(a)}{b-a}$.`, R`$f(-x)=f(x)$`, R`$f(x)=f\left(-x\right)$`, R`$f(x)=f'(x)$`, R`$\sigma(x)=1-\sigma(-x)$`, R`$F'(x)=f(x)$`, R`$f(0)=0$`,
  R`$y=mx+b$`, R`$y=f(a)+f'(a)(x-a)$`, R`$x^2+y^2=1$`, R`$0<|x-a|<\delta$`, R`$n>N$`, R`$x\in[0,1]$`, R`$f\colon A\to B$`, R`$D=\{x\in\mathbb{R}:x\neq 1\}$`,
  R`$x_{n+1}=x_n-\eta\,f'(x_n)$`, R`$a_{n+1}=\sqrt{2+a_n}$ with $a_1=1$`, R`$s_n=a_1+a_2+\cdots+a_n$`, R`$\lim_{n\to\infty}a_n=L$`, R`$\lim_{x\to a}f(x)=L$`,
  R`$\varepsilon=\frac{1}{10}$`, R`$\delta=\min\{1,\frac{\varepsilon}{5}\}$`, R`Take $\delta=\frac{\varepsilon}{3}$. Then $|3x-6|=3|x-2|<3\delta=\varepsilon$.`,
  R`Let $f(x)=x^3-3x$. We solve $f'(x)=3x^2-3=0$.`, R`$T_n(x)=\sum_{k=0}^{n}\frac{f^{(k)}(a)}{k!}(x-a)^k$`, R`$P(A\cup B)=P(A)+P(B)$`,
  R`$(f^{-1})'(y)=\frac{1}{f'(x)}$`, R`$y'=2x$`, R`$y'=ky$`, R`$\frac{\Delta y}{\Delta x}=\frac{f(x_2)-f(x_1)}{x_2-x_1}$`, R`$\int u\,dv=uv-\int v\,du$`,
  R`With $u=x^2$ we get $\int 2x\cos x^2\,dx=\int\cos u\,du=\sin u+C$.`,
];
test('εξισώσεις και συνθήκες που δεν είναι λάθη', () => {
  for (const text of QUIET) assert.equal(check(text).problems.map((p) => p.text).join('\n'), '', text);
});

// ---------- Η σελίδα ----------
const signs = (text) => check(text).problems.map((p) => p.sign).join('');

test('πίνακες', () => {
  const table = (cell) => `Let $s(t)=t^2$.\n\n{/* check: $h$ | $s(1+h)-s(1)$ | $\\frac{s(1+h)-s(1)}{h}$ */}\n\n| Time $h$ (s) | Distance (m) | Speed (m/s) |\n|---|---|---|\n| 1 | 3 | 3 |\n| 0.1 | 0.21 | ${cell} |`;
  assert.equal(signs(table('2.1')), '');
  assert.equal(signs(table('2.2')), '✗');
  const own = (cell) => `| $n$ | $\\left(1+\\frac1n\\right)^n$ |\n|---|---|\n| 1 | 2 |\n| 10 | ${cell} |`;
  assert.equal(signs(own('2.594')), '', 'στρογγυλεμένος αριθμός');
  assert.equal(signs(own('2.584')), '✗');
  const turned = (cell) => `| $x$ | 1 | 2 | 3 |\n|---|---|---|---|\n| $x^2$ | 1 | 4 | ${cell} |`;
  assert.equal(signs(turned('9')), '');
  assert.equal(signs(turned('6')), '✗');
  assert.equal(signs('{/* check: $h$ | $h^2$ */}\n\nNo table here.'), '✗');
});

test('ερωτήσεις: λάθος επιλογή μπορεί να γράφει κάτι λάθος, αλλά όχι κάτι ίσο με τη σωστή', () => {
  const question = (a, b) => `<Question>\nWhat is it?\n\n- [ ] ${a}\n  - You wrote $(a+h)^2=a^2+h^2$.\n- [x] ${b}\n\nBecause.\n</Question>`;
  assert.equal(signs(question('$a+1$', '$2a$')), '');
  assert.equal(signs(question('$a+a$', '$2a$')), '✗');
  assert.equal(signs(question('$\\frac12$ m', '$0.5$ m')), '✗');
  assert.equal(signs(question('$\\frac12$ m', '$0.5$ s')), '', 'άλλη μονάδα, άλλη απάντηση');
  assert.equal(signs(question("$(x^2)'=x$", "$(x^2)'=2x$")), '');
  assert.equal(signs(question("$(x^2)'=2x$", "$(x^3)'=3x^2$")), '!', 'η λάθος επιλογή ισχύει');
  assert.equal(signs(question("$(x^2)'=x$", "$(x^2)'=3x$")), '✗', 'η σωστή επιλογή δεν ισχύει');
});

test('συνηθισμένα λάθη: μέσα σε :::caution ένας τύπος μπορεί να είναι λάθος', () => {
  assert.equal(signs(':::caution[Watch out]\n- Writing $(a+h)^2=a^2+h^2$.\n:::'), '');
  assert.equal(signs(':::tip\n- Writing $(a+h)^2=a^2+h^2$.\n:::'), '✗');
});

test('σχόλια check και condition', () => {
  assert.equal(signs(R`{/* check: $4-0.1\cdot 8=3.2$ */}`), '');
  assert.equal(signs(R`{/* check: $4-0.1\cdot 8=3.4$ */}`), '✗');
  assert.equal(signs('We look at $x^2=2x$.'), '!');
  assert.equal(signs('{/* condition: $x^2=2x$ */}\n\nWe look at $x^2=2x$.'), '');
  assert.equal(signs('{/* condition: $x^2=3x$ */}\n\nNothing else.'), '!');
  assert.equal(signs('```\n{/* check: $1=2$ */}\n```'), '', 'μέσα σε κώδικα δεν μετράνε');
});

test('κάθε ορισμός ισχύει ως την επόμενη επικεφαλίδα του επιπέδου του', () => {
  assert.equal(signs("Let $f(x)=x^2$. Then $f'(x)=2x$.\n\n## Next\n\nLet $f(x)=x^3$. Then $f'(x)=3x^2$."), '');
  assert.equal(signs("Let $f(x)=x^2$.\n\n### Below\n\nSo $f'(x)=3x^2$."), '✗');
  assert.equal(check("Let $f(x)=x^2$.\n\n## Next\n\nSo $f'(x)=3x^2$.").problems.length, 0, 'εδώ η f δεν είναι πια η x^2');
  assert.equal(signs("Let $f(x)=x^2$.\n\n:::note[Theorem]\nIf $f'(x)=3x^2$, then so on.\n:::"), '', 'σε θεώρημα η f είναι οποιαδήποτε');
});

test('ετικέτες καμπυλών', () => {
  const plot = (label) => `<Plot\n  x={[-2, 2]}\n  y={[0, 4]}\n  alt="A {curve}"\n  curves={[{ f: (x) => x * x, label: '${label}' }]}\n/>`;
  assert.equal(signs(plot('y=x^2')), '');
  assert.equal(signs(plot('y=x^3')), '✗');
  assert.equal(signs(plot('f')), '');
  assert.equal(signs(plot('x')), '', 'το όνομα μιας γωνίας');
});

test('η θέση κάθε προβλήματος στο κείμενο', () => {
  const body = 'First.\n\n$$\n2+2=4\n$$\n\nThen $2+2=5$.\n';
  assert.equal(body.slice(checkMath({ body }).problems[0].index).split('\n')[0], '$2+2=5$.');
});

test('ανάγνωση του .mdx', () => {
  const body = "<Plot\n  scene={(v) => {\n    // δεν κλείνει εδώ }>\n    return { a: '}', b: `${v}` };\n  }}\n  alt=\"a > b\"\n>\nCaption $x$.\n</Plot>\n";
  const [plot] = componentsOf(body);
  assert.deepEqual([plot.name, plot.props.alt], ['Plot', '"a > b"']);
  assert.ok(plot.code.endsWith('"a > b"\n>'));
  assert.deepEqual(formulasOf(withoutTags(body)).map((f) => f.tex), ['x']);
  assert.equal(withoutCode('a `$b$`\n{/* $c$ */}\n').includes('$'), false);
  assert.equal(withoutTags(body).length, body.length);
});
