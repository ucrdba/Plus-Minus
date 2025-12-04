import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';

@Component({
    selector: 'app-roster-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="header-section">
          <h2>Manage Roster</h2>
          <div class="sort-control">
            <label>Sort by:</label>
            <select [(ngModel)]="sortBy" (change)="onSortChange()" class="sort-select">
              <option value="position">Position</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
        
        <div class="roster-section">
          <h3>Starters (11)</h3>
          <div class="player-inputs">
            <input *ngFor="let player of sortedStarters; let i = index"
                   [(ngModel)]="player.name"
                   placeholder="Player {{i + 1}}"
                   class="player-input">
          </div>
        </div>

        <div class="roster-section">
          <h3>Substitutes (11)</h3>
          <div class="player-inputs">
            <input *ngFor="let player of sortedSubs; let i = index"
                   [(ngModel)]="player.name"
                   placeholder="Sub {{i + 1}}"
                   class="player-input">
          </div>
        </div>

        <div class="actions">
          <button (click)="saveRoster()" class="save-btn">Save Roster</button>
          <button (click)="resetToDefaults()" class="reset-btn">Reset to Defaults</button>
          <button (click)="close.emit()" class="cancel-btn">Cancel</button>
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
      max-width: 600px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 {
      margin: 0;
      color: #2c3e50;
    }
    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      padding-bottom: 15px;
      border-bottom: 2px solid #ecf0f1;
    }
    .roster-section {
      margin-bottom: 25px;
    }
    h3 {
      color: #555;
      margin-bottom: 10px;
      font-size: 1.1em;
    }
    .sort-control {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sort-control label {
      font-size: 0.9em;
      color: #777;
      font-weight: 600;
    }
    .sort-select {
      padding: 6px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.9em;
      cursor: pointer;
      background: white;
    }
    .player-inputs {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .player-input {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 0.95em;
      transition: border-color 0.2s;
    }
    .player-input:focus {
      outline: none;
      border-color: #3498db;
    }
    .actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin-top: 25px;
    }
    button {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
    }
    .save-btn {
      background: #27ae60;
      color: white;
    }
    .save-btn:hover {
      background: #229954;
    }
    .reset-btn {
      background: #e67e22;
      color: white;
    }
    .reset-btn:hover {
      background: #d35400;
    }
    .cancel-btn {
      background: #95a5a6;
      color: white;
    }
    .cancel-btn:hover {
      background: #7f8c8d;
    }
  `]
})
export class RosterModalComponent {
    @Output() close = new EventEmitter<void>();

    starters: any[] = [];
    subs: any[] = [];
    sortedStarters: any[] = [];
    sortedSubs: any[] = [];

    sortBy: 'position' | 'name' = 'position';

    constructor(private gameService: GameService) {
        const players = this.gameService.players();
        this.starters = players.filter(p => p.isOnField).map(p => ({ ...p }));
        this.subs = players.filter(p => !p.isOnField).map(p => ({ ...p }));

        this.onSortChange();
    }

    onSortChange() {
        this.sortedStarters = [...this.starters].sort((a, b) => this.sortPlayers(a, b));
        this.sortedSubs = [...this.subs].sort((a, b) => this.sortPlayers(a, b));
    }

    sortPlayers(a: any, b: any): number {
        if (this.sortBy === 'position') {
            const aPos = a.positionNumber ? parseInt(a.positionNumber) : parseInt(a.id);
            const bPos = b.positionNumber ? parseInt(b.positionNumber) : parseInt(b.id);
            return aPos - bPos;
        } else {
            return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
        }
    }

    saveRoster() {
        // Update all player names
        const allPlayers = [...this.sortedStarters, ...this.sortedSubs];
        allPlayers.forEach(player => {
            this.gameService.updatePlayerName(player.id, player.name);
        });
        this.close.emit();
    }

    resetToDefaults() {
        if (confirm('Reset all player names to defaults? This will clear all stats.')) {
            this.gameService.resetRoster();
            this.close.emit();
        }
    }
}
