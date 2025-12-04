import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { PlayerCardComponent } from '../player-card/player-card.component';

@Component({
  selector: 'app-starters',
  standalone: true,
  imports: [CommonModule, PlayerCardComponent],
  template: `
    <div class="starters-container">
      <h3>Starters</h3>
      <div class="starters-list">
        <div *ngFor="let player of fieldPlayers()" class="starter-item">
          <span class="player-name">{{ player.name }}</span>
          <div class="player-info">
            <span class="time">{{ formatTime(player.playingTime || 0) }}</span>
            <div class="player-stats">
              <span class="stat">+{{ player.stats.plus }}</span>
              <span class="stat">-{{ player.stats.minus }}</span>
              <span class="stat">C{{ player.stats.clear }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .starters-container {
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
    .starters-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .starter-item {
      background: white;
      padding: 10px;
      border-radius: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .player-name {
      font-weight: 600;
      color: #2c3e50;
    }
    .player-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }
    .time {
      font-size: 0.75em;
      color: #7f8c8d;
      font-weight: 600;
    }
    .player-stats {
      display: flex;
      gap: 8px;
    }
    .stat {
      font-size: 0.85em;
      padding: 2px 6px;
      border-radius: 3px;
      background: #f8f9fa;
      color: #555;
      font-weight: 600;
    }
  `]
})
export class StartersComponent {
  constructor(public gameService: GameService) { }

  get fieldPlayers() {
    return () => this.gameService.players().filter(p => p.isOnField);
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
