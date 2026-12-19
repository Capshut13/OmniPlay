const catching = document.currentScript.dataset.mode === 'stars';
const field = document.querySelector('#field');
const ctx = field.getContext('2d');
const play = document.querySelector('#startDinoBtn');
const message = document.querySelector('#message');
const keys = new Set();
const colors = ['#ff7251','#ffab4c','#ffe371','#9adb69','#64cfbb'];
const ink = '#382a28';
const fragments = [];
const trail = [];
let x, score, lives, items, ball, remaining, spawn, streak, frame, last;
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));

document.addEventListener('keydown',e=>{
    if (!['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
function aim(e) {
    const rect = field.getBoundingClientRect();
    if (!frame) return;
    x = clamp((e.clientX-rect.left)*480/rect.width,45,435);
}
field.onpointerdown = e=>{
    field.setPointerCapture(e.pointerId);
    aim(e);
};
field.onpointermove = e=>{
    if (e.pointerType==='mouse' || e.buttons) aim(e);
};

function launch() {
    ball = {x, y:280, vx: x>240 ? -146 : 146, vy:-220};
}
function reset() {
    x = 240;
    score = streak = spawn = 0;
    remaining = 45;
    lives = 3;
    items = [];
    fragments.length = trail.length = 0;
    if (!catching) {
        for(let row=0;row<5;row++) {
            for(let col=0;col<8;col++) items.push({x:10+58*col,y:23+26*row,color:colors[row]});
        }
        launch();
    }
}
function finish(label) {
    if (lives) arcadeSound.win(); else arcadeSound.lose();
    frame = null;
    message.textContent = label + ' · Score: ' + score;
    play.textContent = 'Play again';
}

function bricks(dt) {
    const b = ball;
    const oldY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x<7 || b.x>473) {
        b.x = clamp(b.x,7,473);
        b.vx *= -1;
    }
    if (b.y<7) {
        b.y = 7;
        b.vy = Math.abs(b.vy);
    }
    if (b.vy>0 && oldY<=293 && b.y>=293 && Math.abs(b.x-x)<50) {
        arcadeSound.bounce();
        b.y = 293;
        b.vx = (b.x-x)*4.6;
        b.vy = -Math.sqrt(285**2-b.vx**2);
    }
    if (b.y > 347) {
        if (--lives === 0) return finish('Out of lives');
        arcadeSound.error();
        trail.length = 0;
        launch();
        return;
    }
    const hit = items.findIndex(r=>b.x>r.x-7 && b.x<r.x+61 && b.y>r.y-7 && b.y<r.y+28);
    if (hit !== -1) {
        const [r] = items.splice(hit,1);
        if (oldY<=r.y-7 || oldY>=r.y+28) b.vy *= -1;
        else b.vx *= -1;
        arcadeSound.tone(440 + colors.indexOf(r.color)*72,.17,0,920,'triangle');
        for (let i=0; i<8; i++) {
            fragments.push({x:r.x+5+i*6,y:r.y+10,vx:(i-3.5)*22,vy:-30-Math.random()*95,age:0,color:r.color});
        }
        score += 10;
        if (!items.length) finish('Board cleared!');
    }
}

function stars(dt) {
    remaining -= dt;
    if (remaining<=0) return finish('Time’s up!');
    spawn -= dt;
    if (spawn<=0) {
        items.push({x:20+Math.random()*440,y:-15,speed:125+(45-remaining)*3+Math.random()*50,
            rock:Math.random()<.22});
        spawn = .32+remaining*.009;
    }
    for (const item of items) {
        item.y += dt*item.speed;
        if (item.y>=288 && item.y<=308 && Math.abs(x-item.x)<50) {
            item.y = 400;
            if (item.rock) {
                arcadeSound.error();
                streak = 0;
                if (--lives===0) return finish('Meteor strike!');
            } else {
                score += 10*Math.min(4,1+Math.floor(streak/4));
                arcadeSound.tone(523+Math.min(streak,12)*36,.18);
                arcadeSound.tone(880+Math.min(streak,12)*36,.18,.055);
                streak++;
            }
        } else if (item.y>352 && !item.rock) streak = 0;
    }
    items = items.filter(item=>item.y<=352);
}

function box(x,y,w,h,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
}
function star(x,y,rock) {
    ctx.save();
    ctx.translate(x,y);
    if (rock) {
        ctx.fillStyle = '#ff7349';
        ctx.fill(new Path2D('M-12 0L-3 -28L0 -15L8 -21L12 0Z'));
        box(-12,-12,24,24,12,'#e76c62');
        box(-10,-10,20,20,10,'#703b58');
        box(-6,-5,6,6,3,'#ab6682');
    } else {
        ctx.fillStyle = '#ffe557';
        ctx.fill(new Path2D('M0 -15L5 -5L16 -4L8 4L10 14L0 9L-10 14L-8 4L-16 -4L-5 -5Z'));
        box(-5,-2,3,5,1,'#39244d');
        box(2,-2,3,5,1,'#39244d');
    }
    ctx.restore();
}
function outlined(x,y,w,h,r,color) {
    box(x,y,w,h,r,color);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
}

function drawBricks() {
    const sky = ctx.createLinearGradient(0,0,0,340);
    sky.addColorStop(0,'#ffba6f');
    sky.addColorStop(.65,'#ffe9be');
    sky.addColorStop(1,'#fff2d3');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,480,340);
    // Sunburst, clouds and rolling hills behind the playfield.
    ctx.save();
    ctx.translate(344,250);
    ctx.fillStyle = '#fff7c64d';
    const ray = new Path2D('M0 0 L-40 -460 H40 Z');
    for (let i=0;i<18;i++) {
        ctx.fill(ray);
        ctx.rotate(Math.PI/9);
    }
    box(-52,-52,104,104,52,'#fff9cc');
    ctx.restore();
    for (const [cx,cy] of [[38,183],[226,202],[410,171]]) {
        box(cx,cy,62,10,5,'#fff2dd');
        box(cx+8,cy-10,20,20,10,'#fff2dd');
        box(cx+24,cy-18,28,28,14,'#fff2dd');
    }
    ctx.fillStyle = '#ffbe75';
    ctx.fill(new Path2D('M0 252 Q75 184 174 248 T353 244 Q439 202 480 239 V340 H0Z'));
    ctx.fillStyle = '#f19459';
    ctx.fill(new Path2D('M0 270 Q60 221 181 270 T362 270 Q414 228 480 271 V340 H0Z'));
    ctx.fillStyle = '#e26e42';
    ctx.fill(new Path2D('M0 294 Q91 259 177 298 T355 300 Q433 254 480 290 V340 H0Z'));
    ctx.save();
    ctx.setLineDash([5,5]);
    ctx.strokeStyle = '#ffda9c';
    ctx.lineWidth = 2;
    ctx.strokeRect(5,5,470,330);
    ctx.restore();

    for (const r of items) {
        box(r.x,r.y+2,54,21,5,ink);
        outlined(r.x,r.y,54,21,5,r.color);
        box(r.x+3,r.y+15,48,5,2,'#6d300d32');
        box(r.x+4,r.y+3,30,3,1.5,'#ffffffad');
        box(r.x+36,r.y+3,5,3,1.5,'#ffffffad');
    }
    for (const piece of fragments) {
        ctx.save();
        ctx.translate(piece.x,piece.y);
        ctx.rotate(piece.age*piece.vx*.35);
        ctx.globalAlpha = 1-piece.age/.35;
        outlined(-3,-2,6,4,1,piece.color);
        ctx.restore();
    }
    outlined(x-45,302,90,14,7,ink);
    outlined(x-45,300,90,14,7,'#ff6934');
    outlined(x-27,300,54,14,5,'#fff0cd');
    box(x-39,302,76,2,1,'#ffffff8c');
    for (const offset of [-8,0,8]) box(x+offset-1.5,305,3,6,1.5,ink);
    for (const [i,pos] of trail.entries()) {
        const radius = (i+1)*.62;
        box(pos.x-radius,pos.y-radius,radius*2,radius*2,radius,'#fff9c88c');
    }
    outlined(ball.x-7,ball.y-7,14,14,7,'#fffef5');
    box(ball.x-4,ball.y-4,5,5,2.5,'#ffbb51');
}

function animateBricks(dt) {
    for (let i=fragments.length-1;i>=0;i--) {
        const p = fragments[i];
        p.age += dt;
        if (p.age >= .35) {
            fragments.splice(i,1);
            continue;
        }
        p.x += p.vx*dt;
        p.vy += 530*dt;
        p.y += p.vy*dt;
    }
    if (!trail.length || Math.hypot(ball.x-trail.at(-1).x,ball.y-trail.at(-1).y)>3) {
        trail.push({x:ball.x,y:ball.y});
        if (trail.length>8) trail.shift();
    }
}

function draw() {
    if (!catching) return drawBricks();
    const sky = ctx.createLinearGradient(0,0,0,340);
    sky.addColorStop(0,'#241a54');
    sky.addColorStop(1,'#96559a');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,480,340);
    for(let i=0;i<68;i++) box(i*83%480,i*i*29%340,2,2,1,'#ffffff80');
    items.forEach(s=>star(s.x,s.y,s.rock));
    box(x-36,302,72,29,10,'#ff9743');
    box(x-45,300,90,9,4,'#ffe399');
    for (const k of [-10,10]) box(x+k,313,5,7,2,'#412334');
}

function loop(now) {
    let dt = Math.min(.05,(now-last)/1000);
    last = now;
    while (dt>0 && frame) {
        const step = Math.min(dt,1/120);
        const right = keys.has('ArrowRight') || keys.has('KeyD');
        const left = keys.has('ArrowLeft') || keys.has('KeyA');
        x = clamp(x+(right-left)*390*step,45,435);
        if (catching) stars(step);
        else { bricks(step); animateBricks(step); }
        dt -= step;
    }
    draw();
    if (!frame) return;
    message.textContent = 'Score: '+score+' · Lives: '+lives+
        (catching ? ' · '+Math.ceil(remaining)+'s · Streak: '+streak : '');
    frame = requestAnimationFrame(loop);
}

let paused = false;
play.onclick = ()=>{
    if (frame) {
        cancelAnimationFrame(frame);
        frame = null;
        paused = true;
        play.textContent = 'Resume';
        message.textContent = 'Paused · Score: ' + score;
        return;
    }
    if (!paused) reset();
    paused = false;
    last = performance.now();
    play.textContent = 'Pause';
    frame = requestAnimationFrame(loop);
};

function ready() {
    cancelAnimationFrame(frame);
    frame = null;
    paused = false;
    keys.clear();
    reset();
    if (catching) items = [{x:110,y:85},{x:235,y:175},{x:385,y:118,rock:true}];
    play.textContent = 'Start game';
    message.textContent = 'Drag on the board or use ← and →.';
    draw();
}
document.querySelector('#resetRound').onclick = ready;
ready();

fitGameCanvas(field, draw);
