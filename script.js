 let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let mode = "ab";
let logLines = [];

const WIN = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

function checkWinner(b) {
    for (let [a, x, c] of WIN) {
        if (b[a] && b[a] === b[x] && b[a] === b[c]) {
            return { winner: b[a], line: [a, x, c] };
        }
    }
    if (b.every(x => x !== "")) return { winner: "draw", line: [] };
    return null;
}

function renderBoard() {
    const el = document.getElementById("board");
    el.innerHTML = "";
    const res = checkWinner(board);
    const winLine = res && res.winner !== "draw" ? res.line : [];

    board.forEach((val, i) => {
        const cell = document.createElement("div");
        cell.className = "cell" +
            (val ? " taken " + val : "") +
            (winLine.includes(i) ? " win" : "");
        cell.textContent = val;
        cell.onclick = () => handleClick(i);
        el.appendChild(cell);
    });
}

async function handleClick(i) {
    if (gameOver || board[i] !== "" || (mode !== "pvp" && currentPlayer === "O")) return;

    board[i] = currentPlayer;
    renderBoard();

    const res = checkWinner(board);
    if (res) { endGame(res); return; }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    if (mode === "pvp") {
        document.getElementById("status").textContent = currentPlayer + "'s turn";
        return;
    }

    document.getElementById("status").textContent = "AI is thinking...";
    await doAIMove();
}

async function doAIMove() {
    try {
        const response = await fetch("http://127.0.0.1:5000/best_move", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                board: board,
                alpha_beta: mode === "ab"
            })
        });

        const data = await response.json();

        board[data.move] = "O";
        renderBoard();

        document.getElementById("algo-name").textContent = 
            mode === "ab" ? "Alpha-Beta" : "Minimax";
        document.getElementById("time-val").textContent = data.time_ms + "ms";
        document.getElementById("nodes-val").textContent = data.nodes;

        addLog(
            "AI (" + data.algorithm + ") → cell " + data.move +
            " | nodes: " + data.nodes +
            " | time: " + data.time_ms + "ms"
        );

        const res = checkWinner(board);
        if (res) { endGame(res); return; }

        currentPlayer = "X";
        document.getElementById("status").textContent = "Your turn — play X";

    } catch (err) {
        document.getElementById("status").textContent = 
            "Error: Flask not running! Start app.py first.";
        console.error(err);
    }
}

function endGame(res) {
    gameOver = true;
    if (res.winner === "draw") {
        document.getElementById("status").textContent = "It's a Draw!";
    } else if (res.winner === "X") {
        document.getElementById("status").textContent = "You Win!";
    } else {
        document.getElementById("status").textContent = "AI Wins!";
    }
}

function setMode(m) {
    mode = m;
    ["ab", "mm", "pvp"].forEach(id => {
        document.getElementById("btn-" + id).classList.toggle("active", id === m);
    });
    document.getElementById("algo-name").textContent =
        m === "ab" ? "Alpha-Beta" : m === "minimax" ? "Minimax" : "PvP";
    restart();
}

function restart() {
    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;
    logLines = [];
    document.getElementById("status").textContent =
        mode === "pvp" ? "X's turn" : "Your turn — play X";
    document.getElementById("time-val").textContent = "—";
    document.getElementById("nodes-val").textContent = "—";
    document.getElementById("log").textContent = "";
    renderBoard();
}

function addLog(line) {
    logLines.push(line);
    if (logLines.length > 8) logLines.shift();
    document.getElementById("log").textContent = logLines.join("\n");
}

renderBoard();
