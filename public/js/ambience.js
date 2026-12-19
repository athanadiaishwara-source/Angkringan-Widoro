// ========================================================
// JAVANESE HERITAGE AMBIENT AUDIO ENGINE (Web Audio API)
// Calm Slendro/Pelog Gamelan-inspired Pentatonic Ambience
// 100% Royalty-Free, Zero External Dependencies, Instant Play
// ========================================================

const JavaneseAmbience = {
  ctx: null,
  masterGain: null,
  isPlaying: false,
  loopTimer: null,
  step: 0,

  // Calm Javanese Pelog-inspired frequencies (Hz)
  // Soft low slenthem + mid gender + deep gong
  scale: {
    gong: 110.0,    // A2 (deep warm gong)
    kempul: 164.81, // E3
    n1: 261.63,     // C4
    n2: 293.66,     // D4
    n3: 329.63,     // E4
    n5: 392.00,     // G4
    n6: 440.00,     // A4
    h1: 523.25,     // C5
    h2: 587.33,     // D5
    h3: 659.25      // E5
  },

  // Gentle 16-beat calm gendhing motif (null = soft rest)
  melody: [
    'n3', null, 'n5', 'n6',
    'n5', null, 'n3', 'n2',
    'n1', null, 'n2', 'n3',
    'n5', 'n3', 'n2', null,
    'n6', null, 'h1', 'n6',
    'n5', null, 'n3', 'n5',
    'n2', null, 'n3', 'n2',
    'n1', null, null, null
  ],

  init() {
    const btn = document.getElementById('ambience-toggle-btn');
    if (!btn) return;
    btn.addEventListener('click', () => this.toggle());
  },

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  },

  // Soft bronze metallophone (gender / saron) tone with warm harmonic shimmer
  playMetallophone(freq, duration = 2.8, volume = 0.14) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle gamelan ombak (gentle beating detune)
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.003, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, now);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  },

  // Warm deep gong / kempul resonance
  playGong(freq, duration = 5.5, volume = 0.18) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 1.5, now);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.22, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    sub.connect(subGain);
    subGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    sub.start(now);
    osc.stop(now + duration + 0.08);
    sub.stop(now + duration + 0.08);
  },

  tick() {
    if (!this.isPlaying) return;
    const noteKey = this.melody[this.step % this.melody.length];

    if (noteKey && this.scale[noteKey]) {
      this.playMetallophone(this.scale[noteKey], 3.0, 0.15);
      // Soft octave-below slenthem on strong beats
      if (this.step % 4 === 0) {
        this.playMetallophone(this.scale[noteKey] / 2, 3.8, 0.11);
      }
    }

    // Deep gong on beat 0, kempul on beat 16
    if (this.step % 32 === 0) {
      this.playGong(this.scale.gong, 6.0, 0.2);
    } else if (this.step % 16 === 8) {
      this.playGong(this.scale.kempul, 4.2, 0.12);
    }

    this.step = (this.step + 1) % this.melody.length;
  },

  start() {
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.55, now + 1.2);

    this.tick();
    this.loopTimer = setInterval(() => this.tick(), 950);
    this.updateButtonUI();
  },

  stop() {
    this.isPlaying = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    }
    this.updateButtonUI();
  },

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  },

  updateButtonUI() {
    const btn = document.getElementById('ambience-toggle-btn');
    const label = document.getElementById('ambience-label');
    if (!btn) return;
    if (this.isPlaying) {
      btn.classList.add('playing');
      btn.setAttribute('aria-pressed', 'true');
      if (label) label.textContent = 'Suasana Jawa: Aktif';
    } else {
      btn.classList.remove('playing');
      btn.setAttribute('aria-pressed', 'false');
      if (label) label.textContent = 'Suasana Jawa';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  JavaneseAmbience.init();
});
