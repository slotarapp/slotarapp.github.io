/* Интерактивная кастомизация сайта:
   чёрный/белый фон и 30 оттенков. Выбор хранится в localStorage. */
(function () {
  var T = window.SLOTAR_THEME;
  var ACCENTS = window.SLOTAR_ACCENTS || [];
  if (!T || !ACCENTS.length) return;

  var prefs = T.load();
  if (!prefs || typeof prefs !== 'object') prefs = { mode: 'dark', accent: 'graphite' };
  if (prefs.mode !== 'light') prefs.mode = 'dark';
  if (!T.find(prefs.accent)) prefs.accent = 'graphite';

  var dialog = document.getElementById('themeDialog');
  var grid = document.getElementById('swatchGrid');
  var accentName = document.getElementById('accentName');
  var headerAccent = document.getElementById('headerAccent');
  var modeButtons = dialog ? Array.prototype.slice.call(dialog.querySelectorAll('[data-mode]')) : [];
  var openButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-open]'));
  var closeButton = dialog ? dialog.querySelector('[data-theme-close]') : null;
  var resetButton = dialog ? dialog.querySelector('[data-theme-reset]') : null;

  function render() {
    T.apply(prefs);
    var current = T.find(prefs.accent);
    var currentName = current ? current.name : '';
    if (accentName) accentName.textContent = currentName;
    if (headerAccent) headerAccent.textContent = currentName ? '· ' + currentName : '';
    modeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-mode') === prefs.mode ? 'true' : 'false');
    });
    if (grid) {
      var swatches = grid.querySelectorAll('.swatch');
      for (var i = 0; i < swatches.length; i++) {
        swatches[i].setAttribute('aria-pressed', swatches[i].getAttribute('data-accent') === prefs.accent ? 'true' : 'false');
      }
    }
  }

  function update(patch) {
    prefs = { mode: patch.mode || prefs.mode, accent: patch.accent || prefs.accent };
    T.save(prefs);
    render();
  }

  if (grid) {
    ACCENTS.forEach(function (a, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.setAttribute('data-accent', a.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Оттенок ' + (i + 1) + ' из ' + ACCENTS.length + ': ' + a.name);
      btn.title = a.name;
      var s1 = document.createElement('span');
      var s2 = document.createElement('span');
      s1.style.background = a.a;
      s2.style.background = a.b;
      btn.appendChild(s1);
      btn.appendChild(s2);
      btn.addEventListener('click', function () { update({ accent: a.id }); });
      grid.appendChild(btn);
    });
  }

  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      update({ mode: btn.getAttribute('data-mode') === 'light' ? 'light' : 'dark' });
    });
  });

  openButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  if (closeButton && dialog) {
    closeButton.addEventListener('click', function () {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', function () {
      prefs = { mode: 'dark', accent: 'graphite' };
      T.save(prefs);
      render();
    });
  }

  if (dialog) {
    // Клик по затемнению вокруг окна закрывает его.
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside && typeof dialog.close === 'function') dialog.close();
    });
  }

  render();
})();
