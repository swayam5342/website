/** Auld Lang Syne in F: how many half steps above middle C, then how many beats. */
const TUNE = '0 1 5 1.5 5 .5 5 1 9 1 7 1.5 5 .5 7 1 9 1 5 1.5 5 .5 9 1 12 1 14 3 14 1 12 1.5 9 .5 9 1 5 1 7 1.5 5 .5 7 1 9 1 5 1.5 2 .5 2 1 0 1 5 3 14 1 12 1.5 9 .5 9 1 5 1 7 1.5 5 .5 7 1 14 1 12 1.5 9 .5 9 1 12 1 14 3 14 1 12 1.5 9 .5 9 1 5 1 7 1.5 5 .5 7 1 9 1 5 1.5 2 .5 2 1 0 1 5 3'.split(' ').map(Number);
const F = [-7, 0, 5, 9], C = [-12, -2, 4, 7], B = [-14, -2, 2, 5];
/** One chord a bar. The tune starts one beat before the first bar. */
const CHORDS = [F, C, F, B, F, C, B, F, F, C, F, B, F, C, B, F];
const BEAT = 0.6, LOOP = 64 * BEAT;

/** The music and bangs for the new year page, made in the browser. Most browsers keep it silent until the visitor clicks or presses a key. */
export class FireSound {
  private ctx = new AudioContext();
  private out = this.ctx.createDynamicsCompressor();
  private noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);

  constructor(changed: () => void) {
    this.ctx.onstatechange = changed;
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.out.connect(this.ctx.destination);
    this.music(this.ctx.currentTime + 0.1);
  }

  get running() { return this.ctx.state === 'running'; }
  play(on: boolean) { return on ? this.ctx.resume() : this.ctx.suspend(); }

  /** A gain that jumps to `loud` and dies away, placed from -1 (left) to 1 (right). */
  private fade(at: number, loud: number, long: number, side = 0) {
    const gain = this.ctx.createGain(), pan = this.ctx.createStereoPanner();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    pan.pan.value = side;
    gain.connect(pan).connect(this.out);
    return gain;
  }

  private tone(type: OscillatorType, from: number, to: number, at: number, long: number, loud: number, side = 0) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + long);
    o.connect(this.fade(at, loud, long, side));
    o.start(at); o.stop(at + long);
    return o;
  }

  private music(start: number) {
    const pitch = (n: number) => 261.63 * 2 ** (n / 12);
    let at = start;
    for (let i = 0; i < TUNE.length; i += 2) {
      const f = pitch(TUNE[i] + 12), long = TUNE[i + 1] * BEAT + 0.7;
      this.tone('triangle', f, f, at, long, 0.2);
      this.tone('sine', f * 2, f * 2, at, long * 0.5, 0.05);
      at += TUNE[i + 1] * BEAT;
    }
    CHORDS.forEach((chord, bar) => chord.forEach((n, i) => {
      const f = pitch(n);
      this.tone('triangle', f, f, start + (1 + bar * 4 + i) * BEAT, 1.9, i ? 0.07 : 0.13);
    }));
    // A silent note that ends just before the next time round and starts it.
    this.tone('sine', 20, 20, start, LOOP - 1, 0.0002).onended = () => this.music(start + LOOP);
  }

  rise(side: number, long: number) { this.tone('sine', 420, 1300, this.ctx.currentTime, long, 0.025, side); }

  bang(side: number) {
    const at = this.ctx.currentTime, hiss = this.ctx.createBufferSource(), low = this.ctx.createBiquadFilter();
    hiss.buffer = this.noise;
    low.type = 'lowpass';
    low.frequency.setValueAtTime(2600, at);
    low.frequency.exponentialRampToValueAtTime(180, at + 1.1);
    hiss.connect(low).connect(this.fade(at, 0.4, 1.3, side));
    hiss.start(at, Math.random() * 0.6); hiss.stop(at + 1.3);
    this.tone('sine', 120, 38, at, 0.6, 0.45, side);
  }
}
