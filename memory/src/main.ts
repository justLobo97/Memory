import './style.scss';
import { initSettings } from './scripts/settings';

const playButton = document.querySelector<HTMLButtonElement>('#play-button');
const homeScreen = document.querySelector<HTMLElement>('.home-screen');
const settingsScreen = document.querySelector<HTMLElement>('#settings-screen');

function openSettings(): void {
  if (homeScreen && settingsScreen) {
    homeScreen.hidden = true;
    settingsScreen.hidden = false;
  }
}

playButton?.addEventListener('click', openSettings);

initSettings();