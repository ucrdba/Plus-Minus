import { Component, signal, computed, Output, EventEmitter, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { PlayerCardComponent } from '../player-card/player-card.component';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-field',
  standalone: true,
  imports: [CommonModule, PlayerCardComponent],
  template: `
    <div class="field-container">
      <div class="field" #fieldElement>
        <!-- Field Markings -->
        <div class="center-circle"></div>
        <div class="center-line"></div>
        <div class="penalty-area left"></div>
        <div class="penalty-area right"></div>

        <!-- Players -->
        <div *ngFor="let player of fieldPlayers()" 
             class="player-position"
             [style.left.%]="player.position.x"
             [style.top.%]="player.position.y"
             [class.selected]="selectedPlayer()?.id === player.id"
             [class.dragging]="draggingPlayerId === player.id"
             [class.drop-target]="isDragOver"
             (mousedown)="onDragStart($event, player)"
             (touchstart)="onTouchStart($event, player)"
             (click)="selectPlayer(player)"
             (dragover)="onDragOver($event)"
             (dragleave)="onDragLeave($event)"
             (drop)="onDrop($event, player)">
          <app-player-card 
            [player]="player"
            (action)="handleAction(player.id, $event)"
            (nameChange)="gameService.updatePlayerName(player.id, $event)">
          </app-player-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    .field-container {
      width: 100%;
      height: 100%;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .field {
      width: 100%;
      max-width: 1200px;
      aspect-ratio: 16 / 9;
      min-height: 400px;
      background-color: #81C784;
      background-image: 
        repeating-linear-gradient(
          to right,
          #81C784,
          #81C784 10%,
          #66BB6A 10%,
          #66BB6A 20%
        );
      position: relative;
      border: 4px solid rgba(255,255,255,0.8);
      border-radius: 8px;
      overflow: hidden;
      box-shadow: inset 0 0 50px rgba(0,0,0,0.2);
    }
    /* Field Markings */
    .center-line {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(255,255,255,0.6);
      transform: translateX(-50%);
    }
    .center-circle {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 120px;
      height: 120px;
      border: 2px solid rgba(255,255,255,0.6);
      border-radius: 50%;
      transform: translate(-50%, -50%);
    }
    .penalty-area {
      position: absolute;
      top: 50%;
      width: 120px;
      height: 260px;
      border: 2px solid rgba(255,255,255,0.6);
      transform: translateY(-50%);
      background: rgba(255,255,255,0.05);
    }
    .penalty-area.left { left: 0; }
    .penalty-area.right { right: 0; }

    .player-position {
      position: absolute;
      transform: translate(-50%, -50%);
      transition: none;
      z-index: 10;
      cursor: move;
      touch-action: none; /* Prevent browser handling of gestures */
    }
    .player-position:hover {
      z-index: 1000;
    }
    .player-position.dragging {
      z-index: 100;
      opacity: 0.8;
    }
    .player-position.selected {
      z-index: 20;
    }
    .player-position.selected ::ng-deep .player-card {
      border: 2px solid yellow;
      box-shadow: 0 0 10px yellow;
    }
    .player-position.drop-target ::ng-deep .player-card {
      border: 3px dashed #3498db;
      background: rgba(52, 152, 219, 0.1);
    }
  `]
})
export class FieldComponent {
  selectedPlayer = signal<Player | null>(null);
  @Output() playerSelected = new EventEmitter<Player>();

  fieldPlayers = computed(() => this.gameService.players().filter(p => p.isOnField));

  draggingPlayerId: string | null = null;
  dragStartX = 0;
  dragStartY = 0;
  fieldRect: DOMRect | null = null;
  isDragOver = false;

  constructor(public gameService: GameService, private elementRef: ElementRef) { }

  selectPlayer(player: Player) {
    this.selectedPlayer.set(player);
    this.playerSelected.emit(player);
  }

  handleAction(playerId: string, action: 'plus' | 'minus' | 'clear' | 'decrement-plus' | 'decrement-minus' | 'decrement-clear') {
    if (action.startsWith('decrement-')) {
      const stat = action.replace('decrement-', '') as 'plus' | 'minus' | 'clear';
      this.gameService.decrementStat(playerId, stat);
    } else {
      this.gameService.incrementStat(playerId, action as 'plus' | 'minus' | 'clear');
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
    event.dataTransfer!.dropEffect = 'move';
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent, fieldPlayer: Player) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const benchPlayerId = event.dataTransfer!.getData('playerId');
    if (benchPlayerId && benchPlayerId !== fieldPlayer.id) {
      // Perform substitution
      this.gameService.substitute(fieldPlayer.id, benchPlayerId);
    }
  }

  onDragStart(event: MouseEvent, player: Player) {
    // Prevent drag if clicking on buttons
    const target = event.target as HTMLElement;
    if (target.tagName === 'BUTTON' || target.tagName === 'INPUT') {
      return;
    }

    event.preventDefault();
    this.draggingPlayerId = player.id;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;

    this.updateFieldRect();

    // Add global listeners
    const onMouseMove = (e: MouseEvent) => this.onDragMove(e, player);
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      this.draggingPlayerId = null;
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  onDragMove(event: MouseEvent, player: Player) {
    this.updatePlayerPositionFromClientCoords(event.clientX, event.clientY, player);
  }

  onTouchStart(event: TouchEvent, player: Player) {
    // Prevent drag if clicking on buttons
    const target = event.target as HTMLElement;
    if (target.tagName === 'BUTTON' || target.tagName === 'INPUT') {
      return;
    }

    if (event.cancelable) event.preventDefault();

    const touch = event.touches[0];
    this.draggingPlayerId = player.id;
    this.dragStartX = touch.clientX;
    this.dragStartY = touch.clientY;

    this.updateFieldRect();

    // Add global listeners
    const onTouchMove = (e: TouchEvent) => this.onTouchMove(e, player);
    const onTouchEnd = () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      this.draggingPlayerId = null;
    };

    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
  }

  onTouchMove(event: TouchEvent, player: Player) {
    if (event.cancelable) event.preventDefault();
    const touch = event.touches[0];
    this.updatePlayerPositionFromClientCoords(touch.clientX, touch.clientY, player);
  }

  private updateFieldRect() {
    const fieldElement = this.elementRef.nativeElement.querySelector('.field');
    if (fieldElement) {
      this.fieldRect = fieldElement.getBoundingClientRect();
    }
  }

  private updatePlayerPositionFromClientCoords(clientX: number, clientY: number, player: Player) {
    if (!this.fieldRect) return;

    // Calculate position relative to field
    const x = clientX - this.fieldRect.left;
    const y = clientY - this.fieldRect.top;

    // Convert to percentage
    let percentX = (x / this.fieldRect.width) * 100;
    let percentY = (y / this.fieldRect.height) * 100;

    // Clamp to field bounds
    percentX = Math.max(0, Math.min(100, percentX));
    percentY = Math.max(0, Math.min(100, percentY));

    // Update position
    this.gameService.updatePlayerPosition(player.id, {
      x: percentX,
      y: percentY
    });
  }
}
