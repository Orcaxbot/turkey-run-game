// Tiny synthesized sound effects: plain WebAudio oscillators, no audio files,
// so the game stays fully offline. Created lazily on the first user gesture.
export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.context = new AudioContext();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(freqFrom, freqTo, seconds, type, volume) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  jump() { this.blip(280, 620, 0.16, 'sine', 0.1); }
  doubleJump() { this.blip(420, 900, 0.14, 'triangle', 0.09); }
  corn() { this.blip(880, 1320, 0.1, 'sine', 0.11); }
  pumpkin() { this.blip(520, 1040, 0.22, 'triangle', 0.12); }
  feather() {
    this.blip(660, 660, 0.09, 'sine', 0.1);
    setTimeout(() => this.blip(990, 990, 0.12, 'sine', 0.1), 90);
  }
  thud() { this.blip(180, 60, 0.25, 'sawtooth', 0.16); }
  knifeWhistle() { this.blip(1400, 500, 0.3, 'sine', 0.06); }
  caught() {
    this.blip(392, 392, 0.16, 'square', 0.1);
    setTimeout(() => this.blip(311, 311, 0.16, 'square', 0.1), 160);
    setTimeout(() => this.blip(233, 180, 0.4, 'square', 0.12), 320);
  }
  escaped() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => this.blip(f, f, 0.18, 'triangle', 0.12), i * 130));
  }
}
