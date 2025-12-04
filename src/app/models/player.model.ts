export interface Player {
  id: string;
  name: string;
  stats: {
    plus: number;
    minus: number;
    clear: number;
  };
  isOnField: boolean;
  position: {
    x: number; // Percentage 0-100
    y: number; // Percentage 0-100
  };
  playingTime: number; // in seconds
  fieldStartTime?: number; // timestamp when player entered field
  positionLabel?: string; // e.g. "GK", "LB"
  positionNumber?: string; // e.g. "1", "2"
}
