import { demos } from '../demos/index.js';
import { Renderer } from './gl.js';
import { Sim } from './canvas2d.js';

let renderer;

/**
 * Runs one demo on a 2D canvas for as long as its book is open.
 * Moving demos draw every frame; still ones are drawn once per side and then only re-composed.
 */
export function stage(id, canvas, { moving, onready, onfail }) {
  const demo = demos[id], ctx = canvas.getContext('2d'), live = !!demo.live;
  const w = Math.min(960, Math.max(480, Math.round((canvas.clientWidth * devicePixelRatio) / 4) * 4)), hgt = Math.round(w * 0.75);
  canvas.width = w;
  canvas.height = hgt;
  let split = 0.5, playing = moving && live, dead = false, raf = 0, frame, compose, restart = () => {};

  const fail = (e) => { if (!dead) { console.warn(`Live demo ${id} unavailable:`, e.message); onfail(); } };
  const loop = (now) => { if (dead) return; raf = 0; try { frame(now); } catch (e) { fail(e); return; } if (playing || frame.busy?.()) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(loop); };

  async function shader() {
    if (!renderer) {
      renderer = new Renderer();
      renderer.canvas.addEventListener('webglcontextlost', () => { renderer = null; fail(new Error('graphics context lost')); });
    }
    const gl = renderer, layers = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: w, height: hgt }));
    let t = demo.still ?? 0, last = 0, scale = 1, slow = 0, baked = false;
    await gl.load(demo);
    if (dead) return;
    const bake = () => {
      gl.resize(w, hgt);
      for (const k of [0, 1]) { gl.render({ split: 1 - k, t, aa: Math.min(2, demo.plateAA ?? 2) }); layers[k].getContext('2d').drawImage(gl.canvas, 0, 0); }
      baked = true;
    };
    restart = () => { t = 0; };
    compose = () => {
      if (demo.accum || playing) { gl.render({ split, t, aa: demo.liveAA ?? 1 }); ctx.drawImage(gl.canvas, 0, 0, w, hgt); return; }
      if (!baked) bake();
      const x = Math.round(split * w);
      if (x) ctx.drawImage(layers[0], 0, 0, x, hgt, 0, 0, x, hgt);
      if (x < w) ctx.drawImage(layers[1], x, 0, w - x, hgt, x, 0, w - x, hgt);
    };
    frame = (now) => {
      if (playing) {
        const dt = last ? (now - last) / 1000 : 0;
        slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 10 && scale > 0.4) { scale *= 0.75; slow = 0; } // keep weak GPUs responsive
        gl.resize(Math.round(w * scale), Math.round(hgt * scale));
        t += Math.min(dt, 0.1);
        baked = false;
      }
      last = playing ? now : 0;
      compose();
    };
    frame.busy = () => gl.converging;
    gl.resize(w, hgt);
  }

  function drawing() {
    let sim = new Sim(id, demo, w, hgt), warm = demo.warm ?? 0, last = 0, owed = 0;
    sim.t = warm ? 0 : demo.still ?? 6;
    restart = () => { sim = new Sim(id, demo, w, hgt); warm = 0; };
    compose = () => sim.compose(ctx, split);
    frame = (now) => {
      if (warm > 0) { // run up to the moment shown on the cover without freezing the page
        const until = performance.now() + 14;
        while (warm > 0 && performance.now() < until) { sim.step(1 / 60); warm--; }
        if (warm > 0) return false;
      } else if (playing) { // same speed on 60 and 144 Hz screens
        owed = Math.min(3, owed + (last ? (now - last) * 0.06 : 1));
        for (; owed > 0.99; owed--) sim.step(1 / 60);
      }
      last = playing ? now : 0;
      sim.paint();
      compose();
    };
    frame.busy = () => warm > 0;
  }

  // let the book open before doing heavy work
  const timer = setTimeout(async () => {
    try {
      if (demo.glsl) await shader(); else drawing();
      if (dead) return;
      const first = (now) => { if (dead) return; try { const wait = frame(now) === false; if (wait) raf = requestAnimationFrame(first); else { onready(); raf = 0; if (playing || frame.busy()) wake(); } } catch (e) { fail(e); } };
      raf = requestAnimationFrame(first);
    } catch (e) { fail(e); }
  }, 180);

  return {
    live,
    get playing() { return playing; },
    split(v) { split = v; if (compose && !playing && !frame.busy()) try { compose(); } catch (e) { fail(e); } },
    toggle() { playing = !playing; wake(); return playing; },
    restart() { restart(); playing = true; wake(); },
    stop() { dead = true; clearTimeout(timer); cancelAnimationFrame(raf); },
  };
}
