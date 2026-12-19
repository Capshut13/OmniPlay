const pads = [...document.querySelectorAll('#pads button')];
const play = document.querySelector('#startDinoBtn');
const message = document.querySelector('#message');
let sequence = [], index, listening;
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));

function light(id, duration) {
    const pad = pads[id];
    clearTimeout(pad.off);
    pad.classList.add('lit');
    pad.off = setTimeout(()=>pad.classList.remove('lit'),duration);
    arcadeSound.tone([262,294,330,349,392,440,494,523,587][id],.32);
}

let generation = 0;
async function round() {
    const current = generation;
    listening = false;
    sequence.push(Math.floor(Math.random()*pads.length));
    const label = 'Round ' + sequence.length + '/12 · ';
    message.textContent = label + 'Watch the pattern';
    await wait(750);
    if (current !== generation) return;
    for (const id of sequence) {
        light(id,320);
        await wait(520);
        if (current !== generation) return;
    }
    index = 0;
    message.textContent = label + 'Your turn!';
    listening = true;
}
function press(id) {
    if (!listening) return;
    light(id,180);
    const correct = id === sequence[index++];
    if (correct && index < sequence.length) return;
    if (correct && sequence.length < 12) return round();
    listening = false;
    if (correct) arcadeSound.win(); else arcadeSound.error();
    message.textContent = correct ? 'Perfect! All 12 rounds cleared.' :
        'Expected ' + (sequence[index-1]+1) + ' · Rounds cleared: ' + (sequence.length-1);
    play.disabled = false;
    play.textContent = 'Play again';
}
pads.forEach((pad,i)=>pad.onclick = ()=>press(i));
document.addEventListener('keydown', e=>{
    if (!e.repeat && /^[1-9]$/.test(e.key)) press(Number(e.key)-1);
});
play.onclick = () => {
    sequence = [];
    play.disabled = true;
    play.textContent = 'Playing…';
    round();
};

document.querySelector('#resetRound').onclick = () => {
    generation++;
    listening = false;
    sequence = [];
    for (const pad of pads) {
        clearTimeout(pad.off);
        pad.classList.remove('lit');
    }
    message.textContent = 'Tap the pads or use keys 1–9.';
    play.disabled = false;
    play.textContent = 'Start game';
};
