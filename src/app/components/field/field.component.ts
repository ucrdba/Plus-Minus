import { Component, signal, computed, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-field',
  standalone: true,
  imports: [CommonModule, PlayerCardComponent],
  template: `
    <div class="field-container">
      <div class="field">
        <!-- Field Markings -->
        <div class="center-circle"></div>
        <div class="center-line"></div>
        <div class="penalty-area left"></div>
        <div class="penalty-area right"></div>

        <!-- Players -->
        <div *ngFor="let player of fieldPlayers()" 
             class="player-position"
             [style.left.%]="player.position.x"
             [style.top.%]="player.position.y"
             [class.selected]="selectedPlayer()?.id === player.id"
             (click)="selectPlayer(player)">
          <app-player-card 
            [player]="player"
            (action)="gameService.incrementStat(player.id, $event)"
            (nameChange)="gameService.updatePlayerName(player.id, $event)">
          </app-player-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    .field-container {
      width: 100%;
      height: 600px;
      padding: 20px;
      box-sizing: border-box;
    }
    .field {
      width: 100%;
      height: 100%;
      background-color: #4CAF50;
      background-image: 
        repeating-linear-gradient(
          to right,
          #4CAF50,
          #4CAF50 10%,
          #43A047 10%,
          #43A047 20%
        );
      position: relative;
      border: 4px solid rgba(255,255,255,0.8);
      border-radius: 8px;
      overflow: hidden;
      box-shadow: inset 0 0 50px rgba(0,0,0,0.2);
    }
    /* Field Markings */
    .center-line {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(255,255,255,0.6);
      transform: translateX(-50%);
    }
    .center-circle {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 120px;
      height: 120px;
      border: 2px solid rgba(255,255,255,0.6);
      border-radius: 50%;
      transform: translate(-50%, -50%);
    }
    .penalty-area {
      position: absolute;
      top: 50%;
      width: 120px;
      height: 260px;
      border: 2px solid rgba(255,255,255,0.6);
      transform: translateY(-50%);
      background: rgba(255,255,255,0.05);
    }
    .penalty-area.left { left: 0; }
    .penalty-area.right { right: 0; }

    .player-position {
      position: absolute;
      transform: translate(-50%, -50%);
      transition: all 0.5s ease;
      z-index: 10;
    }
    .player-position.selected {
      z-index: 20;
    }
    .player-position.selected ::ng-deep .player-card {
      border: 2px solid yellow;
      box-shadow: 0 0 10px yellow;
    }
  `]
})
export class FieldComponent {
  selectedPlayer = signal<Player | null>(null);
  @Output() playerSelected = new EventEmitter<Player>();

  fieldPlayers = computed(() => this.gameService.players().filter(p => p.isOnField));

  constructor(public gameService: GameService) { }

  selectPlayer(player: Player) {
    this.selectedPlayer.set(player);
    this.playerSelected.emit(player);
  }
}
