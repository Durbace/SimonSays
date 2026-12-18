import { Component, inject } from '@angular/core';
import { GameService } from '../../core/game.service';
import { PreferencesService } from '../../core/preferences.service';
import { DecimalPipe } from '@angular/common';
import { DifficultyPicker } from '../../shared/difficulty-picker/difficulty-picker';
@Component({
  selector: 'app-home',
  imports: [DecimalPipe, DifficultyPicker],
  templateUrl: './home.html',
  styleUrl: './home.css',
  host: { class: 'contents' },
})
export class Home {
  readonly game = inject(GameService);
  readonly prefs = inject(PreferencesService);
}
