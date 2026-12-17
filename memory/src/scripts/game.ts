import { settings } from './settings';
import { createCards, type Card } from './cards';
import type { Player } from './types';

/**
 * Represents the possible outcomes of a memory game.
 */
type Winner = Player | 'draw';

const MISMATCH_DELAY = 1000;
const GAME_END_DELAY = 800;
const WINNER_SCREEN_DELAY = 2500;

let cards: Card[] = [];
let flippedCards: Card[] = [];
let isBoardLocked = false;
let activePlayer: Player = 'blue';
let flipTimeout: ReturnType<typeof setTimeout> | undefined;

let scores = {
    blue: 0,
    orange: 0
};

/**
 * Returns the image directory of the selected theme.
 *
 * @returns The theme-specific image directory.
 */
function getIconPath(): string {
    return `./assets/images/${settings.theme ?? 'code'}-theme`;
}

/**
 * Starts a new memory game using the selected settings.
 */
export function startGame(): void {
    const settingsScreen = document.querySelector<HTMLElement>('#settings-screen');
    const gameScreen = document.querySelector<HTMLElement>('#game-screen');
    const gameBoard = document.querySelector<HTMLElement>('#game-board');
    if (!settingsScreen || !gameScreen || !gameBoard) return;
    if (!settings.theme || !settings.player || !settings.boardSize) return;
    settingsScreen.hidden = true;
    gameScreen.hidden = false;
    gameScreen.dataset.theme = settings.theme;
    gameBoard.dataset.size = String(settings.boardSize);
    initializeGameState();
    updateGameView(gameBoard);
}

/**
 * Initializes the game state and creates the memory cards.
 */
function initializeGameState(): void {
    if (!settings.theme || !settings.player || !settings.boardSize) return;
    resetGameState(settings.player);
    cards = createCards(settings.theme, settings.boardSize);
}

/**
 * Updates the game interface and renders the memory cards.
 *
 * @param gameBoard - The element containing the memory cards.
 */
function updateGameView(gameBoard: HTMLElement): void {
    updateGameIcons();
    updateScore();
    updateCurrentPlayer();
    renderCards(gameBoard);
}

/**
 * Resets the game state for a new round.
 *
 * @param startingPlayer - The player who starts the game.
 */
function resetGameState(startingPlayer: Player): void {
    clearFlipTimeout();

    flippedCards = [];
    isBoardLocked = false;
    activePlayer = startingPlayer;

    scores = {
        blue: 0,
        orange: 0
    };
}

/**
 * Updates the game header icons according to the selected theme.
 */
function updateGameIcons(): void {
    setIcon('#blue-player-icon', 'player-blue.png');
    setIcon('#orange-player-icon', 'player-orange.png');
    setIcon('#exit-icon', 'exit.png');
}

/**
 * Updates a theme-specific image.
 * @param selector - The image selector.
 * @param fileName - The image file name.
 */
function setIcon(selector: string, fileName: string): void {
    const icon = document.querySelector<HTMLImageElement>(selector);
    if (icon) icon.src = `${getIconPath()}/${fileName}`;
}

/**
 * Renders all memory cards on the game board.
 *
 * @param gameBoard - The element containing the memory cards.
 */
function renderCards(gameBoard: HTMLElement): void {
    gameBoard.innerHTML = '';

    cards.forEach(card => {
        const button = createCardButton(card);
        gameBoard.appendChild(button);
    });
}

/**
 * Creates an interactive button for a memory card.
 *
 * @param card - The memory card to render.
 * @returns The generated card button.
 */
function createCardButton(card: Card): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('memory-card');
    button.dataset.id = String(card.id);
    button.innerHTML = getCardMarkup(card);
    button.addEventListener('click', () => flipCard(card, button));
    return button;
}

/**
 * Creates the markup for both sides of a memory card.
 * @param card - The memory card to render.
 * @returns The card markup.
 */
function getCardMarkup(card: Card): string {
    const iconPath = getIconPath();
    return `
        <div class="card-inner">
            <img class="card-back"
                src="${iconPath}/${settings.theme}-back.png"
                alt="Memory card" draggable="false">
            <img class="card-front"
                src="${card.image}"
                alt="Card motif" draggable="false">
        </div>
    `;
}

/**
 * Reveals a card and checks for a pair when two cards are face up.
 *
 * @param card - The selected memory card.
 * @param button - The corresponding card button.
 */
function flipCard(card: Card, button: HTMLButtonElement): void {
    if (isBoardLocked || card.isFlipped || card.isMatched) return;

    card.isFlipped = true;
    button.classList.add('is-flipped');

    flippedCards.push(card);

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

/**
 * Compares the two revealed cards and handles the result.
 */
function checkMatch(): void {
    const [firstCard, secondCard] = flippedCards;

    if (!firstCard || !secondCard) return;

    isBoardLocked = true;

    if (firstCard.pairId === secondCard.pairId) {
        handleMatch(firstCard, secondCard);
    } else {
        handleMismatch();
    }
}

/**
 * Marks a matching pair and awards a point to the active player.
 *
 * @param firstCard - The first matching card.
 * @param secondCard - The second matching card.
 */
function handleMatch(firstCard: Card, secondCard: Card): void {
    firstCard.isMatched = true;
    secondCard.isMatched = true;

    scores[activePlayer]++;
    updateScore();

    flippedCards = [];

    if (checkGameOver()) return;

    isBoardLocked = false;
}

/**
 * Hides a non-matching pair after a short delay
 * and switches to the other player.
 */
function handleMismatch(): void {
    flipTimeout = setTimeout(resolveMismatch, MISMATCH_DELAY);
}

/**
 * Resets the revealed cards and unlocks the board after a mismatch.
 */
function resolveMismatch(): void {
    flippedCards.forEach(hideCard);
    flippedCards = [];
    flipTimeout = undefined;
    switchPlayer();
    isBoardLocked = false;
}

/**
 * Turns a revealed card face down.
 * @param card - The card to hide.
 */
function hideCard(card: Card): void {
    card.isFlipped = false;
    const button = document.querySelector(`.memory-card[data-id="${card.id}"]`);
    button?.classList.remove('is-flipped');
}

/**
 * Switches the active player and updates the player indicator.
 */
function switchPlayer(): void {
    activePlayer = activePlayer === 'blue'
        ? 'orange'
        : 'blue';

    updateCurrentPlayer();
}

/**
 * Updates the displayed scores of both players.
 */
function updateScore(): void {
    setScore('#blue-score', scores.blue);
    setScore('#orange-score', scores.orange);
}

/**
 * Updates the displayed score of a scoreboard element.
 * @param selector - The score element selector.
 * @param score - The score to display.
 */
function setScore(selector: string, score: number): void {
    const element = document.querySelector(selector);
    if (element) element.textContent = String(score);
}

/**
 * Updates the icon and alternative text of the active player.
 */
function updateCurrentPlayer(): void {
    const currentPlayer = document.querySelector<HTMLImageElement>(
        '#current-player'
    );

    if (!currentPlayer) return;

    currentPlayer.src =
        `${getIconPath()}/player-${activePlayer}.png`;

    currentPlayer.alt = activePlayer === 'blue'
        ? 'Blue'
        : 'Orange';
}

/**
 * Checks whether all memory cards have been matched.
 *
 * @returns True if the game has ended, otherwise false.
 */
function checkGameOver(): boolean {
    const allMatched = cards.every(card => card.isMatched);

    if (!allMatched) return false;

    const winner = determineWinner();

    flipTimeout = setTimeout(() => {
        flipTimeout = undefined;
        showGameOver(winner);
    }, GAME_END_DELAY);

    return true;
}

/**
 * Determines the winner based on the final scores.
 *
 * @returns The winning player or a draw.
 */
function determineWinner(): Winner {
    if (scores.blue > scores.orange) {
        return 'blue';
    }

    if (scores.orange > scores.blue) {
        return 'orange';
    }

    return 'draw';
}

/**
 * Displays the final scores and opens the winner screen
 * after a short delay.
 *
 * @param winner - The outcome of the completed game.
 */
function showGameOver(winner: Winner): void {
    const gameScreen = document.querySelector<HTMLElement>('#game-screen');
    const gameOverScreen = document.querySelector<HTMLElement>('#game-over-screen');
    if (!gameScreen || !gameOverScreen) return;
    closeExitPopup();
    gameOverScreen.dataset.theme = settings.theme ?? 'code';
    updateFinalScore();
    gameScreen.hidden = true;
    gameOverScreen.hidden = false;
    scheduleWinnerScreen(gameOverScreen, winner);
}

/**
 * Closes the exit dialog if it is open.
 */
function closeExitPopup(): void {
    const popup = document.querySelector<HTMLDialogElement>('#exit-popup');
    if (popup?.open) popup.close();
}

/**
 * Opens the winner screen after displaying the final scores.
 * @param screen - The final scoreboard screen.
 * @param winner - The outcome of the game.
 */
function scheduleWinnerScreen(screen: HTMLElement, winner: Winner): void {
    setTimeout(() => {
        screen.hidden = true;
        showWinner(winner);
    }, WINNER_SCREEN_DELAY);
}

/**
 * Updates the final scoreboard with the scores
 * and theme-specific player icons.
 */
function updateFinalScore(): void {
    setScore('#final-blue-score', scores.blue);
    setScore('#final-orange-score', scores.orange);
    setIcon('#final-blue-icon', 'player-blue.png');
    setIcon('#final-orange-icon', 'player-orange.png');
}

/**
 * Displays the winner screen for the completed game.
 *
 * @param winner - The outcome of the completed game.
 */
function showWinner(winner: Winner): void {
    const screen = document.querySelector<HTMLElement>('#winner-screen');
    const label = document.querySelector('#winner-label');
    const name = document.querySelector('#winner-name');
    const image = document.querySelector<HTMLImageElement>('#winner-image');
    const button = document.querySelector<HTMLButtonElement>('#back-to-start');
    if (!screen || !label || !name || !image || !button) return;
    screen.dataset.theme = settings.theme ?? 'code';
    screen.dataset.winner = winner;
    updateWinnerText(winner, label, name);
    updateWinnerImage(winner, image);
    button.textContent = settings.theme === 'food' ? 'Home' : 'Back to start';
    screen.hidden = false;
}

/**
 * Updates the winner label and player name.
 *
 * @param winner - The outcome of the game.
 * @param label - The winner label element.
 * @param name - The winner name element.
 */
function updateWinnerText(winner: Winner, label: Element, name: Element): void {
    const isDraw = winner === 'draw';
    const playerName = getWinnerName(winner);
    label.textContent = isDraw ? "It's a" : 'The winner is';
    name.textContent = settings.theme === 'food'
        ? playerName
        : playerName.toUpperCase();
}

/**
 * Updates the winner image and its alternative text.
 *
 * @param winner - The outcome of the game.
 * @param image - The winner image element.
 */
function updateWinnerImage(winner: Winner, image: HTMLImageElement): void {
    const fileName = winner === 'draw' ? 'draw' : `winner-${winner}`;
    image.src = `${getIconPath()}/${fileName}.png`;
    image.alt = winner === 'draw' ? 'Draw' : getWinnerName(winner);
}

/**
 * Returns the display name of the winning player.
 *
 * @param winner - The outcome of the game.
 * @returns The winner display name.
 */
function getWinnerName(winner: Winner): string {
    if (winner === 'draw') return 'DRAW';
    return winner === 'blue' ? 'Blue Player' : 'Orange Player';
}

/**
 * Initializes the exit dialog and its button event listeners.
 */
export function initExitPopup(): void {
    const exitButton = document.querySelector<HTMLButtonElement>('#exit-button');
    const popup = document.querySelector<HTMLDialogElement>('#exit-popup');
    const backButton = document.querySelector<HTMLButtonElement>('#back-to-game');
    const confirmButton = document.querySelector<HTMLButtonElement>('#confirm-exit');
    exitButton?.addEventListener('click', () => popup?.showModal());
    backButton?.addEventListener('click', () => popup?.close());
    confirmButton?.addEventListener('click', () => {
        popup?.close();
        exitGame();
    });
}

/**
 * Cancels the active card or game-end timeout.
 */
function clearFlipTimeout(): void {
    if (flipTimeout === undefined) return;

    clearTimeout(flipTimeout);
    flipTimeout = undefined;
}

/**
 * Ends the current game and returns to the settings screen.
 */
function exitGame(): void {
    const gameScreen = document.querySelector<HTMLElement>('#game-screen');
    const settingsScreen = document.querySelector<HTMLElement>('#settings-screen');
    clearFlipTimeout();
    flippedCards = [];
    isBoardLocked = false;
    if (gameScreen && settingsScreen) {
        gameScreen.hidden = true;
        settingsScreen.hidden = false;
    }
}

/**
 * Initializes the navigation from the winner screen
 * back to the settings screen.
 */
export function initGameOver(): void {
    const backButton = document.querySelector<HTMLButtonElement>('#back-to-start');
    const winnerScreen = document.querySelector<HTMLElement>('#winner-screen');
    const settingsScreen = document.querySelector<HTMLElement>('#settings-screen');
    backButton?.addEventListener('click', () => {
        if (!winnerScreen || !settingsScreen) return;
        winnerScreen.hidden = true;
        settingsScreen.hidden = false;
    });
}
