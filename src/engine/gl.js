import { VERT, assemble } from './glsl.js';

/** One shared WebGL2 context that draws any shader demo, before and after split by a scissor line. */
export class Renderer {
  constructor(canvas = document.createElement('canvas')) {
    this.canvas = canvas;
    const gl = (this.gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }));
    if (!gl) throw new Error('WebGL2 is not available');
    gl.getExtension('EXT_color_buffer_float');
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    this.programs = new Map();
    gl.bindVertexArray(gl.createVertexArray());
  }

  resize(w, h) {
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.dropBuffers();
  }

  dropBuffers() {
    for (const b of this.buffers ?? []) { this.gl.deleteTexture(b.tex); this.gl.deleteFramebuffer(b.fbo); }
    this.buffers = null;
    this.accumulated = 0;
  }

  makeBuffers() {
    const { gl, canvas } = this;
    this.buffers = [0, 1].map(() => {
      const tex = gl.createTexture(), fbo = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, canvas.width, canvas.height);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    });
  }

  async compile(src) {
    const { gl } = this;
    if (this.programs.has(src)) return this.programs.get(src);
    const p = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, src]].map(([type, text]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    gl.linkProgram(p);
    while (this.parallel && !gl.getProgramParameter(p, this.parallel.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(shaders[1]) || gl.getProgramInfoLog(p));
    const u = Object.fromEntries(['uRes', 'uT', 'uK', 'uAA', 'uFrame', 'uBuf'].map((n) => [n, gl.getUniformLocation(p, n)]));
    const entry = { p, u };
    this.programs.set(src, entry);
    return entry;
  }

  async load(demo) {
    const [main, pre] = await Promise.all([this.compile(assemble(demo, 'main')), demo.pre && this.compile(assemble(demo, 'pre'))]);
    this.demo = demo;
    this.main = main;
    this.pre = pre;
    this.dropBuffers();
  }

  use({ p, u }, k, t, aa, frame) {
    const { gl, canvas } = this;
    gl.useProgram(p);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uK, k);
    gl.uniform1i(u.uAA, aa);
    gl.uniform1i(u.uFrame, frame);
    gl.uniform1i(u.uBuf, 0);
  }

  /** True while an accumulating demo still has samples to add. */
  get converging() { return !!this.demo?.accum && this.accumulated < this.demo.accum; }

  renderPre(t, aa) {
    const { gl, demo } = this;
    if (!this.buffers) this.makeBuffers();
    const sides = /uK|ON/.test(demo.pre) ? [0, 1] : [0];
    this.sides = sides.length;
    gl.disable(gl.SCISSOR_TEST);
    if (demo.accum) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.blendColor(0, 0, 0, 1 / (this.accumulated + 1));
    }
    for (const k of sides) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.buffers[k].fbo);
      gl.bindTexture(gl.TEXTURE_2D, null);
      this.use(this.pre, k, t, demo.accum ? 1 : aa, this.accumulated);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
    this.accumulated++;
  }

  /** split: 0..1 share of the frame, from the left, that shows the before state. */
  render({ split = 0.5, t = 0, aa = 1 } = {}) {
    const { gl, demo, canvas } = this;
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (demo.pre && (demo.live || !this.accumulated || this.converging)) this.renderPre(t, aa);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.SCISSOR_TEST);
    const x = Math.round(split * canvas.width);
    for (const [k, x0, w] of [[0, 0, x], [1, x, canvas.width - x]]) {
      if (!w) continue;
      if (demo.pre) gl.bindTexture(gl.TEXTURE_2D, this.buffers[k % this.sides].tex);
      gl.scissor(x0, 0, w, canvas.height);
      this.use(this.main, k, t, demo.pre ? 1 : aa, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.SCISSOR_TEST);
  }
}
