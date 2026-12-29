export class SoundManager {
  constructor() {
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  _tone(freq, duration, type = "sine", volume = 0.08, endFreq = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this._tone(240, 0.12, "triangle", 0.07, 480);
  }

  playSurvey() {
    this._tone(580, 0.14, "sine", 0.08, 880);
  }

  playBridgeActivate() {
    this._tone(420, 0.18, "sine", 0.06, 630);
  }

  playDamage() {
    this._tone(150, 0.22, "sawtooth", 0.09, 65);
  }

  playVictory() {
    this._tone(523, 0.14, "triangle", 0.08);
    setTimeout(() => this._tone(659, 0.14, "triangle", 0.08), 110);
    setTimeout(() => this._tone(784, 0.24, "triangle", 0.09), 220);
  }

  playGameOver() {
    this._tone(280, 0.2, "sawtooth", 0.07, 180);
    setTimeout(() => this._tone(170, 0.3, "sawtooth", 0.08, 90), 180);
  }
}
