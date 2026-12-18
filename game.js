/* Press X, Y or Z: the player climbs the data chain and dunks. */
(function () {
    var svg = document.querySelector('.scene');
    if (!svg) return;
    var path = JSON.parse(svg.dataset.path), names = JSON.parse(svg.dataset.names), hoop = JSON.parse(svg.dataset.hoop);
    var q = function (s) { return svg.querySelector(s); };
    var player = q('.player'), idle = q('.idle'), ball = q('.ball'), burst = q('.burst');
    var frames = { run: q('.f-run'), jump: q('.f-jump'), dunk: q('.f-dunk') };
    var labels = svg.querySelectorAll('.lbl'), bars = svg.querySelectorAll('.bar');
    var status = document.querySelector('.screen-status');
    var keys = document.querySelectorAll('.screen-bar button');
    var bar = document.querySelector('.screen-bar');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var busy = false, timers = [];
    var startText = status ? status.innerHTML : '';

    function frame(n) { for (var k in frames) frames[k].style.display = k === n ? '' : 'none'; }
    function place(g, x, y) { g.setAttribute('transform', 'translate(' + Math.round(x) + ' ' + Math.round(y) + ')'); }
    function say(t) { if (status) status.textContent = t; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function hop(a, b, ms, done) {
        var lift = 9 + Math.max(0, a[1] - b[1]) * 0.35, t0 = null;
        frame('jump');
        function step(t) {
            if (t0 === null) t0 = t;
            var u = Math.min(1, (t - t0) / ms);
            place(player, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - lift * 4 * u * (1 - u));
            if (u < 1) requestAnimationFrame(step); else done();
        }
        requestAnimationFrame(step);
    }
    function reset() {
        timers.forEach(clearTimeout); timers = [];
        player.style.display = 'none'; ball.style.display = 'none'; burst.style.display = 'none';
        idle.style.display = '';
        labels.forEach(function (l) { l.classList.remove('on'); });
        bars.forEach(function (b) { b.classList.remove('on'); });
        if (status) status.innerHTML = startText;
        if (bar) bar.classList.remove('playing');
        busy = false;
    }
    function finish() {
        frame('dunk'); place(player, path[path.length - 1][0], path[path.length - 1][1]);
        say('Data trusted! +2');
        ball.style.display = ''; var t0 = null;
        (function fall(t) {
            if (t0 === null) t0 = t;
            var u = Math.min(1, (t - t0) / 520);
            place(ball, hoop[0], hoop[1] + (hoop[2] - 3 - hoop[1]) * u * u);
            if (u < 1) requestAnimationFrame(fall);
        })(performance.now());
        burst.style.display = '';
        later(reset, 2600);
    }
    function land(i) {
        var k = i - 1;
        if (k >= 0 && k < names.length) {
            labels[k].classList.add('on'); bars[k].classList.add('on');
            say('Level ' + (k + 1) + ': ' + names[k]);
        }
        frame('run');
    }
    function play() {
        if (busy) return;
        busy = true; idle.style.display = 'none'; player.style.display = '';
        if (bar) bar.classList.add('playing');
        if (calm) {
            labels.forEach(function (l) { l.classList.add('on'); });
            bars.forEach(function (b) { b.classList.add('on'); });
            finish(); return;
        }
        place(player, path[0][0], path[0][1]); frame('run'); say('Go!');
        var i = 0;
        (function next() {
            if (i >= path.length - 2) { hop(path[i], path[i + 1], 520, finish); return; }
            hop(path[i], path[i + 1], 360, function () { i++; land(i); later(next, 260); });
        })();
    }
    keys.forEach(function (b) { b.addEventListener('click', play); });
    document.addEventListener('keydown', function (e) {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        var t = e.target.tagName;
        if (t === 'INPUT' || t === 'TEXTAREA') return;
        if (/^[xyz]$/i.test(e.key)) play();
    });
})();
