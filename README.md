# Memory Match

A cheerful, emoji-powered card matching game made with plain HTML, CSS, and JavaScript. Flip cards two at a time, remember where each picture is, and try to finish with as few moves as possible.

## Features

- Three board sizes: Easy (8 cards), Medium (16 cards), and Hard (24 cards).
- A fresh, unbiased Fisher–Yates shuffle each time a round starts.
- Smooth flip and match animations, with unmatched cards turning back over automatically.
- Moves, elapsed time, matched-pair progress, and a restart button.
- A victory dialog showing the final time and move count.
- Separate best scores for each difficulty, saved in the browser with `localStorage`.
- Light and dark themes, with the selected theme remembered between visits.
- Responsive layout, keyboard-operable buttons, clear focus indicators, and reduced-motion support.
- No external images, libraries, services, build tools, or dependencies.

## Technology stack

- **HTML5** for the page structure and accessible controls.
- **CSS3** for the responsive layout, themes, and animations.
- **Vanilla JavaScript** for the game rules, timer, shuffle, and local score storage.

## Folder structure

```text
memory-match/
├── index.html   # Page markup
├── style.css    # Layout, colors, responsive styles, and animations
├── script.js    # Game state, card matching, timer, and saved scores
└── README.md    # Project overview and instructions
```

## Run the game

1. Download or clone this project.
2. Open the project folder.
3. Double-click `index.html` or open it in a browser.

No installation or local server is required. The game also works as a static site on GitHub Pages: publish the repository's root folder and use the provided `index.html` as the entry page.

## How to play

1. Choose Easy, Medium, or Hard.
2. Select a card with a mouse, or use **Tab** to focus a card and **Enter** or **Space** to flip it.
3. Remember each emoji and uncover its matching card. Two cards make one move.
4. Match every pair before the timer and move count stop.
5. Use **Restart** to deal a new shuffled board. Your best score remains saved separately for each difficulty.

Best scores are stored in the browser on the current device. They are ordered by fewest moves; if two rounds use the same number of moves, the faster time is the better score.
