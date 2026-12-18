/* Pipeline rush: fix each data block with the matching button before it reaches you.
   X ingests (blue), Y tests (yellow), Z models (red). Fill the trust meter to dunk. */
(function () {
    var svg = document.querySelector('.scene');
    if (!svg) return;
    var C = JSON.parse(svg.dataset.cfg), NS = 'http://www.w3.org/2000/svg';
    var q = function (s) { return svg.querySelector(s); };
    var player = q('.player'), idle = q('.idle'), ball = q('.ball'), burst = q('.burst');
    var hud = q('.hud'), blocksG = q('.blocks'), fx = q('.fx'), overlay = q('.overlay');
    var frames = { run: q('.f-run'), jump: q('.f-jump'), dunk: q('.f-dunk') };
    var labels = svg.querySelectorAll('.lbl'), bars = svg.querySelectorAll('.bar');
    var screenBar = document.querySelector('.screen-bar'), status = document.querySelector('.screen-status');
    var startText = status ? status.innerHTML : '';
    var TYPES = {
        x: { fill: '#1F57E0', edge: '#0E2E9A', ink: '#FFFFFF', words: ['API', 'CSV', 'LOG'], verb: 'Ingested' },
        y: { fill: '#FFC62B', edge: '#CF8C08', ink: '#14183A', words: ['NULL', 'DUP', 'TYPO'], verb: 'Tested' },
        z: { fill: '#E5322D', edge: '#A31A1E', ink: '#FFFFFF', words: ['JOIN', 'SUM', 'DIM'], verb: 'Modelled' }
    };
    var GOAL = 16, BW = 14, BH = 9;
    var state = 'idle', blocks = [], score = 0, combo = 0, lives = 3, fixed = 0, speed = 24, nextSpawn = 0, last = 0, timers = [];
    var best = 0;
    try { best = parseInt(localStorage.getItem('xyzdata-best') || '0', 10) || 0; } catch (e) {}

    function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
    function frame(n) { for (var k in frames) frames[k].style.display = k === n ? '' : 'none'; }
    function place(g, x, y) { g.setAttribute('transform', 'translate(' + Math.round(x) + ' ' + Math.round(y) + ')'); }
    function say(t) { if (status) status.textContent = t; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function txt(cls, t) { var n = q(cls); if (n) n.textContent = t; }
    function show(n, on) { n.style.display = on ? '' : 'none'; }
    function hudUpdate() {
        txt('.hud-score', 'SCORE ' + score);
        txt('.hud-lives', '\u2665\u2665\u2665'.slice(0, lives));
        txt('.hud-combo', combo > 1 ? 'COMBO x' + combo : '');
        q('.hud-trust').setAttribute('width', (40 * fixed / GOAL).toFixed(1));
        for (var k = 0; k < bars.length; k++) {
            var on = fixed >= (k + 1) * GOAL / bars.length;
            bars[k].classList.toggle('on', on); labels[k].classList.toggle('on', on);
        }
    }
    function popup(x, y, t, color) {
        var n = el('text', { x: x, y: y, 'text-anchor': 'middle', 'font-family': 'Press Start 2P', 'font-size': 2.6, fill: color || '#FFFFFF', class: 'pop' }, fx);
        n.textContent = t;
        later(function () { n.remove(); }, 650);
    }
    function banner(a, b) { txt('.ov-1', a); txt('.ov-2', b); show(overlay, true); }

    function spawn() {
        var keys = Object.keys(TYPES), k = keys[Math.floor(Math.random() * 3)], t = TYPES[k];
        var g = el('g', { class: 'block' }, blocksG);
        el('rect', { x: -0.7, y: -0.7, width: BW + 1.4, height: BH + 1.4, fill: '#14183A' }, g);
        el('rect', { x: 0, y: 1, width: BW, height: BH - 1, fill: t.edge }, g);
        el('rect', { x: 0, y: 0, width: BW, height: BH - 2, fill: t.fill }, g);
        var label = el('text', { x: BW / 2, y: 5, 'text-anchor': 'middle', 'font-family': 'Press Start 2P', 'font-size': 2.4, fill: t.ink }, g);
        label.textContent = t.words[Math.floor(Math.random() * t.words.length)];
        var b = { k: k, x: C.width + 2, g: g };
        place(g, b.x, C.ground - BH); blocks.push(b);
    }
    function kick() { frame('jump'); later(function () { if (state === 'play') frame('run'); }, 160); }
    function press(k) {
        if (state === 'idle' || state === 'done') { start(); return; }
        if (state !== 'play') return;
        var z0 = C.zone[0], z1 = C.zone[1], hit = null;
        for (var i = 0; i < blocks.length; i++) {
            var cx = blocks[i].x + BW / 2;
            if (cx >= z0 - 2 && cx <= z1 + 2) { hit = blocks[i]; break; }
        }
        kick();
        if (!hit) { combo = 0; popup(26, C.ground - 20, 'TOO EARLY', '#9FC0FF'); hudUpdate(); return; }
        remove(hit);
        if (hit.k === k) {
            combo++; fixed++; score += 10 * Math.min(combo, 5); speed += 1.6;
            popup(hit.x + BW / 2, C.ground - 14, '+' + 10 * Math.min(combo, 5), '#FFC62B');
            say(TYPES[k].verb + '! Trust ' + Math.round(100 * fixed / GOAL) + '%');
            if (fixed >= GOAL) { hudUpdate(); win(); return; }
        } else {
            miss('WRONG FIX', 'Wrong button! ' + hint(hit.k));
        }
        hudUpdate();
    }
    function hint(k) { return k === 'x' ? 'Blue needs X' : k === 'y' ? 'Yellow needs Y' : 'Red needs Z'; }
    function remove(b) { b.g.remove(); blocks.splice(blocks.indexOf(b), 1); }
    function miss(word, line) {
        combo = 0; lives--; popup(26, C.ground - 20, word, '#FF8A80'); say(line);
        svg.classList.add('shake'); later(function () { svg.classList.remove('shake'); }, 260);
        if (lives <= 0) over();
    }
    function loop(t) {
        if (state !== 'play') return;
        var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
        nextSpawn -= dt;
        var lastX = blocks.length ? blocks[blocks.length - 1].x : -99;
        if (nextSpawn <= 0 && lastX < C.width - 24) { spawn(); nextSpawn = (0.75 + Math.random() * 0.9) * 26 / speed; }
        for (var i = blocks.length - 1; i >= 0; i--) {
            var b = blocks[i]; b.x -= speed * dt; place(b.g, b.x, C.ground - BH);
            if (b.x + BW / 2 < C.zone[0] - 3) { remove(b); miss('MISSED', 'Missed a block! ' + hint(b.k)); hudUpdate(); if (state !== 'play') return; }
        }
        requestAnimationFrame(loop);
    }
    function clearBoard() { blocks.forEach(function (b) { b.g.remove(); }); blocks = []; fx.innerHTML = ''; }
    function start() {
        timers.forEach(clearTimeout); timers = []; clearBoard();
        score = 0; combo = 0; lives = 3; fixed = 0; speed = 24; nextSpawn = 0.6;
        show(idle, false); show(overlay, false); show(ball, false); show(burst, false); show(hud, true); show(player, true);
        if (screenBar) screenBar.classList.add('playing');
        svg.classList.add('playing');
        place(player, C.home[0], C.home[1]); frame('run'); hudUpdate();
        say('Blue X, yellow Y, red Z');
        banner('MATCH THE COLOUR', 'X INGEST  Y TEST  Z MODEL');
        state = 'ready';
        later(function () { show(overlay, false); state = 'play'; last = performance.now(); requestAnimationFrame(loop); }, 1400);
    }
    function saveBest() {
        if (score > best) { best = score; try { localStorage.setItem('xyzdata-best', String(best)); } catch (e) {} return true; }
        return false;
    }
    function over() {
        state = 'over'; var rec = saveBest();
        banner('PIPELINE BROKEN', 'SCORE ' + score + (rec ? '  NEW BEST!' : '  BEST ' + best));
        say('Press X, Y or Z to retry');
        later(function () { state = 'done'; }, 700);
    }
    function hop(a, b, ms, done) {
        var lift = 9 + Math.max(0, a[1] - b[1]) * 0.35, t0 = null; frame('jump');
        requestAnimationFrame(function step(t) {
            if (t0 === null) t0 = t;
            var u = Math.min(1, (t - t0) / ms);
            place(player, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - lift * 4 * u * (1 - u));
            if (u < 1) requestAnimationFrame(step); else done();
        });
    }
    function win() {
        state = 'win'; clearBoard(); score += lives * 50; hudUpdate();
        say('Pipeline clean! Go dunk it');
        var p = C.path, i = 0;
        (function next() {
            if (i >= p.length - 2) { hop(p[i], p[i + 1], 520, dunk); return; }
            hop(p[i], p[i + 1], 300, function () { i++; frame('run'); later(next, 120); });
        })();
    }
    function dunk() {
        frame('dunk'); place(player, C.path[C.path.length - 1][0], C.path[C.path.length - 1][1]);
        show(ball, true); show(burst, true);
        var t0 = null, h = C.hoop;
        requestAnimationFrame(function fall(t) {
            if (t0 === null) t0 = t;
            var u = Math.min(1, (t - t0) / 520); place(ball, h[0], h[1] + (h[2] - 3 - h[1]) * u * u);
            if (u < 1) requestAnimationFrame(fall);
        });
        var rec = saveBest();
        later(function () { banner('DATA TRUSTED!', 'SCORE ' + score + (rec ? '  NEW BEST!' : '  BEST ' + best)); say('Press X, Y or Z to play again'); state = 'done'; }, 900);
    }

    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(svg);
    document.querySelectorAll('.screen-bar button').forEach(function (b) {
        b.addEventListener('click', function () { press(b.dataset.key); });
    });
    document.addEventListener('keydown', function (e) {
        if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
        var k = (e.key || '').toLowerCase();
        if (!/^[xyz]$/.test(k)) return;
        if (state === 'idle' && !visible) return;
        var t = e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return;
        press(k);
    });
})();
