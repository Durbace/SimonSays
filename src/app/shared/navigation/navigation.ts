import { Component, inject } from '@angular/core';
import { GameService } from '../../core/game.service';
@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.html',
  host: { class: 'contents' },
})
export class Navigation {
  readonly game = inject(GameService);
}
