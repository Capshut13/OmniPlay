const SIZE = 4;
let board = [];
let score = 0;
let bestScore = localStorage.getItem('2048_best') || 0;
let nextTileId = 1; // Unique ID for each tile to enable CSS movement

const tileContainer = document.getElementById('tile-container');
const scoreDisplay = document.getElementById('score');
const bestScoreDisplay = document.getElementById('best-score');
const messageDisplay = document.getElementById('message');

function initGame() {
    board = [
        [null, null, null, null],
        [null, null, null, null],
        [null, null, null, null],
        [null, null, null, null]
    ];
    
    score = 0;
    nextTileId = 1;
    messageDisplay.textContent = '';
    tileContainer.innerHTML = '';
    updateScore(0);
    bestScoreDisplay.textContent = bestScore;

    addRandomTile();
    addRandomTile();
    renderBoard();
}

function updateScore(amount) {
    score += amount;
    scoreDisplay.textContent = score;
    if (score > bestScore) {
        bestScore = score;
        bestScoreDisplay.textContent = bestScore;
        localStorage.setItem('2048_best', bestScore);
    }
}

function addRandomTile() {
    let emptyCells = [];
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === null) {
                emptyCells.push({ r: r, c: c });
            }
        }
    }

    if (emptyCells.length > 0) {
        let spot = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        let value = Math.random() < 0.9 ? 2 : 4;
        
        // Save as an object with ID, value, and new status
        board[spot.r][spot.c] = {
            id: nextTileId++,
            val: value,
            isNew: true
        };
    }
}

function renderBoard() {
    // 1. Get list of tile IDs currently on the board
    let currentIds = [];

    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            let tile = board[r][c];
            if (tile !== null) {
                currentIds.push(tile.id);
                
                // Look for existing tile element in DOM
                let tileEl = document.getElementById('tile-' + tile.id);

                if (!tileEl) {
                    // Create element if it doesn't exist yet
                    tileEl = document.createElement('div');
                    tileEl.id = 'tile-' + tile.id;
                    tileEl.className = 'tile tile-' + tile.val + (tile.isNew ? ' tile-new' : '');
                    tileEl.textContent = tile.val;
                    tileContainer.appendChild(tileEl);
                    tile.isNew = false; // Disable new animation after spawn
                } else {
                    // Update class if value increased (merge)
                    tileEl.className = 'tile tile-' + tile.val;
                    tileEl.textContent = tile.val;
                }

                // Update CSS variables for smooth slide transition
                tileEl.style.setProperty('--row', r);
                tileEl.style.setProperty('--col', c);
            }
        }
    }

    // 2. Remove old tiles that merged/disappeared
    let allDomTiles = tileContainer.querySelectorAll('.tile');
    allDomTiles.forEach(function(el) {
        let id = parseInt(el.id.replace('tile-', ''));
        if (!currentIds.includes(id)) {
            el.remove();
        }
    });
}

function slideLine(line) {
    let numbersOnly = [];
    for (let i = 0; i < line.length; i++) {
        if (line[i] !== null) numbersOnly.push(line[i]);
    }

    let newLine = [];
    let scoreGained = 0;
    let i = 0;

    while (i < numbersOnly.length) {
        if (i < numbersOnly.length - 1 && numbersOnly[i].val === numbersOnly[i + 1].val) {
            let mergedVal = numbersOnly[i].val * 2;
            
            // Keep the first tile's ID so it slides smoothly to the new position
            newLine.push({
                id: numbersOnly[i].id,
                val: mergedVal,
                isNew: false
            });

            scoreGained += mergedVal;
            i += 2;
        } else {
            newLine.push(numbersOnly[i]);
            i++;
        }
    }

    while (newLine.length < SIZE) {
        newLine.push(null);
    }

    return { line: newLine, points: scoreGained };
}

function move(direction) {
    let hasMoved = false;
    let pointsToAdd = 0;

    if (direction === 'LEFT' || direction === 'RIGHT') {
        for (let r = 0; r < SIZE; r++) {
            let row = board[r].slice();
            if (direction === 'RIGHT') row.reverse();

            let result = slideLine(row);
            if (direction === 'RIGHT') result.line.reverse();

            // Check move yarn
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] !== result.line[c]) hasMoved = true;
            }
//kayahon!
            board[r] = result.line;
            pointsToAdd += result.points;
        }
    } else if (direction === 'UP' || direction === 'DOWN') {
        for (let c = 0; c < SIZE; c++) {
            let col = [];
            for (let r = 0; r < SIZE; r++) col.push(board[r][c]);

            if (direction === 'DOWN') col.reverse();

            let result = slideLine(col);
            if (direction === 'DOWN') result.line.reverse();

            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== result.line[r]) hasMoved = true;
                board[r][c] = result.line[r];
            }

            pointsToAdd += result.points;
        }
    }
//basta mag hulag ma add sa dayon
    if (hasMoved) {
        updateScore(pointsToAdd);
        if (pointsToAdd) arcadeSound.collect(); else arcadeSound.tap();
        addRandomTile();
        renderBoard();
        checkGameOver();
    }
}

function checkGameOver() {
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === null) return;
            if (c < SIZE - 1 && board[r][c].val === board[r][c + 1]?.val) return;
            if (r < SIZE - 1 && board[r][c].val === board[r + 1][c]?.val) return;
        }
    }
    arcadeSound.lose();
    messageDisplay.textContent = 'Game Over! No available moves.';
}

window.addEventListener('keydown', function(event) {
    if (event.key.startsWith('Arrow')) event.preventDefault();
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') move('LEFT');
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') move('RIGHT');
    if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') move('UP');
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') move('DOWN');
});

initGame();
onSwipe(document.querySelector('.game-board-wrapper'), move);
