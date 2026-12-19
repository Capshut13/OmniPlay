function onSwipe(surface, handleDirection) {
    let start;
    surface.addEventListener('pointerdown', event => {
        if (!event.isPrimary) return;
        surface.setPointerCapture(event.pointerId);
        start = event;
    });
    surface.addEventListener('pointerup', event => {
        if (start?.pointerId !== event.pointerId) return;
        const x = event.clientX - start.clientX;
        const y = event.clientY - start.clientY;
        start = null;
        if (Math.max(Math.abs(x), Math.abs(y)) < 14) return;
        if (Math.abs(x) > Math.abs(y)) handleDirection(x > 0 ? 'RIGHT' : 'LEFT');
        else handleDirection(y > 0 ? 'DOWN' : 'UP');
    });
    surface.addEventListener('pointercancel', () => { start = null; });
}
