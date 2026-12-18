import { Injectable, OnDestroy } from '@angular/core';
@Injectable()
export class AudioService implements OnDestroy {
  private audio?: AudioContext;
  ngOnDestroy() {
    void this.audio?.close();
  }
  enable() {
    if (!window.AudioContext) return;
    try {
      this.audio ??= new AudioContext();
      void this.audio.resume().catch(() => {});
    } catch {
      /* Audio unavailable. */
    }
  }
  tone(pad: number) {
    const ctx = this.audio;
    if (!ctx) return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    osc.frequency.value = [329.63, 440, 277.18, 554.37][pad] ?? 110;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.17, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(t + 0.25);
  }
}
