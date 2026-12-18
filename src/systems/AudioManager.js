export class AudioManager {
  constructor() { this.ctx = null; this.muted = false; }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }
  tone(frequency = 440, duration = 0.09, type = "sine", volume = 0.035) {
    if (this.muted || !this.ctx) return;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + duration);
  }
  shift() { this.tone(620, 0.12, "triangle", 0.045); }
  collect() { this.tone(900, 0.08, "sine", 0.04); }
  die() { this.tone(130, 0.28, "sawtooth", 0.035); }
}
