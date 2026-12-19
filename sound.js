const arcadeSound = (() => {
    const preference = 'omniplay-muted';
    let context, master, muted = false;
    try { muted = localStorage.getItem(preference) === 'true'; } catch {}

    function unlock() {
        if (muted || !window.AudioContext) return;
        try {
            if (!context) {
                context = new AudioContext();
                master = context.createGain();
                master.gain.value = 0.1;
                master.connect(context.destination);
            }
            if (context.state === 'suspended') context.resume().catch(() => {});
        } catch { /* Remain playable without an audio device. */ }
    }
    for (const event of ['pointerdown', 'keydown', 'click']) {
        document.addEventListener(event, unlock, true);
    }

    // Frequencies in Hz. Each cue uses a short attack and decay to avoid clicks.
    function tone(hz, seconds = .14, delay = 0, endHz = hz, wave = 'sine') {
        if (muted || !master) return;
        const start = context.currentTime + delay;
        const end = start + seconds;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(hz,start);
        oscillator.frequency.exponentialRampToValueAtTime(endHz,end);
        envelope.gain.setValueAtTime(0,start);
        envelope.gain.linearRampToValueAtTime(.9,start+.006);
        envelope.gain.exponentialRampToValueAtTime(.001,end);
        oscillator.connect(envelope).connect(master);
        oscillator.start(start);
        oscillator.stop(end+.01);
    }
    const cues = {
        tap: () => tone(510,.085,0,320),
        thump: () => tone(185,.13,0,65,'triangle'),
        jump: () => tone(240,.23,0,850,'triangle'),
        bounce: () => tone(340,.105,0,610),
        collect: () => { tone(660); tone(990,.2,.06); },
        error: () => tone(245,.24,0,105,'triangle'),
        win: () => [523,659,784,1047].forEach((hz,i)=>tone(hz,.32,i*.09)),
        lose: () => [392,311,196].forEach((hz,i)=>tone(hz,.3,i*.1, hz*.87,'triangle'))
    };
    function toggleButton() {
        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'sound-toggle';
        button.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path class="waves" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="cross" d="M16 9l6 6m0-6-6 6"/></svg>';
        function refresh() {
            button.setAttribute('aria-label','Game sound');
            button.setAttribute('aria-pressed',String(!muted));
            button.title = muted ? 'Turn sound on' : 'Mute sound';
            if (master) master.gain.value = muted ? 0 : .1;
        }
        button.onclick = () => {
            muted = !muted;
            try { localStorage.setItem(preference,String(muted)); } catch {}
            unlock();
            refresh();
            if (!muted) cues.collect();
        };
        window.addEventListener('storage',event=>{
            if (event.key === preference) {
                muted = event.newValue === 'true';
                refresh();
            }
        });
        refresh();
        return button;
    }
    return { toggleButton, tone, ...cues };
})();
