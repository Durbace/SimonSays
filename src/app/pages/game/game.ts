import { Component, inject } from '@angular/core';
import { GameService } from '../../core/game.service';
import { PreferencesService } from '../../core/preferences.service';
import { DecimalPipe } from '@angular/common';
import { GameBoard } from '../../shared/game-board/game-board';
@Component({
  selector: 'app-game',
  imports: [DecimalPipe, GameBoard],
  templateUrl: './game.html',
  styleUrl: './game.css',
  host: { class: 'contents', '(window:keydown)': 'game.key($event)' },
})
export class Game {
  readonly game = inject(GameService);
  readonly prefs = inject(PreferencesService);
}
