export interface GameData {
    id: string;
    opponent: string;
    date: string;
    time: string;
    location: string;
    players: {
        id: string;
        name: string;
        stats: {
            plus: number;
            minus: number;
            clear: number;
        };
        playingTime: number;
        percentage: number;
    }[];
    teamStats: {
        totalPlus: number;
        totalMinus: number;
        totalClear: number;
        totalScore: number;
        totalTouches: number;
    };
    savedAt: number;
}
