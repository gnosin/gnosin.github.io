// Η σελίδα ενός βίντεο στον browser. Ο άνθρωπος το παίζει με κουμπιά. Το HyperFrames ζητά κάθε καρέ χωριστά, με ένα
// γεγονός hf-seek, και το φωτογραφίζει. Και στις δύο περιπτώσεις η εικόνα βγαίνει μόνο από τη στιγμή που ζητήθηκε.
import 'katex/dist/katex.min.css';
import '../styles/custom.css';
import '../styles/picture.css';
import '../styles/video.css';
import { frameAt, schedule, written, type Lang, type Video } from './video.ts';

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function play(film: Video, lang: Lang, seconds: number[]) {
  const plan = schedule(film, lang, seconds);
  const lines = plan.parts.flatMap((part) => part.lines);
  const [box, stage, voice] = ['#film', '#stage', '#voice'].map((id) => document.querySelector(id)!) as [HTMLElement, HTMLElement, HTMLAudioElement];
  stage.className = 'gn-stage';
  const draw = (t: number) => (stage.innerHTML = frameAt(plan, t, lang));

  // Όλες οι γραμματοσειρές από την αρχή, για να μη γραφτεί κάτι με λάθος γράμματα την πρώτη φορά που θα εμφανιστεί.
  const fonts = [...document.fonts].filter((font) => font.family.includes('KaTeX')).map((font) => font.load());
  const words = ['600 1em "EB Garamond"', '400 1em "Source Sans 3"', '600 1em "Source Sans 3"'].map((font) => document.fonts.load(font, 'aα'));
  Promise.allSettled([...fonts, ...words]).then(() => draw(now()));

  // ---------- Για τον άνθρωπο ----------
  document.body.insertAdjacentHTML('beforeend', `<p id="caption"></p><div id="controls"><button type="button">▶</button><input type="range" min="0" max="${plan.duration}" step="0.01" value="0" /><output></output></div>`);
  const [caption, controls] = ['#caption', '#controls'].map((id) => document.querySelector<HTMLElement>(id)!);
  const [button, slider, time] = [controls.querySelector('button')!, controls.querySelector('input')!, controls.querySelector('output')!];

  let frame = 0;
  const now = () => (window as { __hfThreeTime?: number }).__hfThreeTime ?? voice.currentTime;
  const show = () => {
    const t = now();
    draw(t);
    slider.value = String(t);
    time.textContent = `${clock(t)} / ${clock(plan.duration)}`;
    const line = lines.find(({ from, until }) => from <= t && t < until + 0.3);
    caption.textContent = line ? written(line.text) : '';
  };
  const run = () => {
    show();
    if (!voice.paused) frame = requestAnimationFrame(run);
  };
  const toggle = () => (voice.paused ? voice.play() : voice.pause());
  /** Πόσος χώρος μένει κάτω από την εικόνα, ώστε οι υπότιτλοι και τα κουμπιά να μην την κρύβουν. */
  let room = 120;
  const fit = () => {
    const [width, height] = [innerWidth, innerHeight - room];
    const scale = Math.min(width / 1920, height / 1080);
    box.style.transform = `translate(${(width - 1920 * scale) / 2}px, ${(height - 1080 * scale) / 2}px) scale(${scale})`;
  };
  voice.addEventListener('play', () => ((button.textContent = '❚❚'), run()));
  voice.addEventListener('pause', () => (button.textContent = '▶'));
  voice.addEventListener('seeked', show);
  slider.addEventListener('input', () => (voice.currentTime = Number(slider.value)));
  button.addEventListener('click', toggle);
  box.addEventListener('click', toggle);
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' && document.activeElement !== button) toggle();
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); // Αλλιώς τα βέλη κουνούν και την μπάρα, όταν είναι επιλεγμένη.
      voice.currentTime += event.key === 'ArrowLeft' ? -5 : 5;
    }
  });
  window.addEventListener('resize', fit);
  fit();
  show();

  // ---------- Για το HyperFrames ----------
  const clear = () => {
    cancelAnimationFrame(frame);
    caption.remove();
    controls.remove();
    room = 0;
    fit();
  };
  window.addEventListener('hf-seek', clear, { once: true });
  window.addEventListener('hf-seek', (event) => draw((event as CustomEvent<{ time: number }>).detail.time));
}
