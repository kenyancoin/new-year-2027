// Procedural Web Audio API synthesizer for New Year 2027
// Zero external MP3 dependencies required

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.ambientGain = null;
    this.noiseBuffer = null;

    this.muted = true;
    this.masterVolume = 0.7;
    this.sfxVolume = 0.8;
    this.ambientVolume = 0.35;

    this.ambientActive = false;
    this.ambientNodes = [];
    this.chordTimer = null;
    this.chordIndex = 0;

    this.chords = [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [110.0, 164.81, 196.0, 246.94],  // Am9
      [87.31, 130.81, 174.61, 220.0],  // Fmaj7
      [98.0, 146.83, 196.0, 246.94],   // G6
    ];
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyGains();
      this.noiseBuffer = this.createNoiseBuffer(2.0);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer(durationSec) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  applyGains() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const targetMaster = this.muted ? 0.0001 : Math.max(0.0001, this.masterVolume);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(Math.max(0.0001, this.sfxVolume), now, 0.04);
    this.ambientGain.gain.setTargetAtTime(Math.max(0.0001, this.ambientVolume), now, 0.08);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this.muted) {
      this.ensureContext();
    }
    this.applyGains();
    if (this.muted && this.ambientActive) {
      this.stopAmbient();
    }
  }

  setMasterVolume(val) {
    this.masterVolume = Math.min(1, Math.max(0, Number(val)));
    this.applyGains();
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.min(1, Math.max(0, Number(val)));
    this.applyGains();
  }

  setAmbientVolume(val) {
    this.ambientVolume = Math.min(1, Math.max(0, Number(val)));
    this.applyGains();
  }

  playFireworkBurst(intensity = 1) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const scaled = Math.min(1.4, Math.max(0.3, intensity));

    // Low boom thump
    const boom = ctx.createBufferSource();
    boom.buffer = this.noiseBuffer;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = "lowpass";
    lowFilter.frequency.setValueAtTime(520 + Math.random() * 280, now);
    lowFilter.frequency.exponentialRampToValueAtTime(75, now + 0.42);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.24 * scaled, now + 0.015);
    boomGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

    boom.connect(lowFilter);
    lowFilter.connect(boomGain);
    boomGain.connect(this.sfxGain);
    boom.start(now);
    boom.stop(now + 0.52);

    // Subtle shimmer crackles
    const crackles = Math.floor(3 + Math.random() * 4);
    for (let i = 0; i < crackles; i++) {
      const delay = 0.08 + Math.random() * 0.28;
      const crack = ctx.createBufferSource();
      crack.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1800 + Math.random() * 2600, now + delay);
      bp.Q.setValueAtTime(4.0, now + delay);

      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, now + delay);
      cg.gain.linearRampToValueAtTime(0.06 * scaled, now + delay + 0.005);
      cg.gain.exponentialRampToValueAtTime(0.0005, now + delay + 0.06);

      crack.connect(bp);
      bp.connect(cg);
      cg.connect(this.sfxGain);
      crack.start(now + delay);
      crack.stop(now + delay + 0.07);
    }
  }

  playRocketLaunch() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(300, now);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
    bp.Q.setValueAtTime(2.5, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.38);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.4);
  }

  playCorkPop() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.085);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.32, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(og);
    og.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);

    // Champagne fizz hiss
    const fizz = ctx.createBufferSource();
    fizz.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(3200, now + 0.05);

    const fg = ctx.createGain();
    fg.gain.setValueAtTime(0.001, now + 0.05);
    fg.gain.linearRampToValueAtTime(0.09, now + 0.08);
    fg.gain.exponentialRampToValueAtTime(0.0005, now + 0.72);

    fizz.connect(hp);
    hp.connect(fg);
    fg.connect(this.sfxGain);
    fizz.start(now + 0.05);
    fizz.stop(now + 0.75);
  }

  playGlassClink() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [2093.0, 3135.96, 4186.01];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f + Math.random() * 14, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.65 - idx * 0.12);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.7);
    });
  }

  playLanternWhoosh() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(180, now);
    lp.frequency.exponentialRampToValueAtTime(900, now + 0.45);
    lp.frequency.exponentialRampToValueAtTime(220, now + 1.1);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 1.15);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 1.2);
    this.playSparkle();
  }

  playSparkle() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const start = now + i * 0.06;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.06, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, start + 0.35);

      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  playTriviaResult(isCorrect) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (isCorrect) {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.09, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.25);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.28);
      });
    } else {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(135, now + 0.22);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(520, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  playAmbientChord(freqs) {
    const ctx = this.ctx;
    if (!ctx || !this.ambientActive) return;

    const now = ctx.currentTime;
    const duration = 5.4;

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 10, now);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.07 / freqs.length, now + 1.5);
      g.gain.linearRampToValueAtTime(0.05 / freqs.length, now + duration - 1.5);
      g.gain.exponentialRampToValueAtTime(0.0005, now + duration);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + duration + 0.1);
      this.ambientNodes.push(osc);
    });
  }

  startAmbient() {
    if (this.ambientActive) return;
    if (this.muted) this.setMuted(false);
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambientActive = true;
    const trigger = () => {
      if (!this.ambientActive) return;
      this.playAmbientChord(this.chords[this.chordIndex % this.chords.length]);
      this.chordIndex += 1;
    };

    trigger();
    this.chordTimer = setInterval(trigger, 4800);
  }

  stopAmbient() {
    this.ambientActive = false;
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    this.ambientNodes.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    });
    this.ambientNodes = [];
  }

  toggleAmbient() {
    if (this.ambientActive) {
      this.stopAmbient();
      return false;
    }
    this.startAmbient();
    return true;
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;