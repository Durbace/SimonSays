import { TestBed } from '@angular/core/testing';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { App } from './app';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

it('displays the sequence before accepting moves and stores the result', () => {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  const app = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  const labels = Array.from(root.querySelectorAll('nav button span:last-child'), (el) =>
    el.textContent.trim(),
  );
  expect(labels).toEqual(['Home', 'Settings']);
  const actions = root.querySelectorAll<HTMLButtonElement>('main button:not([aria-pressed])');
  expect(actions).toHaveLength(1);
  expect(actions[0].textContent).toContain('Start');
  actions[0].click();
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('#center-status-label').textContent).toBe('Watch');
  const pad = app.sequence[0];
  app.hit(pad);
  expect(app.score).toBe(0);
  vi.advanceTimersByTime(1100);
  expect(app.active).toBe(pad);
  vi.advanceTimersByTime(500);
  fixture.nativeElement.querySelector('#pad-' + pad).dispatchEvent(new MouseEvent('click'));
  expect(app.score).toBe(125);
  vi.advanceTimersByTime(2200);
  expect(app.sequence.length).toBe(2);
  expect(app.phase).toBe('Your Turn');
  fixture.detectChanges();
  const counter = root.querySelector('#center-status-sub')!;
  expect(counter.textContent).toBe('0 / 2');
  root.querySelector('#pad-' + pad)!.dispatchEvent(new MouseEvent('click'));
  fixture.detectChanges();
  expect(counter.textContent).toBe('1 / 2');
  root.querySelector('#pad-' + ((app.sequence[1] + 1) % 4))!.dispatchEvent(new MouseEvent('click'));
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('Game Over');
  expect(app.best).toBe(375);
  const restored = TestBed.createComponent(App).componentInstance;
  expect(app.accuracy).toBe(67);
  expect(restored.best).toBe(375);
});
it('shows each pulse, including repeats, with sound and animations disabled', () => {
  const fixture = TestBed.createComponent(App);
  const app = fixture.componentInstance;
  app.toggle('sound');
  app.toggle('anim');
  app.select(app.modes[2]);
  app.go('Game');
  app.sequence = [2, 2, 1, 0, 3];
  const root: HTMLElement = fixture.nativeElement;
  fixture.detectChanges();
  vi.advanceTimersByTime(1100);
  for (const pad of app.sequence) {
    fixture.detectChanges();
    const lit = root.querySelectorAll('.simon-pad[data-active="true"]');
    expect(lit).toHaveLength(1);
    expect(lit[0].id).toBe('pad-' + pad);
    expect(root.querySelector('#center-status-label')?.textContent).toBe(app.colors[pad]);
    vi.advanceTimersByTime(260);
    fixture.detectChanges();
    expect(root.querySelector('.simon-pad[data-active="true"]')).toBeNull();
    vi.advanceTimersByTime(60);
  }
  expect(app.phase).toBe('Your Turn');
});
it('cancels playback on pause, restart and navigation', () => {
  const app = TestBed.createComponent(App).componentInstance;
  app.select(app.modes[2]);
  app.go('Game');
  app.pause();
  vi.advanceTimersByTime(2000);
  expect(app.phase).toBe('Watch');
  app.pause();
  vi.advanceTimersByTime(770);
  app.hit(app.sequence[0]);
  expect(app.score).toBe(175);
  app.start();
  vi.advanceTimersByTime(1500);
  expect(app.sequence.length).toBe(1);
  app.hit(app.sequence[0]);
  app.go('Settings');
  vi.advanceTimersByTime(3000);
  expect(app.sequence.length).toBe(1);
  expect(app.best).toBe(0);
});
it('persists preferences', () => {
  const app = TestBed.createComponent(App).componentInstance;
  app.toggle('theme');
  app.toggle('anim');
  app.toggle('sound');
  app.select(app.modes[0]);
  const restored = TestBed.createComponent(App).componentInstance;
  expect(restored.options).toEqual({ theme: false, anim: false, sound: false });
  expect(restored.difficulty.speed).toBe(750);
});

it('keeps the previous record without tracking new runs', () => {
  localStorage.setItem('simon.v1', JSON.stringify({ runs: [{ score: 125 }, { score: 500 }] }));
  const app = TestBed.createComponent(App).componentInstance;
  expect(app.best).toBe(500);
  app.toggle('theme');
  const saved = JSON.parse(localStorage.getItem('simon.v1')!);
  expect(saved.best).toBe(500);
  expect(saved.runs).toBeUndefined();
});
