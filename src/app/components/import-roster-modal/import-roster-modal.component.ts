import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-import-roster-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Import Roster from CSV</h2>
        <p class="instructions">
          Upload a CSV file with the following format:<br>
          <code>Name, Position (optional)</code><br>
          Example:<br>
          <code>John Doe, ST</code><br>
          <code>Jane Smith, GK</code>
        </p>
        
        <div class="file-drop-area" 
             (dragover)="onDragOver($event)" 
             (dragleave)="onDragLeave($event)"
             (drop)="onDrop($event)"
             [class.drag-active]="isDragActive">
          <p *ngIf="!selectedFile">Drag & Drop CSV file here or</p>
          <input type="file" #fileInput (change)="onFileSelected($event)" accept=".csv" style="display: none">
          <button *ngIf="!selectedFile" (click)="fileInput.click()" class="browse-btn">Browse File</button>
          
          <div *ngIf="selectedFile" class="selected-file">
            <span class="file-name">{{ selectedFile.name }}</span>
            <button (click)="clearFile()" class="remove-btn">✕</button>
          </div>
        </div>

        <div class="preview-area" *ngIf="previewPlayers.length > 0">
          <h3>Preview ({{ previewPlayers.length }} players)</h3>
          <div class="preview-list">
            <div *ngFor="let player of previewPlayers" class="preview-item">
              <span class="name">{{ player.name }}</span>
              <span class="position" *ngIf="player.position">{{ player.position }}</span>
            </div>
          </div>
        </div>

        <div class="error-message" *ngIf="errorMessage">
          {{ errorMessage }}
        </div>

        <div class="actions">
          <button (click)="importRoster()" [disabled]="!selectedFile || previewPlayers.length === 0" class="import-btn">Import</button>
          <button (click)="closeModal()" class="cancel-btn">Cancel</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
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
      width: 90%;
      max-width: 500px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }
    h2 { margin-top: 0; color: #2c3e50; text-align: center; }
    .instructions {
      color: #7f8c8d;
      font-size: 0.9em;
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 20px;
    }
    code {
      background: #e9ecef;
      padding: 2px 5px;
      border-radius: 3px;
      font-family: monospace;
      color: #c0392b;
    }
    .file-drop-area {
      border: 2px dashed #bdc3c7;
      border-radius: 8px;
      padding: 40px 20px;
      text-align: center;
      transition: all 0.2s;
      margin-bottom: 20px;
      background: #fcfcfc;
    }
    .file-drop-area.drag-active {
      border-color: #3498db;
      background: #ebf5fb;
    }
    .browse-btn {
      background: #3498db;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      margin-left: 10px;
    }
    .selected-file {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: #e8f6f3;
      padding: 10px;
      border-radius: 4px;
      color: #16a085;
      font-weight: 600;
    }
    .remove-btn {
      background: none;
      border: none;
      color: #c0392b;
      cursor: pointer;
      font-size: 1.2em;
      padding: 0 5px;
    }
    .preview-area {
      margin-bottom: 20px;
      max-height: 200px;
      overflow-y: auto;
      border: 1px solid #eee;
      border-radius: 4px;
      padding: 10px;
    }
    .preview-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .preview-item {
      display: flex;
      justify-content: space-between;
      padding: 5px 10px;
      background: #f8f9fa;
      border-radius: 3px;
      font-size: 0.9em;
    }
    .error-message {
      color: #e74c3c;
      text-align: center;
      margin-bottom: 15px;
      font-size: 0.9em;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 15px;
    }
    .import-btn {
      background: #27ae60;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
    }
    .import-btn:disabled {
      background: #95a5a6;
      cursor: not-allowed;
    }
    .cancel-btn {
      background: #95a5a6;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
    }
  `]
})
export class ImportRosterModalComponent {
  @Output() close = new EventEmitter<void>();

  selectedFile: File | null = null;
  isDragActive = false;
  previewPlayers: { name: string, number?: string, position?: string }[] = [];
  errorMessage = '';

  constructor(private gameService: GameService) { }

  closeModal() {
    this.close.emit();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  clearFile() {
    this.selectedFile = null;
    this.previewPlayers = [];
    this.errorMessage = '';
  }

  handleFile(file: File) {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      this.errorMessage = 'Please upload a valid CSV file.';
      return;
    }

    this.selectedFile = file;
    this.errorMessage = '';
    this.parseCSV(file);
  }

  parseCSV(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      this.processCSVText(text);
    };
    reader.onerror = () => {
      this.errorMessage = 'Error reading file.';
    };
    reader.readAsText(file);
  }

  processCSVText(text: string) {
    const lines = text.split(/\r\n|\n/);
    const players: { name: string, number?: string, position?: string }[] = [];

    for (let line of lines) {
      line = line.trim();
      if (!line) continue; // Skip empty lines

      // CSV parsing: Handle both "Name, Number" and "Number, Name" formats
      const parts = line.split(',');
      let name = parts[0]?.trim();
      let secondCol = parts[1]?.trim();
      let number: string | undefined;
      let position: string | undefined;

      // Check if first column is a number (Number, Name format)
      if (name && /^\d+$/.test(name) && secondCol) {
        number = name;
        name = secondCol;
        position = parts[2]?.trim();
      }
      // Check if second column is a number (Name, Number format)
      else if (secondCol && /^\d+$/.test(secondCol)) {
        number = secondCol;
        position = parts[2]?.trim();
      }
      // Otherwise treat second column as position
      else {
        position = secondCol;
      }

      if (name) {
        players.push({ name, number, position });
      }
    }

    if (players.length === 0) {
      this.errorMessage = 'No valid players found in CSV.';
    } else {
      this.previewPlayers = players;
    }
  }

  importRoster() {
    if (this.previewPlayers.length === 0) return;

    // Convert preview players to full Player objects
    // We'll try to map them to existing slots (1-22)
    // If there are more than 22, we might need to handle that, but for now let's stick to the roster size limit or just fill what we can.

    this.gameService.importRoster(this.previewPlayers);
    this.closeModal();
  }
}
