// The pictures and accessible names for the cards used in every round.
const cardFaces = [
  { emoji: "🍓", name: "strawberry" },
  { emoji: "🌙", name: "moon" },
  { emoji: "🧸", name: "teddy bear" },
  { emoji: "🍋", name: "lemon" },
  { emoji: "🌷", name: "tulip" },
  { emoji: "🐳", name: "whale" },
  { emoji: "🍄", name: "mushroom" },
  { emoji: "🦋", name: "butterfly" },
  { emoji: "🍒", name: "cherries" },
  { emoji: "☀️", name: "sun" },
  { emoji: "🐱", name: "cat" },
  { emoji: "🌈", name: "rainbow" },
];

const difficultySettings = {
  easy: { pairs: 4, label: "Easy" },
  medium: { pairs: 8, label: "Medium" },
  hard: { pairs: 12, label: "Hard" },
};

const board = document.querySelector("#game-board");
const difficultySelect = document.querySelector("#difficulty");
const movesOutput = document.querySelector("#moves-count");
const timerOutput = document.querySelector("#timer");
const pairsOutput = document.querySelector("#pairs-count");
const bestScoreOutput = document.querySelector("#best-score");
const gameStatus = document.querySelector("#game-status");
const restartButton = document.querySelector("#restart-button");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const themeLabel = themeToggle.querySelector(".theme-label");
const winDialog = document.querySelector("#win-dialog");
const finalTimeOutput = document.querySelector("#final-time");
const finalMovesOutput = document.querySelector("#final-moves");
const newBestMessage = document.querySelector("#new-best-message");

let firstCard = null;
let secondCard = null;
let moves = 0;
let matchedPairs = 0;
let secondsElapsed = 0;
let startedAt = null;
let timerInterval = null;
let mismatchTimeout = null;
let inputLocked = false;
let roundNumber = 0;
let gameWon = false;

// Fisher-Yates gives every card an equal chance to land in each position.
function shuffleCards(cards) {
  const shuffled = [...cards];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getBestScore(difficulty) {
  try {
    const savedScore = localStorage.getItem(`memory-match-best-${difficulty}`);
    if (!savedScore) return null;

    const score = JSON.parse(savedScore);
    if (Number.isInteger(score.moves) && Number.isFinite(score.seconds)) return score;
  } catch (error) {
    // The game still works if browser storage is unavailable or has invalid data.
  }

  return null;
}

function showBestScore() {
  const best = getBestScore(difficultySelect.value);
  bestScoreOutput.textContent = best ? `${best.moves} moves · ${formatTime(best.seconds)}` : "—";
}

function updateTimer() {
  if (startedAt !== null) {
    secondsElapsed = Math.floor((Date.now() - startedAt) / 1000);
  }
  timerOutput.textContent = formatTime(secondsElapsed);
}

function startTimer() {
  if (startedAt !== null) return;

  startedAt = Date.now();
  timerInterval = window.setInterval(updateTimer, 250);
}

function updateStats() {
  movesOutput.textContent = String(moves);
  pairsOutput.textContent = `${matchedPairs} / ${difficultySettings[difficultySelect.value].pairs}`;
}

function createCard(cardData, index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "memory-card";
  card.dataset.name = cardData.name;
  card.setAttribute("aria-label", `Card ${index + 1}, face down`);
  card.setAttribute("aria-pressed", "false");

  const inner = document.createElement("span");
  inner.className = "card-inner";
  inner.setAttribute("aria-hidden", "true");

  const back = document.createElement("span");
  back.className = "card-face card-back";
  const backMark = document.createElement("span");
  backMark.className = "card-back-mark";
  backMark.textContent = "✦";
  back.append(backMark);

  const front = document.createElement("span");
  front.className = "card-face card-front";
  front.textContent = cardData.emoji;

  inner.append(back, front);
  card.append(inner);
  card.addEventListener("click", () => flipCard(card));
  return card;
}

function setCardFaceUp(card, isFaceUp) {
  card.classList.toggle("is-flipped", isFaceUp);
  card.setAttribute("aria-pressed", String(isFaceUp));
  card.setAttribute(
    "aria-label",
    isFaceUp
      ? `Card, ${card.dataset.name}, face up`
      : `Card, face down`,
  );
}

function buildBoard() {
  const pairCount = difficultySettings[difficultySelect.value].pairs;
  const selectedFaces = cardFaces.slice(0, pairCount);
  const deck = selectedFaces.flatMap((face) => [
    { ...face, id: `${face.name}-one` },
    { ...face, id: `${face.name}-two` },
  ]);

  board.dataset.difficulty = difficultySelect.value;
  board.replaceChildren(...shuffleCards(deck).map(createCard));
}

function startGame() {
  // Invalidate any pending mismatch callback before replacing the cards.
  roundNumber += 1;
  window.clearTimeout(mismatchTimeout);
  window.clearInterval(timerInterval);
  if (winDialog.open) winDialog.close();

  firstCard = null;
  secondCard = null;
  moves = 0;
  matchedPairs = 0;
  secondsElapsed = 0;
  startedAt = null;
  timerInterval = null;
  mismatchTimeout = null;
  inputLocked = false;
  gameWon = false;

  updateStats();
  updateTimer();
  showBestScore();
  gameStatus.textContent = `Find all ${difficultySettings[difficultySelect.value].pairs} pairs.`;
  buildBoard();
}

function flipCard(card) {
  if (inputLocked || gameWon || card.disabled || card === firstCard || card.classList.contains("is-flipped")) return;

  startTimer();
  setCardFaceUp(card, true);

  if (firstCard === null) {
    firstCard = card;
    gameStatus.textContent = "Pick one more card.";
    return;
  }

  secondCard = card;
  moves += 1;
  updateStats();

  if (firstCard.dataset.name === secondCard.dataset.name) {
    handleMatch();
  } else {
    handleMismatch();
  }
}

function handleMatch() {
  firstCard.classList.add("is-matched");
  secondCard.classList.add("is-matched");
  firstCard.disabled = true;
  secondCard.disabled = true;
  firstCard.setAttribute("aria-label", `Matched ${firstCard.dataset.name}`);
  secondCard.setAttribute("aria-label", `Matched ${secondCard.dataset.name}`);
  firstCard = null;
  secondCard = null;
  matchedPairs += 1;
  updateStats();

  const totalPairs = difficultySettings[difficultySelect.value].pairs;
  if (matchedPairs === totalPairs) {
    finishGame();
  } else {
    gameStatus.textContent = `Nice match! ${totalPairs - matchedPairs} ${totalPairs - matchedPairs === 1 ? "pair" : "pairs"} left.`;
  }
}

function handleMismatch() {
  inputLocked = true;
  gameStatus.textContent = "Not a match — take another look.";
  const thisRound = roundNumber;

  mismatchTimeout = window.setTimeout(() => {
    // A restart or difficulty change starts a new round and invalidates this callback.
    if (thisRound !== roundNumber) return;

    setCardFaceUp(firstCard, false);
    setCardFaceUp(secondCard, false);
    firstCard = null;
    secondCard = null;
    inputLocked = false;
    mismatchTimeout = null;
    gameStatus.textContent = "Try another pair.";
  }, 850);
}

function finishGame() {
  gameWon = true;
  window.clearInterval(timerInterval);
  timerInterval = null;
  updateTimer();

  const difficulty = difficultySelect.value;
  const previousBest = getBestScore(difficulty);
  const isNewBest = !previousBest
    || moves < previousBest.moves
    || (moves === previousBest.moves && secondsElapsed < previousBest.seconds);

  if (isNewBest) {
    try {
      localStorage.setItem(
        `memory-match-best-${difficulty}`,
        JSON.stringify({ moves, seconds: secondsElapsed }),
      );
    } catch (error) {
      // A full or disabled storage area does not prevent the victory screen.
    }
  }

  showBestScore();
  finalTimeOutput.textContent = formatTime(secondsElapsed);
  finalMovesOutput.textContent = String(moves);
  newBestMessage.hidden = !isNewBest;
  gameStatus.textContent = "Every pair found. Great job!";
  winDialog.showModal();
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";

  try {
    localStorage.setItem("memory-match-theme", theme);
  } catch (error) {
    // Theme switching remains available for this page even without storage.
  }
}

// Load the saved appearance preference when the page opens.
try {
  const savedTheme = localStorage.getItem("memory-match-theme");
  if (savedTheme === "dark" || savedTheme === "light") applyTheme(savedTheme);
} catch (error) {
  // The light theme is the default when browser storage is unavailable.
}

difficultySelect.addEventListener("change", startGame);
restartButton.addEventListener("click", startGame);
themeToggle.addEventListener("click", () => {
  applyTheme(document.body.dataset.theme === "dark" ? "light" : "dark");
});
document.querySelector("#play-again-button").addEventListener("click", startGame);
document.querySelector("#close-dialog-button").addEventListener("click", () => winDialog.close());

startGame();
