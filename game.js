/* Data rush: the hero game.
   Data packets slide along three lanes toward the X, Y and Z buttons.
   Press the lane's button as a packet reaches it: X ingests, Y tests, Z models.
   Four levels, each one a problem companies really have (sources that break,
   the cloud bill, two totals for one number, AI on messy data), each faster,
   on a chiptune beat. Hits play the melody, combos multiply, a snowflake packet
   doubles everything for a while. Clear all four and the player dunks. */
(() => {
    'use strict';
    const root = document.querySelector('[data-game]');
    if (!root) return;
    const cv = root.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const padBtns = [...root.querySelectorAll('[data-lane]')];
    const muteBtn = root.querySelector('[data-mute]');
    const hiEl = root.querySelector('[data-hi]');
    const res = root.querySelector('.results');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;

    /* ---------- world ---------- */
    const W = 192, H = 104;
    const INK = '#14183A', BAND = '#0D1030', LANE = '#1B2153', EDGE = '#252C66', DIM = '#4A5288';
    const WHITE = '#FFFFFF', YEL = '#FFC62B', RED = '#E5322D', BLUE = '#1F57E0', SKY = '#9FC0FF';
    const LANES = [
        { key: 'x', col: BLUE, light: '#6F97FF', dark: '#1440A8', txt: WHITE, words: ['API', 'CSV', 'LOG', 'JSON'] },
        { key: 'y', col: YEL, light: '#FFE08A', dark: '#C9930F', txt: INK, words: ['NULL', 'DUP', 'TYPO', 'NaN'] },
        { key: 'z', col: RED, light: '#FF8A86', dark: '#A81F1B', txt: WHITE, words: ['JOIN', 'SUM', 'DIM', 'KPI'] },
    ];
    const LY = [15, 37, 59], LH = 20, HIT_X = 13, SPAWN_X = 204;
    // each level is a problem companies really have; its packets speak that problem
    const LEVELS = [
        { tag: 'SOURCES', name: 'SOURCES BREAK', sub: 'FIX: INGEST THEM ALL', lost: 'broken sources', bpm: 116, lead: 1.9, on: .72, off: 0, chord: 0, snow: 0,
          words: [['API', 'CRM', 'POS', 'CSV'], ['NULL', 'DUP', 'LATE', 'TYPO'], ['JOIN', 'KEY', 'MAP', 'DIM']] },
        { tag: 'COST', name: 'CLOUD BILL UP', sub: 'FIX: STORE IT LEAN', lost: 'the cloud bill', bpm: 124, lead: 1.6, on: .82, off: .2, chord: 0, snow: 1,
          words: [['LOAD', 'SYNC', 'COPY', 'LOG'], ['SCAN', 'IDLE', 'FULL', 'DUP'], ['VIEW', 'AGG', 'TRIM', 'SUM']] },
        { tag: 'TRUST', name: 'TWO TOTALS', sub: 'FIX: ONE TESTED MODEL', lost: 'two totals for one number', bpm: 132, lead: 1.45, on: .88, off: .3, chord: .14, snow: 1,
          words: [['CRM', 'ERP', 'POS', 'XLS'], ['DIFF', 'GAP', 'NULL', 'DUP'], ['KPI', 'FACT', 'DIM', 'SUM']] },
        { tag: 'AI', name: 'AI ON A MESS', sub: 'FIX: MODEL IT FIRST', lost: 'AI on messy data', bpm: 140, lead: 1.3, on: .92, off: .36, chord: .18, snow: 1,
          words: [['DOCS', 'LOGS', 'API', 'PDF'], ['NULL', 'OLD', 'GAP', 'TYPO'], ['KPI', 'DEF', 'DOC', 'DIM']] },
    ];
    // other pages can retheme the levels: <div data-game data-theme="wm">
    const THEMES = {
        wm: {   // data for world models
            lanes: [['VID', 'LOG', 'SIM', 'IMU'], ['CUT', 'DUP', 'BLUR', 'LAG'], ['CLIP', 'POSE', 'ACT', 'TAG']],
            levels: [
                { tag: 'RAW', name: 'RAW FOOTAGE', sub: 'FIX: INGEST IT ALL', lost: 'raw footage nobody can use',
                  words: [['VID', 'LOG', 'SIM', 'IMU'], ['CUT', 'DUP', 'BLUR', 'NULL'], ['CLIP', 'POSE', 'ACT', 'TAG']] },
                { tag: 'SYNC', name: 'OUT OF SYNC', sub: 'FIX: TEST EVERY CLIP', lost: 'actions out of sync',
                  words: [['CAM', 'LOG', 'IMU', 'GPS'], ['LAG', 'GAP', 'SKIP', 'NULL'], ['ACT', 'STEP', 'POSE', 'TIME']] },
                { tag: 'RIGHTS', name: 'WHOSE DATA?', sub: 'FIX: TRACK THE SOURCE', lost: 'data with no licence trail',
                  words: [['WEB', 'GAME', 'CAR', 'LAB'], ['COPY', 'FACE', 'DUP', 'NULL'], ['SRC', 'LIC', 'CARD', 'TAG']] },
                { tag: 'SCALE', name: 'BILL AT SCALE', sub: 'FIX: STORE IT LEAN', lost: 'the storage bill',
                  words: [['VID', 'SIM', 'LOG', '4K'], ['DUP', 'IDLE', 'COLD', 'FULL'], ['TRIM', 'EVAL', 'SET', 'CLIP']] },
            ],
        },
    };
    const theme = THEMES[root.dataset.theme];
    if (theme) {
        LANES.forEach((L, i) => { L.words = theme.lanes[i]; });
        LEVELS.forEach((L, i) => Object.assign(L, theme.levels[i]));
    }
    const INTRO = 4, PLAY = 24;
    const PERFECT = .07, GOOD = .145;

    /* the player, for the final dunk */
    const SPR = {
        RUN: ['...HHHH....', '..HHHHHH...', '..HHSSES...', '..HSSSSS...', '...SSSS....', '..RRRRR....', '.SRRRRRS.OO', '.S.RRRR.SOO', '...RRRR....', '...WWWWW...', '..WWW.WW...', '..SS...SS..', '.SS.....S..', '.KK.....KK.'],
        JMP: ['...HHHH..S.OO', '..HHHHHH.SSOO', '..HHSSES.S...', '..HSSSSS.S...', '...SSSS.SS...', '.RRRRRRRS....', 'SRRRRRR......', 'S.RRRRR......', '..RRRRR......', '..WWWWWW.....', '.WWW.WWSS....', '.SS....SS....', 'SS.....KK....', 'KK...........'],
        DNK: ['..........OOO', '..........OOO', '..HHHH...SOOO', '.HHHHHH..SS..', '.HHSSES.SS...', '.HSSSSS.S....', '..SSSS.SS....', '.RRRRRRS.....', 'SRRRRRR......', 'S.RRRRR......', '..RRRR.......', '..WWWWWW.....', '.WWW..WWSS...', 'SS.......SK..', 'KK........K..'],
    };
    const PAL = { H: '#1C1A26', S: '#D09A68', R: RED, W: WHITE, K: '#1C1A26', O: '#F2A33A', E: '#1C1A26' };
    const FLAKE = ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'];

    /* ---------- drawing helpers (logical pixels, snapped to the device grid) ---------- */
    let S = 2, OX = 0, OY = 0;
    function R(x, y, w, h, c, a) {
        const X = Math.round((x + OX) * S), Y = Math.round((y + OY) * S);
        const X2 = Math.round((x + OX + w) * S), Y2 = Math.round((y + OY + h) * S);
        if (a !== undefined) ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.fillStyle = c; ctx.fillRect(X, Y, X2 - X, Y2 - Y);
        if (a !== undefined) ctx.globalAlpha = 1;
    }
    function T(txt, x, y, size, c, align, a) {
        ctx.font = Math.round(size * S) + 'px "Press Start 2P", monospace';
        ctx.textAlign = align || 'left'; ctx.textBaseline = 'top';
        if (a !== undefined) ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.fillStyle = c; ctx.fillText(txt, Math.round((x + OX) * S), Math.round((y + OY) * S));
        if (a !== undefined) ctx.globalAlpha = 1;
    }
    function disc(cx, cy, r, c) {
        for (let dy = -r; dy < r; dy++) {
            const h = Math.round(Math.sqrt(r * r - (dy + .5) * (dy + .5)));
            R(cx - h, cy + dy, h * 2, 1, c);
        }
    }
    function grid(g, x, y, pal, skip) {
        g.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (pal[ch] && ch !== skip) R(x + i, y + j, 1, 1, pal[ch]); } });
    }
    function plate(x, y, w, h, a) { R(x - 1, y - 1, w + 2, h + 2, '#2B3270', a); R(x, y, w, h, '#0B0E26', a); }
    const fmt = n => Math.round(n).toLocaleString('en-US');

    function fit() {
        const w = cv.clientWidth || 320, dpr = Math.min(window.devicePixelRatio || 1, 3);
        cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr * H / W);
        S = cv.width / W; draw();
    }

    /* ---------- sound: a tiny chiptune band ---------- */
    let ac = null, master = null, noiseBuf = null;
    let muted = false;
    try { muted = localStorage.getItem('xyzdata-mute') === '1'; } catch (e) {}
    function audio() {
        if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        ac = new A();
        master = ac.createGain(); master.gain.value = muted ? 0 : .26; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return ac;
    }
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    function tone(f, t, dur, type, vol, slide) {
        if (!ac) return;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004);
        g.gain.exponentialRampToValueAtTime(.0008, t + dur);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
    }
    function noise(t, dur, vol, hp) {
        if (!ac) return;
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
        s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .02);
    }
    const kick = t => tone(150, t, .14, 'sine', .8, 42);
    const snare = t => noise(t, .13, .28, 1400);
    const hat = (t, v) => noise(t, .03, v || .07, 7000);
    const CH = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]]; // Am F C G
    const BASS = [45, 41, 48, 43];
    const at = g => ac ? ac.currentTime + Math.max(0, g - clock()) : 0;

    function setMute(m) {
        muted = m;
        try { localStorage.setItem('xyzdata-mute', m ? '1' : '0'); } catch (e) {}
        if (master) master.gain.setValueAtTime(m ? 0 : .26, ac.currentTime);
        if (muteBtn) { muteBtn.textContent = m ? 'Sound off' : 'Sound on'; muteBtn.setAttribute('aria-pressed', String(!m)); }
    }

    /* ---------- the song: beats and notes ---------- */
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function makeNote(t, lane, li, snow) {
        return { t, lane, li, lead: LEVELS[li].lead, word: pick(LEVELS[li].words[lane]), snow: !!snow, hit: false, miss: false };
    }
    function build() {
        const beats = [], notes = [];
        let t = .6, last = [-1, -1];
        const nextLane = () => {
            let l; do { l = Math.floor(Math.random() * 3); } while (l === last[0] && l === last[1]);
            last = [l, last[0]]; return l;
        };
        LEVELS.forEach((L, li) => {
            const b = 60 / L.bpm;
            const snowAt = L.snow ? 6 + Math.floor(Math.random() * 14) : -1;
            const start = t + INTRO * b;
            for (let i = 0; i < INTRO + PLAY; i++) {
                const play = i >= INTRO, pi = i - INTRO;
                beats.push({ t, li, i, play, pi, dur: b, chord: play ? Math.floor(pi / 4) % 4 : 0, done: false });
                if (play) {
                    const lastBeat = pi === PLAY - 1;
                    if (pi === snowAt) notes.push(makeNote(t, nextLane(), li, true));
                    else if (pi === 0 || lastBeat || Math.random() < L.on) {
                        const l = nextLane();
                        notes.push(makeNote(t, l, li));
                        if (!lastBeat && Math.random() < L.chord) {
                            let m; do { m = Math.floor(Math.random() * 3); } while (m === l);
                            notes.push(makeNote(t, m, li));
                        } else if (!lastBeat && Math.random() < L.off) {
                            notes.push(makeNote(t + b / 2, nextLane(), li));
                        }
                    }
                }
                t += b;
            }
            L.start = start; L.end = t;
        });
        notes.sort((a, b) => a.t - b.t);
        return { beats, notes, end: t };
    }

    /* ---------- state ---------- */
    let state = 'attract';      // attract · play · paused · win · over · results
    let song = null, t0 = 0, pausedAt = 0, bi = 0, si = 0;
    let rows = 0, combo = 0, maxCombo = 0, trust = 100, perfect = 0, good = 0, missed = 0;
    let feverUntil = -1, endAt = 0, resultsAt = 0;
    let best = 0;
    try { best = parseInt(localStorage.getItem('xyzdata-rush-best') || '0', 10) || 0; } catch (e) {}
    const flash = [0, 0, 0], down = [0, 0, 0];
    let parts = [], pops = [], shake = 0;
    let demo = [], demoT = 0, demoEnd = 0;

    const clock = () => (performance.now() - t0) / 1000;
    const level = () => song ? song.beats[bi].li : 1;
    const fever = g => g < feverUntil;

    function showHi() { if (hiEl) hiEl.textContent = 'HI ' + fmt(best); }

    // counts plays in the site's analytics, when a tracker is loaded
    function track(name, data) { try { if (window.umami) window.umami.track(name, data); } catch (e) {} }

    function start() {
        track('game-start');
        audio();
        song = build(); bi = 0; si = 0;
        rows = 0; combo = 0; maxCombo = 0; trust = 100; perfect = 0; good = 0; missed = 0;
        feverUntil = -1; parts = []; pops = [];
        drawWin.blip = null; drawWin.boom = false; res.dataset.won = '';
        t0 = performance.now();
        state = 'play';
        res.hidden = true;
        root.classList.add('playing');
        loop();
    }

    function pause() {
        if (state !== 'play') return;
        state = 'paused'; pausedAt = performance.now();
        if (ac) ac.suspend();
        draw();
    }
    function resume() {
        if (state !== 'paused') return;
        t0 += performance.now() - pausedAt;
        state = 'play';
        audio();
        loop();
    }

    /* ---------- input ---------- */
    function press(l) {
        down[l] = 1; flash[l] = Math.max(flash[l], .35);
        if (state === 'attract') { start(); return; }
        if (state === 'paused') { resume(); return; }
        if (state === 'results') { if (performance.now() - resultsAt > 700) start(); return; }
        if (state !== 'play') return;
        const g = clock();
        let hit = null, bestD = 1;
        for (const n of song.notes) {
            if (n.t - g > GOOD) break;
            if (n.lane !== l || n.hit || n.miss) continue;
            const d = Math.abs(n.t - g);
            if (d <= GOOD && d < bestD) { hit = n; bestD = d; }
        }
        if (hit) judge(hit, bestD, g);
        else {
            combo = 0; trust = Math.max(0, trust - 3);
            tone(170, ac ? ac.currentTime : 0, .06, 'square', .05);
            if (trust <= 0) over();
        }
        loop();
    }

    function judge(n, d, g) {
        n.hit = true;
        const isPerfect = d <= PERFECT;
        if (isPerfect) perfect++; else good++;
        combo++; maxCombo = Math.max(maxCombo, combo);
        if (n.snow) {
            feverUntil = g + 8 * 60 / LEVELS[n.li].bpm;
            pop('SNOWFLAKE MODE', 96, 26, SKY, 1.4);
            for (let i = 0; i < 26; i++) burst(HIT_X, LY[n.lane] + LH / 2, WHITE, 1);
        }
        const mult = Math.min(4, 1 + Math.floor(combo / 8)) * (fever(g) ? 2 : 1);
        rows += (isPerfect ? 120 : 60) * mult;
        trust = Math.min(100, trust + (isPerfect ? 2 : 1));
        flash[n.lane] = 1;
        const L = LANES[n.lane], cy = LY[n.lane] + LH / 2;
        for (let i = 0; i < (isPerfect ? 12 : 7); i++) burst(HIT_X, cy, i % 3 ? L.col : L.light);
        pop(isPerfect ? 'PERFECT' : 'GOOD', HIT_X + 16, cy - 3, isPerfect ? YEL : SKY, .55, 'left');
        if (ac) {
            const now = ac.currentTime, c = CH[song.beats[bi].chord];
            tone(mtof(c[n.lane] + 12), now, .22, 'square', isPerfect ? .13 : .08);
            if (fever(g)) tone(mtof(c[n.lane] + 24), now + .05, .18, 'triangle', .1);
        }
    }

    function miss(n) {
        n.miss = true; missed++; combo = 0;
        trust = Math.max(0, trust - 13);
        const cy = LY[n.lane] + LH / 2;
        pop('MISS', HIT_X + 16, cy - 3, RED, .55, 'left');
        if (!reduced) shake = .22;
        if (ac) tone(98, ac.currentTime, .22, 'sawtooth', .09, 58);
        if (trust <= 0) over();
    }

    function burst(x, y, c, slow) {
        const a = Math.random() * Math.PI - Math.PI / 2, v = (slow ? 20 : 40) + Math.random() * 70;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .3, max: .8, c, s: Math.random() < .4 ? 2 : 1, gr: 140 });
    }
    function pop(txt, x, y, c, life, align) { pops.push({ txt, x, y, c, life, max: life, align: align || 'center' }); }

    /* ---------- the game loop ---------- */
    function update(g) {
        const b = song.beats;
        while (bi < b.length - 1 && b[bi + 1].t <= g) bi++;
        while (si < b.length && b[si].t < g + .12) { schedule(b[si]); si++; }
        for (const n of song.notes) {
            if (n.t - g > 1) break;
            if (!n.hit && !n.miss && g > n.t + GOOD) { miss(n); if (state !== 'play') return; }
        }
        if (g > song.end + .25) win();
    }

    function schedule(b) {
        if (!ac) return;
        const t = at(b.t), d = b.dur;
        if (!b.play) {
            tone(mtof(b.i === 3 ? 81 : 69), t, .1, 'square', .1);
            hat(t); if (b.i === 3) kick(t);
            return;
        }
        const pos = b.pi % 4;
        if (pos % 2 === 0) kick(t); else snare(t);
        hat(t); hat(t + d / 2, .05);
        const root = BASS[b.chord];
        tone(mtof(root), t, d * .45, 'triangle', .32);
        tone(mtof(root + 12), t + d / 2, d * .4, 'triangle', .24);
        if (fever(b.t)) CH[b.chord].concat(CH[b.chord][0] + 12).forEach((m, k) => tone(mtof(m + 12), t + k * d / 4, d / 4 * .9, 'square', .035));
    }

    function win() {
        state = 'win'; endAt = performance.now();
        root.classList.remove('playing');
        if (ac) {
            const n = ac.currentTime;
            [72, 76, 79, 84].forEach((m, k) => tone(mtof(m), n + k * .1, .14, 'square', .1));
            [72, 76, 79].forEach(m => tone(mtof(m + 12), n + .45, .6, 'triangle', .1));
        }
    }
    function over() {
        if (state !== 'play') return;
        state = 'over'; endAt = performance.now();
        root.classList.remove('playing');
        if (ac) { const n = ac.currentTime; [64, 60, 57, 52].forEach((m, k) => tone(mtof(m), n + k * .16, .2, 'sawtooth', .07)); }
    }

    function results(won) {
        state = 'results'; resultsAt = performance.now();
        res.dataset.won = won ? '1' : '';
        const judged = perfect + good + missed;
        const acc = judged ? (perfect + good * .6) / judged : 0;
        const isBest = rows > best && rows > 0;
        if (isBest) { best = rows; try { localStorage.setItem('xyzdata-rush-best', String(best)); } catch (e) {} showHi(); }
        let rank, title;
        if (won) {
            if (acc >= .92) { rank = 'S'; title = 'Data legend'; }
            else if (acc >= .8) { rank = 'A'; title = 'Analytics engineer'; }
            else if (acc >= .62) { rank = 'B'; title = 'Pipeline apprentice'; }
            else { rank = 'C'; title = 'Spreadsheet survivor'; }
        } else { rank = '!'; title = 'Stopped by ' + LEVELS[level()].lost; }
        res.querySelector('.res-rank').textContent = rank;
        res.querySelector('.res-title').textContent = title;
        res.querySelector('.res-stats').textContent =
            [fmt(rows) + ' rows', Math.round(acc * 100) + '% clean', 'combo ' + maxCombo, isBest ? 'new best!' : 'best ' + fmt(best)]
                .map(x => x.replace(/ /g, '\u00a0')).join(' · ');
        res.hidden = false;
        track(won ? 'game-win' : 'game-over', won ? { rank, rows } : { level: LEVELS[level()].tag, rows });
        draw();
    }

    let raf = 0, last = 0, inView = false;
    function loop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(now) {
        raf = 0;
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (state === 'play') update(clock());
        if (state === 'win' && now - endAt > 4300) results(true);
        if (state === 'over' && now - endAt > 1700) results(false);
        step(dt);
        draw();
        const live = state === 'play' || state === 'win' || state === 'over' || (state === 'attract' && !reduced) || parts.length;
        if (live && inView && !document.hidden && state !== 'paused') raf = requestAnimationFrame(frame);
    }

    function step(dt) {
        for (let l = 0; l < 3; l++) { flash[l] = Math.max(0, flash[l] - dt * 3.2); down[l] = Math.max(0, down[l] - dt * 9); }
        shake = Math.max(0, shake - dt);
        parts = parts.filter(p => (p.life -= dt) > 0);
        for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; }
        pops = pops.filter(p => (p.life -= dt) > 0);
        for (const p of pops) p.y -= dt * 10;
        if (state === 'attract') stepDemo(dt);
        if (state === 'play' && fever(clock()) && Math.random() < .5) {
            parts.push({ x: Math.random() * W * 1.2, y: 13, vx: -14, vy: 18 + Math.random() * 12, life: 3, max: 3, c: WHITE, s: 1, gr: 0 });
        }
    }

    /* attract mode: the game plays itself, silently */
    function stepDemo(dt) {
        demoT += dt;
        if (demoT > demoEnd - 3) {
            const b = 60 / 124; let t = Math.max(demoEnd, demoT + 2);
            for (let i = 0; i < 16; i++, t += b) if (Math.random() < .8) {
                demo.push({ t, lane: Math.floor(Math.random() * 3), lead: 1.6, word: '', snow: false, hit: false });
                if (Math.random() < .25) demo.push({ t: t + b / 2, lane: Math.floor(Math.random() * 3), lead: 1.6, word: '', snow: false, hit: false });
            }
            demo.forEach(n => n.word = n.word || pick(LANES[n.lane].words));
            demoEnd = t;
        }
        for (const n of demo) if (!n.hit && n.t <= demoT) {
            n.hit = true; flash[n.lane] = 1; down[n.lane] = 1;
            for (let i = 0; i < 6; i++) burst(HIT_X, LY[n.lane] + LH / 2, LANES[n.lane].col);
        }
        demo = demo.filter(n => !n.hit || demoT - n.t < 1);
    }

    /* ---------- drawing ---------- */
    function draw() {
        if (!cv.width) return;
        OX = OY = 0;
        if (shake > 0) { OX = (Math.random() - .5) * 3; OY = (Math.random() - .5) * 2; }
        if (state === 'win' || (state === 'results' && res.dataset.won === '1')) return drawWin();
        R(-4, -4, W + 8, H + 8, INK);
        const g = state === 'attract' ? demoT : state === 'paused' ? (pausedAt - t0) / 1000 : song ? clock() : 0;
        const li = state === 'attract' ? 1 : level();
        const speed = (SPAWN_X - HIT_X) / LEVELS[li].lead;
        drawLanes(g, speed, state === 'play' && fever(g));
        const notes = state === 'attract' ? demo : song ? song.notes : [];
        for (const n of notes) {
            if (n.hit) continue;
            if (n.t - g > n.lead) break;
            const x = HIT_X + (n.t - g) / n.lead * (SPAWN_X - HIT_X);
            if (x < -14) continue;
            packet(n, x, LY[n.lane] + LH / 2, g);
        }
        for (const p of parts) R(p.x, p.y, p.s, p.s, p.c, p.life / p.max + .2);
        for (const p of pops) T(p.txt, p.x, p.y, 5, p.c, p.align, p.life / p.max * 1.6);
        drawHud(g, li);
        if (state === 'attract') drawTitle(g);
        else if (state === 'paused') { plate(46, 30, 100, 34); T('PAUSED', 96, 38, 8, WHITE, 'center'); T(coarse ? 'TAP TO RESUME' : 'PRESS X Y Z', 96, 52, 5, SKY, 'center'); }
        else if (state === 'over' || (state === 'results')) { plate(30, 30, 132, 34); T('PIPELINE', 96, 36, 8, RED, 'center'); T('BROKEN', 96, 48, 8, RED, 'center'); }
        else if (state === 'play') drawIntro(g);
    }

    function drawLanes(g, speed, hot) {
        for (let l = 0; l < 3; l++) {
            const y = LY[l], L = LANES[l], cy = y + LH / 2;
            R(0, y, W, LH, LANE); R(0, y, W, 1, EDGE); R(0, y + LH - 1, W, 1, '#141943');
            const off = (g * speed) % 12;
            for (let x = 24 - off; x < W; x += 12) R(x, cy, 4, 1, '#2A3277');
            if (hot) R(0, y, W, LH, L.col, .1 + .06 * Math.sin(g * 12 + l));
            if (flash[l] > 0) R(0, y, W, LH, L.col, flash[l] * .3);
            R(HIT_X - 9, y + 1, 18, LH - 2, '#10143A');
            const p = down[l] > .3 ? 1 : 0;
            disc(HIT_X, cy + 1, 8, '#0B0E26');
            disc(HIT_X, cy + 1, 7, L.dark);
            disc(HIT_X, cy + p, 7, flash[l] > .6 ? L.light : L.col);
            T(L.key.toUpperCase(), HIT_X + .5, cy - 2 + p, 5, L.txt, 'center');
        }
    }

    function packet(n, x, cy, g) {
        const L = LANES[n.lane], x0 = Math.round(x - 12), y0 = cy - 6;
        let col = L.col, light = L.light, dark = L.dark, txt = L.txt;
        if (n.miss) { col = '#4A5070'; light = '#6A7090'; dark = '#363B58'; txt = '#9AA0C0'; }
        if (n.snow && !n.miss) {
            R(x0 - 2, y0 - 2, 28, 17, Math.floor(g * 8) % 2 ? YEL : SKY);
            R(x0 - 1, y0 - 1, 26, 15, '#0B0E26');
            R(x0, y0, 24, 13, WHITE); R(x0, y0 + 11, 24, 2, '#BFD3FF');
            grid(FLAKE, x0 + 9, y0 + 3, { '#': BLUE });
            return;
        }
        R(x0 - 1, y0 - 1, 26, 15, '#0B0E26');
        R(x0, y0, 24, 13, col); R(x0, y0, 24, 1, light); R(x0, y0 + 11, 24, 2, dark);
        T(n.word, x0 + 12.5, y0 + 3, 5, txt, 'center');
    }

    function drawHud(g, li) {
        R(-4, -4, W + 8, 16, BAND);
        T('ROWS', 3, 3, 5, YEL); T(fmt(state === 'attract' ? best : rows), 26, 3, 5, WHITE);
        if (state !== 'attract' && combo >= 3) {
            const mult = Math.min(4, 1 + Math.floor(combo / 8)) * (fever(g) ? 2 : 1);
            const a = combo + ' COMBO', b = mult > 1 ? ' x' + mult : '';
            const x = 92 - (a.length + b.length) * 2.5;
            T(a, x, 3, 5, SKY); if (b) T(b, x + a.length * 5, 3, 5, YEL);
        }
        T('TRUST', 132, 3, 5, YEL);
        const tr = state === 'attract' ? 100 : trust;
        R(159, 3, 30, 5, '#2A3170');
        R(159, 3, Math.round(30 * tr / 100), 5, tr < 35 && Math.floor(g * 6) % 2 ? RED : YEL);
        // the four levels
        R(-4, 81, W + 8, H - 77, BAND);
        for (let k = 0; k < 4; k++) {
            const x = 4 + k * 47, w = 43, L = LEVELS[k];
            let p = 0;
            if (state === 'attract') p = 0;
            else if (k < li) p = 1;
            else if (k === li && g > L.start) p = Math.min(1, (g - L.start) / (L.end - L.start));
            R(x, 85, w, 4, '#252C66');
            R(x, 85, Math.round(w * p), 4, k < li ? YEL : WHITE);
            T(L.tag, x + w / 2 + .5, 93, 5, state === 'attract' ? DIM : k < li ? YEL : k === li ? WHITE : DIM, 'center');
        }
        if (fever(g) && state === 'play') T('SNOWFLAKE MODE x2', 96, 17, 5, Math.floor(g * 6) % 2 ? WHITE : SKY, 'center');
    }

    function drawIntro(g) {
        const b = song.beats[bi];
        if (b.play) return;
        const L = LEVELS[b.li], a = Math.min(1, (L.start - g) / b.dur * 1.2);
        plate(30, 19, 132, 58, .9 * a);
        T('PROBLEM ' + (b.li + 1) + '/4', 96, 25, 5, YEL, 'center', a);
        T(L.name, 96, 35, 9, WHITE, 'center', a);
        T(L.sub, 96, 48, 5, SKY, 'center', a);
        T(['3', '2', '1', 'GO!'][b.i], 96, 60, 9, b.i === 3 ? YEL : WHITE, 'center', a);
    }

    function drawTitle(g) {
        plate(34, 21, 124, 54, .92);
        T('DATA', 70, 28, 11, WHITE, 'center'); T('RUSH', 124, 28, 11, YEL, 'center');
        if (Math.floor(g * 2.2) % 3 !== 2) {
            if (coarse) T('TAP A BUTTON', 96, 47, 6, WHITE, 'center');
            else {
                T('PRESS', 74, 47, 6, WHITE, 'center');
                ['X', 'Y', 'Z'].forEach((k, i) => T(k, 105 + i * 10, 47, 6, [SKY, YEL, '#FF8A86'][i], 'center'));
            }
        }
        T('FIX FOUR DATA PROBLEMS', 96, 61, 5, SKY, 'center');
    }

    /* the final dunk, off the four bars */
    const G = 96, BX = [56, 78, 100, 122], BH = [12, 22, 32, 42], DX = 148, DY = 24;
    function drawWin() {
        const w = (state === 'results' ? 9 : (performance.now() - endAt) / 1000);
        R(-4, -4, W + 8, H + 8, BLUE);
        [['#1B4FD3', .42], ['#2560EA', .62], ['#336EF2', .82]].forEach(([c, f]) => R(-4, Math.round(H * f), W + 8, H, c));
        for (let i = 0; i < 40; i++) R((i * 53) % W, (i * 29) % 50, 1, 1, '#7FA8FF', .7);
        R(-4, G, W + 8, 12, INK); R(-4, G, W + 8, 1, YEL);
        const rise = Math.min(1, w / .7), e = 1 - Math.pow(1 - rise, 3);
        BX.forEach((x, k) => {
            const h = Math.round(BH[k] * e);
            R(x, G - h, 16, h, SKY); R(x, G - h, 16, 1, WHITE); R(x + 14, G - h + 1, 2, h - 1, '#7DA6F7');
        });
        // hoop
        R(DX + 21, DY + 4, 3, 2, '#B9CDFB'); R(DX + 23, DY + 4, 2, G - DY - 4, '#DCE8FF');
        R(DX + 19, DY - 3, 2, 14, WHITE); R(DX + 19, DY + 3, 1, 4, RED);
        [[0, 2, 4, 6], [1, 3, 5], [2, 4], [2, 4]].forEach((xs, j) => xs.forEach(xx => R(DX + 12 + xx, DY + 6 + j, 1, 1, WHITE)));
        R(DX + 11, DY + 5, 8, 1, RED);
        // the player hops bar to bar, then dunks
        const path = [[6, G - 14]].concat(BX.map((x, k) => [x + 3, G - BH[k] - 14]), [[DX, DY]]);
        const hop = .38, t = w - .75;
        if (t < 0) grid(SPR.RUN, path[0][0], path[0][1], PAL);
        else if (t < hop * 5) {
            const k = Math.floor(t / hop), f = (t % hop) / hop, a = path[k], b = path[k + 1];
            const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f - 12 * 4 * f * (1 - f);
            grid(k === 4 && f > .7 ? SPR.DNK : SPR.JMP, Math.round(x), Math.round(y), PAL);
            if (ac && !drawWin.blip) drawWin.blip = [];
            if (ac && drawWin.blip.indexOf(k) < 0) { drawWin.blip.push(k); tone(mtof(64 + k * 3), ac.currentTime, .08, 'square', .06); }
        } else {
            const d = t - hop * 5;
            grid(SPR.DNK, DX, DY, PAL, 'O');
            // the ball through the net, then a bounce
            const by = Math.min(G - 3, DY + 6 + d * d * 160), bounce = d > .45 ? Math.abs(Math.sin((d - .45) * 7)) * 8 * Math.max(0, 1 - (d - .45)) : 0;
            R(DX + 13, by - bounce, 3, 3, '#F2A33A');
            if (!drawWin.boom) { drawWin.boom = true; for (let i = 0; i < 36; i++) { const c = [YEL, RED, WHITE, SKY][i % 4]; parts.push({ x: DX + 15, y: DY + 6, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 70, life: 1.6, max: 1.6, c, s: 2, gr: 120 }); } }
        }
        for (const p of parts) R(p.x, p.y, p.s, p.s, p.c, p.life / p.max + .2);
        const ta = Math.min(1, w / .4);
        T('DATA TRUSTED!', 8, 8, 8, YEL, 'left', ta);
        T(fmt(rows) + ' ROWS', 8, 20, 5, WHITE, 'left', ta);
        T('ALL 4 PROBLEMS FIXED', 8, 29, 5, SKY, 'left', ta);
    }

    /* ---------- wiring ---------- */
    padBtns.forEach(btn => {
        const l = +btn.dataset.lane;
        btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.classList.add('down'); press(l); });
        const up = () => btn.classList.remove('down');
        btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
        btn.addEventListener('click', e => { if (e.detail === 0) press(l); });   // Enter or Space on a focused button
    });
    // iOS only lets sound start inside these events
    ['pointerup', 'touchend', 'keyup'].forEach(ev => root.addEventListener(ev, () => { if (state !== 'attract') audio(); }, { passive: true }));

    cv.addEventListener('pointerdown', e => {
        const r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * H;
        const l = LY.findIndex(v => y >= v - 2 && y < v + LH + 2);
        e.preventDefault();
        press(l >= 0 ? l : 1);
    });

    const keyLane = { x: 0, y: 1, z: 2 };
    document.addEventListener('keydown', e => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
        const l = keyLane[(e.key || '').toLowerCase()];
        if (l === undefined) return;
        if (!inView && state !== 'play') return;
        padBtns[l] && padBtns[l].classList.add('down');
        press(l);
    });
    document.addEventListener('keyup', e => {
        const l = keyLane[(e.key || '').toLowerCase()];
        if (l !== undefined && padBtns[l]) padBtns[l].classList.remove('down');
    });

    res.querySelector('[data-again]').addEventListener('click', () => start());
    if (muteBtn) muteBtn.addEventListener('click', () => { audio(); setMute(!muted); });

    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => {
            inView = es[0].isIntersecting;
            if (inView) loop(); else pause();
        }, { threshold: .25 }).observe(cv);
    } else { inView = true; }
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(cv); else addEventListener('resize', fit);

    setMute(muted); showHi(); fit();
    if (document.fonts && document.fonts.load) document.fonts.load('10px "Press Start 2P"').then(() => draw());
    loop();
})();
