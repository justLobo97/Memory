export type Theme = 'code' | 'food';

export type Player = 'blue' | 'orange';

export type BoardSize = 16 | 24 | 36;

export interface GameSettings {
    theme: Theme | null;
    player: Player | null;
    boardSize: BoardSize | null;
}