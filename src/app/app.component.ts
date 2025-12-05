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
      <header class="main-header">
        <!-- Top Row: Identity & Primary Actions -->
        <div class="header-top">
          <div class="brand-section">
            <div class="logo-text">
              <span class="icon">⚽</span>
              <h1>Soccer Stats</h1>
            </div>
            <div class="divider"></div>
            <div class="match-info">
              <div class="opponent-input" *ngIf="!gameService.opponent()">
                <input type="text" 
                       placeholder="VS Opponent..."
                       #opponentInput
                       (keydown.enter)="gameService.setOpponent(opponentInput.value); opponentInput.value = ''"
                       class="opponent-field">
              </div>
              <div class="opponent-display" *ngIf="gameService.opponent()">
                <span class="vs-label">VS</span>
                <span class="opponent-name" (dblclick)="gameService.setOpponent('')">{{ gameService.opponent() }}</span>
              </div>
            </div>
          </div>

          <div class="controls-section">
            <div class="button-group">
              <button class="nav-btn" (click)="showGameInfoModal = true" title="Game Info">
                <span class="btn-icon">ℹ️</span> Info
              </button>
              <button class="nav-btn" (click)="showRosterModal = true" title="Manage Roster">
                <span class="btn-icon">📋</span> Roster
              </button>
              <button class="nav-btn" (click)="showImportModal = true" title="Import Roster">
                <span class="btn-icon">📥</span> Import
              </button>
              <button class="nav-btn" (click)="showReportModal = true" title="View Report">
                <span class="btn-icon">📊</span> Report
              </button>
              <button class="nav-btn" (click)="showHistoryModal = true" title="Game History">
                <span class="btn-icon">📜</span> History
              </button>
            </div>
            <div class="separator"></div>
            <div class="action-group">
              <button class="action-btn save" (click)="showSaveGameModal = true">
                💾 Save
              </button>
              <button class="action-btn reset" (click)="showResetConfirmation = true" title="Reset Game">
                🔄 Reset
              </button>
              <button class="action-btn toggle" (click)="toggleBench()">
                {{ showBench ? '👁️ Hide Players' : '👁️ Show Players' }}
              </button>
              <button class="action-btn toggle" (click)="gameService.togglePositionFormat()" title="Toggle Position Format">
                {{ gameService.useNumericPositions() ? '🔤 ABC' : '🔢 #' }}
              </button>
              <button class="action-btn toggle" (click)="toggleFullscreen()" title="Toggle Fullscreen">
                {{ isFullscreen ? '↙️ Exit Full' : '↗️ Fullscreen' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Bottom Row: Scoreboard & Clock -->
        <div class="header-bottom">
          <div class="scoreboard-panel">
            <div class="stat-card primary">
              <span class="stat-label">Score</span>
              <span class="stat-value">{{ gameService.totalScore() }}<small>%</small></span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-card">
              <span class="stat-label">Touches</span>
              <span class="stat-value">{{ gameService.totalTouches() }}</span>
            </div>
            <div class="stat-card small">
              <span class="stat-label">Plus</span>
              <span class="stat-value plus">+{{ gameService.totalPlus() }}</span>
            </div>
            <div class="stat-card small">
              <span class="stat-label">Minus</span>
              <span class="stat-value minus">-{{ gameService.totalMinus() }}</span>
            </div>
            <div class="stat-card small">
              <span class="stat-label">Clear</span>
              <span class="stat-value clear">{{ gameService.totalClear() }}</span>
            </div>
          </div>

          <div class="clock-panel">
            <div class="digital-clock">
              {{ formatGameTime(gameService.gameElapsedTime()) }}
            </div>
            <button class="clock-control" 
                    [class.running]="gameService.isClockRunning()"
                    (click)="gameService.toggleClock()">
              {{ gameService.isClockRunning() ? '⏸' : '▶' }}
            </button>
          </div>
        </div>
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

      <div class="substitution-modal" *ngIf="showResetConfirmation">
        <div class="modal-content">
          <h3>Reset Game?</h3>
          <p>
            Are you sure you want to reset the current game?<br>
            All stats and time will be cleared. This cannot be undone.
          </p>
          <div class="actions">
            <button (click)="confirmReset()" class="danger-btn">Reset Game</button>
            <button (click)="showResetConfirmation = false" class="cancel">Cancel</button>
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
      font-family: 'Inter', 'Segoe UI', Roboto, sans-serif;
      background: #f0f2f5;
    }

    /* Main Header Styles */
    .main-header {
      background: #1a252f;
      color: white;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(0,0,0,0.25);
      z-index: 100;
      position: relative;
    }

    /* Top Row */
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      background: rgba(255,255,255,0.03);
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }

    .brand-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .logo-text {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .logo-text .icon { font-size: 1.2em; }
    .logo-text h1 { 
      margin: 0; 
      font-size: 1.1em; 
      font-weight: 700; 
      letter-spacing: 0.5px;
      color: #ecf0f1;
    }

    .divider {
      width: 1px;
      height: 20px;
      background: rgba(255,255,255,0.2);
    }

    .match-info {
      display: flex;
      align-items: center;
    }

    .opponent-field {
      background: rgba(0,0,0,0.2);
      border: 1px solid rgba(255,255,255,0.1);
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.9em;
      width: 180px;
      transition: all 0.2s;
    }
    .opponent-field:focus {
      outline: none;
      background: rgba(0,0,0,0.4);
      border-color: #3498db;
    }

    .opponent-display {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(0,0,0,0.2);
      padding: 4px 12px;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.05);
    }

    .vs-label {
      font-size: 0.75em;
      font-weight: 800;
      color: #95a5a6;
      letter-spacing: 1px;
    }

    .opponent-name {
      font-weight: 600;
      color: #fff;
      cursor: pointer;
    }

    /* Controls Section */
    .controls-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .button-group {
      display: flex;
      gap: 5px;
    }

    .nav-btn {
      background: transparent;
      border: none;
      color: #bdc3c7;
      padding: 6px 10px;
      font-size: 0.85em;
      font-weight: 500;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .nav-btn:hover {
      background: rgba(255,255,255,0.1);
      color: white;
    }

    .separator {
      width: 1px;
      height: 20px;
      background: rgba(255,255,255,0.1);
    }

    .action-group {
      display: flex;
      gap: 8px;
    }

    .action-btn {
      padding: 6px 14px;
      border: none;
      border-radius: 4px;
      font-size: 0.85em;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .action-btn.save {
      background: #27ae60;
      color: white;
    }
    .action-btn.save:hover { background: #219150; }

    .action-btn.reset {
      background: #e67e22;
      color: white;
    }
    .action-btn.reset:hover { background: #d35400; }

    .action-btn.toggle {
      background: #34495e;
      color: #ecf0f1;
    }
    .action-btn.toggle:hover { background: #2c3e50; }


    /* Bottom Row */
    .header-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      background: linear-gradient(to right, #2c3e50, #34495e);
    }

    .scoreboard-panel {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .stat-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 10px;
    }

    .stat-card.primary {
      padding-right: 20px;
    }

    .stat-card.primary .stat-value {
      font-size: 1.8em;
      color: #f1c40f;
    }

    .stat-divider {
      width: 1px;
      height: 30px;
      background: rgba(255,255,255,0.1);
    }

    .stat-label {
      font-size: 0.7em;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #95a5a6;
      margin-bottom: 2px;
    }

    .stat-value {
      font-family: 'Oswald', sans-serif; /* Fallback to sans-serif if not loaded */
      font-weight: 700;
      font-size: 1.4em;
      line-height: 1;
    }

    .stat-value.plus { color: #2ecc71; }
    .stat-value.minus { color: #e74c3c; }
    .stat-value.clear { color: #bdc3c7; }

    /* Clock Panel */
    .clock-panel {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(0,0,0,0.3);
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
    }

    .digital-clock {
      font-family: 'Courier New', monospace;
      font-size: 1.8em;
      font-weight: bold;
      color: #2ecc71;
      text-shadow: 0 0 10px rgba(46, 204, 113, 0.3);
      letter-spacing: 2px;
      min-width: 100px;
      text-align: center;
    }

    .clock-control {
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      color: white;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 1em;
    }

    .clock-control:hover {
      background: rgba(255,255,255,0.1);
      border-color: white;
    }

    .clock-control.running {
      border-color: #e74c3c;
      color: #e74c3c;
    }
    .clock-control.running:hover {
      background: rgba(231, 76, 60, 0.1);
    }

    /* Main Content Layout */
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

    /* Modals */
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
    button.cancel {
      background: #dc3545;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
    }
    button.danger-btn {
      background: #c0392b;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
    }
    button.danger-btn:hover {
      background: #a93226;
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
  showResetConfirmation = false;
  isFullscreen = false;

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
    // Listen for fullscreen change events
    document.addEventListener('fullscreenchange', () => {
      this.isFullscreen = !!document.fullscreenElement;
    });
  }

  confirmReset() {
    this.gameService.clearCurrentGame();
    this.showResetConfirmation = false;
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

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  formatGameTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}
