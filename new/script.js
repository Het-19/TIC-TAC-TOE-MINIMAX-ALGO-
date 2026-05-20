// ==========================================
// 5x5 MATRIX
// ==========================================

let matrix = [];

// ==========================================
// GAME VARIABLES
// ==========================================

let gameOver = false;
let aiThinking = false;
let lastAiCell = null;

const board = document.getElementById("board");
const statusText = document.getElementById("status");
const $ = (id) => document.getElementById(id);

// ==========================================
// INITIALIZE 5x5 MATRIX
// ==========================================

function initializeMatrix(){

    matrix = [];

    for(let i=0;i<5;i++){

        let row = [];

        for(let j=0;j<5;j++){

            row.push(0);
        }

        matrix.push(row);
    }
}

// ==========================================
// CREATE BOARD UI
// ==========================================

function createBoard(){

    board.innerHTML = "";
    board.classList.add("ttt-board");

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            const cell = document.createElement("button");

            cell.type = "button";
            cell.className = "cell " + (((i + j) % 2 === 0) ? "light" : "dark");
            cell.dataset.row = i;
            cell.dataset.col = j;
            cell.setAttribute("aria-label", `Cell row ${i} column ${j}`);

            cell.addEventListener("click", humanMove);

            board.appendChild(cell);
        }
    }

    syncDashboard();
}

// ==========================================
// UPDATE STATUS CELLS
// ==========================================

function updateStatus(row,col,value){

    // Row Status
    matrix[row][4] += value;

    // Column Status
    matrix[0][col] += value;

    // Main Diagonal
    if(row === col){

        matrix[0][0] += value;
    }

    // Anti Diagonal
    if(row + col === 4){

        matrix[0][4] += value;
    }
}

// ==========================================
// MAKE MOVE
// ==========================================

function makeMove(row,col,player){

    let value;

    if(player === "X"){

        value = 1;
    }
    else{

        value = -1;
    }

    matrix[row][col] = value;

    updateStatus(row,col,value);
}

// ==========================================
// CHECK WINNER
// ==========================================

function checkWinner(){

    // Check Rows
    for(let i=1;i<=3;i++){

        if(matrix[i][4] === 3){

            return "Human";
        }

        if(matrix[i][4] === -3){

            return "AI";
        }
    }

    // Check Columns
    for(let j=1;j<=3;j++){

        if(matrix[0][j] === 3){

            return "Human";
        }

        if(matrix[0][j] === -3){

            return "AI";
        }
    }

    // Main Diagonal
    if(matrix[0][0] === 3){

        return "Human";
    }

    if(matrix[0][0] === -3){

        return "AI";
    }

    // Anti Diagonal
    if(matrix[0][4] === 3){

        return "Human";
    }

    if(matrix[0][4] === -3){

        return "AI";
    }

    return null;
}

// ==========================================
// CHECK DRAW
// ==========================================

function checkDraw(){

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            if(matrix[i][j] === 0){

                return false;
            }
        }
    }

    return true;
}

// ==========================================
// HUMAN MOVE
// ==========================================

function humanMove(event){

    if(gameOver || aiThinking){

        return;
    }

    const cell = event.currentTarget;

    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    // Already Filled
    if(matrix[row][col] !== 0){

        return;
    }

    // Human Move
    makeMove(row,col,"X");

    updateBoardUI(row,col,"X");

    // Check Winner
    let winner = checkWinner();

    if(winner === "Human"){

        endGameUI("Human");
        return;
    }

    // Check Draw
    if(checkDraw()){

        endGameUI("draw");
        return;
    }

    // AI TURN
    setStatusMessage("AI is thinking…", true);
    setGameStatus("thinking", "AI Thinking");
    aiThinking = true;
    board.classList.add("board-thinking");
    syncDashboard();

    setTimeout(aiMove, 500);
}

// ==========================================
// AI MOVE
// ==========================================

function aiMove(){

    // ======================================
    // STEP 1 -> AI WINNING MOVE
    // ======================================

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            if(matrix[i][j] === 0){

                makeMove(i,j,"O");

                if(checkWinner() === "AI"){

                    updateBoardUI(i,j,"O");

                    endGameUI("AI");
                    return;
                }

                // Undo Move
                matrix[i][j] = 0;
                updateStatus(i,j,1);
            }
        }
    }

    // ======================================
    // STEP 2 -> BLOCK HUMAN
    // ======================================

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            if(matrix[i][j] === 0){

                makeMove(i,j,"X");

                if(checkWinner() === "Human"){

                    // Undo Test Move
                    matrix[i][j] = 0;
                    updateStatus(i,j,-1);

                    // Place AI Move
                    makeMove(i,j,"O");

                    updateBoardUI(i,j,"O");

                    if(checkDraw()){

                        endGameUI("draw");
                        return;
                    }

                    finishAiTurn();
                    return;
                }

                // Undo Move
                matrix[i][j] = 0;
                updateStatus(i,j,-1);
            }
        }
    }

    // ======================================
    // STEP 3 -> TAKE CENTER
    // ======================================

    if(matrix[2][2] === 0){

        makeMove(2,2,"O");

        updateBoardUI(2,2,"O");

        finishAiTurn();
        return;
    }

    // ======================================
    // STEP 4 -> TAKE FIRST EMPTY CELL
    // ======================================

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            if(matrix[i][j] === 0){

                makeMove(i,j,"O");

                updateBoardUI(i,j,"O");

                let winner = checkWinner();

                if(winner === "AI"){

                    endGameUI("AI");
                    return;
                }

                if(checkDraw()){

                    endGameUI("draw");
                    return;
                }

                finishAiTurn();
                return;
            }
        }
    }
}

// ==========================================
// UPDATE BOARD UI
// ==========================================

function updateBoardUI(row,col,player){

    const cells = document.querySelectorAll("#board .cell");

    const index = (row - 1) * 3 + (col - 1);

    const cell = cells[index];
    const markClass = player === "X" ? "mark-x" : "mark-o";

    cell.className = "cell " + (((row + col) % 2 === 0) ? "light" : "dark") + " " + markClass;
    cell.innerHTML = '<span class="mark">' + player + '</span>';
    cell.disabled = true;

    if(player === "O"){
        lastAiCell = [row, col];
        highlightLastAi();
    }

    syncDashboard();
}

// ==========================================
// RESTART GAME
// ==========================================

function restartGame(){

    gameOver = false;
    aiThinking = false;
    lastAiCell = null;

    initializeMatrix();

    board.classList.remove("board-thinking", "board-win");
    $("statResult").textContent = "—";
    $("statResult").className = "stat-value amber";
    $("progressBar").style.width = "0%";

    createBoard();

    setStatusMessage("Your turn — place an X", false);
    setGameStatus("playing", "Playing");
}

// ==========================================
// UI HELPERS (presentation only)
// ==========================================

function countMoves(){

    let n = 0;

    for(let i=1;i<=3;i++){

        for(let j=1;j<=3;j++){

            if(matrix[i][j] !== 0){

                n++;
            }
        }
    }

    return n;
}

function countEmpty(){

    return 9 - countMoves();
}

function setStatusMessage(message, thinking){

    statusText.textContent = message;
    statusText.classList.toggle("thinking", thinking);
}

function setGameStatus(state, text){

    const indicator = $("statusIndicator");
    const panelStatus = $("statusText");

    if(indicator){

        indicator.className = "status-indicator " + state;
    }

    if(panelStatus){

        panelStatus.textContent = text;
    }
}

function setPlayerBadges(){

    const humanBadge = document.querySelector(".player-human");
    const aiBadge = document.querySelector(".player-ai");

    if(humanBadge){

        humanBadge.classList.toggle("active", !gameOver && !aiThinking);
    }

    if(aiBadge){

        aiBadge.classList.toggle("active", aiThinking);
    }
}

function setTurnDisplay(){

    const turnVal = $("turnValue");

    if(!turnVal){

        return;
    }

    if(gameOver){

        turnVal.textContent = "—";
        turnVal.classList.remove("turn-x");
        return;
    }

    if(aiThinking){

        turnVal.textContent = "…";
        turnVal.classList.remove("turn-x");
        return;
    }

    turnVal.textContent = "X";
    turnVal.classList.add("turn-x");
}

function refreshCellStates(){

    document.querySelectorAll("#board .cell").forEach((cell) => {

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const filled = matrix[row][col] !== 0;

        if(!filled){

            cell.disabled = gameOver || aiThinking;
            cell.classList.toggle("cell-thinking", aiThinking);
        }
    });
}

function highlightLastAi(){

    document.querySelectorAll("#board .cell").forEach((cell) => {

        cell.classList.remove("last-ai");
    });

    if(!lastAiCell){

        return;
    }

    const [row, col] = lastAiCell;
    const cells = document.querySelectorAll("#board .cell");
    const index = (row - 1) * 3 + (col - 1);

    if(cells[index]){

        cells[index].classList.add("last-ai");
    }
}

function syncDashboard(){

    const moves = countMoves();
    const empty = countEmpty();

    if($("progressBar")){

        $("progressBar").style.width = Math.round((moves / 9) * 100) + "%";
    }

    if($("statMoves")){

        $("statMoves").textContent = moves;
    }

    if($("statEmpty")){

        $("statEmpty").textContent = empty;
    }

    setTurnDisplay();
    setPlayerBadges();
    refreshCellStates();
    highlightLastAi();
}

function showToast(title, sub, variant, icon){

    const toast = $("resultToast");

    if(!toast){

        return;
    }

    toast.className = "";

    if(variant){

        toast.classList.add(variant);
    }

    $("toastTitle").textContent = title;
    $("toastSub").textContent = sub;
    $("toastIcon").textContent = icon;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2200);
}

function burstParticles(color){

    const boardEl = board;
    const rect = boardEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = color ? [color] : ["#34d399", "#a78bfa", "#fbbf24", "#f87171", "#60a5fa"];

    for(let k = 0; k < 18; k++){

        const p = document.createElement("div");
        p.className = "particle";
        const angle = (k / 18) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
        const dist = 70 + Math.random() * 90;

        p.style.left = cx + "px";
        p.style.top = cy + "px";
        p.style.background = colors[k % colors.length];
        p.style.setProperty("--tx", `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 20}px)`);
        p.style.width = p.style.height = 4 + Math.random() * 5 + "px";
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1300);
    }
}

function finishAiTurn(){

    aiThinking = false;
    board.classList.remove("board-thinking");
    setStatusMessage("Your turn — place an X", false);
    setGameStatus("playing", "Playing");
    syncDashboard();
}

function endGameUI(result){

    gameOver = true;
    aiThinking = false;
    board.classList.remove("board-thinking");

    let title, sub, variant, icon, statResult, statusState, statusMsg;

    if(result === "draw"){

        title = "Draw!";
        sub = "Board full — no winner";
        variant = "toast-tie";
        icon = "═";
        statResult = "Draw";
        statusState = "tie";
        statusMsg = "Draw";
        setStatusMessage("Game ended in a draw");
        $("statResult").className = "stat-value amber";

    } else if(result === "Human"){

        title = "You Win!";
        sub = "Three in a row for X";
        variant = "toast-win-human";
        icon = "✕";
        statResult = "X Wins";
        statusState = "win-human";
        statusMsg = "You Won";
        setStatusMessage("X wins — great game!");
        $("statResult").className = "stat-value green";
        board.classList.add("board-win");
        burstParticles("#a78bfa");

    } else {

        title = "AI Wins";
        sub = "Matrix logic found the winning line";
        variant = "toast-win-ai";
        icon = "◎";
        statResult = "O Wins";
        statusState = "win-ai";
        statusMsg = "AI Won";
        setStatusMessage("O wins — AI outplayed you");
        $("statResult").className = "stat-value";
        board.classList.add("board-win");
        burstParticles("#34d399");
    }

    $("statResult").textContent = statResult;
    setGameStatus(statusState, statusMsg);
    showToast(title, sub, variant, icon);
    syncDashboard();
}

// ==========================================
// START GAME
// ==========================================

function init(){

    initializeMatrix();
    createBoard();
    setStatusMessage("Your turn — place an X", false);
    setGameStatus("playing", "Playing");

    $("newGameBtn")?.addEventListener("click", restartGame);
}

window.addEventListener("DOMContentLoaded", init);
