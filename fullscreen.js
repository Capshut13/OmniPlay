(() => {
    const wrapper = document.querySelector('.game-wrapper, .hanoi-wrapper');
    const back = wrapper.querySelector('.back');
    const panel = back.nextElementSibling;
    const board = panel.querySelector('canvas, .board, .game-area, .game-board-wrapper, .grid, .memoryBoard, .towers, #pads');
    const toolbar = document.createElement('div');
    toolbar.className = 'game-toolbar';
    back.before(toolbar);
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'fullscreen-toggle';
    toolbar.append(back,arcadeSound.toggleButton(),button);
    panel.classList.add('play-panel');
    const stage = board.closest('.canvas-container') || board;
    stage.classList.add('play-stage');

    // Reserve space for each game's live score and controls before sizing its board.
    const ratio = board instanceof HTMLCanvasElement ? board.width / board.height :
        board.matches('.game-area') ? 1.6 : board.matches('.towers') ? 2.25 : 1;
    const landscape = matchMedia('(max-height: 540px) and (min-aspect-ratio: 3/2)');
    const siblings = [...panel.children].filter(child => child !== stage);
    function fit() {
        if (!wrapper.classList.contains('expanded')) return;
        const style = getComputedStyle(panel);
        const visible = siblings.filter(child => child.getClientRects().length);
        const below = visible.reduce((total,child) => total + child.offsetHeight + parseFloat(style.rowGap), 0);
        const height = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const available = height - 6 - (landscape.matches ? 0 : below);
        const width = Math.max(120, Math.floor(available * ratio));
        panel.style.setProperty('--board-width', width + 'px');
    }
    const resize = new ResizeObserver(fit);
    resize.observe(panel);
    siblings.forEach(child => resize.observe(child));
    window.addEventListener('resize', fit);
    landscape.addEventListener('change', fit);
    function display(active) {
        wrapper.classList.toggle('expanded', active);
        document.documentElement.classList.toggle('playing-fullscreen', active);
        button.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
        button.setAttribute('aria-pressed', String(active));
        if (active) fit();
        else panel.style.removeProperty('--board-width');
    }
    display(false);
    button.addEventListener('click', async () => {
        if (document.fullscreenElement === wrapper) {
            await document.exitFullscreen();
        } else if (wrapper.classList.contains('expanded')) {
            display(false);
        } else {
            // Keep the viewport-sized layout if the browser disallows native fullscreen.
            display(true);
            if (document.fullscreenEnabled && wrapper.requestFullscreen) {
                try { await wrapper.requestFullscreen(); } catch { /* Use the in-page layout. */ }
            }
        }
    });
    document.addEventListener('fullscreenchange', () => display(document.fullscreenElement === wrapper));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !document.fullscreenElement && wrapper.classList.contains('expanded')) display(false);
    });
})();
