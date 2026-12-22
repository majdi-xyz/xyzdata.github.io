/* Tells the site's analytics which sections a visitor actually looked at:
   a section counts once it has stayed across the middle of the screen for a second. */
(() => {
    'use strict';
    if (!('IntersectionObserver' in window)) return;
    const timers = new Map();
    const io = new IntersectionObserver(entries => {
        for (const e of entries) {
            const el = e.target, name = el.id || 'clients';
            if (!e.isIntersecting) { clearTimeout(timers.get(el)); continue; }
            timers.set(el, setTimeout(() => {
                io.unobserve(el);
                try { if (window.umami) window.umami.track('section-view', { section: name }); } catch (err) {}
            }, 1000));
        }
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('main section[id], main section.clients').forEach(s => io.observe(s));
})();
