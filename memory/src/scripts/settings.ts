import type { GameSettings, Theme, Player, BoardSize } from './types';

export const settings: GameSettings = {
    theme: null,
    player: null,
    boardSize: null
};

export function initSettings(): void {
    const inputs = document.querySelectorAll<HTMLInputElement>(
        '.settings-group input'
    );

    inputs.forEach(input => {
        input.addEventListener('change', () => {
            updateSettings(input);
        });
    });
}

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

    console.log(settings);
    updateSummary();
    updateStartButton();
    updatePreview();
}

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

function updateStartButton(): void {
    const startButton = document.querySelector<HTMLButtonElement>('#start-button');

    if (startButton) {
        startButton.disabled = !(
            settings.theme &&
            settings.player &&
            settings.boardSize
        );
    }
}

function updatePreview(): void {
    const preview = document.querySelector<HTMLElement>(
        '#preview-image'
    );

    if (!preview || !settings.theme) return;

    preview.style.backgroundImage =
        `url('/assets/images/preview-${settings.theme}.png')`;

    preview.style.backgroundColor = 'transparent';
}