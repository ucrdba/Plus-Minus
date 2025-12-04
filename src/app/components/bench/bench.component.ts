import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-bench',
  standalone: true,
  imports: [CommonModule, PlayerCardComponent],
  template: `
    <div class="bench-container">
      <h3>Substitutes</h3>
      <div class="bench-list">
        <div *ngFor="let player of benchPlayers()" 
             class="draggable-player"
             draggable="true"
             (dragstart)="onDragStart($event, player)">
          <app-player-card 
            [player]="player"
            (select)="selectPlayer(player)"
            (nameChange)="gameService.updatePlayerName(player.id, $event)">
          </app-player-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bench-container {
      background: #eee;
      padding: 15px;
      border-radius: 8px;
      height: 100%;
      overflow-y: auto;
    }
    h3 {
      margin-top: 0;
      margin-bottom: 15px;
      text-align: center;
      color: #555;
    }
    .bench-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .draggable-player {
      cursor: move;
    }
    .draggable-player:active {
      opacity: 0.5;
    }
  `]
})
export class BenchComponent {
  @Output() playerSelected = new EventEmitter<Player>();

  constructor(public gameService: GameService) { }

  // Computed signal for bench players would be ideal, but for now using a getter or filter in template
  // Better to use computed in component
  get benchPlayers() {
    return () => this.gameService.players().filter(p => !p.isOnField);
  }

  selectPlayer(player: Player) {
    this.playerSelected.emit(player);
  }

  onDragStart(event: DragEvent, player: Player) {
    event.dataTransfer!.effectAllowed = 'move';
    event.dataTransfer!.setData('playerId', player.id);
  }
}
