const field = document.querySelector('#field');
const ctx = field.getContext('2d');
const play = document.querySelector('#startDinoBtn');
const message = document.querySelector('#message');
const balloon = new Image();
const ink = '#47283a';
const keys = new Set();
let state, y, speed, elapsed, distance, lives, score, safe, spawn, wave;
let objects, sparks, pointer, frame, last;
let best = 0;
try { best = Number(localStorage.getItem('citrus-best')) || 0; } catch {}

function reset() {
    cancelAnimationFrame(frame);
    state = 'ready';
    keys.clear();
    pointer = null;
    y = 165;
    lives = 3;
    speed = elapsed = distance = score = safe = wave = 0;
    spawn = 1.9;
    sparks = [];
    objects = [
        {x:182,y:151}, {x:231,y:127}, {x:280,y:115},
        {x:362,y:210,storm:true}, {x:447,y:154}
    ];
    play.textContent = 'Start game';
    message.textContent = 'Three hearts · 10 points per orange · Best ' + best;
    draw();
}

function toggle() {
    if (state === 'flying') {
        state = 'paused';
        cancelAnimationFrame(frame);
        pointer = null;
        keys.clear();
        play.textContent = 'Resume';
        message.textContent = 'Paused · ' + score + ' points';
        return;
    }
    if (state === 'ended') reset();
    state = 'flying';
    play.textContent = 'Pause';
    last = performance.now();
    frame = requestAnimationFrame(loop);
}

play.onclick = toggle;
document.querySelector('#resetRound').onclick = reset;
field.onpointerdown = event => {
    if (!event.isPrimary || state === 'paused') return;
    if (state !== 'flying') toggle();
    field.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
};
field.onlostpointercapture = event => {
    if (event.pointerId === pointer) pointer = null;
};
document.addEventListener('keydown',event => {
    if (!['Space','ArrowUp','KeyW'].includes(event.code)) return;
    event.preventDefault();
    if (event.repeat || state === 'paused') return;
    if (state !== 'flying') toggle();
    keys.add(event.code);
});
document.addEventListener('keyup',event => keys.delete(event.code));
document.addEventListener('visibilitychange',()=>{
    if (document.hidden && state === 'flying') toggle();
});
window.addEventListener('blur',()=>{ pointer = null; keys.clear(); });

function finish() {
    state = 'ended';
    if (lives) arcadeSound.win(); else arcadeSound.lose();
    best = Math.max(score,best);
    try { localStorage.setItem('citrus-best',String(best)); } catch {}
    message.textContent = (lives ? 'Sunset reached!' : 'Flight over') + ' · ' + score + ' points · Best ' + best;
    play.textContent = 'Fly again';
}

function step(dt) {
    elapsed += dt;
    if (elapsed >= 60) return finish();
    const dx = (96 + elapsed*1.45)*dt;
    distance += dx;
    speed += ((keys.size || pointer !== null ? -150 : 126)-speed)*dt*7;
    y += speed*dt;
    if (y<36 || y>306) {
        y = Math.max(36,Math.min(y,306));
        speed = 0;
    }
    spawn -= dt;
    if (spawn <= 0) {
        const fruitY = 66+Math.random()*209;
        const cloudY = fruitY>170 ? fruitY-107 : fruitY+107;
        objects.push({x:520,y:cloudY,storm:true});
        if (++wave % 4 === 0) objects.push({x:520,y:fruitY>170?46:296,storm:true});
        for(let i=0;i<3;i++) objects.push({x:515+i*37,y:fruitY+Math.sin(i*1.6)*18});
        spawn = 2.05 - elapsed*.009;
    }
    safe = Math.max(0,safe-dt);
    for(const item of objects) {
        item.x -= dx;
        const delta = item.x-87;
        const vertical = item.y-y;
        const hit = item.storm ? (delta/48)**2+(vertical/42)**2<1 :
            (delta/32)**2+(vertical/40)**2<1;
        if (!hit || (item.storm && safe)) continue;
        if (item.storm) {
            lives--;
            safe = 1.3;
            arcadeSound.error();
        } else {
            score += 10;
            arcadeSound.collect();
        }
        for(let i=0;i<10;i++) {
            const angle = Math.PI*2*i/10;
            sparks.push({x:item.x,y:item.y,vx:Math.cos(angle)*72,vy:Math.sin(angle)*72,age:0,storm:item.storm});
        }
        item.x = -100;
        if (!lives) return finish();
    }
    objects = objects.filter(o=>o.x>-45);
    for(const p of sparks) {
        p.x += p.vx*dt;
        p.y += p.vy*dt;
        p.age += dt;
    }
    sparks = sparks.filter(p=>p.age<.38);
    const status = score + ' points · ' + Math.ceil(60-elapsed) + 's · Best ' + best;
    if (message.textContent !== status) message.textContent = status;
}

function loop(now) {
    let dt = Math.max(0,Math.min((now-last)/1000,.08));
    last = now;
    while(dt>0 && state==='flying') {
        const tick = Math.min(dt,1/90);
        step(tick);
        dt -= tick;
    }
    draw();
    if (state==='flying') frame = requestAnimationFrame(loop);
}

function fill(path,color,line=0) {
    ctx.fillStyle = color;
    ctx.fill(path);
    if(line) {
        ctx.lineWidth = line;
        ctx.strokeStyle = ink;
        ctx.stroke(path);
    }
}
function dot(x,y,r,color,line) {
    const path = new Path2D();
    path.arc(x,y,r,0,Math.PI*2);
    fill(path,color,line);
}
const cloud = new Path2D('M-23 11C-43 11 -37 -14 -22 -9C-17 -30 12 -27 14 -12C27 -18 40 9 23 11Z');
const bolt = new Path2D('M-2 4L-11 19H-2L-5 30L11 13H4L9 4Z');
const leaf = new Path2D('M0 -9Q3 -21 15 -16Q12 -7 0 -9Z');
const heart = new Path2D('M0 9L-8 1C-15 -9 -4 -13 0 -6C4 -13 15 -9 8 1Z');
const glint = new Path2D('M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6Z');
const hill = new Path2D('M0 0Q60 -56 120 -10T240 0V140H0Z');
const sail = new Path2D('M-2 0L-5 -27L3 -27L2 0Z');
const tree = new Path2D('M0 -40L-10 0H10Z');
function landscape() {
    const sky = ctx.createLinearGradient(0,0,0,320);
    sky.addColorStop(0,'#fa805b');
    sky.addColorStop(.53,'#ffcf81');
    sky.addColorStop(1,'#fff1b8');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,480,340);
    const sunY = 109+elapsed*1.9;
    dot(349,sunY,86,'#fff7b72f');
    dot(349,sunY,71,'#ffefaa60');
    dot(349,sunY,55,'#fff4bd');
    for(let i=0;i<6;i++) {
        ctx.save();
        ctx.translate(550-((distance*.085+i*119)%660),40+(i*53)%126);
        ctx.scale(1.4,.55);
        fill(cloud,'#fff1cdab');
        ctx.restore();
    }
    for(const [rate,top,color] of [[.12,219,'#ef9369'],[.22,248,'#cf6657'],[.32,283,'#9f5254']]) {
        for(let x=-(distance*rate%240);x<480;x+=240) {
            ctx.save();
            ctx.translate(x,top);
            fill(hill,color);
            ctx.restore();
        }
    }
    for(let x=140-distance*.4%340;x<540;x+=340) {
        ctx.save();
        ctx.translate(x,235);
        fill(new Path2D('M-9 0L-17 51H17L9 0Z'),'#ffe4ab');
        fill(new Path2D('M-14 0L0 -12L14 0Z'),'#8b4047');
        ctx.fillStyle = '#924344';
        ctx.fillRect(-3,30,6,13);
        ctx.rotate(elapsed*.65+.45);
        for(let i=0;i<4;i++) {
            fill(sail,'#fff3c8',.8);
            ctx.rotate(Math.PI/2);
        }
        dot(0,0,4,'#97494c');
        ctx.restore();
    }
    for(let x=-(distance*.56%65);x<510;x+=65) {
        ctx.save();
        ctx.translate(x,303);
        fill(tree,'#664352');
        ctx.translate(19,3);
        ctx.scale(.65,.72);
        fill(tree,'#664352');
        ctx.restore();
    }
    ctx.fillStyle = '#58384a';
    ctx.fillRect(0,302,480,38);
    for(let x=-(distance*.8%60);x<540;x+=60) {
        dot(x,328,33,'#396359');
        dot(x+28,335,27,'#508154');
        dot(x-6,310,4,'#ff9e30');
        dot(x+10,320,5,'#ffbd46');
        dot(x+28,332,4,'#ff9e30');
    }
}

function draw() {
    ctx.lineJoin = 'round';
    landscape();
    for(const item of objects) {
        ctx.save();
        ctx.translate(item.x,item.y);
        if (item.storm) {
            fill(cloud,'#65517c',2.4);
            fill(bolt,'#ffda4e',2);
            dot(-13,-5,2.2,'#fff6bd');
            dot(9,-5,2.2,'#fff6bd');
        } else {
            dot(0,0,16,'#ffffab66');
            dot(0,0,11,'#ff8c1c',2);
            fill(leaf,'#86ce52',1.6);
            dot(-4,-4,3,'#fff5aa');
            dot(5,4,1.4,'#ed6021');
        }
        ctx.restore();
    }
    for(const p of sparks) {
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.scale(1-p.age/.38,1-p.age/.38);
        fill(glint,p.storm?'#635885':'#fff8a7');
        ctx.restore();
    }
    ctx.save();
    ctx.translate(87,y);
    ctx.rotate(speed*.00085);
    if (safe>0) ctx.globalAlpha = .65;
    if (balloon.naturalWidth) ctx.drawImage(balloon,-25,-32,50,65);
    ctx.restore();
    for(let i=0;i<3;i++) {
        ctx.save();
        ctx.translate(23+i*25,22);
        fill(heart,i<lives?'#f8544c':'#f4c5a6',1.8);
        ctx.restore();
    }
}
balloon.onload = draw;
balloon.src = '../art/citrus.svg';
reset();
fitGameCanvas(field,draw);
