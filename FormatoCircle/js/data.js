/* Núcleo dinámico y adaptable de FormatoCircle (js/main.js) */
(function () {
  'use strict';

  var state = {
    activeCategory: null,
    selectedFiles: [],
    lastOutput: null,
    deferredInstallPrompt: null,
    isBusy: false
  };

  var dom = {};

  function cacheDom() {
    dom.ring = document.getElementById('ring');
    dom.fg = document.getElementById('fg');
    dom.drop = document.getElementById('drop');
    dom.dropT = document.getElementById('dropT');
    dom.dropS = document.getElementById('dropS');
    dom.fileInput = document.getElementById('file');

    dom.pt = document.getElementById('pt');
    dom.pd = document.getElementById('pd');
    dom.acts = document.getElementById('acts');
    dom.st = document.getElementById('st');

    dom.shareBar = document.getElementById('shareBar');
    dom.btnShareNative = document.getElementById('btnShareNative');
    dom.btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
    dom.btnShareGmail = document.getElementById('btnShareGmail');

    dom.rec = document.getElementById('rec');
    dom.pal = document.getElementById('pal');
    dom.palbtn = document.getElementById('palbtn');
    dom.themeBtn = document.getElementById('theme');
    dom.installBtn = document.getElementById('install');

    dom.universalBtn = document.getElementById('universalBtn');
    dom.universalPanel = document.getElementById('universal');
    dom.closeUniversal = document.getElementById('closeUniversal');
    dom.universalFile = document.getElementById('universalFile');
    dom.targetFormat = document.getElementById('targetFormat');
    dom.convertUniversal = document.getElementById('convertUniversal');
    dom.universalStatus = document.getElementById('universalStatus');
  }

  function setStatus(message, isError) {
    if (!dom.st) return;
    dom.st.textContent = message || '';
    dom.st.classList.toggle('show', Boolean(message));
    dom.st.classList.toggle('error', Boolean(isError));
  }

  function setProgress(percent) {
    if (!dom.fg) return;
    var clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    var radius = Number(dom.fg.getAttribute('r')) || 45;
    var circumference = 2 * Math.PI * radius;
    dom.fg.style.strokeDasharray = String(circumference);
    dom.fg.style.strokeDashoffset = String(circumference - (clamped / 100) * circumference);
  }

  function renderRing() {
    if (!dom.ring || !Array.isArray(window.CATS)) return;
    var total = window.CATS.length;
    if (!total) return;

    var ns = 'http://www.w3.org/2000/svg';
    dom.ring.innerHTML = '';

    var cx = 180;
    var cy = 180;
    var outerR = 168;
    var innerR = 112;

    function polarToCartesian(r, angleDeg) {
      var rad = ((angleDeg - 90) * Math.PI) / 180;
      return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad)
      };
    }

    function createArcPath(rOut, rIn, startAngle, endAngle) {
      var p1 = polarToCartesian(rOut, startAngle);
      var p2 = polarToCartesian(rOut, endAngle);
      var p3 = polarToCartesian(rIn, endAngle);
      var p4 = polarToCartesian(rIn, startAngle);
      var largeArc = endAngle - startAngle > 180 ? 1 : 0;

      return [
        'M', p1.x.toFixed(2), p1.y.toFixed(2),
        'A', rOut, rOut, 0, largeArc, 1, p2.x.toFixed(2), p2.y.toFixed(2),
        'L', p3.x.toFixed(2), p3.y.toFixed(2),
        'A', rIn, rIn, 0, largeArc, 0, p4.x.toFixed(2), p4.y.toFixed(2),
        'Z'
      ].join(' ');
    }

    var step = 360 / total;
    var gap = 2;

    window.CATS.forEach(function (cat, index) {
      var start = index * step + gap / 2;
      var end = (index + 1) * step - gap / 2;
      var mid = (start + end) / 2;

      var group = document.createElementNS(ns, 'g');
      group.setAttribute('class', 'sector');
      group.setAttribute('data-cat-id', cat.id);
      group.setAttribute('tabindex', '0');
      group.setAttribute('role', 'button');
      group.setAttribute('aria-label', cat.n + ': ' + cat.d);

      var path = document.createElementNS(ns, 'path');
      path.setAttribute('d', createArcPath(outerR, innerR, start, end));
      path.setAttribute('fill', cat.c || '#2f6fde');
      if (state.activeCategory && state.activeCategory.id === cat.id) {
        path.classList.add('active');
      }

      var labelPos = polarToCartesian((outerR + innerR) / 2, mid);
      var text = document.createElementNS(ns, 'text');
      text.setAttribute('x', labelPos.x.toFixed(2));
      text.setAttribute('y', labelPos.y.toFixed(2));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('fill', '#ffffff');
      text.setAttribute('font-size', '12');
      text.setAttribute('font-weight', '600');
      text.setAttribute('pointer-events', 'none');
      text.textContent = (cat.e ? cat.e + ' ' : '') + cat.n;

      group.appendChild(path);
      group.appendChild(text);

      group.addEventListener('click', function () {
        selectCategory(cat.id);
      });
      group.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectCategory(cat.id);
        }
      });

      dom.ring.appendChild(group);
    });
  }

  function renderActions(actions, contextLabel) {
    if (!dom.acts) return;
    dom.acts.innerHTML = '';

    if (!actions || !actions.length) {
      dom.acts.hidden = true;
      return;
    }

    actions.forEach(function (actionName) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill action-btn';
      btn.textContent = actionName;
      btn.addEventListener('click', function () {
        runAction(actionName, contextLabel);
      });
      dom.acts.appendChild(btn);
    });

    dom.acts.hidden = false;
  }

  function selectCategory(catId) {
    if (!Array.isArray(window.CATS)) return;
    var cat = window.CATS.find(function (c) { return c.id === catId; });
    if (!cat) return;

    state.activeCategory = cat;
    renderRing();

    if (dom.pt) dom.pt.textContent = (cat.e ? cat.e + ' ' : '') + cat.n;
    if (dom.pd) dom.pd.textContent = cat.d;

    var actions = cat.a.slice();
    if (state.selectedFiles.length > 1 && actions.indexOf('Crear ZIP') === -1) {
      actions.push('Crear ZIP');
    }

    renderActions(actions, cat.n);
    setStatus(
      state.selectedFiles.length
        ? 'Listo para aplicar sobre ' + state.selectedFiles.length + ' archivo(s).'
        : 'Selecciona una acción o suelta un archivo para empezar.',
      false
    );
  }

  function handleFilesSelected(fileList) {
    var files = Array.prototype.slice.call(fileList || []).filter(Boolean);
    if (!files.length) return;

    state.selectedFiles = files;
    var primaryFile = files[0];
    var ext = window.fcGetExtension ? window.fcGetExtension(primaryFile) : '';
    var cat = window.fcGetCategoriaPorExt ? window.fcGetCategoriaPorExt(ext) : null;
    var actions = window.fcGetAccionesPorExt ? window.fcGetAccionesPorExt(ext, files.length) : [];

    if (dom.dropT) {
      dom.dropT.textContent = files.length === 1
        ? primaryFile.name
        : files.length + ' archivos seleccionados';
    }
    if (dom.dropS) {
      dom.dropS.textContent = ext
        ? 'Formato detectado: .' + ext.toUpperCase() + ' · Toca para cambiar'
        : 'Toca para cambiar archivos';
    }

    if (cat) {
      state.activeCategory = cat;
      renderRing();
      if (dom.pt) dom.pt.textContent = (cat.e ? cat.e + ' ' : '') + cat.n;
      if (dom.pd) {
        dom.pd.textContent = files.length === 1
          ? 'Archivo: ' + primaryFile.name
          : 'Archivos listos (' + files.length + '): ' + files.map(function (f) { return f.name; }).join(', ');
      }
      renderActions(actions, primaryFile.name);
      setStatus('Elige la herramienta que deseas aplicar.', false);
    } else {
      state.activeCategory = null;
      renderRing();
      if (dom.pt) dom.pt.textContent = 'Formato .' + (ext || 'desconocido');
      if (dom.pd) dom.pd.textContent = 'Puedes agruparlos en un ZIP o usar el Convertidor universal.';
      renderActions(['Crear ZIP'], primaryFile.name);
      setStatus('Extensión sin categoría específica; opción ZIP disponible.', false);
    }

    saveRecent(primaryFile.name, ext);
  }

  function updateShareBar(fileName, textSummary) {
    if (!dom.shareBar) return;
    var appUrl = document.body.getAttribute('data-app-url') || window.location.href;
    var message = (textSummary || 'Archivo procesado con FormatoCircle') +
      (fileName ? ' (' + fileName + ')' : '') +
      ' — ' + appUrl;

    if (dom.btnShareWhatsApp) {
      dom.btnShareWhatsApp.href = 'https://wa.me/?text=' + encodeURIComponent(message);
    }
    if (dom.btnShareGmail) {
      var subject = 'FormatoCircle: ' + (fileName || 'Archivo listo');
      dom.btnShareGmail.href =
        'https://mail.google.com/mail/?view=cm&fs=1&su=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(message);
    }
    if (dom.btnShareNative) {
      dom.btnShareNative.onclick = function () {
        if (navigator.share) {
          navigator.share({
            title: 'FormatoCircle',
            text: message,
            url: appUrl
          }).catch(function () {});
        } else {
          setStatus('Usa los botones de WhatsApp o Gmail para compartir.', false);
        }
      };
    }

    dom.shareBar.hidden = false;
  }

  function saveRecent(name, ext) {
    if (!name) return;
    try {
      var key = 'fc_recent_v1';
      var current = JSON.parse(localStorage.getItem(key) || '[]');
      var entry = { name: name, ext: ext || '', ts: Date.now() };
      var filtered = current.filter(function (item) { return item.name !== name; });
      filtered.unshift(entry);
      var trimmed = filtered.slice(0, 5);
      localStorage.setItem(key, JSON.stringify(trimmed));
      renderRecent(trimmed);
    } catch (e) {
      // Ignorar errores de almacenamiento privado
    }
  }

  function renderRecent(list) {
    if (!dom.rec) return;
    var items = list;
    if (!items) {
      try {
        items = JSON.parse(localStorage.getItem('fc_recent_v1') || '[]');
      } catch (e) {
        items = [];
      }
    }

    // Limpiar chips previos manteniendo el <span>Recientes:</span>
    Array.prototype.slice.call(dom.rec.querySelectorAll('button.chip')).forEach(function (el) {
      el.remove();
    });

    if (!items.length) {
      dom.rec.hidden = true;
      return;
    }

    items.forEach(function (item) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pill chip';
      chip.textContent = item.name;
      chip.title = 'Archivo reciente: ' + item.name;
      chip.addEventListener('click', function () {
        setStatus('Archivo reciente: ' + item.name + '. Selecciónalo desde tu dispositivo para procesarlo.', false);
      });
      dom.rec.appendChild(chip);
    });

    dom.rec.hidden = false;
  }

  function resolveConverterHandler(actionName) {
    var registries = [
      window.FC_CONVERTERS,
      window.fcConverters,
      window.converters
    ];
    for (var i = 0; i < registries.length; i++) {
      var reg = registries[i];
      if (reg && typeof reg[actionName] === 'function') {
        return reg[actionName];
      }
    }
    return null;
  }

  async function runAction(actionName) {
    if (state.isBusy) return;

    if (!state.selectedFiles.length) {
      setStatus('Primero selecciona o suelta un archivo para ejecutar "' + actionName + '".', true);
      if (dom.fileInput) dom.fileInput.click();
      return;
    }

    var handler = resolveConverterHandler(actionName);
    if (!handler) {
      setStatus(
        'La herramienta "' + actionName + '" está configurada en el menú; conecta o activa su función en converters/ para procesarla.',
        false
      );
      updateShareBar(state.selectedFiles[0].name, 'Herramienta: ' + actionName);
      return;
    }

    state.isBusy = true;
    setProgress(25);
    setStatus('Procesando "' + actionName + '"...', false);

    try {
      var result = await handler(state.selectedFiles, {
        onProgress: function (pct, msg) {
          setProgress(pct);
          if (msg) setStatus(msg, false);
        }
      });
      setProgress(100);
      var outName = (result && result.fileName) || state.selectedFiles[0].name;
      setStatus((result && result.message) || ('Listo: ' + actionName + ' completado.'), false);
      updateShareBar(outName, actionName + ' completado');
    } catch (err) {
      setProgress(0);
      setStatus('Error al ejecutar "' + actionName + '": ' + (err && err.message ? err.message : 'revisa el archivo.'), true);
    } finally {
      state.isBusy = false;
      setTimeout(function () {
        setProgress(0);
      }, 1200);
    }
  }

  function bindDropzone() {
    if (!dom.drop || !dom.fileInput) return;

    dom.drop.addEventListener('click', function () {
      dom.fileInput.click();
    });

    dom.drop.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        dom.fileInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach(function (eventName) {
      dom.drop.addEventListener(eventName, function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        dom.drop.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(function (eventName) {
      dom.drop.addEventListener(eventName, function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        dom.drop.classList.remove('dragover');
      });
    });

    dom.drop.addEventListener('drop', function (ev) {
      if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
        handleFilesSelected(ev.dataTransfer.files);
      }
    });

    dom.fileInput.addEventListener('change', function (ev) {
      if (ev.target && ev.target.files && ev.target.files.length) {
        handleFilesSelected(ev.target.files);
      }
    });
  }

  function bindToolbarAndPanels() {
    if (dom.themeBtn) {
      var savedTheme = null;
      try { savedTheme = localStorage.getItem('fc_theme'); } catch (e) {}
      if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
      dom.themeBtn.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          try { localStorage.setItem('fc_theme', 'light'); } catch (e) {}
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          try { localStorage.setItem('fc_theme', 'dark'); } catch (e) {}
        }
      });
    }

    if (dom.palbtn && dom.pal) {
      dom.palbtn.addEventListener('click', function () {
        var willOpen = dom.pal.hidden;
        dom.pal.hidden = !willOpen;
        dom.palbtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen && typeof window.fcRenderPalette === 'function') {
          window.fcRenderPalette(dom.pal);
        }
      });
    }

    if (dom.universalBtn && dom.universalPanel) {
      dom.universalBtn.addEventListener('click', function () {
        var willOpen = dom.universalPanel.hidden;
        dom.universalPanel.hidden = !willOpen;
        dom.universalBtn.setAttribute('aria-expanded', String(willOpen));
      });
    }

    if (dom.closeUniversal && dom.universalPanel) {
      dom.closeUniversal.addEventListener('click', function () {
        dom.universalPanel.hidden = true;
        if (dom.universalBtn) {
          dom.universalBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      state.deferredInstallPrompt = ev;
      if (dom.installBtn) {
        dom.installBtn.hidden = false;
      }
    });

    if (dom.installBtn) {
      dom.installBtn.addEventListener('click', async function () {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice.catch(function () {});
        state.deferredInstallPrompt = null;
        dom.installBtn.hidden = true;
      });
    }
  }

  function init() {
    cacheDom();
    renderRing();
    bindDropzone();
    bindToolbarAndPanels();
    renderRecent();
    setProgress(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
