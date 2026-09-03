const board = document.getElementById("board");

const BOARD_SIZE = 8;

function createBoard() {
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let column = 0; column < BOARD_SIZE; column++) {
            const square = document.createElement("div");

            const isLightSquare = (row + column) % 2 === 0;

            square.classList.add(
                "square",
                isLightSquare ? "light" : "dark"
            );

            board.appendChild(square);
        }
    }
}

createBoard();