import { Component, inject } from '@angular/core';
import { GameService } from '../../core/game.service';
import { PreferencesService } from '../../core/preferences.service';
import { DecimalPipe } from '@angular/common';
@Component({
  selector: 'app-game-over',
  imports: [DecimalPipe],
  templateUrl: './game-over.html',
  styleUrl: './game-over.css',
  host: { class: 'contents' },
})
export class GameOver {
  readonly game = inject(GameService);
  readonly prefs = inject(PreferencesService);
}
