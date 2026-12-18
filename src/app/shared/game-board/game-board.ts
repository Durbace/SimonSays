import { Component, inject } from '@angular/core';
import { GameService } from '../../core/game.service';
@Component({
  selector: 'app-game-board',

  templateUrl: './game-board.html',
  styleUrl: './game-board.css',
  host: { class: 'contents' },
})
export class GameBoard {
  readonly pads = [
    { name: 'Cyan', path: 'M 190 190 L 190 18 A 172 172 0 0 0 18 190 Z', color: '#00F0FF' },
    { name: 'Pink', path: 'M 210 190 L 382 190 A 172 172 0 0 0 210 18 Z', color: '#FF2E93' },
    { name: 'Yellow', path: 'M 190 210 L 18 210 A 172 172 0 0 0 190 382 Z', color: '#FFD600' },
    { name: 'Green', path: 'M 210 210 L 210 382 A 172 172 0 0 0 382 210 Z', color: '#00E676' },
  ] as const;
  readonly game = inject(GameService);
}
