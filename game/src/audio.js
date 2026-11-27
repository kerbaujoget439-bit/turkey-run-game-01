// Turkey Run — Thanksgiving Escape: every sound, synthesized live with WebAudio.
// One job: gobbles, whooshes, sizzles and a little autumn jiggle. No audio files.

export class SoundEngine {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  noise(seconds, volume, lowpass) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.context.destination);
    source.start(now);
  }

  gobble() {
    // A cheerful double gobble: three short descending quacks.
    this.tone(420, 0.09, 'square', 0.12, 260);
    window.setTimeout(() => this.tone(380, 0.09, 'square', 0.12, 240), 110);
    window.setTimeout(() => this.tone(340, 0.14, 'square', 0.12, 200), 220);
  }

  jump() {
    this.tone(300, 0.16, 'sine', 0.14, 620);
  }

  cornPickup() {
    this.tone(880, 0.08, 'triangle', 0.16);
    window.setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.16), 80);
  }

  knifeWhoosh() {
    this.noise(0.28, 0.2, 3200);
  }

  ovenSizzle() {
    this.noise(0.5, 0.16, 5200);
    this.tone(140, 0.4, 'sawtooth', 0.05, 90);
  }

  hurt() {
    this.tone(220, 0.3, 'sawtooth', 0.18, 70);
    this.noise(0.2, 0.14, 1200);
  }

  spotted() {
    this.tone(660, 0.1, 'square', 0.14);
    window.setTimeout(() => this.tone(660, 0.1, 'square', 0.14), 140);
    window.setTimeout(() => this.tone(880, 0.18, 'square', 0.14), 280);
  }

  hideRustle() {
    this.noise(0.35, 0.12, 1800);
  }

  escapeFanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.tone(freq, 0.28, 'triangle', 0.18), i * 150);
    });
  }

  caughtSting() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.tone(freq, 0.32, 'sawtooth', 0.12), i * 170);
    });
  }

  startMusic() {
    if (this.musicTimer || !this.context) return;
    // A gentle autumn jig: C major pentatonic, one soft pluck a beat.
    const melody = [523, 587, 659, 784, 659, 587, 523, 440];
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;
      this.tone(freq, 0.22, 'triangle', 0.05);
    }, 320);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
