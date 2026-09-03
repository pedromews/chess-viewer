const board = document.getElementById("board");

const BOARD_SIZE = 8;

const INITIAL_POSITION = [
    ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
    ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
    [],
    [],
    [],
    [],
    ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
    ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"]
];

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

function createBoard() {
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let column = 0; column < BOARD_SIZE; column++) {
            const square = document.createElement("div");

            const isLightSquare = (row + column) % 2 === 0;

            square.classList.add(
                "square",
                isLightSquare ? "light" : "dark"
            );

            const piece = INITIAL_POSITION[row][column];

            if (piece) {
                const pieceImage = document.createElement("img");

                pieceImage.classList.add("piece");
                pieceImage.src = `assets/pieces/cburnett/${piece}.svg`;
                pieceImage.alt = PIECE_NAMES[piece];
                pieceImage.draggable = false;

                square.appendChild(pieceImage);
            }

            board.appendChild(square);
        }
    }
}

createBoard();
