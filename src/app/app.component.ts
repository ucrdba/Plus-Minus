import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from './services/game.service';
import { FieldComponent } from './components/field/field.component';
import { BenchComponent } from './components/bench/bench.component';
import { StartersComponent } from './components/starters/starters.component';
import { RosterModalComponent } from './components/roster-modal/roster-modal.component';
import { ReportModalComponent } from './components/report-modal/report-modal.component';
import { GameInfoModalComponent } from './components/game-info-modal/game-info-modal.component';
import { SaveGameModalComponent } from './components/save-game-modal/save-game-modal.component';
import { GameHistoryModalComponent } from './components/game-history-modal/game-history-modal.component';
import { ImportRosterModalComponent } from './components/import-roster-modal/import-roster-modal.component';
import { Player } from './models/player.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FieldComponent, BenchComponent, StartersComponent, RosterModalComponent, ImportRosterModalComponent, ReportModalComponent, GameInfoModalComponent, SaveGameModalComponent, GameHistoryModalComponent],
  template: `
    <div class="app-container">
      <header>
        <div class="header-left">
          <h1>Soccer Stats Tracker</h1>
          <div class="opponent-input" *ngIf="!gameService.opponent()">
            <input type="text" 
                   placeholder="Enter opponent name..."
                   #opponentInput
                   (keydown.enter)="gameService.setOpponent(opponentInput.value); opponentInput.value = ''"
                   class="opponent-field">
          </div>
          <div class="opponent-display" *ngIf="gameService.opponent()">
            <span class="vs-label">vs</span>
            <span class="opponent-name" (dblclick)="gameService.setOpponent('')">{{ gameService.opponent() }}</span>
          </div>
        </div>
        <button class="manage-roster-btn" (click)="showGameInfoModal = true">Game Info</button>
        <button class="manage-roster-btn" (click)="showRosterModal = true">Manage Roster</button>
        <button class="manage-roster-btn" (click)="showImportModal = true">Import Roster</button>
        <button class="manage-roster-btn" (click)="showReportModal = true">View Report</button>
        <button class="manage-roster-btn" (click)="showHistoryModal = true">Game History</button>
        <div class="scoreboard">
          <div class="score-item">
            <span class="label">Total Score</span>
            <span class="value">{{ gameService.totalScore() }}%</span>
          </div>
          <div class="score-item">
            <span class="label">Total Touches</span>
            <span class="value">{{ gameService.totalTouches() }}</span>
          </div>
          <div class="score-item small">
            <span class="label">Plus</span>
            <span class="value">{{ gameService.totalPlus() }}</span>
          </div>
          <div class="score-item small">
            <span class="label">Minus</span>
            <span class="value">{{ gameService.totalMinus() }}</span>
          </div>
          <div class="score-item small">
            <span class="label">Clear</span>
            <span class="value">{{ gameService.totalClear() }}</span>
          </div>
        </div>
        <div class="game-clock">
          <span class="clock-display">{{ formatGameTime(gameService.gameElapsedTime()) }}</span>
        </div>
        <button class="clock-btn" 
                [class.running]="gameService.isClockRunning()"
                (click)="gameService.toggleClock()">
          {{ gameService.isClockRunning() ? '⏸ Pause' : '▶ Start' }}
        </button>
        <button class="manage-roster-btn" (click)="showSaveGameModal = true">Save Game</button>
        <button class="toggle-bench" (click)="toggleBench()">
          {{ showBench ? 'Hide Players' : 'Show Players' }}
        </button>
      </header>

      <main>
        <div class="side-panel" *ngIf="showBench">
          <app-starters></app-starters>
        </div>
        <div class="field-area" [class.full-width]="!showBench">
          <app-field (playerSelected)="onFieldPlayerSelected($event)"></app-field>
        </div>
        <div class="side-panel" *ngIf="showBench">
          <app-bench (playerSelected)="onBenchPlayerSelected($event)"></app-bench>
        </div>
      </main>

      <div class="substitution-modal" *ngIf="pendingSub">
        <div class="modal-content">
          <h3>Confirm Substitution</h3>
          <p>
            Swap <strong>{{ pendingSub.field.name }}</strong> with 
            <strong>{{ pendingSub.bench.name }}</strong>?
          </p>
          <div class="actions">
            <button (click)="confirmSub()">Confirm</button>
            <button (click)="cancelSub()" class="cancel">Cancel</button>
          </div>
        </div>
      </div>

      <app-roster-modal *ngIf="showRosterModal" (close)="showRosterModal = false"></app-roster-modal>
      <app-import-roster-modal *ngIf="showImportModal" (close)="showImportModal = false"></app-import-roster-modal>
      <app-report-modal *ngIf="showReportModal"></app-report-modal>
      <app-game-info-modal *ngIf="showGameInfoModal" (close)="showGameInfoModal = false"></app-game-info-modal>
      <app-save-game-modal *ngIf="showSaveGameModal" (close)="showSaveGameModal = false"></app-save-game-modal>
      <app-game-history-modal *ngIf="showHistoryModal"></app-game-history-modal>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }
    header {
      background: linear-gradient(to right, #2c3e50, #3498db);
      color: white;
      padding: 15px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 100;
    }
    .toggle-bench {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      color: white;
      padding: 6px 12px;
      font-size: 0.9em;
      transition: background 0.2s;
    }
    .toggle-bench:hover {
      background: rgba(255,255,255,0.3);
    }
    .manage-roster-btn {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      color: white;
      padding: 6px 12px;
      font-size: 0.9em;
      border-radius: 4px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .manage-roster-btn:hover {
      background: rgba(255,255,255,0.3);
    }
    .clock-btn {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      color: white;
      padding: 8px 16px;
      font-size: 1em;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 600;
    }
    .clock-btn:hover {
      background: rgba(255,255,255,0.3);
    }
    .clock-btn.running {
      background: rgba(46, 204, 113, 0.3);
      border-color: rgba(46, 204, 113, 0.6);
    }
    .clock-btn.running:hover {
      background: rgba(46, 204, 113, 0.4);
    }
    h1 { margin: 0; font-size: 1.5em; }
    .header-left {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .opponent-input {
      display: flex;
      align-items: center;
    }
    .opponent-field {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.4);
      color: white;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 0.9em;
      width: 200px;
    }
    .opponent-field::placeholder {
      color: rgba(255,255,255,0.6);
    }
    .opponent-field:focus {
      outline: none;
      background: rgba(255,255,255,0.3);
    }
    .opponent-display {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .vs-label {
      font-size: 0.9em;
      opacity: 0.8;
    }
    .opponent-name {
      font-weight: 600;
      font-size: 1.1em;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
      transition: background 0.2s;
    }
    .opponent-name:hover {
      background: rgba(255,255,255,0.2);
    }
    .game-clock {
      background: rgba(0,0,0,0.3);
      padding: 8px 20px;
      border-radius: 6px;
      border: 2px solid rgba(255,255,255,0.3);
    }
    .clock-display {
      font-family: 'Courier New', monospace;
      font-size: 1.8em;
      font-weight: bold;
      color: #00ff00;
      text-shadow: 0 0 10px rgba(0,255,0,0.5);
      letter-spacing: 2px;
    }
    .scoreboard {
      display: flex;
      gap: 20px;
    }
    .score-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .score-item .label { font-size: 0.8em; opacity: 0.8; }
    .score-item .value { font-size: 1.2em; font-weight: bold; }
    .score-item.small .value { font-size: 1em; }

    main {
      flex: 1;
      display: flex;
      padding: 20px;
      gap: 20px;
      overflow: hidden;
      min-height: 0;
    }
    .field-area {
      flex: 3;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.3s ease;
    }
    .field-area.full-width {
      flex: 1;
    }
    .side-panel {
      flex: 1;
      min-width: 200px;
    }

    .substitution-modal {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    .modal-content {
      background: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    }
    .actions {
      margin-top: 20px;
      display: flex;
      justify-content: center;
      gap: 10px;
    }
    button {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      background: #28a745;
      color: white;
      font-weight: bold;
    }
    button.cancel {
      background: #dc3545;
    }
  `]
})
export class AppComponent {
  selectedFieldPlayer: Player | null = null;
  selectedBenchPlayer: Player | null = null;
  showBench = true;
  showRosterModal = false;
  showImportModal = false;
  showReportModal = false;
  showGameInfoModal = false;
  showSaveGameModal = false;
  showHistoryModal = false;

  pendingSub: { field: Player, bench: Player } | null = null;

  constructor(public gameService: GameService) {
    // Listen for report close event
    window.addEventListener('closeReport', () => {
      this.showReportModal = false;
    });
    // Listen for history close event
    window.addEventListener('closeHistory', () => {
      this.showHistoryModal = false;
    });
  }

  onFieldPlayerSelected(player: Player) {
    this.selectedFieldPlayer = player;
    this.checkSub();
  }

  onBenchPlayerSelected(player: Player) {
    this.selectedBenchPlayer = player;
    this.checkSub();
  }

  checkSub() {
    if (this.selectedFieldPlayer && this.selectedBenchPlayer) {
      this.pendingSub = {
        field: this.selectedFieldPlayer,
        bench: this.selectedBenchPlayer
      };
    }
  }

  confirmSub() {
    if (this.pendingSub) {
      this.gameService.substitute(this.pendingSub.field.id, this.pendingSub.bench.id);
      this.resetSelection();
    }
  }

  cancelSub() {
    this.resetSelection();
  }

  resetSelection() {
    this.selectedFieldPlayer = null;
    this.selectedBenchPlayer = null;
    this.pendingSub = null;
    // Note: FieldComponent maintains its own selected state visually, 
    // might need to reset it via ViewChild or shared state if we want to clear the highlight.
    // For now, it's fine.
  }

  toggleBench() {
    this.showBench = !this.showBench;
  }

  formatGameTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}


