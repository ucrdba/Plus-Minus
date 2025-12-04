import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { GameData } from '../../models/game-data.model';

@Component({
  selector: 'app-game-history-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Game History</h2>
        
        <div class="no-games" *ngIf="games.length === 0">
          <p>No games saved yet. Play and save your first game!</p>
        </div>

        <div class="games-list" *ngIf="games.length > 0">
          <div class="summary-stats">
            <div class="stat-card">
              <span class="stat-label">Total Games</span>
              <span class="stat-value">{{ games.length }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Avg Team Score</span>
              <span class="stat-value">{{ getAverageScore() }}%</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Avg Touches</span>
              <span class="stat-value">{{ getAverageTouches() }}</span>
            </div>
          </div>

          <table class="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Opponent</th>
                <th>Location</th>
                <th>Score %</th>
                <th>Touches</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let game of games" 
                  [class.selected]="selectedGame?.id === game.id"
                  (click)="selectGame(game)">
                <td>{{ formatDate(game.date) }}</td>
                <td class="opponent">{{ game.opponent }}</td>
                <td>{{ game.location || '-' }}</td>
                <td class="score" 
                    [class.good]="game.teamStats.totalScore > 70"
                    [class.average]="game.teamStats.totalScore >= 50 && game.teamStats.totalScore <= 70"
                    [class.poor]="game.teamStats.totalScore < 50">
                  {{ game.teamStats.totalScore }}%
                </td>
                <td>{{ game.teamStats.totalTouches }}</td>
                <td>
                  <button (click)="viewGameDetails(game); $event.stopPropagation()" 
                          class="view-btn">View</button>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="game-details" *ngIf="selectedGame">
            <h3>{{ selectedGame.opponent }} - {{ formatDate(selectedGame.date) }}</h3>
            
            <div class="details-grid">
              <div class="detail-section">
                <h4>Game Info</h4>
                <div class="detail-item">
                  <span class="label">Time:</span>
                  <span>{{ selectedGame.time || 'Not set' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Location:</span>
                  <span>{{ selectedGame.location || 'Not set' }}</span>
                </div>
              </div>

              <div class="detail-section">
                <h4>Team Stats</h4>
                <div class="detail-item">
                  <span class="label">Plus:</span>
                  <span class="plus">{{ selectedGame.teamStats.totalPlus }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Minus:</span>
                  <span class="minus">{{ selectedGame.teamStats.totalMinus }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Clear:</span>
                  <span>{{ selectedGame.teamStats.totalClear }}</span>
                </div>
              </div>
            </div>

            <h4>Top Performers</h4>
            <div class="top-players">
              <div *ngFor="let player of getTopPlayers(selectedGame)" class="player-card">
                <span class="player-name">{{ player.name }}</span>
                <span class="player-score">{{ player.percentage }}%</span>
                <span class="player-time">{{ formatTime(player.playingTime) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="actions">
          <button (click)="close()" class="close-btn">Close</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 2000;
    }
    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 12px;
      max-width: 900px;
      width: 95%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 {
      margin-top: 0;
      color: #2c3e50;
      text-align: center;
      margin-bottom: 25px;
    }
    h3 {
      color: #2c3e50;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #3498db;
    }
    h4 {
      color: #555;
      margin-bottom: 10px;
      margin-top: 15px;
    }
    .no-games {
      text-align: center;
      padding: 40px;
      color: #7f8c8d;
    }
    .summary-stats {
      display: flex;
      gap: 15px;
      margin-bottom: 25px;
      justify-content: center;
    }
    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 15px 25px;
      border-radius: 8px;
      text-align: center;
      min-width: 120px;
    }
    .stat-label {
      display: block;
      font-size: 0.85em;
      opacity: 0.9;
      margin-bottom: 5px;
    }
    .stat-value {
      display: block;
      font-size: 1.8em;
      font-weight: bold;
    }
    .history-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
    }
    .history-table th {
      background: #34495e;
      color: white;
      padding: 12px 8px;
      text-align: left;
      font-weight: 600;
      font-size: 0.9em;
    }
    .history-table td {
      padding: 12px 8px;
      border-bottom: 1px solid #ecf0f1;
    }
    .history-table tbody tr {
      cursor: pointer;
      transition: background 0.2s;
    }
    .history-table tbody tr:hover {
      background: #f8f9fa;
    }
    .history-table tbody tr.selected {
      background: #e3f2fd;
    }
    .opponent {
      font-weight: 600;
      color: #2c3e50;
    }
    .score {
      font-weight: bold;
      text-align: center;
    }
    .score.good { color: #27ae60; }
    .score.average { color: #f39c12; }
    .score.poor { color: #e74c3c; }
    .view-btn {
      background: #3498db;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.85em;
      transition: background 0.2s;
    }
    .view-btn:hover {
      background: #2980b9;
    }
    .game-details {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }
    .detail-section {
      background: white;
      padding: 15px;
      border-radius: 6px;
    }
    .detail-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #ecf0f1;
    }
    .detail-item:last-child {
      border-bottom: none;
    }
    .label {
      font-weight: 600;
      color: #555;
    }
    .plus { color: #27ae60; font-weight: 600; }
    .minus { color: #e74c3c; font-weight: 600; }
    .top-players {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 10px;
    }
    .player-card {
      background: white;
      padding: 12px;
      border-radius: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .player-name {
      font-weight: 600;
      color: #2c3e50;
    }
    .player-score {
      color: #3498db;
      font-weight: 600;
    }
    .player-time {
      font-size: 0.85em;
      color: #7f8c8d;
    }
    .actions {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
    button {
      padding: 10px 30px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
    }
    .close-btn {
      background: #3498db;
      color: white;
    }
    .close-btn:hover {
      background: #2980b9;
    }
  `]
})
export class GameHistoryModalComponent {
  games: GameData[] = [];
  selectedGame: GameData | null = null;

  constructor(private gameService: GameService) {
    this.games = this.gameService.getGameHistory();
  }

  close() {
    const event = new CustomEvent('closeHistory');
    window.dispatchEvent(event);
  }

  selectGame(game: GameData) {
    this.selectedGame = game;
  }

  viewGameDetails(game: GameData) {
    this.selectedGame = game;
  }

  getAverageScore(): number {
    if (this.games.length === 0) return 0;
    const total = this.games.reduce((sum, g) => sum + g.teamStats.totalScore, 0);
    return Math.round(total / this.games.length);
  }

  getAverageTouches(): number {
    if (this.games.length === 0) return 0;
    const total = this.games.reduce((sum, g) => sum + g.teamStats.totalTouches, 0);
    return Math.round(total / this.games.length);
  }

  getTopPlayers(game: GameData) {
    return game.players
      .filter(p => p.stats.plus > 0 || p.stats.minus > 0)
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'No date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
