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
const selectedFile = document.getElementById("selected-file");
const gamePanel = document.getElementById("game-panel");

const BOARD_SIZE = 8;
let game = new Chess();
let gameMoves = [];
let currentMoveIndex = 0;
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

function syncGamePanelHeight() {
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;

    gamePanel.style.height = viewportWidth <= 780
        ? "auto"
        : `${board.offsetWidth}px`;
}

function updateNavigation() {
    const isAtStart = currentMoveIndex === 0;
    const isAtEnd = currentMoveIndex === gameMoves.length;

    firstMoveButton.disabled = isAtStart;
    previousMoveButton.disabled = isAtStart;
    nextMoveButton.disabled = isAtEnd;
    lastMoveButton.disabled = isAtEnd;
    moveCounter.textContent = `${currentMoveIndex} / ${gameMoves.length}`;

    updateMoveSelection();
    commentText.textContent = gameComments[game.fen()] || "";
}

function updateMoveSelection() {
    for (let index = 0; index < moveButtons.length; index++) {
        const moveIndex = Number(moveButtons[index].dataset.moveIndex);
        const isCurrent = moveIndex === currentMoveIndex;

        moveButtons[index].classList.toggle("current", isCurrent);
        moveButtons[index].setAttribute("aria-current", isCurrent ? "step" : "false");

        if (isCurrent) {
            keepMoveVisible(moveButtons[index]);
        }
    }
}

function keepMoveVisible(moveButton) {
    const listBounds = moveList.getBoundingClientRect();
    const buttonBounds = moveButton.getBoundingClientRect();

    if (buttonBounds.top < listBounds.top) {
        moveList.scrollTop -= listBounds.top - buttonBounds.top;
    } else if (buttonBounds.bottom > listBounds.bottom) {
        moveList.scrollTop += buttonBounds.bottom - listBounds.bottom;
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

    for (let index = 0; index < gameMoves.length; index += 2) {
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

    updateMoveSelection();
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
    renderMoveList();
    renderBoard(game.board());
    updateNavigation();

    return true;
}

function showFileStatus(message, isError) {
    fileStatus.textContent = message;
    fileStatus.classList.toggle("error", isError);
}

function splitFileName(fileName) {
    const splitThreshold = 40;
    const endingLength = 15;

    if (fileName.length <= splitThreshold) {
        return { start: fileName, end: "" };
    }

    return {
        start: fileName.slice(0, -endingLength),
        end: fileName.slice(-endingLength)
    };
}

function showSelectedFile(fileName) {
    const fileNameParts = splitFileName(fileName);
    const fileNameStart = document.createElement("span");

    selectedFile.textContent = "";
    fileNameStart.classList.add("selected-file-start");
    fileNameStart.textContent = fileNameParts.start;
    selectedFile.appendChild(fileNameStart);

    if (fileNameParts.end) {
        const fileNameEnd = document.createElement("span");

        fileNameEnd.classList.add("selected-file-end");
        fileNameEnd.textContent = fileNameParts.end;
        selectedFile.appendChild(fileNameEnd);
    }

    selectedFile.title = fileName;
    selectedFile.setAttribute("aria-label", `Arquivo selecionado: ${fileName}`);
}

function showFileError(message, statusMessage) {
    showFileStatus(statusMessage || message, true);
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

    showSelectedFile(file.name);

    const reader = new FileReader();

    reader.onload = function () {
        if (countGames(reader.result) > 1) {
            showFileError(
                `${file.name}: o arquivo contém várias partidas. Selecione um arquivo com apenas uma partida.`,
                "O arquivo contém várias partidas."
            );
            gameFileInput.value = "";
        } else if (loadGame(reader.result)) {
            showFileStatus("Arquivo carregado.", false);
        } else {
            showFileError(
                `${file.name}: o arquivo não contém uma partida PGN válida. Verifique o conteúdo e tente novamente.`,
                "O arquivo não contém uma partida PGN válida."
            );
            gameFileInput.value = "";
        }
    };
    reader.onerror = function () {
        showFileError(
            `${file.name}: não foi possível ler este arquivo.`,
            "Não foi possível ler este arquivo."
        );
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

window.addEventListener("resize", syncGamePanelHeight);

renderBoard(game.board());
syncGamePanelHeight();
updateNavigation();
loadExampleGame();
