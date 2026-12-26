/* Тема сайта: чёрный фон по умолчанию, белый — по выбору, 30 оттенков.
   Скрипт подключается в <head> до первой отрисовки, чтобы не было вспышки. */
(function () {
  var ACCENTS = [
    { id: 'graphite',   name: 'Графит',          a: '#ff2d62', b: '#ff7a59' },
    { id: 'crimson',    name: 'Малина',          a: '#e11d48', b: '#fb7185' },
    { id: 'scarlet',    name: 'Алый',            a: '#ef4444', b: '#f97316' },
    { id: 'tangerine',  name: 'Апельсин',        a: '#f97316', b: '#fbbf24' },
    { id: 'amber',      name: 'Янтарь',          a: '#f59e0b', b: '#fcd34d' },
    { id: 'gold',       name: 'Золото',          a: '#d4a017', b: '#f1c453' },
    { id: 'lime',       name: 'Лайм',            a: '#84cc16', b: '#bef264' },
    { id: 'grass',      name: 'Зелень',          a: '#22c55e', b: '#4ade80' },
    { id: 'emerald',    name: 'Изумруд',         a: '#10b981', b: '#34d399' },
    { id: 'jade',       name: 'Нефрит',          a: '#0d9488', b: '#2dd4bf' },
    { id: 'teal',       name: 'Бирюза',          a: '#14b8a6', b: '#5eead4' },
    { id: 'aqua',       name: 'Аква',            a: '#06b6d4', b: '#67e8f9' },
    { id: 'azure',      name: 'Лазурь',          a: '#0ea5e9', b: '#38bdf8' },
    { id: 'blue',       name: 'Синий',           a: '#3b82f6', b: '#60a5fa' },
    { id: 'indigo',     name: 'Индиго',          a: '#6366f1', b: '#818cf8' },
    { id: 'violet',     name: 'Фиалка',          a: '#8b5cf6', b: '#a78bfa' },
    { id: 'purple',     name: 'Пурпур',          a: '#a855f7', b: '#c084fc' },
    { id: 'fuchsia',    name: 'Фуксия',          a: '#d946ef', b: '#e879f9' },
    { id: 'orchid',     name: 'Орхидея',         a: '#c026d3', b: '#f0abfc' },
    { id: 'rose',       name: 'Роза',            a: '#f43f5e', b: '#fb7185' },
    { id: 'coral',      name: 'Коралл',          a: '#fb7185', b: '#fda4af' },
    { id: 'terracotta', name: 'Терракота',       a: '#d9482b', b: '#e88a3c' },
    { id: 'copper',     name: 'Медь',            a: '#b45309', b: '#d97706' },
    { id: 'khaki',      name: 'Хаки',            a: '#a3a380', b: '#c8c89e' },
    { id: 'olive',      name: 'Олива',           a: '#6b8e23', b: '#9acd32' },
    { id: 'sea',        name: 'Морская волна',   a: '#0e7490', b: '#22d3ee' },
    { id: 'steel',      name: 'Сталь',           a: '#64748b', b: '#94a3b8' },
    { id: 'ice',        name: 'Лёд',             a: '#7dd3fc', b: '#bae6fd' },
    { id: 'neon',       name: 'Неон',            a: '#00d9ff', b: '#00a8e8' },
    { id: 'cherry',     name: 'Вишня',           a: '#9f1239', b: '#e11d48' },
    { id: 'protocol',   name: 'Протокол',        a: '#ff4d6d', b: '#38bdf8', secret: true, secretStage: 2 },
    { id: 'orbit',      name: 'Орбита',          a: '#facc15', b: '#a855f7', secret: true, secretStage: 3 }
  ];

  var DARK_BG = '#0b0c0e';
  var LIGHT_BG = '#f6f6f4';
  var DARK_INK = '#0b0c0e';
  var LIGHT_INK = '#ffffff';
  var KEY = 'slotar-site-prefs';

  function parse(hex) {
    hex = String(hex).replace('#', '');
    if (hex.length === 3) hex = hex.replace(/./g, function (c) { return c + c; });
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  function toHex(rgb) {
    return '#' + rgb.map(function (v) {
      var s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('');
  }
  function mix(h1, h2, t) {
    var a = parse(h1), b = parse(h2);
    return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  function relLum(hex) {
    var c = parse(hex).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var l1 = relLum(a), l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function inkFor(fill) {
    return contrast(fill, LIGHT_INK) >= contrast(fill, DARK_INK) ? LIGHT_INK : DARK_INK;
  }
  function textFor(accent, mode) {
    var bg = mode === 'light' ? LIGHT_BG : DARK_BG;
    var target = mode === 'light' ? '#000000' : '#ffffff';
    var out = accent;
    for (var i = 1; i <= 20; i++) {
      if (contrast(out, bg) >= 4.5) break;
      out = mix(accent, target, i / 20);
    }
    return out;
  }
  function find(id) {
    for (var i = 0; i < ACCENTS.length; i++) if (ACCENTS[i].id === id) return ACCENTS[i];
    return null;
  }
  function apply(prefs) {
    prefs = prefs || {};
    var mode = prefs.mode === 'light' ? 'light' : 'dark';
    var acc = find(prefs.accent) || ACCENTS[0];
    var root = document.documentElement;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-accent', acc.id);
    root.style.setProperty('--accent', acc.a);
    root.style.setProperty('--accent-2', acc.b);
    root.style.setProperty('--accent-ink', inkFor(acc.a));
    root.style.setProperty('--accent-2-ink', inkFor(acc.b));
    root.style.setProperty('--accent-text', textFor(acc.a, mode));
    root.style.setProperty('--accent-text-2', textFor(acc.b, mode));
    var rgb = parse(acc.a);
    root.style.setProperty('--accent-rgb', rgb[0] + ', ' + rgb[1] + ', ' + rgb[2]);
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }
  function save(prefs) {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  window.SLOTAR_ACCENTS = ACCENTS;
  window.SLOTAR_THEME = { apply: apply, load: load, save: save, find: find };

  var saved = load();
  apply(saved && typeof saved === 'object' ? saved : { mode: 'dark', accent: 'graphite' });
})();
