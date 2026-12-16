import type { Theme, BoardSize } from './types';

/**
 * Represents a single memory card and its current state.
 */
export interface Card {
    /** The unique identifier of the card. */
    id: number;

    /** The shared identifier of a matching card pair. */
    pairId: number;

    /** The path to the card image. */
    image: string;

    /** Indicates whether the card is face up. */
    isFlipped: boolean;

    /** Indicates whether the card has been matched. */
    isMatched: boolean;
}

/**
 * Creates a shuffled deck of matching memory cards.
 *
 * @param theme - The selected game theme.
 * @param boardSize - The total number of cards.
 * @returns An array of shuffled memory cards.
 */
export function createCards(
    theme: Theme,
    boardSize: BoardSize
): Card[] {
    const cards: Card[] = [];
    const pairCount = boardSize / 2;

    for (let pairId = 1; pairId <= pairCount; pairId++) {
        for (let copy = 0; copy < 2; copy++) {
            cards.push({
                id: cards.length,
                pairId,
                image: `./assets/images/${theme}-theme/card${pairId}.png`,
                isFlipped: false,
                isMatched: false
            });
        }
    }

    return shuffleCards(cards);
}

/**
 * Shuffles the cards using the Fisher-Yates algorithm.
 *
 * @param cards - The array of cards to shuffle.
 * @returns The shuffled card array.
 *
 * @remarks
 * This function modifies the original array in place.
 */
function shuffleCards(cards: Card[]): Card[] {
    for (let i = cards.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));

        [cards[i], cards[randomIndex]] = [cards[randomIndex], cards[i]];
    }

    return cards;
}