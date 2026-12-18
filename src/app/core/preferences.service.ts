import { inject, Injectable, signal } from '@angular/core';
import { AudioService } from './audio.service';
const modes = [
  { name: 'Easy', speed: 750, factor: 1 },
  { name: 'Normal', speed: 500, factor: 1.25 },
  { name: 'Hard', speed: 320, factor: 1.75 },
];
@Injectable()
export class PreferencesService {
  private audio = inject(AudioService);
  modes = modes;
  readonly difficulty = signal(modes[1]);
  readonly options = signal({ theme: true, sound: true, anim: true });
  best = 0;
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem('simon.v1') || '{}');
      this.difficulty.set(modes.find((m) => m.name === saved.mode) ?? modes[1]);
      this.options.update((current) => ({ ...current, ...saved.options }));
      if (Number.isFinite(saved.best)) this.best = saved.best;
      // Recover the record from older saves that stored full game history.
      else if (Array.isArray(saved.runs)) {
        for (const run of saved.runs) {
          if (run?.score > this.best) this.best = run.score;
        }
      }
    } catch {
      /* Storage may be disabled. */
    }
  }
  private save() {
    try {
      localStorage.setItem(
        'simon.v1',
        JSON.stringify({ options: this.options(), mode: this.difficulty().name, best: this.best }),
      );
    } catch {
      /* Keep playing in memory. */
    }
  }
  select(mode: (typeof modes)[number]) {
    this.difficulty.set(mode);
    this.save();
  }
  toggle(key: keyof ReturnType<typeof this.options>) {
    this.options.update((o) => ({ ...o, [key]: !o[key] }));
    if (key === 'sound' && this.options().sound) {
      this.audio.enable();
      this.audio.tone(0);
    }
    this.save();
  }
  updateBest(score: number) {
    if (score > this.best) {
      this.best = score;
      this.save();
    }
  }
}
