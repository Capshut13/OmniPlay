let aiTimer;
let board = ["", "", "", "", "", "", "", "", ""];
let player = "X";
let ai = "O";
let currentPlayer = player;
let gameOver = false;
let gameStarted = false;

function startGame() {
    clearTimeout(aiTimer);
  board = ["", "", "", "", "", "", "", "", ""];

  player = document.getElementById("playerSymbol").value;

    ai = player === "X" ? "O" : "X";
    currentPlayer = player;
    gameOver = false;
    gameStarted = true;
    document.getElementById("status").textContent = "";
    renderBoard();

      if (currentPlayer === ai) aiMove();
}

function resetGame() {
    clearTimeout(aiTimer);
    board = ["", "", "", "", "", "", "", "", ""];
    player = "X";

  ai = "O";
  currentPlayer = player;
  gameOver = false;
  gameStarted = false; 

      document.getElementById("playerSymbol").value = "X";
      document.getElementById("difficulty").value = "easy";
      document.getElementById("status").textContent = "";

  renderBoard(); 
}

function renderBoard() {
  const boardDiv = document.getElementById("board");

    boardDiv.innerHTML = "";
        board.forEach((cell, idx) => {
          const cellDiv = document.createElement("div");
        cellDiv.classList.add("cell");
      if (!gameStarted) cellDiv.classList.add("disabled");
          cellDiv.dataset.symbol = cell;
          cellDiv.textContent = cell;
      if (gameStarted) {
          cellDiv.addEventListener("click", () => makeMove(idx));
    }
    boardDiv.appendChild(cellDiv);
  });
}

function makeMove(index) {
        if (!gameStarted || board[index] !== "" || gameOver || currentPlayer !== player) return;
    board[index] = player;
    arcadeSound.tap();
      renderBoard();

  if (checkWin(player)) {
    endGame("You Win!");
  } 
  else if (board.every(cell => cell !== "")) {
    endGame("Draw!");
  } 
  else {
    currentPlayer = ai;
    aiTimer = setTimeout(aiMove, 500);
  }
}

function aiMove() {
    const difficulty = document.getElementById("difficulty").value;
  let move;

  if (difficulty === "easy") {
    move = getRandomMove();
  } 
  else if (difficulty === "medium") {
    move = Math.random() < 0.5 ? getRandomMove() : getBestMove();
  } 
  else {
    move = getBestMove();
  }

    if (move !== -1) { board[move] = ai; arcadeSound.thump(); }
      renderBoard();

  if (checkWin(ai)) {
    endGame("AI wins!");
  } 
  else if (board.every(cell => cell !== "")) {
    endGame("Draw!");
  } 
  else {
    currentPlayer = player;
  }
}

function getRandomMove() {
  const empty = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}

function getBestMove() {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = ai;
      let score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(boardState, depth, isMaximizing) {
  if (checkWin(ai)) return 10 - depth;
  if (checkWin(player)) return depth - 10;
  if (boardState.every(cell => cell !== "")) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (boardState[i] === "") {
        boardState[i] = ai;
        let score = minimax(boardState, depth + 1, false);
        boardState[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (boardState[i] === "") {
        boardState[i] = player;
        let score = minimax(boardState, depth + 1, true);
        boardState[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWin(symbol) {
  const wins = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];
  return wins.some(combo => combo.every(i => board[i] === symbol));
}

function endGame(message) {
  if (message === "You Win!") arcadeSound.win();
  else if (message === "AI wins!") arcadeSound.lose();
  document.getElementById("status").textContent = message;
  gameOver = true;
  gameStarted = false;
}

renderBoard(); // disable sang board
