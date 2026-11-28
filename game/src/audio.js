// Turkey Run — all sounds are synthesized with WebAudio. No audio files, no network:
// every chirp, thud and fanfare is a few oscillators shaped in code.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump() { this.tone(320, 0.16, 'square', 0.10, 640); }
  warn() { this.tone(980, 0.09, 'triangle', 0.09, 980); this.tone(980, 0.09, 'triangle', 0.09, 980); }
  doubleJump() { this.tone(420, 0.16, 'square', 0.10, 840); }
  corn() { this.tone(880, 0.09, 'sine', 0.14); this.tone(1320, 0.12, 'sine', 0.10); }
  nearMiss() { this.tone(1200, 0.07, 'triangle', 0.08, 900); }
  hit() { this.tone(160, 0.25, 'sawtooth', 0.18, 60); }
  caught() {
    this.tone(392, 0.22, 'sawtooth', 0.14, 370);
    setTimeout(() => this.tone(311, 0.22, 'sawtooth', 0.14, 290), 200);
    setTimeout(() => this.tone(233, 0.45, 'sawtooth', 0.16, 110), 400);
  }
  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.16), i * 130));
  }
  click() { this.tone(660, 0.06, 'sine', 0.10); }
}
