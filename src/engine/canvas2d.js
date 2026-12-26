import { W, H, rng } from '../demos/kit.js';

/** Runs a 2D demo: one seeded instance per side, so both sides start from identical randomness. */
export class Sim {
  constructor(id, demo, w, h) {
    this.demo = demo;
    this.t = 0;
    this.layers = [0, 1].map((k) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const made = demo.make(k, rng(id));
      return { canvas, ctx: canvas.getContext('2d'), step: made.step, draw: made.draw ?? made };
    });
  }

  step(dt) {
    this.t += dt;
    for (const l of this.layers) l.step?.(dt, this.t);
  }

  /** Jump to a representative moment, for stills. */
  settle() {
    const { warm = 0, still = 6 } = this.demo;
    for (let i = 0; i < warm; i++) this.step(1 / 60);
    this.t = Math.max(this.t, still);
  }

  paint(only) {
    this.layers.forEach((l, k) => {
      if (only !== undefined && only !== k) return;
      const c = l.ctx;
      c.setTransform(l.canvas.width / W, 0, 0, l.canvas.height / H, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.lineCap = c.lineJoin = 'round';
      l.draw(c, this.t);
    });
  }

  compose(ctx, split) {
    const { width: w, height: h } = ctx.canvas, x = Math.round(split * w);
    if (x) ctx.drawImage(this.layers[0].canvas, 0, 0, x, h, 0, 0, x, h);
    if (x < w) ctx.drawImage(this.layers[1].canvas, x, 0, w - x, h, x, 0, w - x, h);
  }
}
