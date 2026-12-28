/* Customer Joy: completed items. Shared interactivity. Plain JS, no dependencies. */
(function () {
  var CJ = (window.CJ = {});

  /* Before / After switcher: [data-views] holds .seg buttons[data-mode] and elements[data-only="before after"] */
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

  /* Toast: CJ.toast(el, message, ms) */
  var timers = new WeakMap();
  CJ.toast = function (el, msg, ms) {
    var t = el.querySelector('.msg'); if (t) t.textContent = msg;
    el.classList.add('show');
    clearTimeout(timers.get(el));
    timers.set(el, setTimeout(function () { el.classList.remove('show'); }, ms || 2200));
  };

  /* Close on Escape for any open modal */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.scrim').forEach(function (s) { if (!s.hidden) { s.hidden = true; } });
  });

  CJ.reducedMotion = function () {
    var box = document.getElementById('reduce-motion');
    return (box && box.checked) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
})();
