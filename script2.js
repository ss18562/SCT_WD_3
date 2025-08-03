const board = document.getElementById('board');
const status = document.getElementById('status');
const vsComputer = document.getElementById('vsComputer');
const difficultySelect = document.getElementById('difficulty');

let cells = [];
let currentPlayer = 'X';
let gameActive = true;
let boardState = Array(9).fill("");

const winningCombos = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

function toggleDifficulty() {
  document.getElementById('difficultyBox').style.display = vsComputer.checked ? 'block' : 'none';
}

function createBoard() {
  board.innerHTML = '';
  cells = [];
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.addEventListener('click', () => handleCellClick(i));
    board.appendChild(cell);
    cells.push(cell);
  }
}

function handleCellClick(index) {
  if (!gameActive || boardState[index] !== "") return;
  makeMove(index, currentPlayer);

  if (checkWinner(currentPlayer)) {
    status.innerHTML = `Player <span class="${currentPlayer.toLowerCase()}-color">${currentPlayer}</span> Wins! 🎉`;
    gameActive = false;
    return;
  }

  if (boardState.every(cell => cell !== "")) {
    status.textContent = "It's a Draw! 🤝";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  status.innerHTML = `Player <span class="${currentPlayer.toLowerCase()}-color">${currentPlayer}</span>'s Turn`;

  if (vsComputer.checked && currentPlayer === 'O' && gameActive) {
    setTimeout(computerMove, 400);
  }
}

function makeMove(index, player) {
  boardState[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
}

function checkWinner(player) {
  return winningCombos.some(combo => combo.every(i => boardState[i] === player));
}

function computerMove() {
  const difficulty = difficultySelect.value;
  let move;

  if (difficulty === "easy") {
    move = getRandomMove();
  } else if (difficulty === "medium") {
    move = getWinningOrBlockingMove('O') || getWinningOrBlockingMove('X') || getRandomMove();
  } else {
    move = getBestMove();
  }

  if (move !== undefined) handleCellClick(move);
}

function getRandomMove() {
  const emptyIndices = boardState.map((v, i) => v === "" ? i : null).filter(i => i !== null);
  return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
}

function getWinningOrBlockingMove(player) {
  for (let combo of winningCombos) {
    const [a, b, c] = combo;
    const line = [boardState[a], boardState[b], boardState[c]];
    const emptyIndex = [a, b, c].find(i => boardState[i] === "");
    const count = line.filter(v => v === player).length;
    if (count === 2 && emptyIndex !== undefined) return emptyIndex;
  }
  return null;
}

// 🔥 Minimax for Hard mode
function getBestMove() {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < 9; i++) {
    if (boardState[i] === "") {
      boardState[i] = 'O';
      let score = minimax(boardState, 0, false);
      boardState[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(board, depth, isMaximizing) {
  if (checkWinner('O')) return 10 - depth;
  if (checkWinner('X')) return depth - 10;
  if (board.every(cell => cell !== "")) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = "";
      }
    }
    return best;
  }
}

function restartGame() {
  boardState = Array(9).fill("");
  currentPlayer = 'X';
  gameActive = true;
  status.innerHTML = `Player <span class="x-color">X</span>'s Turn`;
  createBoard();
}

createBoard();
