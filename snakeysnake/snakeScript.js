const canvas = document.getElementById("snakeCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startSnakeBtn");
const message = document.getElementById("message");
const directions = { UP:[0,-1], DOWN:[0,1], LEFT:[-1,0], RIGHT:[1,0] };
const keys = { w:'UP', a:'LEFT', s:'DOWN', d:'RIGHT' };
const size = 15;
const side = 20;

let previous, lastStep, duration, pausedAt;
const turns = [];
let snake, food, direction, score, timer;

function steer(next) {
    if (!timer || turns.length >= 2) return;
    const [x,y] = directions[next];
    const heading = turns.at(-1) || direction;
    if (heading[0]*x + heading[1]*y === 0) turns.push(directions[next]);
}

onSwipe(canvas, steer);
document.addEventListener('keydown', event => {
    const key = keys[event.key.toLowerCase()] || event.key.replace(/^Arrow/, '').toUpperCase();
    if (!Object.hasOwn(directions,key)) return;
    event.preventDefault();
    steer(key);
});

function reset() {
    snake = [[10,10],[9,10],[8,10],[7,10],[7,11],[7,12],[6,12],[5,12]];
    food = [14,8];
    score = 0;
    direction = directions.RIGHT;
    turns.length = 0;
    previous = snake.slice();
    duration = 145;
    draw();
}

startBtn.onclick = () => {
    if (timer) {
        cancelAnimationFrame(timer);
        timer = null;
        pausedAt = performance.now();
        startBtn.textContent = 'Resume';
        message.textContent = 'Paused · Score: ' + score;
        return;
    }
    if (pausedAt != null) {
        lastStep += performance.now() - pausedAt;
        pausedAt = null;
    } else {
        reset();
        lastStep = performance.now();
    }
    startBtn.textContent = 'Pause';
    message.textContent = 'Score: ' + score;
    timer = requestAnimationFrame(animate);
};
document.querySelector('#resetRound').onclick = () => {
    cancelAnimationFrame(timer);
    timer = pausedAt = null;
    reset();
    startBtn.textContent = 'Start Game';
    message.textContent = 'Swipe or use arrows or WASD to steer.';
};

function finish(result) {
    if (food) arcadeSound.lose(); else arcadeSound.win();
    cancelAnimationFrame(timer);
    timer = null;
    message.textContent = result + " · Score: " + score;
    startBtn.textContent = "Play again";
}

function step() {
    previous = snake.slice();
    direction = turns.shift() || direction;
    const x = snake[0][0] + direction[0];
    const y = snake[0][1] + direction[1];
    const ate = food[0] === x && food[1] === y;
    if (!ate) snake.pop();
    if (x<0 || y<0 || x>=side || y>=side || snake.some(([a,b]) => a===x && b===y)) {
        return finish("Game over");
    }
    snake.unshift([x,y]);
    if (ate) {
        score += 10;
        arcadeSound.collect();
        message.textContent = "Score: " + score;
        const occupied = new Set(snake.map(([a,b]) => a+b*side));
        const open = Array.from({length:side*side}, (_,i)=>i).filter(i=>!occupied.has(i));
        const choice = open[Math.floor(Math.random()*open.length)];
        food = open.length ? [choice%side,Math.floor(choice/side)] : null;
        if (!food) finish("You win!");
    }
}

function animate(now) {
    if (now-lastStep > 500) lastStep = now;
    while (now-lastStep >= duration) {
        lastStep += duration;
        step();
        if (!timer) return;
        duration = Math.max(85,145-score/5);
    }
    draw((now-lastStep)/duration);
    timer = requestAnimationFrame(animate);
}

function dot(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
}

function draw(t=1) {
    for (let i=0; i<side; i++) {
        for (let j=0; j<side; j++) {
            ctx.fillStyle = (i+j)%2 ? '#123d43' : '#16484a';
            ctx.fillRect(i*size,j*size,size,size);
        }
    }
    if (food) {
        const [x,y] = food.map(v=>v*size+7.5);
        dot(x+3,y-5,3,'#a4ff76');
        dot(x,y+1,6.5,'#ff5071');
        dot(x-2,y-1,2,'#fffac9');
    }
    // Each segment travels along the old path so turns stay on the grid.
    const positions = snake.map(([x,y],i)=>{
        const [a,b] = previous[i] || previous.at(-1);
        return [(a+(x-a)*t+.5)*size,(b+(y-b)*t+.5)*size];
    });
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    positions.forEach(([x,y])=>ctx.lineTo(x,y));
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#92e85d';
    ctx.stroke();
    positions.forEach(([x,y],i)=>{
        if (i%2) dot(x,y,3,'#cfff80');
    });
    const [x,y] = positions[0];
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(direction[1],direction[0]));
    dot(0,0,8,'#bbff72');
    for(const k of [-4,4]) {
        dot(2,k,2.6,'white');
        dot(3,k,1.7,'#202135');
    }
    ctx.restore();
}
reset();

fitGameCanvas(canvas, draw);
