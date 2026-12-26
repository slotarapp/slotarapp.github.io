/* Интерактивная кастомизация сайта:
   чёрный/белый фон и 30 оттенков. Выбор хранится в localStorage. */
(function () {
  var T = window.SLOTAR_THEME;
  var ACCENTS = window.SLOTAR_ACCENTS || [];
  if (!T || !ACCENTS.length) return;

  var SECRET_PROGRESS_KEY = 'slotar-stargate-progress';

  function isSecretUnlocked() {
    try {
      var raw = localStorage.getItem(SECRET_PROGRESS_KEY);
      if (!raw) return false;
      var progress = JSON.parse(raw);
      return !!(progress && Number(progress.stage) >= 2);
    } catch (e) {
      return false;
    }
  }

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

  function buildSwatches() {
    if (!grid) return;
    grid.innerHTML = '';
    var visible = ACCENTS.filter(function (a) { return !a.secret || isSecretUnlocked(); });
    visible.forEach(function (a, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.setAttribute('data-accent', a.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Оттенок ' + (i + 1) + ' из ' + visible.length + ': ' + a.name);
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

  var secretDialog = document.getElementById('secretDialog');
  if (secretDialog) {
    var secretGate = document.getElementById('secretGate');
    var secretStage2 = document.getElementById('secretStage2');
    var secretInput = document.getElementById('secretCode');
    var secretSubmit = document.getElementById('secretSubmit');
    var secretStatus = document.getElementById('secretStatus');
    var secretTitle = document.getElementById('secretDialogTitle');
    var secretSub = document.getElementById('secretDialogSub');
    var secretKicker = document.getElementById('secretDialogKicker');
    var secretCloseButtons = Array.prototype.slice.call(secretDialog.querySelectorAll('[data-secret-close]'));
    var secretThemeButton = secretDialog.querySelector('[data-secret-theme]');
    var SECRET_CODE = 'S2-KAAMP-18';
    var secretClicks = 0;

    function saveSecretUnlocked() {
      try {
        localStorage.setItem(SECRET_PROGRESS_KEY, JSON.stringify({ stage: 2, unlocked: true }));
      } catch (e) {}
    }

    function showStage2() {
      if (secretGate) secretGate.hidden = true;
      if (secretStage2) secretStage2.hidden = false;
      if (secretTitle) secretTitle.textContent = 'Секретный канал';
      if (secretSub) secretSub.textContent = 'Доступ подтверждён.';
      if (secretKicker) secretKicker.textContent = 'slotar://stage-02';
      secretDialog.classList.add('is-success');
      buildSwatches();
      render();
    }

    function openSecretDialog() {
      if (typeof secretDialog.showModal === 'function') {
        if (!secretDialog.open) secretDialog.showModal();
      } else {
        secretDialog.setAttribute('open', '');
      }
      if (isSecretUnlocked()) {
        showStage2();
        return;
      }
      if (secretGate) secretGate.hidden = false;
      if (secretStage2) secretStage2.hidden = true;
      if (secretTitle) secretTitle.textContent = 'Секретный канал';
      if (secretSub) secretSub.textContent = 'Введите код перехода с первого этапа.';
      if (secretKicker) secretKicker.textContent = 'slotar://classified';
      secretDialog.classList.remove('is-success');
      if (secretStatus) {
        secretStatus.textContent = '';
        secretStatus.className = 'secret-status mono';
      }
      if (secretInput) {
        secretInput.value = '';
        window.setTimeout(function () { secretInput.focus(); }, 50);
      }
    }

    function closeSecretDialog() {
      if (typeof secretDialog.close === 'function') secretDialog.close();
      else secretDialog.removeAttribute('open');
    }

    function checkSecretCode() {
      if (!secretInput) return;
      var value = secretInput.value.trim().toUpperCase();
      if (value === SECRET_CODE) {
        saveSecretUnlocked();
        showStage2();
        return;
      }
      if (secretStatus) {
        secretStatus.textContent = value ? 'неверный код перехода' : 'введите код';
        secretStatus.className = 'secret-status mono';
        void secretStatus.offsetWidth;
        secretStatus.classList.add('is-error');
      }
      if (secretInput) {
        secretInput.focus();
        secretInput.select();
      }
    }

    if (secretSubmit) secretSubmit.addEventListener('click', checkSecretCode);
    if (secretInput) {
      secretInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          checkSecretCode();
        }
      });
    }
    secretCloseButtons.forEach(function (btn) {
      btn.addEventListener('click', closeSecretDialog);
    });
    if (secretThemeButton) {
      secretThemeButton.addEventListener('click', function () {
        update({ accent: 'protocol' });
        closeSecretDialog();
      });
    }
    secretDialog.addEventListener('click', function (e) {
      if (e.target !== secretDialog) return;
      var r = secretDialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeSecretDialog();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.brand-ver'), function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        secretClicks += 1;
        if (secretClicks >= 18) {
          secretClicks = 0;
          openSecretDialog();
        }
      });
    });
  }

  buildSwatches();
  render();
})();
