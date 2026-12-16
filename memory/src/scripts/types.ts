/**
 * Defines the available game themes.
 */
export type Theme = 'code' | 'food';

/**
 * Defines the two available players.
 */
export type Player = 'blue' | 'orange';

/**
 * Defines the available board sizes by total card count.
 */
export type BoardSize = 16 | 24 | 36;

/**
 * Represents the selected settings for a memory game.
 *
 * Properties are null until the corresponding setting is selected.
 */
export interface GameSettings {
    /** The selected visual theme. */
    theme: Theme | null;

    /** The selected starting player. */
    player: Player | null;

    /** The selected number of cards on the board. */
    boardSize: BoardSize | null;
}