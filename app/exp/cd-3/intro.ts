/* The headline's entrance, one of six (?intro=…, Cd3Intro's tabs). Cd3Props starts it, so the text and
   the falling things run on one clock: play() animates the words and says when each is up, and the
   thing over it lands then. The words animate inside their boxes (.cd-wi), as the boxes (.cd-w) are the
   scroll's and the landings'. cd3.css hides them until then.
   rise     a word at a time out of its line (cd.css, the original)
   focus    the whole headline out of focus, then a rack focus: the grey sentence sharp, then the ink
   letters  a letter at a time, up out of the line
   sweep    a soft edge read across each line
   hinge    each line swings up from its foot
   impact   the things land first, and the words spring up outward from each hit */
export type Intro = 'rise' | 'focus' | 'letters' | 'sweep' | 'hinge' | 'impact';
export const INTROS: [Intro, string][] = [['rise', 'Rise'], ['focus', 'Focus'], ['letters', 'Letters'], ['sweep', 'Sweep'], ['hinge', 'Hinge'], ['impact', 'Impact']];

const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
export type Thing = { i: number; x: number; word: number }; // x: where it lands, from the headline's left
const FIRST = 620, GAP = 170; // impact: the first landing, and between landings

let stop = () => {};
/** ends it at once: everything in place */
export const finish = () => stop();

export function play(h1: HTMLElement, things: Thing[]): (t: Thing) => number {
  finish();
  const kind = (document.documentElement.dataset.cd3Intro ?? 'rise') as Intro;
  if (kind === 'rise') return (t) => 300 + t.word * 34 + 420; // d0(300, 34); mostly up 420ms in

  const box = h1.getBoundingClientRect();
  const fs = parseFloat(getComputedStyle(h1).fontSize);
  const words = [...h1.querySelectorAll<HTMLElement>('.cd-w')];
  let line = -1, y = -Infinity;
  const w = words.map((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > y + fs * 0.5) { line++; y = r.top; }
    return { in: el.querySelector<HTMLElement>('.cd-wi')!, line, left: r.left - box.left, width: r.width, x: r.left + r.width / 2 - box.left, y: r.top - box.top, hl: !!el.closest('.cd3-hl') };
  });
  const anims: Animation[] = [];
  const add = (el: HTMLElement, k: Keyframe[], duration: number, delay: number, easing = OUT) =>
    anims.push(el.animate(k, { duration, delay, easing, fill: 'backwards' }));
  let up: (t: Thing) => number;
  let undo = () => {};

  if (kind === 'focus') {
    const soft = w.filter((v) => !v.hl).length;
    const at = (k: number) => (w[k].hl ? 900 + (k - soft) * 22 : 350 + k * 22);
    w.forEach((v, k) => {
      add(v.in, [{ opacity: 0 }, { opacity: v.hl ? 0.45 : 0.6 }], 500, 60, 'ease-out');
      add(v.in, [{ filter: `blur(${fs * 0.2}px)` }, { filter: 'blur(0px)' }], 1000, at(k), 'cubic-bezier(0.3, 0, 0.1, 1)');
      // from the pre-focus level; starts later, and forwards from there
      anims.push(v.in.animate([{ opacity: v.hl ? 0.45 : 0.6, offset: 0 }, { opacity: 1 }], { duration: 800, delay: Math.max(560, at(k)), easing: 'ease-out' }));
      // held between the two
      if (at(k) > 560) anims.push(v.in.animate([{ opacity: v.hl ? 0.45 : 0.6 }, { opacity: v.hl ? 0.45 : 0.6 }], { duration: at(k) - 560, delay: 560 }));
    });
    up = (t) => at(t.word) + 560;
  } else if (kind === 'letters') {
    // each letter in its own box, put exactly where the word's kerning had it; the text goes back after
    let n = 0;
    const at: number[] = [];
    const label = h1.textContent ?? '';
    const kept = w.map((v) => {
      const node = v.in.firstChild as Text, text = node.data, range = document.createRange();
      const x0 = v.in.getBoundingClientRect().left;
      const want = [...text].map((_, j) => { range.setStart(node, j); range.setEnd(node, j + 1); return range.getBoundingClientRect().left - x0; });
      return { v, node, text, want, width: v.in.getBoundingClientRect().width };
    });
    h1.setAttribute('aria-label', label);
    kept.forEach(({ v, node, text, want, width }, k) => {
      const s = [...text].map((c, j) => {
        const e = document.createElement('span');
        e.textContent = c; e.className = 'cd3-ch'; e.style.left = `${want[j]}px`;
        return e;
      });
      v.in.style.width = `${width}px`;
      // the word's own text stays, unseen, to hold the box and the baseline
      const ghost = document.createElement('span');
      ghost.className = 'cd3-ghost';
      node.replaceWith(ghost); ghost.append(node);
      v.in.append(...s);
      at[k] = 200 + n * 13;
      s.forEach((e) => add(e, [{ transform: 'translateY(110%) rotate(7deg)' }, { transform: 'none' }], 1000, 200 + n++ * 13));
    });
    undo = () => {
      kept.forEach(({ v, node }) => { v.in.querySelectorAll('.cd3-ch').forEach((e) => e.remove()); const g = v.in.querySelector('.cd3-ghost'); if (g) g.replaceWith(node); v.in.style.width = ''; });
      h1.removeAttribute('aria-label');
    };
    up = (t) => at[t.word] + 420;
  } else if (kind === 'sweep') {
    const LINE = 620, STEP = 380; // ms across a line, and from a line to the next
    const at = (k: number) => 250 + w[k].line * STEP + (w[k].left / box.width) * LINE;
    w.forEach((v, k) => {
      const m = 'linear-gradient(90deg, #000 33.4%, transparent 66.6%)';
      const base = { maskImage: m, webkitMaskImage: m, maskSize: '300% 100%', webkitMaskSize: '300% 100%', maskRepeat: 'no-repeat', webkitMaskRepeat: 'no-repeat' };
      add(v.in, [
        { ...base, maskPosition: '100% 0', webkitMaskPosition: '100% 0', transform: `translateX(${-fs * 0.12}px)` },
        { ...base, maskPosition: '0% 0', webkitMaskPosition: '0% 0', transform: 'none' },
      ], 320 + (v.width / box.width) * LINE * 1.6, at(k), 'cubic-bezier(0.3, 0.3, 0.3, 1)');
    });
    up = (t) => at(t.word) + 330;
  } else if (kind === 'hinge') {
    const at = (k: number) => 250 + w[k].line * 150 + (w[k].x / box.width) * 90;
    w.forEach((v, k) => {
      v.in.style.transformOrigin = '50% 100%';
      add(v.in, [{ opacity: 0, transform: `perspective(${fs * 7}px) translateY(0.35em) rotateX(-88deg)` }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: `perspective(${fs * 7}px) translateY(0) rotateX(0deg)` }], 1250, at(k));
    });
    undo = () => w.forEach((v) => { v.in.style.transformOrigin = ''; });
    up = (t) => at(t.word) + 450;
  } else {
    const land = (t: Thing) => FIRST + t.i * GAP;
    w.forEach((v) => {
      const d = Math.min(...things.map((t) => land(t) + (Math.hypot(Math.max(0, Math.abs(t.x - v.x) - v.width / 2), v.y * 1.4) / fs) * 70));
      add(v.in, [
        { opacity: 0, transform: 'translateY(0.6em) scale(0.94)', easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
        { opacity: 1, transform: 'translateY(-0.09em) scale(1)', offset: 0.36, easing: 'cubic-bezier(0.4, 0, 0.4, 1)' },
        { transform: 'translateY(0.025em)', offset: 0.65, easing: 'cubic-bezier(0.4, 0, 0.4, 1)' },
        { opacity: 1, transform: 'none' },
      ], 760, d, 'linear');
    });
    up = land;
  }

  h1.dataset.playing = ''; h1.dataset.shown = '';
  let over = false;
  stop = () => {
    if (over) return;
    over = true;
    anims.forEach((a) => a.cancel());
    undo();
    delete h1.dataset.playing;
    stop = () => {};
  };
  const mine = stop;
  Promise.all(anims.map((a) => a.finished)).then(mine, () => {});
  return up;
}
