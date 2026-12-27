import { cover } from '../press/covers';
import { press, readInks, redrawWith } from '../press/paint';
import { FIELD } from './field.frag';

/** The moving picture at the top of the home page and some others. It only plays: nothing in it reacts to the pointer. */
class HomeField extends HTMLElement {
  private canvas!: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private clock = +(this.dataset.from ?? 14);
  private last = 0;
  private late = 0;
  /** Screen pixels added to each dot on slow graphics chips, so there are fewer dots to work out. */
  private coarse = 0;
  private sheet = new Image();
  private seen = false;
  private frame = 0;
  private still = matchMedia('(prefers-reduced-motion: reduce)');

  connectedCallback() {
    this.canvas = this.querySelector('canvas')!;
    if (!this.start()) {
      // No WebGL: print one still picture with the ordinary press.
      redrawWith(this, () => press(this.canvas, (x, y, w, h) => cover('Swayam', 'folds')(x, y, w, h) * Math.min(1, Math.max(0, (x / w) * 2.2 - (y / h) * 0.6 - 0.35)), 3));
      return;
    }
    this.sheet.onload = () => { this.load(); this.draw(); this.wake(); };
    this.sheet.src = this.dataset.sheet ?? '/media/ink.webp';
    redrawWith(this, () => { this.size(); this.draw(); });
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });
    this.canvas.addEventListener('webglcontextrestored', () => { this.start(); this.load(); this.size(); this.draw(); this.wake(); });
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }).observe(this);
  }

  private start(): boolean {
    const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const program = gl.createProgram()!;
    for (const [kind, code] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }'], [gl.FRAGMENT_SHADER, FIELD]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, code); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false; }
      gl.attachShader(program, s);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uSize', 'uTime', 'uDrift', 'uScale', 'uShift', 'uInk1', 'uInk2', 'uInk3']) this.at[n] = gl.getUniformLocation(program, n);
    this.gl = gl;
    return true;
  }

  private get ready() { return this.sheet.complete && this.sheet.naturalWidth > 0; }

  private load() {
    const gl = this.gl;
    if (!gl || !this.ready) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, this.sheet);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  /** One canvas pixel is one printed dot: a whole number of screen pixels, about one CSS pixel wide. */
  private size() {
    const gl = this.gl, box = this.getBoundingClientRect();
    if (!gl || box.width < 10) return;
    const dot = (Math.max(1, Math.round(devicePixelRatio)) + this.coarse) / devicePixelRatio;
    this.canvas.width = Math.ceil(box.width / dot); this.canvas.height = Math.ceil(box.height / dot);
    this.canvas.style.width = `${this.canvas.width * dot}px`; this.canvas.style.height = `${this.canvas.height * dot}px`;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.at.uSize, this.canvas.width, this.canvas.height);
    // The ink sheet is 3 by 2. It spans the full width, or on phones sits above the words.
    const clouds = !!this.dataset.sheet, shape = box.width / box.height / (clouds ? 1800 / 832 : 1.5), high = box.width < 760 && !clouds ? 1 / 0.62 : Math.min(1, 1 / shape);
    gl.uniform2f(this.at.uScale, shape * high, high);
    gl.uniform2f(this.at.uShift, 0, Math.max(0, Math.min(1 - high, high * 0.4)));
    gl.uniform1f(this.at.uDrift, clouds ? 0.005 : 0);
    readInks().forEach((c, i) => gl.uniform3f(this.at[`uInk${i + 1}`], c[0] / 255, c[1] / 255, c[2] / 255));
  }

  private draw() {
    if (!this.ready) return;
    this.gl?.uniform1f(this.at.uTime, this.clock);
    this.gl?.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  private wake() {
    if (this.frame || !this.seen || !this.gl || !this.ready || this.still.matches) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  private tick(now: number) {
    this.frame = 0;
    if (!this.seen || !this.gl) return;
    const dt = now - this.last;
    // About 30 pictures a second is smooth at this pace and keeps laptops cool.
    if (dt > 30) {
      this.last = now;
      // Two seconds of late pictures in a row means this device needs a lighter version.
      this.late = dt > 55 && dt < 1000 ? this.late + 1 : 0;
      if (this.late > 24 && this.coarse < 2) { this.coarse++; this.late = 0; this.size(); }
      this.clock += Math.min(dt, 100) / 1000;
      this.draw();
    }
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }
}
customElements.define('home-field', HomeField);
