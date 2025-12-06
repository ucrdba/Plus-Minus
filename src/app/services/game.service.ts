import { Injectable, signal, computed } from '@angular/core';
import { Player } from '../models/player.model';
import { GameData } from '../models/game-data.model';

@Injectable({
    providedIn: 'root'
})
export class GameService {
    // Initial Mock Data
    private initialPlayers: Player[] = [
        // Field Players (11) - 4-4-2 Formation
        { id: '1', name: 'GK', positionLabel: 'GK', positionNumber: '1', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 5, y: 50 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '2', name: 'LB', positionLabel: 'LB', positionNumber: '2', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 25, y: 15 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '3', name: 'CB 1', positionLabel: 'CB 1', positionNumber: '3', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 20, y: 38 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '4', name: 'CB 2', positionLabel: 'CB 2', positionNumber: '4', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 20, y: 62 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '5', name: 'RB', positionLabel: 'RB', positionNumber: '5', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 25, y: 85 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '6', name: 'LM', positionLabel: 'LM', positionNumber: '6', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 50, y: 15 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '7', name: 'CM 1', positionLabel: 'CM 1', positionNumber: '7', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 45, y: 38 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '8', name: 'CM 2', positionLabel: 'CM 2', positionNumber: '8', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 45, y: 62 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '9', name: 'RM', positionLabel: 'RM', positionNumber: '9', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 50, y: 85 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '10', name: 'ST 1', positionLabel: 'ST 1', positionNumber: '10', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 75, y: 35 }, playingTime: 0, fieldStartTime: Date.now() },
        { id: '11', name: 'ST 2', positionLabel: 'ST 2', positionNumber: '11', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: true, position: { x: 75, y: 65 }, playingTime: 0, fieldStartTime: Date.now() },

        // Substitutes (11)
        { id: '12', name: 'Sub 1', positionLabel: 'Sub 1', positionNumber: '12', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '13', name: 'Sub 2', positionLabel: 'Sub 2', positionNumber: '13', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '14', name: 'Sub 3', positionLabel: 'Sub 3', positionNumber: '14', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '15', name: 'Sub 4', positionLabel: 'Sub 4', positionNumber: '15', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '16', name: 'Sub 5', positionLabel: 'Sub 5', positionNumber: '16', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '17', name: 'Sub 6', positionLabel: 'Sub 6', positionNumber: '17', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '18', name: 'Sub 7', positionLabel: 'Sub 7', positionNumber: '18', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '19', name: 'Sub 8', positionLabel: 'Sub 8', positionNumber: '19', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '20', name: 'Sub 9', positionLabel: 'Sub 9', positionNumber: '20', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '21', name: 'Sub 10', positionLabel: 'Sub 10', positionNumber: '21', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
        { id: '22', name: 'Sub 11', positionLabel: 'Sub 11', positionNumber: '22', stats: { plus: 0, minus: 0, clear: 0 }, isOnField: false, position: { x: 0, y: 0 }, playingTime: 0 },
    ];

    private readonly STORAGE_KEY = 'soccer-stats-roster';

    players = signal<Player[]>(this.loadRoster());
    isClockRunning = signal<boolean>(false);
    opponent = signal<string>(this.loadOpponent());
    gameElapsedTime = signal<number>(0); // in seconds
    useNumericPositions = signal<boolean>(false);
    private clockStartTime: number = 0;

    togglePositionFormat() {
        this.useNumericPositions.update(v => !v);
        const useNumbers = this.useNumericPositions();

        // Update names of players who haven't been customized
        this.players.update(players => players.map(p => {
            const initial = this.initialPlayers.find(ip => ip.id === p.id);
            if (!initial) return p;

            // Check if current name matches either the label or number (meaning it's a default)
            if (p.name === initial.positionLabel || p.name === initial.positionNumber) {
                return {
                    ...p,
                    name: useNumbers ? (initial.positionNumber || p.name) : (initial.positionLabel || p.name)
                };
            }
            return p;
        }));
    }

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

    getGameInfo() {
        const saved = localStorage.getItem('soccer-game-info');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return { opponent: '', date: '', time: '', location: '' };
            }
        }
        return { opponent: '', date: '', time: '', location: '' };
    }

    setGameInfo(info: { opponent: string, date: string, time: string, location: string }) {
        localStorage.setItem('soccer-game-info', JSON.stringify(info));
        this.opponent.set(info.opponent);
    }

    saveGame(): string {
        const gameInfo = this.getGameInfo();
        const games = this.getGameHistory();

        const existingGameIndex = games.findIndex(g =>
            g.opponent === gameInfo.opponent &&
            g.date === gameInfo.date &&
            g.time === gameInfo.time
        );

        if (existingGameIndex !== -1) {
            const existingGame = games[existingGameIndex];
            const currentPlayers = this.players();

            const updatedPlayers = existingGame.players.map(existingPlayer => {
                const currentPlayer = currentPlayers.find(p => p.id === existingPlayer.id);
                if (currentPlayer) {
                    const newStats = {
                        plus: existingPlayer.stats.plus + currentPlayer.stats.plus,
                        minus: existingPlayer.stats.minus + currentPlayer.stats.minus,
                        clear: existingPlayer.stats.clear + currentPlayer.stats.clear
                    };
                    const newPlayingTime = existingPlayer.playingTime + (currentPlayer.playingTime || 0);
                    const newPercentage = this.calculatePlayerPercentageFromStats(newStats);

                    return {
                        ...existingPlayer,
                        stats: newStats,
                        playingTime: newPlayingTime,
                        percentage: newPercentage
                    };
                }
                return existingPlayer;
            });

            const updatedTeamStats = {
                totalPlus: existingGame.teamStats.totalPlus + this.totalPlus(),
                totalMinus: existingGame.teamStats.totalMinus + this.totalMinus(),
                totalClear: existingGame.teamStats.totalClear + this.totalClear(),
                totalScore: 0,
                totalTouches: 0
            };

            if (updatedTeamStats.totalMinus === 0) {
                updatedTeamStats.totalScore = updatedTeamStats.totalPlus > 0 ? 100 : 0;
            } else {
                updatedTeamStats.totalScore = Math.round(
                    (updatedTeamStats.totalPlus / (updatedTeamStats.totalPlus + updatedTeamStats.totalMinus)) * 100
                );
            }
            updatedTeamStats.totalTouches = updatedTeamStats.totalPlus + updatedTeamStats.totalMinus + updatedTeamStats.totalClear;

            games[existingGameIndex] = {
                ...existingGame,
                location: gameInfo.location,
                players: updatedPlayers,
                teamStats: updatedTeamStats,
                savedAt: Date.now()
            };

            localStorage.setItem('soccer-games-history', JSON.stringify(games));
            return existingGame.id;
        }

        const gameId = Date.now().toString();

        const gameData: GameData = {
            id: gameId,
            opponent: gameInfo.opponent,
            date: gameInfo.date,
            time: gameInfo.time,
            location: gameInfo.location,
            players: this.players().map(p => ({
                id: p.id,
                name: p.name,
                stats: { ...p.stats },
                playingTime: p.playingTime || 0,
                percentage: this.calculatePlayerPercentage(p)
            })),
            teamStats: {
                totalPlus: this.totalPlus(),
                totalMinus: this.totalMinus(),
                totalClear: this.totalClear(),
                totalScore: this.totalScore(),
                totalTouches: this.totalTouches()
            },
            savedAt: Date.now()
        };

        games.unshift(gameData);
        localStorage.setItem('soccer-games-history', JSON.stringify(games));

        return gameId;
    }

    getGameHistory(): GameData[] {
        const saved = localStorage.getItem('soccer-games-history');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [];
            }
        }
        return [];
    }

    getOpponentsList(): string[] {
        const games = this.getGameHistory();
        const opponents = games.map(g => g.opponent).filter(o => o && o.trim() !== '');
        return [...new Set(opponents)]; // Remove duplicates
    }

    clearCurrentGame() {
        // Reset all player stats, positions, field status, AND NAMES to initial defaults
        // But respect the current position format mode (Numbers vs Labels)
        const useNumbers = this.useNumericPositions();

        this.players.update(currentPlayers => {
            return currentPlayers.map(p => {
                const initial = this.initialPlayers.find(ip => ip.id === p.id);
                if (initial) {
                    return {
                        ...initial, // Resets Name, Position, Default isOnField
                        name: useNumbers ? (initial.positionNumber || initial.name) : (initial.positionLabel || initial.name),
                        stats: { plus: 0, minus: 0, clear: 0 },
                        playingTime: 0,
                        fieldStartTime: undefined // Don't set until clock starts
                    };
                }
                return p;
            });
        });
        this.resetGameClock();
        this.saveRoster();
    }

    private calculatePlayerPercentage(player: Player): number {
        return this.calculatePlayerPercentageFromStats(player.stats);
    }

    private calculatePlayerPercentageFromStats(stats: { plus: number, minus: number, clear: number }): number {
        const plus = stats.plus;
        const minus = stats.minus;
        const clear = stats.clear;
        if (plus === 0 && minus === 0 && clear === 0) return 0;
        if (minus === 0 && plus === 0) return 0;
        if (minus === 0) return 100;
        return Math.round((plus / (plus + minus)) * 100);
    }

    constructor() {
        // Start timer to update playing time every second
        setInterval(() => this.updatePlayingTimes(), 1000);
    }

    private updatePlayingTimes() {
        if (!this.isClockRunning()) return;

        // Update game elapsed time
        if (this.clockStartTime > 0) {
            const elapsed = Math.floor((Date.now() - this.clockStartTime) / 1000);
            this.gameElapsedTime.set(elapsed);
        }

        this.players.update(players => players.map(p => {
            if (p.isOnField && p.fieldStartTime) {
                // We don't strictly need to calculate elapsed here if we just increment, 
                // but for consistency with the interval:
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
        // Auto-start clock if not running
        if (!this.isClockRunning()) {
            this.isClockRunning.set(true);
            this.clockStartTime = Date.now() - (this.gameElapsedTime() * 1000);

            // Set fieldStartTime for all players currently on field
            const now = Date.now();
            this.players.update(players => players.map(p => {
                if (p.isOnField && !p.fieldStartTime) {
                    return { ...p, fieldStartTime: now };
                }
                return p;
            }));
        }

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

    decrementStat(playerId: string, stat: 'plus' | 'minus' | 'clear') {
        // Auto-start clock if not running
        if (!this.isClockRunning()) {
            this.isClockRunning.set(true);
            this.clockStartTime = Date.now() - (this.gameElapsedTime() * 1000);

            // Set fieldStartTime for all players currently on field
            const now = Date.now();
            this.players.update(players => players.map(p => {
                if (p.isOnField && !p.fieldStartTime) {
                    return { ...p, fieldStartTime: now };
                }
                return p;
            }));
        }

        this.players.update(players => players.map(p => {
            if (p.id === playerId && p.stats[stat] > 0) {
                return {
                    ...p,
                    stats: {
                        ...p.stats,
                        [stat]: p.stats[stat] - 1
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
            const isRunning = this.isClockRunning();

            return players.map(p => {
                if (p.id === fieldPlayerId) {
                    // Player leaving field
                    // playingTime is already updated by the interval, so we just stop the tracking
                    return {
                        ...p,
                        isOnField: false,
                        position: { x: 0, y: 0 },
                        fieldStartTime: undefined
                    };
                }
                if (p.id === benchPlayerId) {
                    // Player entering field
                    return {
                        ...p,
                        isOnField: true,
                        position: fieldPos,
                        fieldStartTime: isRunning ? now : undefined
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

    importRoster(importedPlayers: { name: string, number?: string, position?: string }[]) {
        this.players.update(currentPlayers => {
            const updatedPlayers = [...currentPlayers];

            for (const imported of importedPlayers) {
                // The 'position' field from import contains the matcher (Col 1: Position Label or ID)
                const matchCriteria = imported.position;

                if (matchCriteria) {
                    // Try to match by Position Label (e.g. "GK") or ID (e.g. "1")
                    // matching against positionLabel handles "GK", "LB", "Sub 1"
                    // matching against id handles "1", "2" ... "22"
                    const targetIndex = updatedPlayers.findIndex(p =>
                        (p.positionLabel && p.positionLabel.toLowerCase() === matchCriteria.toLowerCase()) ||
                        p.id === matchCriteria
                    );

                    if (targetIndex !== -1) {
                        updatedPlayers[targetIndex] = {
                            ...updatedPlayers[targetIndex],
                            name: imported.name,
                            // Update uniform number if provided (Col 3)
                            positionNumber: imported.number || updatedPlayers[targetIndex].positionNumber
                        };
                    }
                } else {
                    // Fallback: If no position matcher, try to fill empty slots or sequentially?
                    // Given the user strict requirement, we might skip, but let's be safe and try valid fallbacks
                    // if strictly just a name list.
                    // For now, let's assume valid input based on new prompt.
                }
            }
            return updatedPlayers;
        });
        this.saveRoster();
    }

    toggleClock() {
        const wasRunning = this.isClockRunning();
        this.isClockRunning.set(!wasRunning);

        if (!wasRunning) {
            // Starting clock
            this.clockStartTime = Date.now() - (this.gameElapsedTime() * 1000);

            // Set fieldStartTime for all players currently on field
            const now = Date.now();
            this.players.update(players => players.map(p => {
                if (p.isOnField && !p.fieldStartTime) {
                    return { ...p, fieldStartTime: now };
                }
                return p;
            }));
        } else {
            // Stopping clock
            // Clear fieldStartTime for all players so we don't have stale start times
            this.players.update(players => players.map(p => ({
                ...p,
                fieldStartTime: undefined
            })));
        }
    }

    resetGameClock() {
        this.gameElapsedTime.set(0);
        this.clockStartTime = 0;
    }

    public readonly STARTING_POSITIONS = [
        { label: 'GK', number: '1', x: 5, y: 50 },
        { label: 'LB', number: '2', x: 25, y: 15 },
        { label: 'CB 1', number: '3', x: 20, y: 38 },
        { label: 'CB 2', number: '4', x: 20, y: 62 },
        { label: 'RB', number: '5', x: 25, y: 85 },
        { label: 'LM', number: '6', x: 50, y: 15 },
        { label: 'CM 1', number: '7', x: 45, y: 38 },
        { label: 'CM 2', number: '8', x: 45, y: 62 },
        { label: 'RM', number: '9', x: 50, y: 85 },
        { label: 'ST 1', number: '10', x: 75, y: 35 },
        { label: 'ST 2', number: '11', x: 75, y: 65 }
    ];

    setStartingLineup(assignments: { playerId: string, positionLabel: string }[]) {
        this.players.update(currentPlayers => {
            const updated = currentPlayers.map(p => ({ ...p }));

            // First set everyone to bench
            updated.forEach(p => {
                p.isOnField = false;
                p.fieldStartTime = undefined;
            });

            // Apply new lineup
            assignments.forEach(assign => {
                const playerIndex = updated.findIndex(p => p.id === assign.playerId);
                const posDef = this.STARTING_POSITIONS.find(sp => sp.label === assign.positionLabel);

                if (playerIndex !== -1 && posDef) {
                    updated[playerIndex] = {
                        ...updated[playerIndex],
                        isOnField: true,
                        positionLabel: posDef.label,
                        position: { x: posDef.x, y: posDef.y },
                        fieldStartTime: this.isClockRunning() ? Date.now() : undefined
                    };
                }
            });

            return updated;
        });
        this.saveRoster();
    }
}
