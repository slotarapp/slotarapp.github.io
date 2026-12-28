/* Интерактивная кастомизация сайта:
   чёрный/белый фон и 30 оттенков. Выбор хранится в localStorage. */
(function () {
  var T = window.SLOTAR_THEME;
  var ACCENTS = window.SLOTAR_ACCENTS || [];
  if (!T || !ACCENTS.length) return;

  var SECRET_PROGRESS_KEY = 'slotar-stargate-progress';

  function getSecretStage() {
    try {
      var raw = localStorage.getItem(SECRET_PROGRESS_KEY);
      if (!raw) return 0;
      var progress = JSON.parse(raw);
      return progress ? Number(progress.stage) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function isSecretUnlocked() {
    return getSecretStage() >= 2;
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
    var visible = ACCENTS.filter(function (a) {
      return !a.secret || getSecretStage() >= (Number(a.secretStage) || 2);
    });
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
    var secretStage3 = document.getElementById('secretStage3');
    var secretFinal = document.getElementById('secretFinal');
    var secretInput = document.getElementById('secretCode');
    var secretSubmit = document.getElementById('secretSubmit');
    var secretStatus = document.getElementById('secretStatus');
    var secretStage3Code = document.getElementById('secretStage3Code');
    var secretStage3Submit = document.getElementById('secretStage3Submit');
    var secretStage3Status = document.getElementById('secretStage3Status');
    var riddleSubmit = document.getElementById('riddleSubmit');
    var riddleStatus = document.getElementById('riddleStatus');
    var riddleInputs = Array.prototype.slice.call(secretDialog.querySelectorAll('.riddle-input'));
    var secretTitle = document.getElementById('secretDialogTitle');
    var secretSub = document.getElementById('secretDialogSub');
    var secretKicker = document.getElementById('secretDialogKicker');
    var secretCloseButtons = Array.prototype.slice.call(secretDialog.querySelectorAll('[data-secret-close]'));
    var secretThemeButtons = Array.prototype.slice.call(secretDialog.querySelectorAll('[data-secret-theme]'));
    var SECRET_CODE = 'S2-KAAMP-18';
    var STAGE3_CODE = 'S3-ORBIT-27';
    var RIDDLE_ANSWERS = {
      tile: ['плитка', 'плитки', 'tile', 'tiles'],
      soundpad: ['саундпад', 'soundpad'],
      slx: ['slx', 'слх', 'slх'],
      themes: ['19']
    };
    var secretClicks = 0;
    var victoryAgainDialog = document.getElementById('victoryAgainDialog');
    var victoryCloseButtons = victoryAgainDialog ? Array.prototype.slice.call(victoryAgainDialog.querySelectorAll('[data-victory-close]')) : [];
    var VICTORY_DELAY = 6660;
    var victoryTimer = null;
    var victoryAgainShown = false;

    function openVictoryAgain() {
      if (!victoryAgainDialog) return;
      if (typeof victoryAgainDialog.showModal === 'function') {
        if (!victoryAgainDialog.open) victoryAgainDialog.showModal();
      } else {
        victoryAgainDialog.setAttribute('open', '');
      }
      var focusBtn = victoryAgainDialog.querySelector('[data-victory-close]');
      if (focusBtn) window.setTimeout(function () { focusBtn.focus(); }, 50);
    }

    function startVictoryTimer() {
      if (victoryAgainShown || victoryTimer) return;
      victoryTimer = window.setTimeout(function () {
        victoryTimer = null;
        victoryAgainShown = true;
        openVictoryAgain();
      }, VICTORY_DELAY);
    }

    function saveSecretStage(stage) {
      var next = Math.max(getSecretStage(), stage);
      try {
        localStorage.setItem(SECRET_PROGRESS_KEY, JSON.stringify({ stage: next, unlocked: true }));
      } catch (e) {}
      buildSwatches();
      render();
    }

    function showSecretPanel(panel) {
      [secretGate, secretStage2, secretStage3, secretFinal].forEach(function (el) {
        if (el) el.hidden = el !== panel;
      });
    }

    function setSecretHeader(kicker, sub) {
      if (secretTitle) secretTitle.textContent = 'Секретный канал';
      if (secretSub) secretSub.textContent = sub;
      if (secretKicker) secretKicker.textContent = kicker;
    }

    function showGate() {
      showSecretPanel(secretGate);
      setSecretHeader('slotar://classified', 'Введите код перехода с первого этапа.');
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

    function showStage2() {
      showSecretPanel(secretStage2);
      setSecretHeader('slotar://stage-02', 'Доступ подтверждён.');
      secretDialog.classList.add('is-success');
      if (secretStage3Code) secretStage3Code.value = '';
      if (secretStage3Status) {
        secretStage3Status.textContent = '';
        secretStage3Status.className = 'secret-status mono';
      }
      buildSwatches();
      render();
    }

    function showStage3() {
      showSecretPanel(secretStage3);
      setSecretHeader('slotar://stage-03', 'Загадки Slotar.');
      secretDialog.classList.add('is-success');
      if (riddleStatus) {
        riddleStatus.textContent = '';
        riddleStatus.className = 'secret-status mono';
      }
      buildSwatches();
      render();
      if (riddleInputs.length) window.setTimeout(function () { riddleInputs[0].focus(); }, 50);
    }

    function showFinal() {
      showSecretPanel(secretFinal);
      setSecretHeader('slotar://stage-03', 'Этап 3 пройден.');
      secretDialog.classList.add('is-success');
      buildSwatches();
      render();
      startVictoryTimer();
    }

    function openSecretDialog() {
      if (typeof secretDialog.showModal === 'function') {
        if (!secretDialog.open) secretDialog.showModal();
      } else {
        secretDialog.setAttribute('open', '');
      }
      var stage = getSecretStage();
      if (stage >= 3) { showFinal(); return; }
      if (stage >= 2) { showStage2(); return; }
      showGate();
    }

    function closeSecretDialog() {
      if (typeof secretDialog.close === 'function') secretDialog.close();
      else secretDialog.removeAttribute('open');
    }

    function checkSecretCode() {
      if (!secretInput) return;
      var value = secretInput.value.trim().toUpperCase();
      if (value === SECRET_CODE) {
        saveSecretStage(2);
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

    function checkStage3Code() {
      if (!secretStage3Code) return;
      var value = secretStage3Code.value.trim().toUpperCase();
      if (value === STAGE3_CODE) {
        secretStage3Code.value = '';
        showStage3();
        return;
      }
      if (secretStage3Status) {
        secretStage3Status.textContent = value ? 'неверный следующий код' : 'введите следующий код';
        secretStage3Status.className = 'secret-status mono';
        void secretStage3Status.offsetWidth;
        secretStage3Status.classList.add('is-error');
      }
      secretStage3Code.focus();
      secretStage3Code.select();
    }

    function normalizeRiddleAnswer(value) {
      return String(value || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');
    }

    function checkRiddles() {
      var correct = 0;
      var filled = 0;
      riddleInputs.forEach(function (input) {
        var answer = normalizeRiddleAnswer(input.value);
        if (answer) filled += 1;
        var variants = RIDDLE_ANSWERS[input.getAttribute('data-riddle')] || [];
        var ok = !!answer && variants.indexOf(answer) !== -1;
        input.classList.toggle('is-correct', ok);
        input.classList.toggle('is-wrong', !!answer && !ok);
        if (ok) correct += 1;
      });
      if (correct === riddleInputs.length) {
        saveSecretStage(3);
        showFinal();
        return;
      }
      if (riddleStatus) {
        riddleStatus.textContent = filled < riddleInputs.length
          ? 'заполни все ответы · верно ' + correct + ' из ' + riddleInputs.length
          : 'верно ' + correct + ' из ' + riddleInputs.length + ' · проверь ответы';
        riddleStatus.className = 'secret-status mono';
        void riddleStatus.offsetWidth;
        riddleStatus.classList.add('is-error');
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
    if (secretStage3Submit) secretStage3Submit.addEventListener('click', checkStage3Code);
    if (secretStage3Code) {
      secretStage3Code.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          checkStage3Code();
        }
      });
    }
    if (riddleSubmit) riddleSubmit.addEventListener('click', checkRiddles);
    riddleInputs.forEach(function (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          checkRiddles();
        }
      });
    });
    secretCloseButtons.forEach(function (btn) {
      btn.addEventListener('click', closeSecretDialog);
    });
    secretThemeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        update({ accent: btn.getAttribute('data-secret-theme') || 'protocol' });
        closeSecretDialog();
      });
    });
    secretDialog.addEventListener('click', function (e) {
      if (e.target !== secretDialog) return;
      var r = secretDialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeSecretDialog();
    });
    if (victoryAgainDialog) {
      victoryCloseButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (typeof victoryAgainDialog.close === 'function') victoryAgainDialog.close();
          else victoryAgainDialog.removeAttribute('open');
        });
      });
      victoryAgainDialog.addEventListener('click', function (e) {
        if (e.target !== victoryAgainDialog) return;
        var r = victoryAgainDialog.getBoundingClientRect();
        var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) {
          if (typeof victoryAgainDialog.close === 'function') victoryAgainDialog.close();
          else victoryAgainDialog.removeAttribute('open');
        }
      });
    }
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

/* Автообновление версии, даты релиза и размера установщика с GitHub Releases. */
(function () {
  var RELEASES_LATEST_API = 'https://api.github.com/repos/kaampoff/Slotar/releases/latest';
  var FALLBACK_DOWNLOAD_URL = 'https://github.com/kaampoff/Slotar/releases/latest/download/SlotarSetup.exe';
  var CACHE_KEY = 'slotar-latest-release-v1';
  var CACHE_TTL_MS = 12 * 60 * 1000;

  function normalizeVersion(tag) {
    return String(tag || '').trim().replace(/^v/i, '');
  }

  function formatSizeMb(bytes) {
    var value = Number(bytes);
    if (!isFinite(value) || value <= 0) return '';
    return (value / (1024 * 1024)).toFixed(1).replace('.', ',') + ' МБ';
  }

  function formatSizeBytes(bytes) {
    var value = Number(bytes);
    if (!isFinite(value) || value <= 0) return '';
    return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatDateRu(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(date).replace(/\s*г\.?\s*$/, '').trim();
    } catch (e) {
      return '';
    }
  }

  function pickInstallerAsset(release) {
    var assets = release && Array.isArray(release.assets) ? release.assets : [];
    var i;
    for (i = 0; i < assets.length; i += 1) {
      if (String(assets[i] && assets[i].name || '').toLowerCase() === 'slotarsetup.exe') return assets[i];
    }
    for (i = 0; i < assets.length; i += 1) {
      if (/\.exe$/i.test(String(assets[i] && assets[i].name || ''))) return assets[i];
    }
    return null;
  }

  function escapeRegExp(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function setTextAll(selector, text) {
    if (!text) return;
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (el) {
      if (el.textContent !== text) el.textContent = text;
    });
  }

  function replaceReleaseMetadata(version, sizeText) {
    if (!version) return;
    function update(text) {
      var next = String(text || '').replace(/\b\d+\.\d+\.\d+\b/g, version);
      if (sizeText) next = next.replace(/\b\d+,\d+\s*МБ\b/g, sizeText);
      return next;
    }
    if (document.title) document.title = update(document.title);
    Array.prototype.forEach.call(document.querySelectorAll(
      'meta[name="description"], meta[property="og:title"], meta[property="og:description"]'
    ), function (meta) {
      meta.setAttribute('content', update(meta.getAttribute('content') || ''));
    });
  }

  function applyRelease(release) {
    if (!release || !release.tag_name) return;
    var version = normalizeVersion(release.tag_name);
    var asset = pickInstallerAsset(release);
    var sizeText = asset ? formatSizeMb(asset.size) : '';
    var sizeBytesText = asset ? formatSizeBytes(asset.size) : '';
    var dateText = formatDateRu(release.published_at);
    var assetUrl = asset && asset.browser_download_url ? String(asset.browser_download_url) : '';
    var downloadUrl = /^https:\/\/github\.com\//i.test(assetUrl) ? assetUrl : FALLBACK_DOWNLOAD_URL;

    setTextAll('[data-slotar-version]', version);
    setTextAll('[data-slotar-size]', sizeText);
    setTextAll('[data-slotar-date]', dateText);
    setTextAll('[data-slotar-size-bytes]', sizeBytesText);
    Array.prototype.forEach.call(document.querySelectorAll('[data-slotar-download]'), function (link) {
      link.setAttribute('href', downloadUrl);
    });
    replaceReleaseMetadata(version, sizeText);
  }

  function readCache() {
    try {
      var raw = window.sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var cached = JSON.parse(raw);
      if (!cached || !cached.data) return null;
      if (Date.now() - Number(cached.savedAt || 0) > CACHE_TTL_MS) {
        window.sessionStorage.removeItem(CACHE_KEY);
        return null;
      }
      return cached.data;
    } catch (e) {
      return null;
    }
  }

  function writeCache(data) {
    try {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: data }));
    } catch (e) {}
  }

  function loadRelease() {
    var cached = readCache();
    if (cached) {
      applyRelease(cached);
      return;
    }
    if (typeof window.fetch !== 'function') return;
    window.fetch(RELEASES_LATEST_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    }).then(function (response) {
      if (!response.ok) throw new Error('GitHub API ' + response.status);
      return response.json();
    }).then(function (data) {
      var asset = pickInstallerAsset(data);
      var slim = {
        tag_name: data.tag_name,
        published_at: data.published_at,
        assets: asset ? [{
          name: asset.name,
          size: asset.size,
          browser_download_url: asset.browser_download_url
        }] : []
      };
      writeCache(slim);
      applyRelease(slim);
    }).catch(function () {
      /* Оставляем fallback-значения из HTML. */
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadRelease);
  } else {
    loadRelease();
  }
})();
