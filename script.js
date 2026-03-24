document.addEventListener("DOMContentLoaded", () => {
  const boardEl = document.getElementById("board");
  const statusText = document.getElementById("status-text");
  const restartBtn = document.getElementById("restart-btn");
  const gameContainer = document.getElementById("game-container");
  
  const BOARD_SIZE = 15;
  let board = [];
  let currentPlayer = "black";
  let gameOver = false;
  let lastMoveDiv = null;

  // Star points on a 15x15 board (0-indexed)
  const starPoints = [
    "3,3", "3,11", "7,7", "11,3", "11,11"
  ];

  function initGame() {
    boardEl.innerHTML = "";
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    currentPlayer = "black";
    gameOver = false;
    lastMoveDiv = null;
    gameContainer.setAttribute("data-turn", currentPlayer);
    gameContainer.setAttribute("data-state", "playing");
    updateStatus();

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.row = r;
        cell.dataset.col = c;
        
        // Add star points
        if (starPoints.includes(`${r},${c}`)) {
          const star = document.createElement("div");
          star.className = "star-point";
          cell.appendChild(star);
        }

        // Add hover piece div
        const hoverPiece = document.createElement("div");
        hoverPiece.className = "hover-piece";
        cell.appendChild(hoverPiece);

        // Click event wrapper to handle touch/click nicely
        cell.addEventListener("click", () => handleCellClick(r, c, cell));
        
        boardEl.appendChild(cell);
      }
    }
  }

  function handleCellClick(r, c, cell) {
    if (gameOver || board[r][c] !== null) return;

    // Place piece
    board[r][c] = currentPlayer;
    cell.classList.add("occupied");
    
    // Create piece element
    const piece = document.createElement("div");
    piece.className = `piece ${currentPlayer}`;
    cell.appendChild(piece);

    // Update last move highlight
    if (lastMoveDiv) lastMoveDiv.classList.remove("last-move");
    piece.classList.add("last-move");
    lastMoveDiv = piece;

    // Check win
    const winPieces = checkWin(r, c, currentPlayer);
    if (winPieces) {
      gameOver = true;
      gameContainer.setAttribute("data-state", "gameover");
      winPieces.forEach(([wr, wc]) => {
        // Find cell index
        const winCell = boardEl.children[wr * BOARD_SIZE + wc];
        const winPiece = winCell.querySelector(".piece");
        if(winPiece) winPiece.classList.add("win-piece");
      });
      statusText.innerHTML = `<span class="win-text">${currentPlayer === "black" ? "黑子" : "白子"} 獲勝！</span>`;
      return;
    }
    
    // Check tie
    if (checkTie()) {
      gameOver = true;
      gameContainer.setAttribute("data-state", "gameover");
      statusText.innerHTML = `<span class="win-text" style="color:#2c3e50">平局！</span>`;
      return;
    }

    // Switch player
    currentPlayer = currentPlayer === "black" ? "white" : "black";
    gameContainer.setAttribute("data-turn", currentPlayer);
    updateStatus();
  }

  function updateStatus() {
    if (currentPlayer === "black") {
      statusText.innerHTML = `當前輪到：<span class="black-text">黑子</span>`;
    } else {
      statusText.innerHTML = `當前輪到：<span class="white-text">白子</span>`;
    }
  }

  function checkWin(row, col, player) {
    const directions = [
      [1, 0],  // vertical
      [0, 1],  // horizontal
      [1, 1],  // diagonal \
      [1, -1]  // diagonal /
    ];
    
    for (let [dx, dy] of directions) {
      let winningCells = [[row, col]];
      
      // forward
      let r = row + dx;
      let c = col + dy;
      while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
        winningCells.push([r, c]);
        r += dx;
        c += dy;
      }
      
      // backward
      r = row - dx;
      c = col - dy;
      while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
        winningCells.push([r, c]);
        r -= dx;
        c -= dy;
      }
      
      if (winningCells.length >= 5) {
        return winningCells;
      }
    }
    return null;
  }

  function checkTie() {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] === null) return false;
      }
    }
    return true;
  }

  restartBtn.addEventListener("click", initGame);

  // Initialize the game for the first time
  initGame();
});
