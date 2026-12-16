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
 *
 * @remarks
 * The game can only start when all required settings
 * and DOM elements are available.
 */
export function startGame(): void {
    const settingsScreen = document.querySelector<HTMLElement>(
        '#settings-screen'
    );

    const gameScreen = document.querySelector<HTMLElement>(
        '#game-screen'
    );

    const gameBoard = document.querySelector<HTMLElement>(
        '#game-board'
    );

    if (!settingsScreen || !gameScreen || !gameBoard) return;
    if (!settings.theme || !settings.player || !settings.boardSize) return;

    settingsScreen.hidden = true;
    gameScreen.hidden = false;

    gameScreen.dataset.theme = settings.theme;
    gameBoard.dataset.size = String(settings.boardSize);

    resetGameState(settings.player);

    cards = createCards(settings.theme, settings.boardSize);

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
    const iconPath = getIconPath();

    const blueIcon = document.querySelector<HTMLImageElement>(
        '#blue-player-icon'
    );

    const orangeIcon = document.querySelector<HTMLImageElement>(
        '#orange-player-icon'
    );

    const exitIcon = document.querySelector<HTMLImageElement>(
        '#exit-icon'
    );

    if (blueIcon) {
        blueIcon.src = `${iconPath}/player-blue.png`;
    }

    if (orangeIcon) {
        orangeIcon.src = `${iconPath}/player-orange.png`;
    }

    if (exitIcon) {
        exitIcon.src = `${iconPath}/exit.png`;
    }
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
    const iconPath = getIconPath();

    button.type = 'button';
    button.classList.add('memory-card');
    button.dataset.id = String(card.id);

    button.innerHTML = `
        <div class="card-inner">
            <img class="card-back"
                src="${iconPath}/${settings.theme}-back.png"
                alt="Memory card"
                draggable="false">

            <img class="card-front"
                src="${card.image}"
                alt="Card motif"
                draggable="false">
        </div>
    `;

    button.addEventListener('click', () => {
        flipCard(card, button);
    });

    return button;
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
    flipTimeout = setTimeout(() => {
        flippedCards.forEach(card => {
            card.isFlipped = false;

            const button = document.querySelector(
                `.memory-card[data-id="${card.id}"]`
            );

            button?.classList.remove('is-flipped');
        });

        flippedCards = [];
        flipTimeout = undefined;

        switchPlayer();

        isBoardLocked = false;
    }, MISMATCH_DELAY);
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
    const blueScore = document.querySelector('#blue-score');
    const orangeScore = document.querySelector('#orange-score');

    if (blueScore) {
        blueScore.textContent = String(scores.blue);
    }

    if (orangeScore) {
        orangeScore.textContent = String(scores.orange);
    }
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
    const gameScreen = document.querySelector<HTMLElement>(
        '#game-screen'
    );

    const gameOverScreen = document.querySelector<HTMLElement>(
        '#game-over-screen'
    );

    if (!gameScreen || !gameOverScreen) return;

    const exitPopup = document.querySelector<HTMLDialogElement>(
        '#exit-popup'
    );

    if (exitPopup?.open) {
        exitPopup.close();
    }

    gameOverScreen.dataset.theme = settings.theme ?? 'code';

    updateFinalScore();

    gameScreen.hidden = true;
    gameOverScreen.hidden = false;

    setTimeout(() => {
        gameOverScreen.hidden = true;
        showWinner(winner);
    }, WINNER_SCREEN_DELAY);
}


/**
 * Updates the final scoreboard with the scores
 * and theme-specific player icons.
 */
function updateFinalScore(): void {
    const iconPath = getIconPath();

    const blueScore = document.querySelector('#final-blue-score');
    const orangeScore = document.querySelector('#final-orange-score');

    const blueIcon = document.querySelector<HTMLImageElement>(
        '#final-blue-icon'
    );

    const orangeIcon = document.querySelector<HTMLImageElement>(
        '#final-orange-icon'
    );

    if (blueScore) {
        blueScore.textContent = String(scores.blue);
    }

    if (orangeScore) {
        orangeScore.textContent = String(scores.orange);
    }

    if (blueIcon) {
        blueIcon.src = `${iconPath}/player-blue.png`;
    }

    if (orangeIcon) {
        orangeIcon.src = `${iconPath}/player-orange.png`;
    }
}


/**
 * Displays the winning player or draw using
 * the selected theme.
 *
 * @param winner - The outcome of the completed game.
 */
function showWinner(winner: Winner): void {
    const winnerScreen = document.querySelector<HTMLElement>(
        '#winner-screen'
    );

    const winnerLabel = document.querySelector('#winner-label');
    const winnerName = document.querySelector('#winner-name');

    const winnerImage = document.querySelector<HTMLImageElement>(
        '#winner-image'
    );

    const backButton = document.querySelector<HTMLButtonElement>(
        '#back-to-start'
    );

    if (!winnerScreen || !winnerLabel || !winnerName ||
        !winnerImage || !backButton) return;

    const isFoodTheme = settings.theme === 'food';
    const iconPath = getIconPath();

    winnerScreen.dataset.theme = settings.theme ?? 'code';
    winnerScreen.dataset.winner = winner;

    if (winner === 'draw') {
        winnerLabel.textContent = "It's a";
        winnerName.textContent = 'DRAW';
        winnerImage.src = `${iconPath}/draw.png`;
        winnerImage.alt = 'Draw';
    } else {
        winnerLabel.textContent = 'The winner is';

        const playerName = winner === 'blue'
            ? 'Blue Player'
            : 'Orange Player';

        winnerName.textContent = isFoodTheme
            ? playerName
            : playerName.toUpperCase();

        winnerImage.src = `${iconPath}/winner-${winner}.png`;
        winnerImage.alt = playerName;
    }

    backButton.textContent = isFoodTheme
        ? 'Home'
        : 'Back to start';

    winnerScreen.hidden = false;
}


/**
 * Initializes the exit dialog and its button event listeners.
 */
export function initExitPopup(): void {
    const exitButton = document.querySelector<HTMLButtonElement>(
        '#exit-button'
    );

    const exitPopup = document.querySelector<HTMLDialogElement>(
        '#exit-popup'
    );

    const backButton = document.querySelector<HTMLButtonElement>(
        '#back-to-game'
    );

    const confirmButton = document.querySelector<HTMLButtonElement>(
        '#confirm-exit'
    );

    exitButton?.addEventListener('click', () => {
        exitPopup?.showModal();
    });

    backButton?.addEventListener('click', () => {
        exitPopup?.close();
    });

    confirmButton?.addEventListener('click', () => {
        exitPopup?.close();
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
    const gameScreen = document.querySelector<HTMLElement>(
        '#game-screen'
    );

    const settingsScreen = document.querySelector<HTMLElement>(
        '#settings-screen'
    );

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
    const backButton = document.querySelector<HTMLButtonElement>(
        '#back-to-start'
    );

    const winnerScreen = document.querySelector<HTMLElement>(
        '#winner-screen'
    );

    const settingsScreen = document.querySelector<HTMLElement>(
        '#settings-screen'
    );

    backButton?.addEventListener('click', () => {
        if (!winnerScreen || !settingsScreen) return;

        winnerScreen.hidden = true;
        settingsScreen.hidden = false;
    });
}