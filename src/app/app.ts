import { ChangeDetectorRef, Component, inject, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';

const modes = [
  { name: 'Easy', speed: 750, factor: 1 },
  { name: 'Normal', speed: 500, factor: 1.25 },
  { name: 'Hard', speed: 320, factor: 1.75 },
];
type Page = 'Home' | 'Game' | 'Settings' | 'Over';
@Component({
  selector: 'app-root',
  imports: [DecimalPipe],
  templateUrl: './app.html',
  host: { '(window:keydown)': 'key($event)' },
})
export class App implements OnDestroy {
  private cd = inject(ChangeDetectorRef);
  private timer?: number;
  private light?: number;
  private audio?: AudioContext;
  page: Page = 'Home';
  modes = modes;
  difficulty = modes[1];
  options = { theme: true, sound: true, anim: true };
  sequence: number[] = [];
  phase: 'Watch' | 'Your Turn' | 'Correct' = 'Watch';
  paused = false;
  index = 0;
  active = -1;
  readonly colors = ['Cyan', 'Pink', 'Yellow', 'Green'];
  score = 0;
  correct = 0;
  record = false;
  best = 0;
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem('simon.v1') || '{}');
      this.difficulty = modes.find((m) => m.name === saved.mode) ?? modes[1];
      Object.assign(this.options, saved.options);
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
        JSON.stringify({ options: this.options, mode: this.difficulty.name, best: this.best }),
      );
    } catch {
      /* Keep playing in memory. */
    }
  }
  get accuracy() {
    return Math.round((100 * this.correct) / (this.correct + 1));
  }
  get liveBest() {
    return Math.max(this.best, this.score);
  }
  get message() {
    if (this.paused) return 'Game paused';
    if (this.phase === 'Correct') return 'Correct sequence!';
    return this.phase === 'Watch' ? 'Watch the sequence' : 'Repeat the sequence · Keys 1–4';
  }
  select(mode: (typeof modes)[number]) {
    this.difficulty = mode;
    this.save();
  }
  toggle(key: keyof typeof this.options) {
    this.options[key] = !this.options[key];
    if (key === 'sound' && this.options.sound) {
      this.enableAudio();
      this.tone(0);
    }
    this.save();
  }
  go(page: Page) {
    if (page === this.page) return;
    this.clear();
    this.page = page;
    if (page === 'Game') this.start();
    document.documentElement.scrollTop = 0;
  }
  start() {
    this.clear();
    this.enableAudio();
    this.paused = false;
    this.score = this.correct = 0;
    this.sequence = [];
    this.next();
  }
  private next() {
    this.sequence.push(Math.floor(Math.random() * 4));
    this.phase = 'Watch';
    this.index = 0;
    this.later(() => this.play(0), this.sequence.length === 1 ? 1100 : 600);
  }
  private later(action: () => void, delay: number) {
    this.timer = window.setTimeout(() => {
      action();
      this.cd.markForCheck();
    }, delay);
  }
  private play(i: number) {
    if (i === this.sequence.length) {
      this.phase = 'Your Turn';
      return;
    }
    this.flash(this.sequence[i], this.difficulty.speed * 0.72);
    this.later(() => this.play(i + 1), this.difficulty.speed);
  }
  private flash(pad: number, ms: number) {
    window.clearTimeout(this.light);
    this.active = pad;
    this.tone(pad);
    this.light = window.setTimeout(() => {
      this.active = -1;
      this.cd.markForCheck();
    }, ms);
  }
  hit(pad: number) {
    if (this.page !== 'Game' || this.paused || this.phase !== 'Your Turn') return;
    if (pad !== this.sequence[this.index]) {
      this.tone(-1);
      this.record = this.score > this.best;
      this.best = this.liveBest;
      this.save();
      this.go('Over');
      return;
    }
    this.flash(pad, 160);
    this.score += 100 * this.sequence.length * this.difficulty.factor;
    this.correct++;
    if (++this.index === this.sequence.length) {
      this.phase = 'Correct';
      this.later(() => this.next(), 550);
    }
  }
  key(e: KeyboardEvent) {
    if (this.page !== 'Game' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (/^[1-4]$/.test(e.key)) this.hit(Number(e.key) - 1);
    if (e.key === 'Escape') this.pause();
  }
  pause() {
    this.paused = !this.paused;
    this.clear();
    if (this.paused) return;
    if (this.phase === 'Watch') this.later(() => this.play(0), 450);
    if (this.phase === 'Correct') this.next();
  }
  private clear() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.light);
    this.active = -1;
  }
  ngOnDestroy() {
    this.clear();
    void this.audio?.close();
  }
  private enableAudio() {
    if (!this.options.sound || !window.AudioContext) return;
    try {
      this.audio ??= new AudioContext();
      void this.audio.resume().catch(() => {});
    } catch {
      /* Audio unavailable. */
    }
  }
  private tone(pad: number) {
    const ctx = this.audio;
    if (!ctx || !this.options.sound) return;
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
