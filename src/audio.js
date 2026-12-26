class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambienceMode = 'street'; // 'street' | 'karantika'
    this.ambienceRunning = false;
    this.ambienceGain = null;
    this.noiseFilter = null;
    this.noiseGain = null;
    this.musicTimer = null;
    this.noteStep = 0;
    this.feverMode = false;
    this.tauntUrl = './assets/audio/taunt.ogg';
    this.tauntAudio = new Audio(this.tauntUrl);
    this.tauntAudio.preload = 'auto';
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.ambienceRunning) {
      this._startAmbience();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.muted ? 0 : 1,
        this.ctx.currentTime,
        0.08
      );
    }
    return this.muted;
  }

  setAmbienceMode(mode) {
    this.ambienceMode = mode === 'karantika' ? 'karantika' : 'street';
    if (!this.ctx || !this.noiseFilter || !this.noiseGain) return;
    const now = this.ctx.currentTime;
    if (this.ambienceMode === 'karantika') {
      // Cozy warm griddle sizzle / indoor shop hum
      this.noiseFilter.type = 'bandpass';
      this.noiseFilter.frequency.setTargetAtTime(1450, now, 0.35);
      this.noiseFilter.Q.setTargetAtTime(0.8, now, 0.35);
      this.noiseGain.gain.setTargetAtTime(0.018, now, 0.35);
    } else {
      // Soft Mediterranean street breeze / fountain hush
      this.noiseFilter.type = 'lowpass';
      this.noiseFilter.frequency.setTargetAtTime(520, now, 0.35);
      this.noiseFilter.Q.setTargetAtTime(0.6, now, 0.35);
      this.noiseGain.gain.setTargetAtTime(0.024, now, 0.35);
    }
  }

  setFeverMode(active) {
    const next = Boolean(active);
    if (this.feverMode === next) return;
    this.feverMode = next;
    if (this.ambienceRunning) {
      this._restartMusicLoop();
    }
  }

  _restartMusicLoop() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    const streetNotes = [293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13];
    const shopNotes = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 329.63];
    const interval = this.feverMode ? 480 : 920;

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const scale = this.ambienceMode === 'karantika' ? shopNotes : streetNotes;
      const freq = scale[this.noteStep % scale.length];
      const isAccent = this.noteStep % 4 === 0;
      this.noteStep += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.feverMode ? 'triangle' : this.ambienceMode === 'karantika' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(this.feverMode ? freq * 1.12 : freq, now);

      const peak = this.feverMode ? (isAccent ? 0.04 : 0.026) : (isAccent ? 0.028 : 0.017);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (this.feverMode ? 0.45 : 1.15));

      osc.connect(gain);
      gain.connect(this.ambienceGain);
      osc.start(now);
      osc.stop(now + (this.feverMode ? 0.48 : 1.2));
    }, interval);
  }

  _startAmbience() {
    if (!this.ctx || this.ambienceRunning) return;
    this.ambienceRunning = true;

    const ctx = this.ctx;
    this.ambienceGain = ctx.createGain();
    this.ambienceGain.gain.value = this.muted ? 0 : 1;
    this.ambienceGain.connect(ctx.destination);

    // Subtle looping soft noise bed (breeze / fountain on street, gentle sizzle in Karantika Shop)
    const bufLen = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.8;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;
    noiseSrc.loop = true;

    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.0;

    noiseSrc.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.ambienceGain);
    noiseSrc.start();

    this.setAmbienceMode(this.ambienceMode);
    this._restartMusicLoop();
  }

  _ready() {
    if (this.muted) return null;
    this.unlock();
    return this.ctx;
  }

  _tone(freq, endFreq, duration, type = 'sine', gainVal = 0.14, delay = 0) {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this._tone(640, 420, 0.055, 'triangle', 0.08);
  }

  disguise() {
    this._tone(260, 620, 0.13, 'sine', 0.14);
    this._tone(520, 880, 0.11, 'triangle', 0.1, 0.05);
  }

  lock(isLocked) {
    if (isLocked) {
      this._tone(480, 320, 0.07, 'square', 0.06);
    } else {
      this._tone(340, 560, 0.07, 'triangle', 0.07);
    }
  }

  jump() {
    this._tone(170, 340, 0.11, 'sine', 0.08);
  }

  shoot() {
    this._tone(520, 120, 0.14, 'sawtooth', 0.09);
    this._tone(220, 80, 0.12, 'triangle', 0.11);
  }

  miss() {
    this._tone(160, 95, 0.13, 'triangle', 0.11);
  }

  tag() {
    this._tone(440, 880, 0.12, 'triangle', 0.16);
    this._tone(660, 1175, 0.16, 'sine', 0.14, 0.08);
    this._tone(880, 1320, 0.22, 'sine', 0.12, 0.16);
  }

  tick() {
    this._tone(780, 740, 0.05, 'sine', 0.07);
  }

  huntStart() {
    this._tone(330, 330, 0.16, 'sawtooth', 0.09, 0);
    this._tone(440, 440, 0.16, 'sawtooth', 0.09, 0.15);
    this._tone(554.37, 554.37, 0.34, 'triangle', 0.14, 0.3);
  }

  roundWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, n, 0.22, 'triangle', 0.12, i * 0.1));
  }

  roundLose() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this._tone(n, n * 0.96, 0.24, 'sine', 0.11, i * 0.11));
  }

  whistle() {
    if (this.muted) return;
    try {
      const clip = new Audio(this.tauntUrl);
      clip.volume = 0.85;
      clip.play().catch(() => this._synthWhistle());
    } catch {
      this._synthWhistle();
    }
  }

  _synthWhistle() {
    // Fallback playful two-note whistle
    this._tone(980, 1420, 0.14, 'sine', 0.13, 0);
    this._tone(1420, 1180, 0.12, 'sine', 0.12, 0.14);
    this._tone(1180, 1660, 0.22, 'sine', 0.14, 0.26);
  }

  hurt() {
    this._tone(140, 62, 0.18, 'sawtooth', 0.12, 0);
  }

  step() {
    this._tone(110 + Math.random() * 25, 65, 0.045, 'triangle', 0.032);
  }
}

export const sfx = new SoundFX();
