import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';
import { PlayerCardComponent } from '../player-card/player-card.component';

@Component({
  selector: 'app-starters',
  standalone: true,
  imports: [CommonModule, PlayerCardComponent, FormsModule],
  template: `
    <div class="starters-container">
      <div class="header-row">
        <h3>Starters</h3>
        <button class="edit-btn" (click)="toggleEditMode()">
          {{ isEditing ? 'Cancel' : '✏️ Edit Lineup' }}
        </button>
      </div>

      <!-- VIEW MODE -->
      <div class="starters-list" *ngIf="!isEditing">
        <div *ngFor="let player of fieldPlayers()" class="starter-item">
          <span class="player-name">
            {{ player.name }} 
            <span class="pos-indicator">({{ gameService.useNumericPositions() && player.positionNumber ? player.positionNumber : player.positionLabel }})</span>
          </span>
          <div class="player-info">
            <span class="time">{{ formatTime(player.playingTime || 0) }}</span>
            <div class="player-stats">
              <span class="stat">+{{ player.stats.plus }}</span>
              <span class="stat">-{{ player.stats.minus }}</span>
              <span class="stat">C{{ player.stats.clear }}</span>
            </div>
          </div>
        </div>
        <div *ngIf="fieldPlayers().length === 0" class="empty-state">
           No players on field. Click Edit Lineup to set starters.
        </div>
      </div>

      <!-- EDIT MODE -->
      <div class="edit-mode" *ngIf="isEditing">
        <div class="position-rows">
          <div *ngFor="let pos of startingPositions" class="edit-row">
            <label class="pos-label">{{ gameService.useNumericPositions() ? pos.number : pos.label }}</label>
            <select 
              class="player-select"
              [value]="selections[pos.label] || ''" 
              (change)="onSelectionChange(pos.label, $event)">
              <option value="">
                {{ originalAssignments[pos.label] ? '(Remove ' + originalAssignments[pos.label] + ')' : '-- Select Player --' }}
              </option>
              <option *ngFor="let p of getAvailablePlayers(pos.label)" [value]="p.id">
                {{ p.name }} {{ p.positionNumber ? '#' + p.positionNumber : '' }}
              </option>
            </select>
          </div>
        </div>
        <button class="save-btn" (click)="saveLineup()">Set Lineup</button>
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
      display: flex;
      flex-direction: column;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    h3 {
      margin: 0;
      color: #555;
    }
    .edit-btn {
      background: none;
      border: 1px solid #ccc;
      border-radius: 4px;
      padding: 4px 8px;
      cursor: pointer;
      font-size: 0.8em;
      color: #555;
    }
    .edit-btn:hover { background: #ddd; }
    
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
    .pos-indicator {
      font-weight: 400;
      color: #7f8c8d;
      font-size: 0.9em;
      margin-left: 4px;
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

    /* Edit Mode Styles */
    .edit-mode {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .position-rows {
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
    }
    .edit-row {
      display: flex;
      align-items: center;
      gap: 10px;
      background: white;
      padding: 8px;
      border-radius: 4px;
    }
    .pos-label {
      font-weight: 700;
      width: 50px;
      color: #7f8c8d;
      font-size: 0.9em;
    }
    .player-select {
      flex: 1;
      padding: 6px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-size: 0.9em;
    }
    .save-btn {
      background: #27ae60;
      color: white;
      border: none;
      padding: 12px;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      width: 100%;
    }
    .save-btn:hover { background: #219150; }
    .empty-state {
        text-align: center;
        color: #7f8c8d;
        padding: 20px;
        font-style: italic;
        font-size: 0.9em;
    }
  `]
})
export class StartersComponent {
  isEditing = false;
  selections: { [positionLabel: string]: string } = {}; // Map PositionLabel -> PlayerID
  originalAssignments: { [positionLabel: string]: string } = {}; // Map PositionLabel -> PlayerName

  constructor(public gameService: GameService) { }

  get fieldPlayers() {
    return () => this.gameService.players().filter(p => p.isOnField);
  }

  get allPlayers() {
    return () => this.gameService.players();
  }

  get startingPositions() {
    return this.gameService.STARTING_POSITIONS;
  }

  toggleEditMode() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      // Initialize selections based on current field players
      this.selections = {};
      this.originalAssignments = {};
      const currentFieldPlayers = this.gameService.players().filter(p => p.isOnField);

      // Try to map current players to their positions
      currentFieldPlayers.forEach(p => {
        if (p.positionLabel) {
          const cleanLabel = p.positionLabel.trim();
          this.selections[cleanLabel] = p.id;
          this.originalAssignments[cleanLabel] = p.name;
        }
      });
    }
  }

  onSelectionChange(positionLabel: string, event: Event) {
    const select = event.target as HTMLSelectElement;
    this.selections[positionLabel] = select.value;
  }

  getAvailablePlayers(currentPositionLabel: string) {
    const all = this.gameService.players();
    // Get list of IDs currently selected in OTHER slots
    // We only care about IDs that are actually assigned (truthy)
    const selectedElsewhereIds = Object.entries(this.selections)
      .filter(([pos, id]) => pos !== currentPositionLabel && !!id)
      .map(([_, id]) => id);

    // Return players who are NOT in that list
    return all.filter(p => !selectedElsewhereIds.includes(p.id));
  }

  saveLineup() {
    const assignments = Object.entries(this.selections)
      .filter(([_, id]) => !!id) // Only include filled slots
      .map(([pos, id]) => ({ positionLabel: pos, playerId: id }));

    this.gameService.setStartingLineup(assignments);
    this.isEditing = false;
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
