import type { GameSettings, Theme, Player, BoardSize } from './types';

/**
 * Stores the currently selected game settings.
 */
export const settings: GameSettings = {
    theme: 'code',
    player: null,
    boardSize: null
};

/**
 * Initializes the settings screen by registering
 * change event listeners on the settings inputs.
 */
export function initSettings(): void {
    const inputs = document.querySelectorAll<HTMLInputElement>(
        '.settings-group input'
    );

    inputs.forEach(input => {
        input.addEventListener('change', () => {
            updateSettings(input);
        });
    });

    updateSummary();
    updateStartButton();
    updatePreview();
}

/**
 * Updates the selected setting and refreshes the settings screen.
 *
 * @param input - The input element whose value has changed.
 */
function updateSettings(input: HTMLInputElement): void {
    switch (input.name) {
        case 'theme':
            settings.theme = input.value as Theme;
            break;

        case 'player':
            settings.player = input.value as Player;
            break;

        case 'board-size':
            settings.boardSize = Number(input.value) as BoardSize;
            break;
    }

    updateSummary();
    updateStartButton();
    updatePreview();
}

/**
 * Updates the summary with the currently selected
 * theme, starting player and board size.
 */
function updateSummary(): void {
    const themeText = document.querySelector('#selected-theme');
    const playerText = document.querySelector('#selected-player');
    const boardText = document.querySelector('#selected-board');

    if (themeText && settings.theme) {
        themeText.textContent = settings.theme === 'code'
            ? 'Code vibes'
            : 'Foods';
    }

    if (playerText && settings.player) {
        playerText.textContent = settings.player === 'blue'
            ? 'Blue'
            : 'Orange';
    }

    if (boardText && settings.boardSize) {
        boardText.textContent = `${settings.boardSize} cards`;
    }
}

/**
 * Enables the start button once all required
 * game settings have been selected.
 */
function updateStartButton(): void {
    const startButton = document.querySelector<HTMLButtonElement>(
        '#start-button'
    );

    if (!startButton) return;

    const isComplete =
        settings.theme !== null &&
        settings.player !== null &&
        settings.boardSize !== null;

    startButton.disabled = !isComplete;
}

/**
 * Updates the preview image based on the selected theme.
 */
function updatePreview(): void {
    const preview = document.querySelector<HTMLElement>(
        '#preview-image'
    );

    if (!preview || !settings.theme) return;

    preview.style.backgroundImage =
        `url('./assets/images/preview-${settings.theme}.png')`;

    preview.style.backgroundColor = 'transparent';
}