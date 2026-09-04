const board = document.getElementById("board");

const BOARD_SIZE = 8;
const game = new Chess();
let gameMoves = [];

const PIECE_NAMES = {
    bR: "Torre preta",
    bN: "Cavalo preto",
    bB: "Bispo preto",
    bQ: "Dama preta",
    bK: "Rei preto",
    bP: "Peão preto",
    wR: "Torre branca",
    wN: "Cavalo branco",
    wB: "Bispo branco",
    wQ: "Dama branca",
    wK: "Rei branco",
    wP: "Peão branco"
};

function createBoard(position) {
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let column = 0; column < BOARD_SIZE; column++) {
            const square = document.createElement("div");
            const isLightSquare = (row + column) % 2 === 0;
            const piece = position[row][column];
            const squareName = String.fromCharCode(97 + column) + (8 - row);

            square.classList.add(
                "square",
                isLightSquare ? "light" : "dark"
            );
            square.id = squareName;
            square.dataset.square = squareName;

            if (piece) {
                const pieceImage = document.createElement("img");
                const pieceCode = piece.color + piece.type.toUpperCase();

                pieceImage.classList.add("piece");
                pieceImage.src = `assets/pieces/cburnett/${pieceCode}.svg`;
                pieceImage.alt = PIECE_NAMES[pieceCode];
                pieceImage.draggable = false;

                square.appendChild(pieceImage);
            }

            board.appendChild(square);
        }
    }
}

function loadExampleGame() {
    const request = new XMLHttpRequest();

    request.open("GET", "examples/example-match.pgn");
    request.onload = function () {
        if (request.status >= 200 && request.status < 300) {
            const loaded = game.load_pgn(request.responseText);

            if (loaded) {
                gameMoves = game.history({ verbose: true });
                game.reset();
            }
        }
    };
    request.send();
}

createBoard(game.board());
loadExampleGame();
