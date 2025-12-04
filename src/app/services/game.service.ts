import { Injectable, signal, computed } from '@angular/core';
import { Player } from '../models/player.model';

@Injectable({
    providedIn: 'root'
})
export class GameService {
    // Initial Mock Data
    private initialPlayers: Player[] = [
        // Field Players (11) - 4-4-2 Formation
        { id: '1', name: 'GK', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 5, y: 50 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '2', name: 'LB', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 25, y: 15 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '3', name: 'CB 1', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 20, y: 38 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '4', name: 'CB 2', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 20, y: 62 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '5', name: 'RB', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 25, y: 85 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '6', name: 'LM', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 50, y: 15 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '7', name: 'CM 1', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 45, y: 38 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '8', name: 'CM 2', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 45, y: 62 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '9', name: 'RM', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 50, y: 85 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '10', name: 'ST 1', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 75, y: 35 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '11', name: 'ST 2', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 75, y: 65 }, playingTime: 0, fieldStartTime: Date.now() },

        // Substitutes (11)
        { id: '12', name: 'Sub 1', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '13', name: 'Sub 2', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '14', name: 'Sub 3', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '15', name: 'Sub 4', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '16', name: 'Sub 5', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '17', name: 'Sub 6', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '18', name: 'Sub 7', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '19', name: 'Sub 8', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '20', name: 'Sub 9', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '21', name: 'Sub 10', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '22', name: 'Sub 11', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
    ];

    private readonly STORAGE_KEY = 'soccer-stats-roster';

    players = signal<Player[]>(this.loadRoster());
    isClockRunning = signal<boolean>(false);
    opponent = signal<string>(this.loadOpponent());

    private loadRoster(): Player[] {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to load roster', e);
            }
        }
        return this.initialPlayers;
    }

    private saveRoster() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.players()));
    }

    private loadOpponent(): string {
        return localStorage.getItem('soccer-opponent') || '';
    }

    private saveOpponent() {
        localStorage.setItem('soccer-opponent', this.opponent());
    }

    setOpponent(name: string) {
        this.opponent.set(name);
        this.saveOpponent();
    }

    constructor() {
        // Start timer to update playing time every second
        setInterval(() => this.updatePlayingTimes(), 1000);
    }

    private updatePlayingTimes() {
        if (!this.isClockRunning()) return;

        this.players.update(players => players.map(p => {
            if (p.isOnField && p.fieldStartTime) {
                const elapsed = Math.floor((Date.now() - p.fieldStartTime) / 1000);
                return { ...p, playingTime: p.playingTime + 1 };
            }
            return p;
        }));
    }

    totalPlus = computed(() => this.players().reduce((acc, p) => acc + p.stats.plus, 0));
    totalMinus = computed(() => this.players().reduce((acc, p) => acc + p.stats.minus, 0));
    totalClear = computed(() => this.players().reduce((acc, p) => acc + p.stats.clear, 0));

    totalScore = computed(() => {
        const plus = this.totalPlus();
        const minus = this.totalMinus();
        if (plus === 0 && minus === 0) return 0;
        if (minus === 0) return 100;
        return Math.round((plus / (plus + minus)) * 100);
    });
    totalTouches = computed(() => this.totalPlus() + this.totalMinus() + this.totalClear());

    incrementStat(playerId: string, stat: 'plus' | 'minus' | 'clear') {
        this.players.update(players => players.map(p => {
            if (p.id === playerId) {
                return {
                    ...p,
                    stats: {
                        ...p.stats,
                        [stat]: p.stats[stat] + 1
                    }
                };
            }
            return p;
        }));
    }

    substitute(fieldPlayerId: string, benchPlayerId: string) {
        this.players.update(players => {
            const fieldPlayer = players.find(p => p.id === fieldPlayerId);
            const benchPlayer = players.find(p => p.id === benchPlayerId);

            if (!fieldPlayer || !benchPlayer) return players;

            // Swap isOnField status and position
            const fieldPos = { ...fieldPlayer.position };
            const now = Date.now();

            return players.map(p => {
                if (p.id === fieldPlayerId) {
                    // Player leaving field - update their playing time
                    const additionalTime = p.fieldStartTime ? Math.floor((now - p.fieldStartTime) / 1000) : 0;
                    return {
                        ...p,
                        isOnField: false,
                        position: { x: 0, y: 0 },
                        playingTime: p.playingTime + additionalTime,
                        fieldStartTime: undefined
                    };
                }
                if (p.id === benchPlayerId) {
                    // Player entering field - set start time
                    return {
                        ...p,
                        isOnField: true,
                        position: fieldPos,
                        fieldStartTime: now
                    };
                }
                return p;
            });
        });
        this.saveRoster();
    }

    updatePlayerName(playerId: string, name: string) {
        this.players.update(players => players.map(p => {
            if (p.id === playerId) {
                return { ...p, name };
            }
            return p;
        }));
        this.saveRoster();
    }

    updatePlayerPosition(playerId: string, position: { x: number, y: number }) {
        this.players.update(players => players.map(p => {
            if (p.id === playerId) {
                return { ...p, position };
            }
            return p;
        }));
        this.saveRoster();
    }

    resetRoster() {
        this.players.set(this.initialPlayers);
        this.saveRoster();
    }

    toggleClock() {
        this.isClockRunning.set(!this.isClockRunning());
    }
}
