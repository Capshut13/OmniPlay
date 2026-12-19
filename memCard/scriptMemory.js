// Card icons list (8 pairs for a 4x4 grid)
const icons = ['tic','mole','runner','snake','merge','hanoi','bolt','memory'];
let flipTimer;

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchesFound = 0;

const boardElement = document.getElementById('memoryBoard');
const movesDisplay = document.getElementById('moves');
const matchesDisplay = document.getElementById('matches');
const messageDisplay = document.getElementById('message');

// ___________________START / RESET GAME__A__-__-----_ 
function initGame() {
    clearTimeout(flipTimer);
    // Reset basic counters
    moves = 0;
    matchesFound = 0;
    firstCard = null;
    secondCard = null;
    lockBoard = false;

    movesDisplay.textContent = moves;
    matchesDisplay.textContent = '0/8';
    messageDisplay.textContent = '';
    boardElement.innerHTML = '';

    // Create array with 2 of each icon (16 total)
    cards = [];
    for (let i = 0; i < icons.length; i++) {
        cards.push(icons[i]);
        cards.push(icons[i]);
    }

    // Shuffle the cards array using standard random swap loop
    for (let i = cards.length - 1; i > 0; i--) {
        let randomIndex = Math.floor(Math.random() * (i + 1));
        let temp = cards[i];
        cards[i] = cards[randomIndex];
        cards[randomIndex] = temp;
    }

    // Draw cards on the screen
    for (let i = 0; i < cards.length; i++) {
        let cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.dataset.icon = cards[i];

        cardDiv.innerHTML = `
            <div class="card-inner">
                <div class="card-back">♥</div>
                <div class="card-front"><img src="../art/${cards[i]}-cover.svg" alt="${cards[i]}"></div>
            </div>
        `;

        // Simple click listener for each card
        cardDiv.addEventListener('click', handleCardClick);
        boardElement.appendChild(cardDiv);
    }
}

// --- CARD CLICK HANDLER ---
function handleCardClick() {
    // Ignore clicks if board is locked or card is already flipped
    if (lockBoard) return;
    if (this === firstCard) return;
    if (this.classList.contains('flipped')) return;

    // Flip current card
    this.classList.add('flipped');

    // Is this the first card clicked?
    if (!firstCard) {
        arcadeSound.tap();
        firstCard = this;
        return;
    }

    // It's the second card clicked
    secondCard = this;
    moves++;
    movesDisplay.textContent = moves;

    // Check if the two cards match
    checkMatch();
}

// check ang match function if bagay
function checkMatch() {
    let isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

    if (isMatch) {
        // if cards matched then marked nga permanent sila nga match
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        
        matchesFound++;
        if (matchesFound === 8) arcadeSound.win(); else arcadeSound.collect();
        matchesDisplay.textContent = matchesFound + '/8';
        
        resetSelection();

        //basta Win Condition
        if (matchesFound === 8) {
            messageDisplay.textContent = 'Congrats You Won in ' + moves + ' moves!';
        }
    } else {
        // kun no math ma lock sya then 1 sec wait ma close liwat ata
        lockBoard = true;
        arcadeSound.error();
        flipTimer = setTimeout(function() {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            resetSelection();
        }, 1000);
    }
}

// Clear selected cards and unlock board
function resetSelection() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

// Run gaenme on loaddd
initGame();