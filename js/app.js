const board = document.getElementById("board");
const firstMoveButton = document.getElementById("first-move");
const previousMoveButton = document.getElementById("previous-move");
const nextMoveButton = document.getElementById("next-move");
const lastMoveButton = document.getElementById("last-move");
const moveCounter = document.getElementById("move-counter");
const moveList = document.getElementById("move-list");
const commentText = document.getElementById("comment-text");
const gameFileInput = document.getElementById("game-file");
const fileStatus = document.getElementById("file-status");
const previousPageButton = document.getElementById("previous-page");
const nextPageButton = document.getElementById("next-page");
const pageCounter = document.getElementById("page-counter");

const BOARD_SIZE = 8;
const MOVES_PER_PAGE = 6;
let game = new Chess();
let gameMoves = [];
let currentMoveIndex = 0;
let currentMovePage = 0;
let moveButtons = [];
let gameComments = {};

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

function renderBoard(position) {
    board.textContent = "";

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

function updateNavigation() {
    const isAtStart = currentMoveIndex === 0;
    const isAtEnd = currentMoveIndex === gameMoves.length;

    firstMoveButton.disabled = isAtStart;
    previousMoveButton.disabled = isAtStart;
    nextMoveButton.disabled = isAtEnd;
    lastMoveButton.disabled = isAtEnd;
    moveCounter.textContent = `${currentMoveIndex} / ${gameMoves.length}`;

    const selectedPage = Math.floor(
        Math.max(currentMoveIndex - 1, 0) / (MOVES_PER_PAGE * 2)
    );

    if (selectedPage !== currentMovePage) {
        currentMovePage = selectedPage;
        renderMoveList();
    }

    updateMoveSelection();
    commentText.textContent = gameComments[game.fen()] || "";
}

function updateMoveSelection() {
    for (let index = 0; index < moveButtons.length; index++) {
        const moveIndex = Number(moveButtons[index].dataset.moveIndex);
        const isCurrent = moveIndex === currentMoveIndex;

        moveButtons[index].classList.toggle("current", isCurrent);
        moveButtons[index].setAttribute("aria-current", isCurrent ? "step" : "false");
    }
}

function goToMove(targetIndex) {
    const nextIndex = Math.max(0, Math.min(targetIndex, gameMoves.length));

    while (currentMoveIndex > nextIndex) {
        game.undo();
        currentMoveIndex--;
    }

    while (currentMoveIndex < nextIndex) {
        game.move(gameMoves[currentMoveIndex]);
        currentMoveIndex++;
    }

    renderBoard(game.board());
    updateNavigation();
}

function renderMoveList() {
    moveList.textContent = "";
    moveButtons = [];

    const firstMove = currentMovePage * MOVES_PER_PAGE * 2;
    const lastMove = Math.min(
        firstMove + MOVES_PER_PAGE * 2,
        gameMoves.length
    );

    for (let index = firstMove; index < lastMove; index += 2) {
        const row = document.createElement("div");
        const moveNumber = document.createElement("span");

        row.classList.add("move-row");
        moveNumber.classList.add("move-number");
        moveNumber.textContent = `${index / 2 + 1}.`;
        row.appendChild(moveNumber);

        for (let offset = 0; offset < 2; offset++) {
            const moveIndex = index + offset;
            const move = gameMoves[moveIndex];

            if (move) {
                const button = document.createElement("button");
                const colorName = offset === 0 ? "brancas" : "pretas";

                button.classList.add("move-button");
                button.type = "button";
                button.textContent = move.san;
                button.dataset.moveIndex = String(moveIndex + 1);
                button.setAttribute(
                    "aria-label",
                    `Lance ${index / 2 + 1} das ${colorName}: ${move.san}`
                );
                button.addEventListener("click", function () {
                    goToMove(moveIndex + 1);
                });

                moveButtons.push(button);
                row.appendChild(button);
            }
        }

        moveList.appendChild(row);
    }

    updateMovePagination();
    updateMoveSelection();
}

function updateMovePagination() {
    const pageCount = Math.max(
        1,
        Math.ceil(gameMoves.length / (MOVES_PER_PAGE * 2))
    );

    previousPageButton.disabled = currentMovePage === 0;
    nextPageButton.disabled = currentMovePage === pageCount - 1;
    pageCounter.textContent = `${currentMovePage + 1} / ${pageCount}`;
}

function showMovePage(pageIndex) {
    const pageCount = Math.max(
        1,
        Math.ceil(gameMoves.length / (MOVES_PER_PAGE * 2))
    );

    currentMovePage = Math.max(0, Math.min(pageIndex, pageCount - 1));
    renderMoveList();
}

function loadGame(pgnText) {
    const loadedGame = new Chess();
    const loaded = loadedGame.load_pgn(pgnText);

    if (!loaded) {
        return false;
    }

    const comments = loadedGame.get_comments();

    gameComments = {};
    for (let index = 0; index < comments.length; index++) {
        gameComments[comments[index].fen] = comments[index].comment;
    }

    gameMoves = loadedGame.history({ verbose: true });
    while (loadedGame.undo()) {
        // Return to the initial position defined by the PGN, including custom FENs.
    }

    game = loadedGame;
    currentMoveIndex = 0;
    currentMovePage = 0;
    renderMoveList();
    renderBoard(game.board());
    updateNavigation();

    return true;
}

function showFileStatus(message, isError) {
    fileStatus.textContent = message;
    fileStatus.classList.toggle("error", isError);
}

function showFileError(message) {
    showFileStatus(message, true);
    window.alert(message);
}

function countGames(pgnText) {
    const eventHeaders = pgnText.match(/^\s*\[Event\s+"/gm);

    return eventHeaders ? eventHeaders.length : 0;
}

function loadExampleGame() {
    const request = new XMLHttpRequest();

    request.open("GET", "examples/example-match.pgn");
    request.onload = function () {
        if (request.status >= 200 && request.status < 300) {
            loadGame(request.responseText);
        }
    };
    request.send();
}

gameFileInput.addEventListener("change", function () {
    const file = gameFileInput.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        if (countGames(reader.result) > 1) {
            showFileError(
                `${file.name}: o arquivo contém várias partidas. Selecione um arquivo com apenas uma partida.`
            );
            gameFileInput.value = "";
        } else if (loadGame(reader.result)) {
            showFileStatus(`Arquivo carregado: ${file.name}`, false);
        } else {
            showFileError(
                `${file.name}: o arquivo não contém uma partida PGN válida. Verifique o conteúdo e tente novamente.`
            );
            gameFileInput.value = "";
        }
    };
    reader.onerror = function () {
        showFileError(`${file.name}: não foi possível ler este arquivo.`);
        gameFileInput.value = "";
    };
    reader.readAsText(file);
});

firstMoveButton.addEventListener("click", function () {
    goToMove(0);
});

previousMoveButton.addEventListener("click", function () {
    goToMove(currentMoveIndex - 1);
});

nextMoveButton.addEventListener("click", function () {
    goToMove(currentMoveIndex + 1);
});

lastMoveButton.addEventListener("click", function () {
    goToMove(gameMoves.length);
});

previousPageButton.addEventListener("click", function () {
    showMovePage(currentMovePage - 1);
});

nextPageButton.addEventListener("click", function () {
    showMovePage(currentMovePage + 1);
});

renderBoard(game.board());
updateNavigation();
loadExampleGame();
