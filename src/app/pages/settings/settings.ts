import { Component, inject } from '@angular/core';
import { PreferencesService } from '../../core/preferences.service';
import { DifficultyPicker } from '../../shared/difficulty-picker/difficulty-picker';
@Component({
  selector: 'app-settings',
  imports: [DifficultyPicker],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  host: { class: 'contents' },
})
export class Settings {
  readonly groups = [
    {
      title: 'Sound & Audio',
      icon: 'volume_up',
      color: 'text-neon-cyan',
      items: [
        {
          key: 'sound',
          label: 'Synth Pad Tones',
          description: 'Play distinct harmonic frequencies when each pad activates.',
        },
      ],
    },
    {
      title: 'Animation & Appearance',
      icon: 'tune',
      color: 'text-neon-pink',
      items: [
        {
          key: 'anim',
          label: 'Pad Glow Animations',
          description: 'Enable neon glow pulses and micro-scale transitions on pad taps.',
        },
        {
          key: 'theme',
          label: 'Dark Arcade Mode',
          description: 'Toggle between deep navy dark mode and high-clarity light mode.',
        },
      ],
    },
  ] as const;
  readonly prefs = inject(PreferencesService);
}
