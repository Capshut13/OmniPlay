const canvas = document.getElementById('dinoCanvas');
const ctx = canvas.getContext('2d');
const start = document.getElementById('startDinoBtn');
const message = document.getElementById('message');
let paused = false;
let bird = false, held = false, pressed = false;
const crouching = () => (held || pressed) && y === 140;
canvas.onpointerdown = e => {
    if (paused || !e.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    if (e.pointerType !== 'mouse' && e.clientY > rect.top + rect.height / 2) {
        canvas.setPointerCapture(e.pointerId);
        pressed = true;
    } else jump();
};
canvas.onlostpointercapture = () => { pressed = false; };
window.addEventListener('blur',()=>{ held = pressed = false; });
document.addEventListener('keyup',e=>{
    if (e.code==='ArrowDown' || e.code==='KeyS') held = false;
});
const sprite = new Image();
let running, y, velocity, distance, cactus, speed, score, previous, elapsed, frame;

function reset() {
    cancelAnimationFrame(frame);
    paused = running = bird = held = pressed = false;
    y = 140;
    velocity = distance = elapsed = score = 0;
    speed = 5;
    cactus = 390;
    start.textContent = 'Start game';
    message.textContent = 'Ready for the desert?';
    draw();
}

function toggleRun() {
    if (running && !paused) {
        paused = true;
        cancelAnimationFrame(frame);
        start.textContent = 'Resume';
        message.textContent = 'Paused · Score: ' + score;
        return;
    }
    if (!running) reset();
    running = true;
    paused = false;
    start.textContent = 'Pause';
    message.textContent = 'Score: ' + score;
    previous = performance.now();
    frame = requestAnimationFrame(loop);
}
function jump() {
    if (paused) return;
    if (!running) toggleRun();
    if (y === 140 && !crouching()) {
        velocity = -11.5;
        arcadeSound.jump();
    }
}
start.onclick = toggleRun;
document.getElementById('resetRound').onclick = reset;
document.addEventListener('keydown', e => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        held = true;
        return;
    }
    if (!['KeyW','Space','ArrowUp'].includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) jump();
});

function drawCrouch() {
    ctx.fillStyle = '#ff608f';
    ctx.strokeStyle = '#1a1539';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    const spikes = new Path2D('M40 168L39 161L46 164L47 157L52 162L55 156L59 163Z');
    ctx.fill(spikes);
    ctx.stroke(spikes);
    const body = new Path2D('M30 164Q36 169 43 164Q50 159 57 162Q61 153 73 157Q80 158 80 168H70L78 171Q76 175 65 174L64 177H57L54 174H47L48 177H40L41 174Q33 173 30 164Z');
    ctx.fillStyle = '#c5ff64';
    ctx.fill(body);
    ctx.stroke(body);
    ctx.beginPath();
    ctx.arc(65,162,3.3,0,2*Math.PI);
    ctx.fillStyle = '#fffbe7';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1539';
    ctx.fillRect(65,161,2,3);
    ctx.fillRect(76,164,2,2);
    ctx.fillStyle = '#ff7890';
    ctx.fillRect(60,166,4,2);
}

function draw() {
    const sky = ctx.createLinearGradient(0,0,0,180);
    sky.addColorStop(0,'#ff8076');
    sky.addColorStop(1,'#ffe698');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,480,180);
    ctx.fillStyle = '#fff3ab';
    ctx.beginPath();
    ctx.arc(334,77,47,0,Math.PI*2);
    ctx.fill();
    for (const [rate,top,color] of [[0.12,85,'#ed886b'],[0.28,122,'#bc5c69']]) {
        ctx.fillStyle = color;
        for(let x=-(distance*rate%170);x<480;x+=170) {
            ctx.beginPath();
            ctx.moveTo(x-40,180);
            ctx.lineTo(x+52,top);
            ctx.lineTo(x+90,top);
            ctx.lineTo(x+200,180);
            ctx.fill();
        }
    }
    ctx.fillStyle = '#542e57';
    ctx.fillRect(0,178,480,22);
    ctx.fillStyle = '#ffb06a';
    ctx.fillRect(0,178,480,4);
    for(let x=-(distance%39);x<480;x+=39) ctx.fillRect(x,189,12,3);
    ctx.save();
    if (crouching()) drawCrouch();
    else {
        ctx.translate(56,y+19);
        ctx.rotate(y<140 ? velocity*0.025 : Math.sin(distance/15)*0.075);
        if (sprite.naturalWidth) ctx.drawImage(sprite,-20,-20,40,40);
    }
    ctx.restore();
    ctx.save();
    if (bird) {
        ctx.translate(cactus+14,140);
        ctx.fillStyle = '#512e76';
        ctx.beginPath();
        ctx.ellipse(0,0,15,9,0,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#f9ac32';
        ctx.fill(new Path2D('M-11 -3L-23 1L-11 4Z'));
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-8,-3,3,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#232036';
        ctx.fillRect(-10,-4,3,3);
        ctx.rotate(.55*Math.sin(distance/28));
        ctx.fillStyle = '#9964cc';
        ctx.fill(new Path2D('M-2 -4 Q0 -14 23 -18 Q17 -1 5 1Z'));
        ctx.restore();
        return;
    }
    ctx.translate(cactus,140);
    ctx.fillStyle = '#177766';
    ctx.fillRect(9,0,11,38);
    ctx.fillRect(0,10,6,15);
    ctx.fillRect(0,20,11,6);
    ctx.fillRect(22,6,6,13);
    ctx.fillRect(18,14,10,6);
    ctx.fillStyle = '#8bed93';
    ctx.fillRect(11,2,3,34);
    ctx.restore();
}

// Fixed time steps keep jump height and speed independent of display refresh rate.
function loop(now) {
    elapsed += Math.min(80,now-previous);
    previous = now;
    while (elapsed >= 1000/60 && running) {
        elapsed -= 1000/60;
        velocity += 0.65;
        y = Math.min(140,y+velocity);
        if (y === 140) velocity = 0;
        speed = Math.min(11,speed+0.003);
        distance += speed;
        cactus -= speed;
        if (cactus < -28) {
            cactus = 480 + Math.random()*90;
            score += 10;
            arcadeSound.collect();
            bird = score === 10 || (score > 20 && Math.random() < .42);
            message.textContent = 'Score: ' + score;
        }
        if (cactus < 70 && cactus+26 > 42 && (bird ? !crouching() && y+36 > 132 : y+36 > 140)) {
            running = false;
            arcadeSound.lose();
            message.textContent = 'Game over · Score: ' + score;
            start.textContent = 'Play again';
        }
    }
    draw();
    if (running) frame = requestAnimationFrame(loop);
}
sprite.onload = draw;
sprite.src = '../art/runner.svg';
reset();
fitGameCanvas(canvas, draw);
