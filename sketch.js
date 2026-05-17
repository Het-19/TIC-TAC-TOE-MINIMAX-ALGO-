// Tic Tac Toe — UI layer (Minimax logic in minimax.js, unchanged)

// Shims formerly provided by p5.js (required by minimax.js)
function max(a, b) { return Math.max(a, b); }
function min(a, b) { return Math.min(a, b); }

let board = [
  ['', '', ''],
  ['', '', ''],
  ['', '', '']
];

let w;
let h;

let ai = 'X';
let human = 'O';
let currentPlayer = human;

let gameOver = false;
let aiThinking = false;
let moveCount = 0;
let lastAiCell = null;

const $ = (id) => document.getElementById(id);

function equals3(a, b, c) {
  return a == b && b == c && a != '';
}

function checkWinner() {
  let winner = null;

  for (let i = 0; i < 3; i++) {
    if (equals3(board[i][0], board[i][1], board[i][2])) {
      winner = board[i][0];
    }
  }

  for (let i = 0; i < 3; i++) {
    if (equals3(board[0][i], board[1][i], board[2][i])) {
      winner = board[0][i];
    }
  }

  if (equals3(board[0][0], board[1][1], board[2][2])) {
    winner = board[0][0];
  }
  if (equals3(board[2][0], board[1][1], board[0][2])) {
    winner = board[2][0];
  }

  let openSpots = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i][j] == '') openSpots++;
    }
  }

  if (winner == null && openSpots == 0) {
    return 'tie';
  }
  return winner;
}

function getWinningCells() {
  for (let i = 0; i < 3; i++) {
    if (equals3(board[i][0], board[i][1], board[i][2])) {
      return [[i, 0], [i, 1], [i, 2]];
    }
  }
  for (let j = 0; j < 3; j++) {
    if (equals3(board[0][j], board[1][j], board[2][j])) {
      return [[0, j], [1, j], [2, j]];
    }
  }
  if (equals3(board[0][0], board[1][1], board[2][2])) {
    return [[0, 0], [1, 1], [2, 2]];
  }
  if (equals3(board[2][0], board[1][1], board[0][2])) {
    return [[2, 0], [1, 1], [0, 2]];
  }
  return null;
}

function countEmpty() {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i][j] === '') n++;
    }
  }
  return n;
}

function buildBoardUI() {
  const boardEl = $('board');
  boardEl.innerHTML = '';

  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell ' + ((i + j) % 2 === 0 ? 'light' : 'dark');
      cell.dataset.row = i;
      cell.dataset.col = j;
      cell.setAttribute('aria-label', `Cell row ${i + 1} column ${j + 1}`);
      cell.addEventListener('click', () => onCellClick(i, j));
      boardEl.appendChild(cell);
    }
  }
}

function getCellEl(i, j) {
  return $('board').querySelector(`[data-row="${i}"][data-col="${j}"]`);
}

function renderBoard() {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const cell = getCellEl(i, j);
      const spot = board[i][j];
      const isWin = cell.classList.contains('cell-win');
      const isLastAi = lastAiCell && lastAiCell[0] === i && lastAiCell[1] === j;

      cell.className = 'cell ' + ((i + j) % 2 === 0 ? 'light' : 'dark');
      cell.innerHTML = '';
      cell.disabled = gameOver || aiThinking || spot !== '' || currentPlayer !== human;

      if (isWin) cell.classList.add('cell-win');
      if (isLastAi && spot === ai) cell.classList.add('last-ai');
      if (aiThinking) cell.classList.add('cell-thinking');

      if (spot === human) {
        cell.classList.add('mark-o');
        cell.innerHTML = '<span class="mark">O</span>';
        cell.disabled = true;
      } else if (spot === ai) {
        cell.classList.add('mark-x');
        cell.innerHTML = '<span class="mark">X</span>';
        cell.disabled = true;
      }
    }
  }

  const pct = Math.round((moveCount / 9) * 100);
  $('progressBar').style.width = pct + '%';
  $('statMoves').textContent = moveCount;
  $('statEmpty').textContent = countEmpty();
}

function setStatus(message, thinking = false) {
  const bar = $('statusBar');
  bar.textContent = message;
  bar.classList.toggle('thinking', thinking);
}

function setTurnDisplay() {
  const turnVal = $('turnValue');
  const turnChip = $('turnChip');
  if (gameOver) {
    turnVal.textContent = '—';
    turnVal.classList.remove('turn-x');
    return;
  }
  if (aiThinking) {
    turnVal.textContent = '…';
    turnVal.classList.add('turn-x');
    return;
  }
  turnVal.textContent = currentPlayer;
  turnVal.classList.toggle('turn-x', currentPlayer === ai);
}

function setPlayerBadges() {
  const humanBadge = document.querySelector('.player-human');
  const aiBadge = document.querySelector('.player-ai');
  humanBadge.classList.toggle('active', !gameOver && !aiThinking && currentPlayer === human);
  aiBadge.classList.toggle('active', aiThinking || (!gameOver && currentPlayer === ai));
}

function setGameStatus(state, text) {
  const indicator = $('statusIndicator');
  const statusText = $('statusText');
  indicator.className = 'status-indicator ' + state;
  statusText.textContent = text;
}

function burstParticles(color) {
  const boardEl = $('board');
  const rect = boardEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = color
    ? [color]
  : ['#34d399', '#a78bfa', '#fbbf24', '#f87171', '#60a5fa'];

  for (let k = 0; k < 18; k++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const angle = (k / 18) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
    const dist = 70 + Math.random() * 90;
    p.style.left = cx + 'px';
    p.style.top = cy + 'px';
    p.style.background = colors[k % colors.length];
    p.style.setProperty('--tx', `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 20}px)`);
    p.style.width = p.style.height = 4 + Math.random() * 5 + 'px';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

function showToast(title, sub, variant, icon) {
  const toast = $('resultToast');
  toast.className = '';
  if (variant) toast.classList.add(variant);
  $('toastTitle').textContent = title;
  $('toastSub').textContent = sub;
  $('toastIcon').textContent = icon;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function highlightWinner() {
  const cells = getWinningCells();
  if (!cells) return;
  cells.forEach(([i, j]) => getCellEl(i, j).classList.add('cell-win'));
  $('board').classList.add('board-win');
}

function onCellClick(i, j) {
  if (gameOver || aiThinking || currentPlayer !== human) return;
  if (board[i][j] !== '') return;

  board[i][j] = human;
  moveCount++;
  currentPlayer = ai;
  renderBoard();
  setTurnDisplay();
  setPlayerBadges();
  setStatus('You placed O — AI is computing minimax…', true);
  setGameStatus('thinking', 'AI Thinking');

  const result = checkWinner();
  if (result !== null) {
    endGame(result);
    return;
  }

  aiThinking = true;
  $('board').classList.add('board-thinking');
  renderBoard();

  requestAnimationFrame(() => {
    setTimeout(() => {
      const before = board.map((row) => row.slice());
      bestMove();
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (before[r][c] === '' && board[r][c] === ai) {
            lastAiCell = [r, c];
          }
        }
      }
      aiThinking = false;
      $('board').classList.remove('board-thinking');
      moveCount++;
      renderBoard();
      setTurnDisplay();
      setPlayerBadges();

      const after = checkWinner();
      if (after !== null) {
        endGame(after);
      } else {
        setStatus('Your turn — place an O');
        setGameStatus('playing', 'Playing');
      }
    }, 380);
  });
}

function endGame(result) {
  gameOver = true;
  currentPlayer = human;
  aiThinking = false;
  $('board').classList.remove('board-thinking');
  highlightWinner();
  renderBoard();
  setTurnDisplay();
  setPlayerBadges();

  let title, sub, variant, icon, statResult, statusState, statusMsg;

  if (result === 'tie') {
    title = 'Draw!';
    sub = 'Minimax — perfectly balanced game';
    variant = 'toast-tie';
    icon = '═';
    statResult = 'Tie';
    statusState = 'tie';
    statusMsg = 'Draw';
    setStatus('Game ended in a draw');
    $('statResult').className = 'stat-value amber';
  } else if (result === human) {
    title = 'You Win!';
    sub = 'Rare against optimal minimax';
    variant = 'toast-win-human';
    icon = '◎';
    statResult = 'O Wins';
    statusState = 'win-human';
    statusMsg = 'You Won';
    setStatus('O wins — incredible!');
    $('statResult').className = 'stat-value green';
    burstParticles('#34d399');
  } else {
    title = 'AI Wins';
    sub = 'Minimax chose the optimal line';
    variant = 'toast-win-ai';
    icon = '✕';
    statResult = 'X Wins';
    statusState = 'win-ai';
    statusMsg = 'AI Won';
    setStatus('X wins — minimax is optimal');
    $('statResult').className = 'stat-value';
    burstParticles('#a78bfa');
  }

  $('statResult').textContent = statResult;
  setGameStatus(statusState, statusMsg);
  showToast(title, sub, variant, icon);
}

function resetGame() {
  board = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
  ];
  currentPlayer = human;
  gameOver = false;
  aiThinking = false;
  moveCount = 0;
  lastAiCell = null;

  $('board').classList.remove('board-thinking', 'board-win');
  $('statResult').textContent = '—';
  $('statResult').className = 'stat-value amber';
  $('progressBar').style.width = '0%';

  buildBoardUI();
  renderBoard();
  setStatus('Your turn — place an O');
  setGameStatus('playing', 'Playing');
  setTurnDisplay();
  setPlayerBadges();
}

function init() {
  w = 3;
  h = 3;
  buildBoardUI();
  renderBoard();
  setStatus('Your turn — place an O');
  setGameStatus('playing', 'Playing');
  setTurnDisplay();
  setPlayerBadges();
  $('newGameBtn').addEventListener('click', resetGame);
}

window.addEventListener('DOMContentLoaded', init);
