import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';

@Component({
    selector: 'app-save-game-modal',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Save Game</h2>
        
        <div class="warning" *ngIf="!hasGameInfo()">
          <p>⚠️ Please set game information (opponent, date, time, location) before saving.</p>
        </div>

        <div class="game-summary" *ngIf="hasGameInfo()">
          <h3>Game Summary</h3>
          <div class="summary-item">
            <span class="label">Opponent:</span>
            <span class="value">{{ gameInfo.opponent || 'Not set' }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Date:</span>
            <span class="value">{{ gameInfo.date || 'Not set' }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Time:</span>
            <span class="value">{{ gameInfo.time || 'Not set' }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Location:</span>
            <span class="value">{{ gameInfo.location || 'Not set' }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Team Score:</span>
            <span class="value">{{ gameService.totalScore() }}%</span>
          </div>
          <div class="summary-item">
            <span class="label">Total Touches:</span>
            <span class="value">{{ gameService.totalTouches() }}</span>
          </div>
        </div>

        <div class="actions">
          <button (click)="saveGame()" 
                  [disabled]="!hasGameInfo()"
                  class="save-btn">Save Game</button>
          <button (click)="close.emit()" class="cancel-btn">Cancel</button>
        </div>

        <div class="info-note">
          <small>Saving will store this game's statistics and reset the current game.</small>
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
      max-width: 500px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 {
      margin-top: 0;
      color: #2c3e50;
      text-align: center;
      margin-bottom: 20px;
    }
    h3 {
      color: #555;
      margin-bottom: 15px;
      font-size: 1.1em;
    }
    .warning {
      background: #fff3cd;
      border: 1px solid #ffc107;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 20px;
    }
    .warning p {
      margin: 0;
      color: #856404;
    }
    .game-summary {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #dee2e6;
    }
    .summary-item:last-child {
      border-bottom: none;
    }
    .label {
      font-weight: 600;
      color: #555;
    }
    .value {
      color: #2c3e50;
    }
    .actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin-bottom: 15px;
    }
    button {
      padding: 10px 30px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .save-btn {
      background: #27ae60;
      color: white;
    }
    .save-btn:hover:not(:disabled) {
      background: #229954;
    }
    .cancel-btn {
      background: #95a5a6;
      color: white;
    }
    .cancel-btn:hover {
      background: #7f8c8d;
    }
    .info-note {
      text-align: center;
      color: #7f8c8d;
    }
  `]
})
export class SaveGameModalComponent {
    @Output() close = new EventEmitter<void>();

    gameInfo: any = {};

    constructor(public gameService: GameService) {
        this.gameInfo = this.gameService.getGameInfo();
    }

    hasGameInfo(): boolean {
        return !!(this.gameInfo.opponent && this.gameInfo.date);
    }

    saveGame() {
        if (!this.hasGameInfo()) return;

        const gameId = this.gameService.saveGame();
        alert(`Game saved successfully! Game ID: ${gameId}`);

        // Clear current game
        this.gameService.clearCurrentGame();

        this.close.emit();
    }
}
