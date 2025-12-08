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
        
        <div class="import-section">
          <label>Import from CSV</label>
          <div class="import-controls">
            <input type="file" 
                   #fileInput
                   accept=".csv"
                   (change)="onFileSelected($event)"
                   class="file-input">
            <button (click)="fileInput.click()" class="import-btn">Choose CSV File</button>
            <button (click)="downloadTemplate()" class="template-btn">Download Template</button>
            <span class="file-name" *ngIf="selectedFileName">{{ selectedFileName }}</span>
          </div>
          <p class="import-hint">CSV format: Opponent,Date,Time,Location</p>
        </div>

        <div class="divider">
          <span>OR Enter Manually</span>
        </div>
        
        <div class="form-section">
          <label>Opponent Name</label>
          <div class="opponent-selection">
            <select [(ngModel)]="selectedOpponent" 
                    (change)="onOpponentSelect()"
                    class="form-select">
              <option value="">-- Select Previous Opponent --</option>
              <option *ngFor="let opp of opponentsList" [value]="opp">{{ opp }}</option>
              <option value="__new__">+ Add New Opponent</option>
            </select>
            <input *ngIf="showNewOpponentInput || opponentsList.length === 0" 
                   [(ngModel)]="opponentName" 
                   placeholder="Enter opponent name"
                   class="form-input opponent-input">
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
          <button (click)="resetPositions()" class="positions-btn">Reset Layout</button>
          <button (click)="resetRoster()" class="reset-btn">Starting Lineup</button>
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
    .opponent-input {
      margin-top: 10px;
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
    .reset-btn {
      background: #e67e22;
      color: white;
    }
    .reset-btn:hover {
      background: #d35400;
    }
    .positions-btn {
      background: #8e44ad;
      color: white;
    }
    .positions-btn:hover {
      background: #732d91;
    }
    .import-section {
      margin-bottom: 20px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border: 2px dashed #ddd;
    }
    .import-controls {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 8px;
      flex-wrap: wrap;
    }
    .file-input {
      display: none;
    }
    .import-btn {
      background: #3498db;
      color: white;
      padding: 8px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
      font-size: 0.9em;
    }
    .import-btn:hover {
      background: #2980b9;
    }
    .template-btn {
      background: #9b59b6;
      color: white;
      padding: 8px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
      font-size: 0.9em;
    }
    .template-btn:hover {
      background: #8e44ad;
    }
    .file-name {
      font-size: 0.9em;
      color: #27ae60;
      font-weight: 600;
    }
    .import-hint {
      margin: 8px 0 0 0;
      font-size: 0.85em;
      color: #7f8c8d;
      font-style: italic;
    }
    .divider {
      text-align: center;
      margin: 25px 0;
      position: relative;
    }
    .divider::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      height: 1px;
      background: #ddd;
    }
    .divider span {
      background: white;
      padding: 0 15px;
      position: relative;
      color: #7f8c8d;
      font-size: 0.9em;
      font-weight: 600;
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
  selectedFileName: string = '';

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

  downloadTemplate() {
    const csvContent = `Opponent,Date,Time,Location
Eagles FC,2025-12-05,14:00,Central Park Field 3
Thunder United,2025-12-12,16:30,Riverside Stadium
Phoenix FC,2025-12-19,10:00,North Field Complex`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'game-info-template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    this.selectedFileName = file.name;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csvContent = e.target?.result as string;
      this.parseCSV(csvContent);
    };
    reader.readAsText(file);
  }

  parseCSV(csvContent: string) {
    try {
      const lines = csvContent.split('\n').map(line => line.trim()).filter(line => line);

      if (lines.length === 0) {
        alert('CSV file is empty');
        return;
      }

      // Check if first line is a header (contains "Opponent" or similar)
      const firstLine = lines[0];
      const hasHeader = firstLine.toLowerCase().includes('opponent') ||
        firstLine.toLowerCase().includes('date');

      // Get all data lines (skip header if present)
      const dataLines = hasHeader ? lines.slice(1) : lines;

      if (dataLines.length === 0) {
        alert('No data found in CSV file');
        return;
      }

      let importedCount = 0;
      const games = this.gameService.getGameHistory();

      console.log('Total data lines to process:', dataLines.length);
      console.log('Data lines:', dataLines);

      // Process each line
      for (const dataLine of dataLines) {
        const values = this.parseCSVLine(dataLine);
        console.log('Processing line:', dataLine);
        console.log('Parsed values:', values);

        if (values.length >= 2) { // At minimum need opponent and date
          const opponent = values[0] || '';
          let gameDate = '';
          const gameTime = values[2] || '';
          const location = values[3] || '';

          // Parse date - handle various formats
          const dateStr = values[1];
          if (dateStr) {
            const parsedDate = new Date(dateStr);
            if (!isNaN(parsedDate.getTime())) {
              gameDate = parsedDate.toISOString().split('T')[0];
            } else {
              gameDate = dateStr;
            }
          }

          console.log('Checking game:', { opponent, gameDate, gameTime, location });

          // Check if this game already exists
          const existingGame = games.find(g =>
            g.opponent === opponent &&
            g.date === gameDate &&
            g.time === gameTime
          );

          console.log('Existing game found?', !!existingGame);

          if (!existingGame && opponent && gameDate) {
            // Create a new game entry with empty stats
            const gameId = Date.now().toString() + '_' + importedCount;
            const newGame = {
              id: gameId,
              opponent: opponent,
              date: gameDate,
              time: gameTime,
              location: location,
              players: [],
              teamStats: {
                totalPlus: 0,
                totalMinus: 0,
                totalClear: 0,
                totalScore: 0,
                totalTouches: 0
              },
              savedAt: Date.now()
            };

            games.push(newGame);
            importedCount++;
            console.log('Game imported:', newGame);
          } else {
            console.log('Game skipped - already exists or missing data');
          }
        } else {
          console.log('Line skipped - not enough values');
        }
      }

      if (importedCount > 0) {
        // Save updated games history
        localStorage.setItem('soccer-games-history', JSON.stringify(games));

        // Refresh the opponents list
        this.opponentsList = this.gameService.getOpponentsList();

        // If only one game was imported, set it as the current game info
        if (dataLines.length === 1) {
          const values = this.parseCSVLine(dataLines[0]);
          if (values.length >= 1) {
            this.opponentName = values[0] || '';
            this.selectedOpponent = this.opponentName;
            this.showNewOpponentInput = false;
          }
          if (values.length >= 2) {
            const dateStr = values[1];
            if (dateStr) {
              const parsedDate = new Date(dateStr);
              if (!isNaN(parsedDate.getTime())) {
                this.gameDate = parsedDate.toISOString().split('T')[0];
              } else {
                this.gameDate = dateStr;
              }
            }
          }
          if (values.length >= 3) {
            this.gameTime = values[2] || '';
          }
          if (values.length >= 4) {
            this.location = values[3] || '';
          }

          // Auto-save the imported game information
          this.gameService.setGameInfo({
            opponent: this.opponentName,
            date: this.gameDate,
            time: this.gameTime,
            location: this.location
          });
        }

        alert(`${importedCount} game(s) imported successfully! You can now select them from the opponent dropdown.`);
      } else {
        alert('No new games to import. All games already exist in history.');
      }
    } catch (error) {
      console.error('Error parsing CSV:', error);
      alert('Error parsing CSV file. Please check the format.');
    }
  }

  parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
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

  resetRoster() {
    if (confirm('Are you sure you want to revert to the default Starting Lineup? This will replace all current players and stats.')) {
      this.gameService.resetRoster();
    }
  }

  resetPositions() {
    if (confirm('Reset all field players to their default formation positions?')) {
      this.gameService.resetFieldPositions();
      this.close.emit();
    }
  }
}
