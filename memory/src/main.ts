import './style.scss';
import { initSettings } from './scripts/settings';
import { startGame, initExitPopup, initGameOver } from './scripts/game';

/**
 * Opens the settings screen and hides the home screen.
 */
function openSettings(): void {
    const homeScreen = document.querySelector<HTMLElement>(
        '.home-screen'
    );

    const settingsScreen = document.querySelector<HTMLElement>(
        '#settings-screen'
    );

    if (!homeScreen || !settingsScreen) return;

    homeScreen.hidden = true;
    settingsScreen.hidden = false;
}

/**
 * Initializes the memory application and registers
 * the required navigation event listeners.
 */
function initApp(): void {
    const playButton = document.querySelector<HTMLButtonElement>(
        '#play-button'
    );

    const startButton = document.querySelector<HTMLButtonElement>(
        '#start-button'
    );

    playButton?.addEventListener('click', openSettings);
    startButton?.addEventListener('click', startGame);

    initSettings();
    initExitPopup();
    initGameOver();
}

initApp();