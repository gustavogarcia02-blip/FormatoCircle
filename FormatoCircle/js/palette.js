/* Paletas y personalización */
(function () {
  'use strict';

  var STORAGE_KEY = 'fc_palette_v1';

  var PALS = {
    'Clásico': ['#d64545', '#2f6fde', '#1e9e62', '#e08a1e', '#7a4fd6', '#5b6b7a'],
    'Océano': ['#0b7285', '#1971c2', '#2b8a8a', '#1c7ed6', '#364fc7', '#495867'],
    'Atardecer': ['#e03131', '#d9480f', '#b9770e', '#c2255c', '#862e9c', '#6b4f4f'],
    'Bosque': ['#2b8a3e', '#5c940d', '#087f5b', '#8a6d12', '#5f3dc4', '#556b5a'],
    'Suave': ['#d9626b', '#5c8be0', '#3fae7e', '#e09a44', '#8f6fd6', '#7f8d9b'],
    'Azul': ['#12408f', '#1c5fd1', '#2f6fde', '#3a78e0', '#2656b5', '#1a4aa0']
  };

  function getEl(id) {
    if (typeof window.$ === 'function') return window.$(id);
    return document.getElementById(id);
  }

  function getCats() {
    return Array.isArray(window.CATS) ? window.CATS : null;
  }

  function saveColors(colors) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
    } catch (e) {}
  }

  function loadSavedColors() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function applyPal(colors, skipSave) {
    var cats = getCats();
    if (!cats || !Array.isArray(colors) || colors.length !== cats.length) return;

    var selected = window.cur && window.cur.id;
    cats.forEach(function (c, i) {
      c.c = colors[i];
      document.documentElement.style.setProperty('--' + c.id, c.c);
    });

    if (!skipSave) {
      saveColors(colors.slice());
    }

    if (typeof window.build === 'function') {
      window.build();
    }
    if (selected && typeof window.pick === 'function') {
      window.pick(selected, true);
    }
    buildPal();
  }

  function buildPal(targetEl) {
    var p = targetEl || getEl('pal');
    var cats = getCats();
    if (!p) return;

    if (!cats || !cats.length) {
      p.innerHTML = '<p>Las categorías aún no están disponibles.</p>';
      return;
    }

    var html = '<h3>Elige una paleta</h3><div class="pre">';
    Object.keys(PALS).forEach(function (n) {
      html += '<button type="button" class="pill" data-k="' + n + '">' +
        '<span class="dots">' +
        PALS[n].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') +
        '</span>' + n + '</button>';
    });
    html += '</div><h3 style="margin-top:16px">Personalizar categorías</h3><div class="cust">';
    cats.forEach(function (c) {
      html += '<label>' + c.n +
        '<input type="color" data-id="' + c.id + '" value="' + c.c + '"></label>';
    });
    html += '</div><button type="button" class="pill" id="resetPal" style="margin-top:14px">Restablecer colores</button>';
    p.innerHTML = html;

    p.querySelectorAll('[data-k]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pal = PALS[b.dataset.k];
        if (pal) applyPal(pal.slice());
      });
    });

    p.querySelectorAll('input[type=color]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var nextColors = cats.map(function (c) {
          return c.id === inp.dataset.id ? inp.value : c.c;
        });
        applyPal(nextColors);
      });
    });

    var resetBtn = p.querySelector('#resetPal');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyPal(PALS['Clásico'].slice());
      });
    }
  }

  function initPalette() {
    var saved = loadSavedColors();
    var cats = getCats();
    if (saved && cats && saved.length === cats.length) {
      applyPal(saved, true);
    } else {
      buildPal();
    }

    var b = getEl('palbtn');
    var p = getEl('pal');
    if (b && p && !b.dataset.palBound) {
      b.dataset.palBound = '1';
      b.addEventListener('click', function () {
        p.hidden = !p.hidden;
        b.setAttribute('aria-expanded', String(!p.hidden));
        if (!p.hidden) {
          buildPal(p);
          p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
  }

  window.PALS = PALS;
  window.applyPal = applyPal;
  window.buildPal = buildPal;
  window.fcRenderPalette = buildPal;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPalette);
  } else {
    initPalette();
  }
})();
