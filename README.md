# Chess Viewer

A lightweight web-based chess game viewer developed as part of a university extension project.

## Features

- Load chess games in PGN format
- Navigate through moves
- Display move comments
- Responsive interface
- Support for older mobile devices and tablets

## Technologies

- HTML5
- CSS3
- JavaScript
- chess.js 0.12.0 (local copy)

## Status

🚧 Project under development.

## Planned improvements

- Load local `.pgn` and `.txt` games, including comments and custom starting positions via PGN `SetUp` and `FEN` headers
- Add automatic playback with adjustable speed
- Animate piece movement between positions
- Keep all runtime assets local and optimize for older phones and tablets

## Acknowledgements

Chess piece SVGs are from the Cburnett chess piece set by Colin M. L. Burnett,
obtained from the Lichess project.

The Cburnett piece set is distributed under the GPLv2+ license.

Chess rules and PGN parsing are provided by
[chess.js](https://github.com/jhlywa/chess.js), distributed under the
BSD 2-Clause license. A local copy and its license are stored in
`vendor/chess.js/` so the viewer does not require a network connection.
