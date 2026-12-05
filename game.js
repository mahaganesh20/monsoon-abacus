
const ROWS = 5;
const COLS = 5;
const MAX_WATER = 100;

const levels = [
    {
        targets: [10, 12, 9, 11, 8],
        waterLimit: 100
    },
    {
        targets: [14, 11, 13, 10, 12],
        waterLimit: 90
    },
    {
        targets: [16, 14, 12, 15, 13],
        waterLimit: 80
    }
];

let board = [];
let levelIndex = 0;
let moves = 0;
let score = 0;
let water = 0;
let gravityIndex = 0;
let gameOver = false;
let gameWon = false;

const gravityDirections = [
    { name: "↓ Down", dr: 1, dc: 0 },
    { name: "← Left", dr: 0, dc: -1 },
    { name: "↑ Up", dr: -1, dc: 0 },
    { name: "→ Right", dr: 0, dc: 1 }
];

const boardElement = document.getElementById("game-board");
const targetElement = document.getElementById("target-row");
const sumElement = document.getElementById("sum-row");

const levelDisplay = document.getElementById("level");
const scoreDisplay = document.getElementById("score");
const movesDisplay = document.getElementById("moves");
const gravityDisplay = document.getElementById("gravity");

const waterFill = document.getElementById("water-fill");
const waterText = document.getElementById("water-text");
const messageElement = document.getElementById("message");

const restartButton = document.getElementById("restart-btn");
const nextButton = document.getElementById("next-btn");

function randomBead() {
    return Math.floor(Math.random() * 4) + 1;
}

function createBoard() {
    board = [];

    for (let r = 0; r < ROWS; r++) {
        const row = [];

        for (let c = 0; c < COLS; c++) {
            row.push({
                value: randomBead(),
                id: `${r}-${c}`
            });
        }

        board.push(row);
    }
}

function startGame() {
    moves = 0;
    water = 0;
    gravityIndex = 0;
    gameOver = false;
    gameWon = false;

    createBoard();

    nextButton.disabled = true;

    messageElement.textContent =
        "Slide beads to balance every column!";

    renderGame();
}

function getTargets() {
    return levels[levelIndex].targets;
}

function getColumnSums() {
    const sums = Array(COLS).fill(0);

    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            sums[c] += board[r][c].value;
        }
    }

    return sums;
}

function renderGame() {
    boardElement.innerHTML = "";
    targetElement.innerHTML = "";
    sumElement.innerHTML = "";

    const targets = getTargets();
    const sums = getColumnSums();

    for (let c = 0; c < COLS; c++) {
        const targetCell = document.createElement("div");

        targetCell.textContent = targets[c];
        targetElement.appendChild(targetCell);

        const sumCell = document.createElement("div");

        sumCell.textContent = sums[c];

        if (sums[c] === targets[c]) {
            sumCell.style.color = "#6de0a5";
        } else if (sums[c] > targets[c]) {
            sumCell.style.color = "#ff7777";
        }

        sumElement.appendChild(sumCell);
    }

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement("div");

            cell.className = "cell";

            if (sums[c] === targets[c]) {
                cell.classList.add("correct");
            }

            if (sums[c] > targets[c]) {
                cell.classList.add("overloaded");
            }

            const bead = document.createElement("button");

            bead.className = "bead";
            bead.textContent = board[r][c].value;

            bead.title = "Click to slide this bead";

            bead.addEventListener("click", () => {
                moveBead(r, c);
            });

            cell.appendChild(bead);
            boardElement.appendChild(cell);
        }
    }

    updateInfo();
}

function updateInfo() {
    levelDisplay.textContent = levelIndex + 1;
    scoreDisplay.textContent = score;
    movesDisplay.textContent = moves;

    gravityDisplay.textContent =
        gravityDirections[gravityIndex].name;

    const waterLimit = levels[levelIndex].waterLimit;

    waterFill.style.width =
        Math.min((water / waterLimit) * 100, 100) + "%";

    waterText.textContent =
        `${water} / ${waterLimit}`;
}

function moveBead(r, c) {
    if (gameOver || gameWon) {
        return;
    }

    const direction = gravityDirections[gravityIndex];

    const newR = r + direction.dr;
    const newC = c + direction.dc;

    if (
        newR < 0 ||
        newR >= ROWS ||
        newC < 0 ||
        newC >= COLS
    ) {
        messageElement.textContent =
            "⚠️ The bead cannot move outside the terrace!";

        water += 5;

        checkWater();

        renderGame();
        return;
    }

    const temp = board[r][c];

    board[r][c] = board[newR][newC];
    board[newR][newC] = temp;

    moves++;

    water += 4;

    score += 10;

    messageElement.textContent =
        "Bead moved successfully!";

    // Gravity changes after every fifth action.
    if (moves % 5 === 0) {
        gravityIndex = (gravityIndex + 1) % 4;

        messageElement.textContent =
            "🌪️ Gravity shifted 90° clockwise!";
    }

    checkWater();

    if (!gameOver) {
        checkWin();
    }

    renderGame();
}

function checkWater() {
    const waterLimit = levels[levelIndex].waterLimit;

    if (water >= waterLimit) {
        water = waterLimit;
        gameOver = true;

        messageElement.textContent =
            "🌊 Monsoon overflow! The terrace sluice has flooded. Restart the level.";

        nextButton.disabled = true;
    }
}

function checkWin() {
    const sums = getColumnSums();
    const targets = getTargets();

    let allBalanced = true;

    for (let c = 0; c < COLS; c++) {
        if (sums[c] !== targets[c]) {
            allBalanced = false;
            break;
        }
    }

    if (allBalanced) {
        gameWon = true;

        score += 100;

        messageElement.textContent =
            "🎉 Excellent! All terrace columns are balanced!";

        nextButton.disabled = false;
    }
}

function nextLevel() {
    if (!gameWon) {
        return;
    }

    if (levelIndex < levels.length - 1) {
        levelIndex++;
        startGame();
    } else {
        messageElement.textContent =
            `🏆 You completed all levels! Final score: ${score}`;

        nextButton.disabled = true;
        gameWon = true;
    }
}

restartButton.addEventListener("click", startGame);

nextButton.addEventListener("click", nextLevel);

startGame();
