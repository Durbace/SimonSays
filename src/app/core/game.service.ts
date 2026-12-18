import { inject, Injectable, OnDestroy, signal } from '@angular/core';
import { AudioService } from './audio.service';
import { PreferencesService } from './preferences.service';
type Page = 'Home' | 'Game' | 'Settings' | 'Over';
@Injectable()
export class GameService implements OnDestroy {
  private audio = inject(AudioService);
  readonly preferences = inject(PreferencesService);
  readonly page = signal<Page>('Home');
  private timer?: number;
  private light?: number;
  sequence: number[] = [];
  readonly phase = signal<'Watch' | 'Your Turn' | 'Correct'>('Watch');
  readonly paused = signal(false);
  readonly index = signal(0);
  readonly active = signal(-1);
  score = 0;
  correct = 0;
  record = false;
  get accuracy() {
    return Math.round((100 * this.correct) / (this.correct + 1));
  }
  get liveBest() {
    return Math.max(this.preferences.best, this.score);
  }
  get message() {
    if (this.paused()) return 'Game paused';
    if (this.phase() === 'Correct') return 'Correct sequence!';
    return this.phase() === 'Watch' ? 'Watch the sequence' : 'Repeat the sequence · Keys 1–4';
  }
  go(page: Page) {
    if (page === this.page()) return;
    this.clear();
    this.page.set(page);
    if (page === 'Game') this.start();
    document.documentElement.scrollTop = 0;
  }
  start() {
    this.clear();
    if (this.preferences.options().sound) this.audio.enable();
    this.paused.set(false);
    this.score = this.correct = 0;
    this.sequence = [];
    this.next();
  }
  private next() {
    this.sequence.push(Math.floor(Math.random() * 4));
    this.phase.set('Watch');
    this.index.set(0);
    this.later(() => this.play(0), this.sequence.length === 1 ? 1100 : 600);
  }
  private later(action: () => void, delay: number) {
    this.timer = window.setTimeout(action, delay);
  }
  private play(i: number) {
    if (i === this.sequence.length) {
      this.phase.set('Your Turn');
      return;
    }
    this.flash(this.sequence[i], this.preferences.difficulty().speed * 0.72);
    this.later(() => this.play(i + 1), this.preferences.difficulty().speed);
  }
  private flash(pad: number, ms: number) {
    window.clearTimeout(this.light);
    this.active.set(pad);
    if (this.preferences.options().sound) this.audio.tone(pad);
    this.light = window.setTimeout(() => {
      this.active.set(-1);
    }, ms);
  }
  hit(pad: number) {
    if (this.page() !== 'Game' || this.paused() || this.phase() !== 'Your Turn') return;
    if (pad !== this.sequence[this.index()]) {
      if (this.preferences.options().sound) this.audio.tone(-1);
      this.record = this.score > this.preferences.best;
      this.preferences.updateBest(this.score);
      this.go('Over');
      return;
    }
    this.flash(pad, 160);
    this.score += 100 * this.sequence.length * this.preferences.difficulty().factor;
    this.correct++;
    this.index.update((i) => i + 1);
    if (this.index() === this.sequence.length) {
      this.phase.set('Correct');
      this.later(() => this.next(), 550);
    }
  }
  key(e: KeyboardEvent) {
    if (this.page() !== 'Game' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (/^[1-4]$/.test(e.key)) this.hit(Number(e.key) - 1);
    if (e.key === 'Escape') this.pause();
  }
  pause() {
    this.paused.set(!this.paused());
    this.clear();
    if (this.paused()) return;
    if (this.phase() === 'Watch') this.later(() => this.play(0), 450);
    if (this.phase() === 'Correct') this.next();
  }
  private clear() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.light);
    this.active.set(-1);
  }
  ngOnDestroy() {
    this.clear();
  }
}
