// Keep each game's coordinate system fixed. Only the rendered pixel count changes.
function fitGameCanvas(canvas, draw) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width, height = canvas.height;
    const observer = new ResizeObserver(([entry]) => {
        const w = Math.round(entry.contentRect.width * window.devicePixelRatio);
        const h = Math.round(entry.contentRect.height * window.devicePixelRatio);
        if (!w || !h || (canvas.width === w && canvas.height === h)) return;
        canvas.width = w;
        canvas.height = h;
        ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
        draw();
    });
    observer.observe(canvas);
    function watchDensity() {
        const density = matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
        density.addEventListener('change', () => {
            observer.unobserve(canvas);
            observer.observe(canvas);
            watchDensity();
        }, {once:true});
    }
    watchDensity();
}
