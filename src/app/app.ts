import { Component, inject, signal } from '@angular/core';
import { GameService } from './core/game.service';
import { AudioService } from './core/audio.service';
import { PreferencesService } from './core/preferences.service';
import { Navigation } from './shared/navigation/navigation';
import { Home } from './pages/home/home';
import { Game } from './pages/game/game';
import { GameOver } from './pages/game-over/game-over';
import { Settings } from './pages/settings/settings';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  imports: [Navigation, Home, Game, GameOver, Settings],
  providers: [GameService, AudioService, PreferencesService],
  host: { '(window:resize)': 'resize()' },
})
export class App {
  readonly game = inject(GameService);
  readonly prefs = inject(PreferencesService);
  readonly compact = signal(this.isCompact());

  private isCompact() {
    return (
      window.innerWidth < 768 ||
      (window.innerHeight < 500 && window.matchMedia?.('(pointer: coarse)').matches)
    );
  }

  resize() {
    this.compact.set(this.isCompact());
    if (this.compact() && this.game.page() === 'Game' && !this.game.paused()) this.game.pause();
  }
}
