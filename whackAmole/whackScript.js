const holes = [...document.querySelectorAll('.hole')];
const play = document.querySelector('#play');
const goal = document.querySelector('#goal');
const progress = document.querySelector('#progress');
const time = document.querySelector('#time');
const points = document.querySelector('#score');
const levels = [
    ['Clover Patch', 8, 1150, '#a6df65'],
    ['Berry Hill', 11, 950, '#78d389'],
    ['Sunny Farm', 14, 800, '#ffcf63'],
    ['Autumn Grove', 17, 680, '#ff9760'],
    ['Moon Garden', 20, 550, '#8e86df']
];
let level = 0, score = 0, savedScore = 0, active, timer, deadline, next, count;
let pausedAt;
function prepare() {
    document.querySelector('#level').textContent = level + 1;
    const [name, hits, , color] = levels[level];
    document.querySelector('.grid').style.setProperty('--grass',color);
    goal.textContent = name + ' · Hit ' + hits + ' moles. Gold scores double!';
    progress.max = hits;
    progress.value = 0;
    time.textContent = 20;
}
function hide() {
    if (active) active.classList.remove('mole','gold');
    active = null;
}
function finish(won) {
    if (won) arcadeSound.win(); else arcadeSound.lose();
    clearInterval(timer);
    hide();
    timer = null;
    const last = level === levels.length - 1;
    goal.textContent = (won ? last ? 'All five levels cleared!' : 'Level cleared!' : 'Time’s up!') + ' Score: ' + score;
    play.textContent = won ? last ? 'Play again' : 'Next level' : 'Retry level';
    if (won) {
        level = last ? 0 : level + 1;
        savedScore = last ? 0 : score;
    }
}
function update() {
    const now = performance.now();
    time.textContent = Math.max(0,Math.ceil((deadline-now)/1000));
    if (now >= deadline) return finish(false);
    if (now < next) return;
    const previous = active;
    hide();
    const choices = holes.filter(h=>h!==previous);
    active = choices[Math.floor(Math.random()*choices.length)];
    active.classList.add('mole');
    if (++count % 5 === 0) active.classList.add('gold');
    next = now + levels[level][2];
}
document.querySelector('#resetRound').onclick = () => {
    clearInterval(timer);
    timer = pausedAt = null;
    hide();
    level = score = savedScore = 0;
    points.textContent = score;
    play.textContent = 'Play Game';
    prepare();
};
play.onclick = () => {
    if (timer) {
        clearInterval(timer);
        timer = null;
        pausedAt = performance.now();
        play.textContent = 'Resume';
        return;
    }
    if (pausedAt != null) {
        const delay = performance.now() - pausedAt;
        deadline += delay;
        next += delay;
        pausedAt = null;
        play.textContent = 'Pause';
        timer = setInterval(update,30);
        return;
    }
    prepare();
    score = savedScore;
    points.textContent = score;
    play.textContent = 'Pause';
    document.querySelector('.stats-board').scrollIntoView({block:'nearest'});
    deadline = performance.now()+20000;
    next = count = 0;
    timer = setInterval(update,30);
    update();
};
holes.forEach((hole,i)=>{
    hole.setAttribute('aria-label','Hole '+(i+1));
    hole.onclick = () => {
        if (!timer || hole !== active || performance.now() >= deadline) return;
        score += active.classList.contains('gold') ? 20 : 10;
        points.textContent = score;
        if (active.classList.contains('gold')) arcadeSound.collect(); else arcadeSound.thump();
        progress.value++;
        hide();
        if (progress.value === progress.max) finish(true);
    };
});
prepare();
