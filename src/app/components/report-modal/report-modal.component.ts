import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { Player } from '../../models/player.model';

interface PlayerReport {
  name: string;
  percentage: number;
  totalTouches: number;
  plus: number;
  minus: number;
  clear: number;
  playingTime: number;
}

@Component({
  selector: 'app-report-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="close()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Player Statistics Report</h2>
        
        <div class="report-header">
          <div class="total-stats">
            <div class="stat-box">
              <span class="label">Team Score</span>
              <span class="value">{{ gameService.totalScore() }}%</span>
            </div>
            <div class="stat-box">
              <span class="label">Total Touches</span>
              <span class="value">{{ gameService.totalTouches() }}</span>
            </div>
          </div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th class="sortable" (click)="sortBy('name')">
                Player 
                <span class="sort-indicator" *ngIf="sortColumn === 'name'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('percentage')">
                Score % 
                <span class="sort-indicator" *ngIf="sortColumn === 'percentage'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('playingTime')">
                Time 
                <span class="sort-indicator" *ngIf="sortColumn === 'playingTime'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('totalTouches')">
                Touches 
                <span class="sort-indicator" *ngIf="sortColumn === 'totalTouches'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('plus')">
                Plus (+) 
                <span class="sort-indicator" *ngIf="sortColumn === 'plus'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('minus')">
                Minus (-) 
                <span class="sort-indicator" *ngIf="sortColumn === 'minus'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
              <th class="sortable" (click)="sortBy('clear')">
                Clear (C) 
                <span class="sort-indicator" *ngIf="sortColumn === 'clear'">{{ sortDirection === 'asc' ? '▲' : '▼' }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let player of sortedPlayers; let i = index"
                [class.highlight-top]="i < 3">
              <td class="rank">{{ i + 1 }}</td>
              <td class="player-name">{{ player.name }}</td>
              <td class="percentage" 
                  [class.good]="player.percentage > 70"
                  [class.average]="player.percentage >= 50 && player.percentage <= 70"
                  [class.poor]="player.percentage < 50">
                {{ player.percentage }}%
              </td>
              <td class="time">{{ formatTime(player.playingTime) }}</td>
              <td class="touches">{{ player.totalTouches }}</td>
              <td class="plus">{{ player.plus }}</td>
              <td class="minus">{{ player.minus }}</td>
              <td class="clear">{{ player.clear }}</td>
            </tr>
          </tbody>
        </table>

        <div class="actions">
          <button (click)="exportToCSV()" class="export-btn">Export CSV</button>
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
      max-width: 800px;
      width: 90%;
      max-height: 85vh;
      overflow-y: auto;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 {
      margin-top: 0;
      color: #2c3e50;
      text-align: center;
      margin-bottom: 20px;
    }
    .report-header {
      margin-bottom: 25px;
    }
    .total-stats {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-bottom: 20px;
    }
    .stat-box {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 15px 30px;
      border-radius: 8px;
      text-align: center;
    }
    .stat-box .label {
      display: block;
      font-size: 0.85em;
      opacity: 0.9;
      margin-bottom: 5px;
    }
    .stat-box .value {
      display: block;
      font-size: 1.8em;
      font-weight: bold;
    }
    .report-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    .report-table th {
      background: #34495e;
      color: white;
      padding: 12px 8px;
      text-align: left;
      font-weight: 600;
      font-size: 0.9em;
    }
    .report-table td {
      padding: 10px 8px;
      border-bottom: 1px solid #ecf0f1;
    }
    .report-table tbody tr:hover {
      background: #f8f9fa;
    }
    .report-table tbody tr.highlight-top {
      background: #fff3cd;
    }
    .rank {
      font-weight: bold;
      color: #7f8c8d;
      text-align: center;
      width: 50px;
    }
    .player-name {
      font-weight: 600;
      color: #2c3e50;
    }
    .percentage {
      font-weight: bold;
      text-align: center;
    }
    .percentage.good { color: #27ae60; }
    .percentage.average { color: #f39c12; }
    .percentage.poor { color: #e74c3c; }
    .time {
      font-family: monospace;
      color: #555;
    }
    .touches {
      font-weight: 600;
      color: #2c3e50;
    }
    .plus { color: #27ae60; text-align: center; font-weight: 600; }
    .minus { color: #e74c3c; text-align: center; font-weight: 600; }
    .clear { color: #95a5a6; text-align: center; font-weight: 600; }
    td {
      text-align: center;
      padding: 12px 8px;
    }
    .actions {
      display: flex;
      gap: 10px;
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
    .export-btn {
      background: #27ae60;
      color: white;
    }
    .export-btn:hover {
      background: #229954;
    }
    .close-btn {
      background: #3498db;
      color: white;
    }
    .close-btn:hover {
      background: #2980b9;
    }
    .sortable {
      cursor: pointer;
      user-select: none;
    }
    .sortable:hover {
      background: #2c3e50;
    }
    .sort-indicator {
      margin-left: 5px;
      font-size: 0.8em;
    }
  `]
})
export class ReportModalComponent {
  constructor(public gameService: GameService) { }

  sortColumn: keyof PlayerReport = 'percentage';
  sortDirection: 'asc' | 'desc' = 'desc';

  get sortedPlayers(): PlayerReport[] {
    const players = this.gameService.players().map(player => {
      const plus = player.stats.plus;
      const minus = player.stats.minus;
      const clear = player.stats.clear;
      const totalTouches = plus + minus + clear;

      let percentage = 0;
      if (totalTouches > 0) {
        if (minus === 0 && plus === 0) {
          percentage = 0;
        } else if (minus === 0) {
          percentage = 100;
        } else {
          percentage = Math.round((plus / (plus + minus)) * 100);
        }
      }

      return {
        name: player.name,
        percentage,
        totalTouches,
        plus,
        minus,
        clear,
        playingTime: player.playingTime || 0
      };
    });

    // Sort based on current sort column and direction
    return players.sort((a, b) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];

      // Handle string comparison for name
      if (this.sortColumn === 'name') {
        aVal = (aVal as string).toLowerCase();
        bVal = (bVal as string).toLowerCase();
        if (this.sortDirection === 'asc') {
          return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        } else {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
      }

      // Numeric comparison
      if (this.sortDirection === 'asc') {
        return (aVal as number) - (bVal as number);
      } else {
        return (bVal as number) - (aVal as number);
      }
    });
  }

  sortBy(column: keyof PlayerReport) {
    if (this.sortColumn === column) {
      // Toggle direction if clicking same column
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // New column - default to descending for numbers, ascending for name
      this.sortColumn = column;
      this.sortDirection = column === 'name' ? 'asc' : 'desc';
    }
  }

  close() {
    const event = new CustomEvent('closeReport');
    window.dispatchEvent(event);
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  exportToCSV() {
    const opponent = this.gameService.opponent() || 'Unknown Opponent';
    const gameInfo = this.gameService.getGameInfo();
    const date = gameInfo.date || new Date().toISOString().split('T')[0];

    // CSV Headers
    const headers = ['Player', 'Score %', 'Playing Time', 'Total Touches', 'Plus (+)', 'Minus (-)', 'Clear (C)'];

    // CSV Rows - use the sorted players data
    const rows = this.sortedPlayers.map(player => [
      player.name,
      player.percentage.toString(),
      this.formatTime(player.playingTime),
      player.totalTouches.toString(),
      player.plus.toString(),
      player.minus.toString(),
      player.clear.toString()
    ]);

    // Add team totals row
    const teamTotals = [
      'TEAM TOTAL',
      this.gameService.totalScore().toString(),
      '',
      this.gameService.totalTouches().toString(),
      this.gameService.totalPlus().toString(),
      this.gameService.totalMinus().toString(),
      this.gameService.totalClear().toString()
    ];

    // Build CSV content
    let csvContent = `Game Statistics - ${opponent}\n`;
    csvContent += `Date: ${date}\n`;
    if (gameInfo.time) csvContent += `Time: ${gameInfo.time}\n`;
    if (gameInfo.location) csvContent += `Location: ${gameInfo.location}\n`;
    csvContent += '\n';
    csvContent += headers.join(',') + '\n';
    csvContent += rows.map(row => row.join(',')).join('\n');
    csvContent += '\n' + teamTotals.join(',');

    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    const filename = `game-stats-${opponent.replace(/\s+/g, '-')}-${date}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
