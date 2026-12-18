import { Component, inject } from '@angular/core';
import { PreferencesService } from '../../core/preferences.service';
@Component({
  selector: 'app-difficulty-picker',
  imports: [],
  templateUrl: './difficulty-picker.html',
  host: { class: 'contents' },
})
export class DifficultyPicker {
  readonly prefs = inject(PreferencesService);
}
