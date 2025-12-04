import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-game-info-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Game Information</h2>
        
        <div class="form-section">
          <label>Opponent Name</label>
          <div class="opponent-selection">
            <select [(ngModel)]="selectedOpponent" 
                    (change)="onOpponentSelect()"
                    class="form-select"
                    *ngIf="opponentsList.length > 0">
              <option value="">-- Select Previous Opponent --</option>
              <option *ngFor="let opp of opponentsList" [value]="opp">{{ opp }}</option>
              <option value="__new__">+ Add New Opponent</option>
            </select>
            <input *ngIf="showNewOpponentInput" 
                   [(ngModel)]="opponentName" 
                   placeholder="Enter new opponent name"
                   class="form-input">
            <input *ngIf="opponentsList.length === 0" 
                   [(ngModel)]="opponentName" 
                   placeholder="Enter opponent name"
                   class="form-input">
          </div>
        </div>

        <div class="form-section">
          <label>Date</label>
          <input type="date" 
                 [(ngModel)]="gameDate"
                 class="form-input">
        </div>

        <div class="form-section">
          <label>Time</label>
          <input type="time" 
                 [(ngModel)]="gameTime"
                 class="form-input">
        </div>

        <div class="form-section">
          <label>Location</label>
          <input [(ngModel)]="location" 
                 placeholder="Enter game location"
                 class="form-input">
        </div>

        <div class="actions">
          <button (click)="saveGameInfo()" class="save-btn">Save</button>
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
      max-width: 500px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 {
      margin-top: 0;
      color: #2c3e50;
      text-align: center;
      margin-bottom: 25px;
    }
    .form-section {
      margin-bottom: 20px;
    }
    label {
      display: block;
      font-weight: 600;
      color: #555;
      margin-bottom: 8px;
      font-size: 0.95em;
    }
    .form-input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1em;
      box-sizing: border-box;
      transition: border-color 0.2s;
    }
    .form-select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1em;
      box-sizing: border-box;
      transition: border-color 0.2s;
      background: white;
      cursor: pointer;
      margin-bottom: 10px;
    }
    .form-input:focus, .form-select:focus {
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
      padding: 10px 30px;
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
    .cancel-btn {
      background: #95a5a6;
      color: white;
    }
    .cancel-btn:hover {
      background: #7f8c8d;
    }
  `]
})
export class GameInfoModalComponent {
  @Output() close = new EventEmitter<void>();

  opponentName: string = '';
  gameDate: string = '';
  gameTime: string = '';
  location: string = '';
  opponentsList: string[] = [];
  selectedOpponent: string = '';
  showNewOpponentInput: boolean = false;

  constructor(private gameService: GameService) {
    const gameInfo = this.gameService.getGameInfo();
    this.opponentName = gameInfo.opponent;
    this.gameDate = gameInfo.date;
    this.gameTime = gameInfo.time;
    this.location = gameInfo.location;

    // Load opponents list
    this.opponentsList = this.gameService.getOpponentsList();

    // If current opponent is in the list, select it
    if (this.opponentName && this.opponentsList.includes(this.opponentName)) {
      this.selectedOpponent = this.opponentName;
    }
  }

  onOpponentSelect() {
    if (this.selectedOpponent === '__new__') {
      this.showNewOpponentInput = true;
      this.opponentName = '';
    } else if (this.selectedOpponent) {
      this.showNewOpponentInput = false;
      this.opponentName = this.selectedOpponent;
    }
  }

  saveGameInfo() {
    this.gameService.setGameInfo({
      opponent: this.opponentName,
      date: this.gameDate,
      time: this.gameTime,
      location: this.location
    });
    this.close.emit();
  }
}
