//--------------------REACTION TIME GAME--------------------------//
const playBtn = document.getElementById("playBtn");
const box = document.getElementById("box");
const message = document.getElementById("message");
const gameArea = document.querySelector(".game-area");

let startTime;
let timerId = null;
let isWaitingForClick = false;

playBtn.addEventListener("click", () => {
    playBtn.disabled = true;
    box.style.display = "none";
    message.textContent = "Wait for the green box...";
    isWaitingForClick = false;

    const delay = Math.random() * 3000 + 1000;

    // Start delay timer kung baga pahinay a
    timerId = setTimeout(() => {
        box.style.display = "block";
        box.style.background = "#73c05b";
        startTime = performance.now();
        isWaitingForClick = true;
        message.textContent = "CLICK NOW!";
    }, delay);
});

// pa detect sang early click
gameArea.addEventListener("click", (event) => {
    
    if (timerId !== null && !isWaitingForClick) {
        arcadeSound.error();
        clearTimeout(timerId); 
        timerId = null;
        message.textContent = "You clicked too early ❌";
        playBtn.disabled = false;
    }
});


box.addEventListener("click", (event) => {
   
    event.stopPropagation(); 

    if (isWaitingForClick) {
        const reactionTime = Math.round(performance.now() - startTime);
        arcadeSound.collect();
        message.textContent = `Your reaction time: ${reactionTime} ms`;
        box.style.display = "none";
        isWaitingForClick = false;
        timerId = null;
        playBtn.disabled = false;
    }
});
//-------------------------------REACTION TIME GAME--------------------------//
document.querySelector('#resetRound').onclick = () => {
    clearTimeout(timerId);
    timerId = null;
    isWaitingForClick = false;
    box.style.display = 'none';
    playBtn.disabled = false;
    message.textContent = 'Press Play Game to begin.';
};
