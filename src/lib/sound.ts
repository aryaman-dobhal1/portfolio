"use client";
/* Synthesised sound, no audio files. Everything is tuned to D minor pentatonic so any
   combination of hovers, chords and chimes stays in key. Off until the visitor turns it on. */

const SCALE = [0, 3, 5, 7, 10]; // D F G A C
const hz = (semi: number) => 146.83 * Math.pow(2, semi / 12); // D3
const note = (i: number) => hz(SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5));

const CHORDS: Record<string, number[]> = {
  core: [0, 7, 12, 19], scan: [0, 3, 7, 10], north: [3, 7, 10, 16], luna: [-5, 2, 7, 10], hand: [-2, 5, 9, 14],
};

class Engine {
  ctx: AudioContext | null = null;
  master!: GainNode; bus!: GainNode; wet!: GainNode;
  droneF!: BiquadFilterNode; droneG!: GainNode;
  noise!: AudioBuffer;
  on = false;
  last = 0;
  subs = new Set<(on: boolean) => void>();

  private build() {
    const c = new AudioContext();
    this.ctx = c;
    this.master = c.createGain(); this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    this.master.connect(comp).connect(c.destination);
    this.bus = c.createGain(); this.bus.connect(this.master);
    // Reverb from a generated impulse: two seconds of decaying stereo noise.
    const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const conv = c.createConvolver(); conv.buffer = ir;
    this.wet = c.createGain(); this.wet.gain.value = 0.32; this.wet.connect(conv).connect(this.master);
    this.bus.connect(this.wet);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // Drone: two detuned saws under a low-pass that opens with scroll speed.
    this.droneF = c.createBiquadFilter(); this.droneF.type = "lowpass"; this.droneF.frequency.value = 160; this.droneF.Q.value = 6;
    this.droneG = c.createGain(); this.droneG.gain.value = 0.03;
    [73.42, 110.3, 146.2].forEach((f, i) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = (i - 1) * 7; o.connect(this.droneF); o.start(); });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 60; lfo.connect(lg).connect(this.droneF.frequency); lfo.start();
    this.droneF.connect(this.droneG).connect(this.master);
  }

  async enable() {
    if (!this.ctx) this.build();
    await this.ctx!.resume();
    const t = this.ctx!.currentTime;
    this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(0.9, t, 0.15);
    this.set(true);
    this.chord("core");
  }
  disable() {
    if (!this.ctx) return this.set(false);
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(0, t, 0.08);
    this.set(false);
    setTimeout(() => { if (!this.on) this.ctx?.suspend(); }, 600);
  }
  toggle() { return this.on ? this.disable() : this.enable(); }
  private set(on: boolean) { this.on = on; try { localStorage.setItem("snd", on ? "1" : "0"); } catch {} this.subs.forEach((f) => f(on)); }

  private env(g: GainNode, t: number, peak: number, a: number, d: number) {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  private tone(f: number, { type = "sine" as OscillatorType, peak = 0.06, a = 0.004, d = 0.25, at = 0, wet = true, detune = 0 } = {}) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = detune;
    this.env(g, t, peak, a, d);
    o.connect(g).connect(wet ? this.bus : this.master); o.start(t); o.stop(t + a + d + 0.05);
  }
  private burst({ f0 = 400, f1 = 3000, q = 1.2, peak = 0.12, dur = 0.4, at = 0 } = {}) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    this.env(g, t, peak, dur * 0.35, dur * 0.65);
    s.connect(bp).connect(g).connect(this.bus); s.start(t); s.stop(t + dur + 0.05);
  }

  /** Hover: pitch follows horizontal position, so sweeping across a row plays a phrase. */
  hover(x01: number) {
    const now = performance.now(); if (now - this.last < 45) return; this.last = now;
    const i = 5 + Math.round(Math.max(0, Math.min(1, x01)) * 9);
    this.tone(note(i), { peak: 0.035, d: 0.22 }); this.tone(note(i) * 2, { type: "triangle", peak: 0.008, d: 0.12 });
  }
  /** Click: a two-operator FM blip with a tiny noise transient. */
  click() {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
    car.frequency.value = note(12); mod.frequency.value = note(12) * 2.01;
    mg.gain.setValueAtTime(900, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.12);
    mod.connect(mg).connect(car.frequency); this.env(g, t, 0.06, 0.002, 0.14);
    car.connect(g).connect(this.bus); car.start(t); mod.start(t); car.stop(t + 0.2); mod.stop(t + 0.2);
    this.burst({ f0: 4000, f1: 6000, q: 0.7, peak: 0.03, dur: 0.03 });
  }
  /** A point in the embedding space: glassy tone, pitch by height. */
  node(y: number) {
    const i = 6 + Math.round(((y + 3) / 6) * 8);
    this.tone(note(i), { peak: 0.04, d: 0.6 }); this.tone(note(i) * 2.003, { peak: 0.015, d: 0.4 });
  }
  /** Search results: an upward arpeggio, louder for closer matches. */
  chime(sims: number[]) { sims.forEach((s, k) => this.tone(note(10 + k * 2), { peak: 0.02 + s * 0.06, d: 0.9, at: k * 0.09 })); }
  /** Swarm pulse: sub thump + rising whoosh. */
  pulse() {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.45);
    this.env(g, t, 0.45, 0.005, 0.5); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.6);
    this.burst({ f0: 200, f1: 2600, peak: 0.1, dur: 0.6 });
  }
  /** Each project shape has its own chord, swelling through a filter. */
  chord(key: string) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain();
    f.type = "lowpass"; f.Q.value = 3; f.frequency.setValueAtTime(250, t); f.frequency.linearRampToValueAtTime(1500, t + 0.6); f.frequency.exponentialRampToValueAtTime(400, t + 2.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    f.connect(g).connect(this.bus);
    (CHORDS[key] ?? CHORDS.core).forEach((s) => [-6, 6].forEach((dt) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(s - 12); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + 3); }));
  }
  /** Pipeline step change. */
  whoosh(step: number) { this.burst({ f0: 300, f1: 1800 + step * 400, peak: 0.07, dur: 0.5 }); this.tone(note(7 + step * 2), { peak: 0.035, d: 0.5, at: 0.12 }); }
  /** A word passing the front of the toolkit ring. */
  tick() { const now = performance.now(); if (now - this.last < 30) return; this.last = now; this.tone(note(15), { type: "square", peak: 0.006, a: 0.001, d: 0.03, wet: false }); }
  /** Dialogs: a short glide up on open, down on close. */
  gliss(up: boolean) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(up ? note(5) : note(12), t); o.frequency.exponentialRampToValueAtTime(up ? note(12) : note(5), t + 0.22);
    this.env(g, t, 0.04, 0.01, 0.3); o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.4);
  }
  /** Scroll speed 0..1 opens the drone's filter. */
  energy(v: number) { if (this.on && this.ctx) this.droneF.frequency.setTargetAtTime(160 + v * 1400, this.ctx.currentTime, 0.12); }
}

const engine = typeof window !== "undefined" ? new Engine() : null;

export const sfx = {
  get on() { return engine?.on ?? false; },
  toggle: () => engine?.toggle(),
  enable: () => engine?.enable(),
  hover: (x: number) => engine?.hover(x),
  click: () => engine?.click(),
  node: (y: number) => engine?.node(y),
  chime: (s: number[]) => engine?.chime(s),
  pulse: () => engine?.pulse(),
  chord: (k: string) => engine?.chord(k),
  whoosh: (s: number) => engine?.whoosh(s),
  tick: () => engine?.tick(),
  gliss: (up: boolean) => engine?.gliss(up),
  energy: (v: number) => engine?.energy(v),
  subscribe: (f: (on: boolean) => void) => { engine?.subs.add(f); return () => { engine?.subs.delete(f); }; },
  wantsOn: () => { try { return localStorage.getItem("snd") === "1"; } catch { return false; } },
};
