from flask import Flask, request, jsonify
from flask_cors import CORS
import math
import time

app = Flask(__name__)
CORS(app)

def check_winner(board):
    win_conditions = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ]
    for a,b,c in win_conditions:
        if board[a] == board[b] == board[c] and board[a] != "":
            return board[a]
    if "" not in board:
        return "draw"
    return None

def minimax(board, is_max, depth=0):
    result = check_winner(board)
    if result == "O": return 10 - depth
    if result == "X": return depth - 10
    if result == "draw": return 0

    if is_max:
        best = -math.inf
        for i in range(9):
            if board[i] == "":
                board[i] = "O"
                score = minimax(board, False, depth+1)
                board[i] = ""
                best = max(best, score)
        return best
    else:
        best = math.inf
        for i in range(9):
            if board[i] == "":
                board[i] = "X"
                score = minimax(board, True, depth+1)
                board[i] = ""
                best = min(best, score)
        return best

def alphabeta(board, is_max, alpha, beta, depth=0):
    result = check_winner(board)
    if result == "O": return 10 - depth
    if result == "X": return depth - 10
    if result == "draw": return 0

    if is_max:
        best = -math.inf
        for i in range(9):
            if board[i] == "":
                board[i] = "O"
                score = alphabeta(board, False, alpha, beta, depth+1)
                board[i] = ""
                best = max(best, score)
                alpha = max(alpha, best)
                if beta <= alpha:
                    break
        return best
    else:
        best = math.inf
        for i in range(9):
            if board[i] == "":
                board[i] = "X"
                score = alphabeta(board, True, alpha, beta, depth+1)
                board[i] = ""
                best = min(best, score)
                beta = min(beta, best)
                if beta <= alpha:
                    break
        return best

@app.route("/best_move", methods=["POST"])
def best_move():
    data = request.json
    board = data["board"]
    use_ab = data.get("alpha_beta", True)

    best_score = -math.inf
    move = -1
    nodes = 0

    start = time.time()

    for i in range(9):
        if board[i] == "":
            board[i] = "O"
            if use_ab:
                score = alphabeta(board, False, -math.inf, math.inf)
            else:
                score = minimax(board, False)
            board[i] = ""
            nodes += 1
            if score > best_score:
                best_score = score
                move = i

    elapsed = round((time.time() - start) * 1000, 2)

    return jsonify({
        "move": move,
        "time_ms": elapsed,
        "nodes": nodes,
        "algorithm": "alpha-beta" if use_ab else "minimax"
    })

if __name__ == "__main__":
    app.run(debug=True)
