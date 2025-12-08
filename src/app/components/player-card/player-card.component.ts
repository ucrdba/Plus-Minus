import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Player } from '../../models/player.model';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-player-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="player-card" 
         [class.bench]="!player.isOnField" 
         [class.border-red]="player.isOnField && getPercentage() < 50"
         [class.border-yellow]="player.isOnField && getPercentage() >= 50 && getPercentage() <= 70"
         [class.border-green]="player.isOnField && getPercentage() > 70"
         (click)="select.emit(player)">
      <div class="name-container">
        <div class="name" *ngIf="!isEditing" (dblclick)="startEditing($event)" title="Double click to edit">
          <span class="position-display">{{ getPositionDisplay() }}</span>
          {{ player.name }}
          <span class="uniform-number" *ngIf="player.positionNumber">({{ player.positionNumber }})</span>
        </div>
        <input *ngIf="isEditing" 
               [value]="player.name" 
               (blur)="saveName($event)" 
               (keydown.enter)="saveName($event)"
               (click)="$event.stopPropagation()"
               class="name-input">
      </div>
      
      <div class="stats-row" *ngIf="player.isOnField">
        <div class="stat-group">
          <span class="label" (click)="onAction($event, 'decrement-plus')" title="Click to decrease">Plus</span>
          <span class="value plus">{{ player.stats.plus || 0 }}</span>
          <button class="btn-plus" (click)="onAction($event, 'plus')">+</button>
        </div>
        
        <div class="stat-group">
          <span class="label" (click)="onAction($event, 'decrement-minus')" title="Click to decrease">Minus</span>
          <span class="value minus">{{ player.stats.minus || 0 }}</span>
          <button class="btn-minus" (click)="onAction($event, 'minus')">-</button>
        </div>
        
        <div class="stat-group">
          <span class="label" (click)="onAction($event, 'decrement-clear')" title="Click to decrease">Clear</span>
          <span class="value">{{ player.stats.clear || 0 }}</span>
          <button class="btn-clear" (click)="onAction($event, 'clear')">C</button>
        </div>
      </div>

      <!-- Show stats summary on bench -->
      <div class="bench-stats" *ngIf="!player.isOnField && (player.stats.plus > 0 || player.stats.minus > 0 || player.stats.clear > 0)">
        <span class="stat-summary plus" *ngIf="player.stats.plus > 0">+{{ player.stats.plus }}</span>
        <span class="stat-summary minus" *ngIf="player.stats.minus > 0">-{{ player.stats.minus }}</span>
        <span class="stat-summary clear" *ngIf="player.stats.clear > 0">C{{ player.stats.clear }}</span>
      </div>

      <div class="total-score" *ngIf="player.isOnField">
        Score: <span [class.positive]="(player.stats.plus - player.stats.minus) > 0"
                     [class.negative]="(player.stats.plus - player.stats.minus) < 0">
          {{ player.stats.plus - player.stats.minus }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    .player-card {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      border-radius: 8px;
      padding: 6px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
      width: 100px;
      border: 1px solid rgba(255,255,255,0.4);
      /* Performance optimization */
      will-change: transform;
      backface-visibility: hidden;
    }
    .player-card:hover {
      /* Use translateY instead of scale to prevent hit-test flickering */
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0,0,0,0.2);
            z-index: 1000;
      background: white;
      filter: brightness(1.02);
    }
    .player-card.bench {
      width: 100%;
      margin-bottom: 6px;
      padding: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
    }
    .border-red {
      border: 3px solid #e74c3c !important;
    }
    .border-yellow {
      border: 3px solid #f39c12 !important;
    }
    .border-green {
      border: 3px solid #27ae60 !important;
    }
    .name {
      font-weight: 700;
      margin-bottom: 4px;
      color: #2c3e50;
      font-size: 0.85em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .position-display {
      color: #7f8c8d;
      margin-right: 4px;
      font-weight: 800;
    }
    .uniform-number {
      font-weight: 500;
      color: #7f8c8d;
      font-size: 0.9em;
      margin-left: 2px;
    }
    .name-input {
      width: 100%;
      font-size: 0.85em;
      text-align: center;
      border: 1px solid #ccc;
      border-radius: 4px;
      padding: 2px;
      margin-bottom: 4px;
    }
    .bench .name { margin-bottom: 0; font-size: 0.95em; }
    .bench .name-input { margin-bottom: 0; font-size: 0.95em; text-align: left; }
    
    .stats-row {
      display: flex;
      justify-content: center;
      gap: 2px;
      background: rgba(0,0,0,0.03);
      padding: 2px;
      border-radius: 4px;
    }
    .stat-group {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 28px;
    }
    .label {
      font-size: 0.5em;
      text-transform: uppercase;
      color: #95a5a6;
      font-weight: 600;
      margin-bottom: 1px;
      cursor: pointer;
    }
    .label:hover {
      color: #7f8c8d;
      text-decoration: underline;
    }
    .value {
      font-weight: 800;
      font-size: 0.85em;
      line-height: 1;
      margin-bottom: 2px;
    }
    .value.plus { color: #27ae60; }
    .value.minus { color: #c0392b; }

    button {
      border: none;
      color: white;
      border-radius: 3px;
      width: 100%;
      height: 16px;
      font-size: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      line-height: 1;
    }
    .btn-plus { background: #2ecc71; }
    .btn-plus:hover { background: #27ae60; }
    
    .btn-minus { background: #e74c3c; }
    .btn-minus:hover { background: #c0392b; }
    
    .btn-clear { background: #95a5a6; font-size: 8px; }
    .btn-clear:hover { background: #7f8c8d; }

    .total-score {
      margin-top: 4px;
      font-size: 0.75em;
      font-weight: 700;
      color: #34495e;
      border-top: 1px solid rgba(0,0,0,0.05);
      padding-top: 2px;
    }
    .total-score span.positive { color: #27ae60; }
    .total-score span.negative { color: #e74c3c; }

    .bench-stats {
      margin-top: 4px;
      display: flex;
      gap: 6px;
      justify-content: center;
      font-size: 0.75em;
      font-weight: 600;
    }
    .stat-summary {
      padding: 2px 6px;
      border-radius: 3px;
      background: rgba(0,0,0,0.05);
    }
    .stat-summary.plus { color: #27ae60; }
    .stat-summary.minus { color: #e74c3c; }
    .stat-summary.clear { color: #7f8c8d; }
  `]
})
export class PlayerCardComponent {
  @Input() player!: Player;
  @Output() action = new EventEmitter<'plus' | 'minus' | 'clear' | 'decrement-plus' | 'decrement-minus' | 'decrement-clear'>();
  @Output() select = new EventEmitter<Player>();

  @Output() nameChange = new EventEmitter<string>();

  isEditing = false;

  constructor(public gameService: GameService) { }

  getPositionDisplay(): string {
    const label = this.player.positionLabel;
    if (!label) return '';

    const useNumbers = this.gameService.useNumericPositions();
    if (useNumbers) {
      const def = this.gameService.STARTING_POSITIONS.find(sp => sp.label === label);
      return def ? def.number : label;
    }
    return label;
  }

  onAction(event: Event, type: 'plus' | 'minus' | 'clear' | 'decrement-plus' | 'decrement-minus' | 'decrement-clear') {
    event.stopPropagation();
    this.action.emit(type);
  }

  startEditing(event: Event) {
    event.stopPropagation();
    this.isEditing = true;
    // Simple timeout to focus input after it renders
    setTimeout(() => {
      const input = document.querySelector('.name-input') as HTMLInputElement;
      if (input) input.focus();
    }, 0);
  }

  saveName(event: any) {
    const newName = event.target.value;
    this.isEditing = false;
    if (newName && newName !== this.player.name) {
      this.nameChange.emit(newName);
    }
  }

  getPercentage(): number {
    const plus = this.player.stats.plus;
    const minus = this.player.stats.minus;
    const clear = this.player.stats.clear;
    if (plus === 0 && minus === 0 && clear === 0) return 0;
    if (minus === 0 && plus === 0) return 0;
    if (minus === 0) return 100;
    return Math.round((plus / (plus + minus)) * 100);
  }
}
