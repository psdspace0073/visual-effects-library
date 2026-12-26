// Entry used only by tools/render-plates.mjs: renders one demo's before/after pair to a stacked WebP.
import { demos } from './demos/index.js';
import { Renderer } from './engine/gl.js';
import { Sim } from './engine/canvas2d.js';

let renderer;
window.plateIds = Object.keys(demos);
window.renderPlate = async (id, w = 640, h = 480) => {
  const d = demos[id], out = Object.assign(document.createElement('canvas'), { width: w, height: h * 2 }), c = out.getContext('2d');
  if (d.glsl) {
    renderer ??= new Renderer();
    renderer.resize(w, h);
    await renderer.load(d);
    const opt = { t: d.still ?? 0, aa: d.plateAA ?? 3 };
    do { renderer.render({ ...opt, split: 1 }); renderer.gl.finish(); await new Promise((r) => setTimeout(r)); } while (renderer.converging);
    c.drawImage(renderer.canvas, 0, 0);
    renderer.render({ ...opt, split: 0 });
    c.drawImage(renderer.canvas, 0, h);
  } else {
    const s = new Sim(id, d, w, h);
    s.settle();
    s.paint();
    c.drawImage(s.layers[0].canvas, 0, 0);
    c.drawImage(s.layers[1].canvas, 0, h);
  }
  return out.toDataURL('image/webp', 0.84);
};
