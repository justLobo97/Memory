
# Memory Game

A responsive two-player memory game built with TypeScript, SCSS and Vite.

The game features two unique visual themes, customizable board sizes
and an interactive interface inspired by a Figma design.

## Features

- Local two-player gameplay
- Two visual themes: Code Vibes and Foods
- Three board sizes: 16, 24 or 36 cards
- Selectable starting player
- Dynamic theme preview
- Randomized card placement
- Animated card flipping
- Automatic score tracking
- Turn-based game logic
- Exit confirmation dialog
- Game over and winner screens
- Draw detection
- Responsive desktop and mobile landscape layout
- Reduced motion support

## Technologies

- HTML5
- SCSS (Sass)
- TypeScript
- Vite
- Figma
- Google Fonts

## Installation

Make sure Node.js and npm are installed.

Install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Production Build

Create a production-ready build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## How to Play

1. Click Play on the home screen.
2. Select your preferred game theme.
3. Choose the starting player.
4. Select the number of cards.
5. Click Start to begin the game.
6. Flip two cards to find a matching pair.
7. If the cards match, the current player earns a point
   and continues playing.
8. If the cards do not match, the turn passes to the other player.
9. The game ends when all pairs have been found.
10. The player with the highest score wins.
    Equal scores result in a draw.

## Project Structure

```text
memory/
├── public/
│   └── assets/
├── src/
│   ├── scripts/
│   │   ├── cards.ts
│   │   ├── game.ts
│   │   ├── settings.ts
│   │   └── types.ts
│   ├── styles/
│   │   ├── _variables.scss
│   │   ├── _global.scss
│   │   ├── _home.scss
│   │   ├── _settings.scss
│   │   ├── _game.scss
│   │   └── _game-over.scss
│   ├── main.ts
│   └── style.scss
├── index.html
├── package.json
└── README.md
```

## Code Quality

The project follows a modular approach by separating game logic,
settings, card generation, type definitions and styling.

TypeScript provides type safety, while TSDoc comments document
functions, parameters and important data structures.

SCSS is organized into separate files for each screen,
with shared variables and global styles.

## Learning Objectives

This project was developed to improve practical skills in:

- TypeScript and type safety
- DOM manipulation
- Event handling
- Game state management
- Responsive web design
- Modular code architecture
- SCSS styling
- Clean code and documentation
- Translating Figma designs into functional web applications

## Author

Michael Wagner

Developed as part of my training in application development.
