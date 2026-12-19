// ilove you baby 
let towers = [[], [], []];
let historyStack = []; // Stores state history for Undo baby
let selectedTowerIndex = null;
let moves = 0;
const totalDisks = 8;

// Timer variables
let timerInterval = null;
let secondsElapsed = 0;
let timerStarted = false;

const moveCountEl = document.getElementById("move-count");
const timerDisplayEl = document.getElementById("timer-display");
const messageEl = document.getElementById("message");
const undoBtn = document.getElementById("undo-btn");

// Reset Game ambot
function initGame() {
  // Stop & Reset Timer
  stopTimer();
  secondsElapsed = 0;
  timerStarted = false;
  timerDisplayEl.textContent = "00:00";

  // Reset Variables kineme
  towers = [[8, 7, 6, 5, 4, 3, 2, 1], [], []];
  historyStack = [];
  selectedTowerIndex = null;
  moves = 0;
  
  moveCountEl.textContent = moves;
  messageEl.textContent = "";
  undoBtn.disabled = true;

  //clear yarn
  clearTowerSelections();

  //ambot basta render
  renderTowers();
}

// render disk sa sulod tawers sa coressponding shit
function renderTowers() {
  for (let i = 0; i < 3; i++) {
    const towerEl = document.getElementById("tower-" + i);
    towerEl.innerHTML = ""; // Clear baby

    // Loop through disks kung baga looping nga nahidlaw ko saiya k
    for (let j = 0; j < towers[i].length; j++) {
      const diskSize = towers[i][j];
      const diskEl = document.createElement("div");
      diskEl.classList.add("disk", "disk-" + diskSize);
      towerEl.appendChild(diskEl);
    }
  }
}

// Handle Tower Click Logic omsim baby
function selectTower(towerIndex) {
  // If game == won, dont accept moves na anymore baga
  if (towers[2].length === totalDisks) return;

  //basta perst
  if (selectedTowerIndex === null) {
    if (towers[towerIndex].length === 0) {
      return; //basta indi ka select sa empty twoer yarn
    }
    selectedTowerIndex = towerIndex;
    highlightTower(towerIndex, true);
  } 
  // sekond
  else {
    const fromIndex = selectedTowerIndex;
    const toIndex = towerIndex;

    // deselect tower kuno a
    clearTowerSelections();
    selectedTowerIndex = null;

    //kun click same towen kuno ambot
    if (fromIndex === toIndex) return;

    moveDisk(fromIndex, toIndex);
  }
}

// pa check rules yarn
function moveDisk(fromIndex, toIndex) {
  const fromStack = towers[fromIndex];
  const toStack = towers[toIndex];

  const diskToMove = fromStack[fromStack.length - 1]; // Top disk of source
  const topDestinationDisk = toStack[toStack.length - 1]; // Top disk of target

  if (toStack.length === 0 || topDestinationDisk > diskToMove) {
    // Start timer on perst valid move
    if (!timerStarted) {
      startTimer();
    }

    // Save previous snapshot to history for Undo before changing state
    historyStack.push(JSON.parse(JSON.stringify(towers)));
    undoBtn.disabled = false;

    // Perform move yarn
    toStack.push(fromStack.pop());
    arcadeSound.thump();
    
    moves++; //Sea okus pleus
    moveCountEl.textContent = moves;

    renderTowers();
    checkWin();
  } else {
    arcadeSound.error();
    messageEl.style.color = "#e74c3c";
    messageEl.textContent = "Invalid Move! Cannot place larger disk on smaller disk.";
    setTimeout(function() {
      if (towers[2].length !== totalDisks) messageEl.textContent = "";
    }, 1500);
  }
}

// Undo Functionality
function undoMove() {
  if (historyStack.length === 0) return;

  // Restore state from snapshot
  towers = historyStack.pop();
  moves--;
  moveCountEl.textContent = moves;

  if (historyStack.length === 0) {
    undoBtn.disabled = true;
  }

  renderTowers();
}

// Timer Functions
function startTimer() {
  timerStarted = true;
  timerInterval = setInterval(() => {
    secondsElapsed++;
    
    const mins = Math.floor(secondsElapsed / 60).toString().padStart(2, "0");
    const secs = (secondsElapsed % 60).toString().padStart(2, "0");
    timerDisplayEl.textContent = `${mins}:${secs}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

// Visual highlight helpers kung baga gapa hapos pero budlay
function highlightTower(index, isSelected) {
  const towerElements = document.querySelectorAll(".tower");
  if (isSelected) {
    towerElements[index].classList.add("selected");
  }
}

function clearTowerSelections() {
  const towerElements = document.querySelectorAll(".tower");
  towerElements.forEach(function(el) {
    el.classList.remove("selected");
  });
}

function checkWin() {
  if (towers[2].length === totalDisks) {
    stopTimer();
    const mins = Math.floor(secondsElapsed / 60).toString().padStart(2, "0");
    const secs = (secondsElapsed % 60).toString().padStart(2, "0");
    
    arcadeSound.win();
    messageEl.style.color = "#2ecc71";
    messageEl.textContent = `Congratulations Baby ko! You solved the puzzle in ${moves} moves and ${mins}:${secs}!`;
  }
}

// Start game on loadyes baby
initGame();