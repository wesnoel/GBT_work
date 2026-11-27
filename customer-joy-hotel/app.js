/* Customer Joy: hotel quick wins. Shared interactivity. Plain JS, no dependencies. */
(function () {
  var CJ = (window.CJ = {});

  /* ---------- Mode switcher: [data-views] + .seg buttons[data-mode] ---------- */
  CJ.views = function (cb) {
    var root = document.querySelector('[data-views]');
    if (!root) return;
    var btns = root.querySelectorAll('.seg button[data-mode]');
    function apply(mode) {
      root.dataset.mode = mode;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
      root.querySelectorAll('[data-only]').forEach(function (el) {
        el.hidden = el.dataset.only.split(' ').indexOf(mode) === -1;
      });
      if (cb) cb(mode);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.mode); }); });
    apply(root.dataset.mode || btns[0].dataset.mode);
    return { set: apply, mode: function () { return root.dataset.mode; } };
  };

  /* ---------- Seeded data ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var NAMES = ['Hampton Inn Downtown', 'Courtyard Midtown', 'Hilton Garden Inn', 'Residence Inn Central', 'Hyatt Place Riverside', 'Holiday Inn Express', 'Marriott Convention Center', 'Embassy Suites', 'Fairfield Inn', 'Sheraton Grand', 'Westin Harbor', 'Aloft Arts District', 'Moxy Station', 'Canopy Waterfront', 'Hotel Indigo', 'Kimpton Library', 'Omni Plaza', 'DoubleTree Station', 'Tru Airport', 'Home2 Suites'];
  var SUFFIX = ['', ' North', ' East', ' South'];
  CJ.WORLD = { w: 1200, h: 900 };
  CJ.hotels = (function () {
    var r = rng(7), out = [];
    for (var i = 0; i < 72; i++) {
      out.push({ id: i, name: NAMES[i % 20] + SUFFIX[Math.floor(i / 20)], x: 50 + r() * 1100, y: 50 + r() * 800, price: Math.round(110 + r() * 380), stars: 3 + Math.floor(r() * 3) });
    }
    return out;
  })();

  /* ---------- Map ---------- */
  var SCALES = [0.7, 1, 1.4, 2];
  CJ.Map = function (root, opts) {
    opts = opts || {};
    var st = { cx: 600, cy: 450, z: 1, rect: null, rv: null, sel: null, fresh: {} };
    var world = document.createElement('div'); world.className = 'map-world';
    world.innerHTML = buildSvg();
    var pins = document.createElement('div'); pins.className = 'map-pins';
    var zoom = document.createElement('div'); zoom.className = 'map-zoom';
    zoom.innerHTML = '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">&minus;</button>';
    root.setAttribute('tabindex', '0');
    root.setAttribute('role', 'application');
    root.setAttribute('aria-label', 'Hotel map. Drag to pan, use arrow keys to pan and plus or minus to zoom.');
    root.prepend(world, pins); root.appendChild(zoom);

    function size() { return { w: root.clientWidth, h: root.clientHeight }; }
    function viewRect() {
      var s = size(), k = SCALES[st.z];
      return { x0: st.cx - s.w / 2 / k, x1: st.cx + s.w / 2 / k, y0: st.cy - s.h / 2 / k, y1: st.cy + s.h / 2 / k };
    }
    function inRect(p, r) { return r && p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1; }
    function results() { return CJ.hotels.filter(function (p) { return inRect(p, st.rect); }).sort(function (a, b) { return a.price - b.price; }); }

    function render() {
      var s = size(); if (!s.w) return;
      var k = SCALES[st.z];
      world.style.transform = 'translate(' + (s.w / 2 - st.cx * k) + 'px,' + (s.h / 2 - st.cy * k) + 'px) scale(' + k + ')';
      var html = '';
      CJ.hotels.forEach(function (p) {
        if (!inRect(p, st.rect)) return;
        var sx = (p.x - st.cx) * k + s.w / 2, sy = (p.y - st.cy) * k + s.h / 2;
        if (sx < -40 || sx > s.w + 40 || sy < -10 || sy > s.h + 40) return;
        html += '<button type="button" class="pin' + (st.sel === p.id ? ' sel' : '') + (st.fresh[p.id] ? ' new' : '') + '" data-id="' + p.id + '" style="left:' + sx + 'px;top:' + sy + 'px" aria-label="' + p.name + ', $' + p.price + '">$' + p.price + '</button>';
      });
      [['Downtown', 520, 420], ['Riverside', 250, 600], ['Arts district', 880, 250], ['Station', 940, 700]].forEach(function (l) {
        var sx = (l[1] - st.cx) * k + s.w / 2, sy = (l[2] - st.cy) * k + s.h / 2;
        html += '<span class="lbl" style="left:' + sx + 'px;top:' + sy + 'px">' + l[0] + '</span>';
      });
      pins.innerHTML = html;
    }
    function clamp() {
      st.cx = Math.max(0, Math.min(CJ.WORLD.w, st.cx));
      st.cy = Math.max(0, Math.min(CJ.WORLD.h, st.cy));
    }
    function moved(kind) { render(); if (opts.onMove) opts.onMove(kind); }

    // drag to pan
    var drag = null;
    root.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.map-zoom,.map-over,.map-hint,.pin')) return;
      drag = { x: e.clientX, y: e.clientY, cx: st.cx, cy: st.cy, moved: false };
      root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var k = SCALES[st.z], dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      st.cx = drag.cx - dx / k; st.cy = drag.cy - dy / k; clamp(); render();
    });
    function endDrag() { if (drag && drag.moved && opts.onMove) opts.onMove('pan'); drag = null; }
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);
    // keyboard
    root.addEventListener('keydown', function (e) {
      var step = 60 / SCALES[st.z], used = true;
      if (e.key === 'ArrowLeft') st.cx -= step; else if (e.key === 'ArrowRight') st.cx += step;
      else if (e.key === 'ArrowUp') st.cy -= step; else if (e.key === 'ArrowDown') st.cy += step;
      else if (e.key === '+' || e.key === '=') return api.zoom(1);
      else if (e.key === '-') return api.zoom(-1);
      else used = false;
      if (used) { e.preventDefault(); clamp(); moved('pan'); }
    });
    zoom.children[0].addEventListener('click', function () { api.zoom(1); });
    zoom.children[1].addEventListener('click', function () { api.zoom(-1); });
    pins.addEventListener('click', function (e) {
      var b = e.target.closest('.pin'); if (!b) return;
      st.sel = +b.dataset.id; render(); if (opts.onSelect) opts.onSelect(CJ.hotels[st.sel]);
    });
    if (window.ResizeObserver) new ResizeObserver(render).observe(root);

    var api = {
      state: st,
      render: render,
      zoom: function (d) { st.z = Math.max(0, Math.min(3, st.z + d)); moved('zoom'); },
      viewRect: viewRect,
      results: results,
      // Treat the current viewport as the searched area
      search: function () {
        st.rect = viewRect(); st.rv = { cx: st.cx, cy: st.cy, z: st.z };
        st.fresh = {}; results().forEach(function (p) { st.fresh[p.id] = 1; });
        render();
        setTimeout(function () { st.fresh = {}; }, 700);
        return results();
      },
      isStale: function () { return !st.rv || Math.abs(st.cx - st.rv.cx) > 25 || Math.abs(st.cy - st.rv.cy) > 25 || st.z !== st.rv.z; },
      select: function (id) { st.sel = id; render(); },
      reset: function () { st.cx = 600; st.cy = 450; st.z = 1; api.search(); }
    };
    st.rect = null;
    render();
    return api;
  };

  function buildSvg() {
    var W = CJ.WORLD.w, H = CJ.WORLD.h, r = rng(3), s = '';
    s += '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>';
    for (var gx = 0; gx < W; gx += 100) for (var gy = 0; gy < H; gy += 100) {
      var park = r() < 0.08;
      s += '<rect x="' + (gx + 7) + '" y="' + (gy + 7) + '" width="86" height="86" rx="6" fill="' + (park ? '#C3F2D7' : '#F6F8FA') + '"/>';
    }
    s += '<path d="M0 300 C 280 240, 420 480, 700 440 S 1050 560, 1200 520" fill="none" stroke="#D4EBFF" stroke-width="46" stroke-linecap="round"/>';
    s += '<path d="M0 520 L 1200 380" stroke="#E0E4E6" stroke-width="10" fill="none"/>';
    s += '<path d="M300 0 L 520 900" stroke="#E0E4E6" stroke-width="10" fill="none"/>';
    s += '</svg>';
    return s;
  }

  /* ---------- Search results frame ---------- */
  CJ.srp = function (host, o) {
    o = o || {};
    host.innerHTML =
      '<div class="srp">' +
      '<div class="srp-top"><span class="logo">Egencia</span><span class="nav">Flights</span><span class="nav">Hotels</span><span class="nav">Trips</span></div>' +
      '<div class="srp-search"><span><b>Nashville, TN</b> &middot; Nov 12-14 &middot; 1 room, 1 traveler</span><button class="btn sec" type="button" style="margin-left:auto">Edit search</button></div>' +
      '<div class="srp-filters" data-filters></div>' +
      '<div class="srp-body"><div class="srp-list"><div class="srp-count" data-count></div><div class="srp-items" data-items></div></div>' +
      '<div class="srp-mapcol"><div class="map" data-map></div></div></div></div>';
    var el = host.querySelector('.srp');
    var q = function (s) { return host.querySelector(s); };
    return {
      el: el, filters: q('[data-filters]'), count: q('[data-count]'), items: q('[data-items]'), mapEl: q('[data-map]'),
      setItems: function (list, max) {
        q('[data-items]').innerHTML = list.slice(0, max || 12).map(function (p) {
          return '<div class="hrow"><div class="th"></div><div><div class="nm">' + p.name + '</div><div class="mt">' + '&#9733;'.repeat(p.stars) + ' &middot; ' + (0.2 + (p.id % 9) / 5).toFixed(1) + ' miles from center</div></div><div class="pr"><b>$' + p.price + '</b><span>per night</span></div></div>';
        }).join('');
      },
      skeleton: function () {
        q('[data-items]').innerHTML = [1, 2, 3, 4].map(function () {
          return '<div class="hrow skel"><div class="th"></div><div style="flex:1"><div class="l" style="width:60%"></div><div class="l" style="width:35%"></div></div></div>';
        }).join('');
      }
    };
  };

  /* ---------- Evidence slot ---------- */
  CJ.evidence = function (id, slack, desc) {
    return '<h2 class="sec">Current experience: evidence</h2>' +
      '<div class="ev-slot" id="ev"><img src="assets/' + id + '-current.png" alt="Screenshot of the current experience for ' + id.toUpperCase() + '" onerror="this.closest(\'.ev-slot\').classList.add(\'missing\')">' +
      '<div class="ev-empty"><b>Screenshot pending.</b> Save the real screenshot as <code>assets/' + id + '-current.png</code> and it will appear here on reload. The Current experience view above is rebuilt from the register description.</div></div>' +
      '<p class="ev-src">Register description: ' + desc + ' &middot; <a href="' + slack + '" target="_blank" rel="noopener">Open Slack thread</a></p>';
  };
})();
