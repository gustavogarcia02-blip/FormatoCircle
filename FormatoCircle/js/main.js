/* Arranque de FormatoCircle (js/main.js) */
(function () {
  'use strict';

  var ultimoArchivoCompartible = null;
  var SOUND_KEY = 'fc_sound_enabled';
  var lastSoundTime = 0;

  function byId(id) {
    if (typeof window.$ === 'function') {
      return window.$(id);
    }
    return document.getElementById(id);
  }

  function isSoundEnabled() {
    try {
      var saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === '1';
    } catch (e) {
      return true;
    }
  }

  function playFeedbackTone(freq, duration) {
    if (!isSoundEnabled()) return;
    var nowMs = Date.now();
    if (nowMs - lastSoundTime < 90) return;
    lastSoundTime = nowMs;

    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = window.__fcAudioCtx || new AudioCtx();
      window.__fcAudioCtx = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq || 520, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (duration || 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (duration || 0.12));
    } catch (e) {}
  }

  function setSoundEnabled(enabled) {
    try {
      localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
    } catch (e) {}
    var btn = byId('soundBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.textContent = enabled ? 'Sonido: ON' : 'Sonido: OFF';
    }
    if (enabled) {
      playFeedbackTone(640, 0.1);
    }
  }

  window.fcIsSoundEnabled = isSoundEnabled;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function abrirConvertidorCentrado() {
    var universalSection = byId('universal');
    var universalBtn = byId('universalBtn');
    if (typeof window.openUniversal === 'function') {
      window.openUniversal();
    } else if (universalSection) {
      universalSection.hidden = false;
      if (universalBtn) universalBtn.setAttribute('aria-expanded', 'true');
    }
    if (universalSection) {
      universalSection.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  }

  function obtenerArchivosActuales() {
    var fileInput = byId('file');
    var universalInput = byId('universalFile');
    if (fileInput && fileInput.files && fileInput.files.length) {
      return Array.prototype.slice.call(fileInput.files);
    }
    if (universalInput && universalInput.files && universalInput.files.length) {
      return Array.prototype.slice.call(universalInput.files);
    }
    if (ultimoArchivoCompartible) {
      return [ultimoArchivoCompartible];
    }
    return [];
  }

  /**
   * Feedback interactivo y adaptable a la necesidad del usuario
   * cuando se pulsa una herramienta o cuando se requiere acción/archivo.
   */
  window.fcFeedbackAccion = function (nombreHerramienta, categoria, mensajePersonalizado) {
    var st = byId('st');
    var panel = byId('actionsPanel');
    if (!st) return;

    var archivos = obtenerArchivosActuales();
    var catTitulo = categoria && categoria.n ? categoria.n : 'General';
    var tituloAccion = nombreHerramienta || 'Herramienta';

    st.className = 'status show';
    st.innerHTML = '';

    var strong = document.createElement('strong');
    strong.textContent = tituloAccion + ' · ' + catTitulo;
    st.appendChild(strong);

    var desc = document.createElement('p');
    desc.style.margin = '6px 0 10px';
    if (mensajePersonalizado) {
      desc.textContent = mensajePersonalizado;
    } else if (archivos.length > 0) {
      var nombres = archivos.map(function (f) { return f.name; }).join(', ');
      desc.textContent = 'Archivo listo (' + nombres + '). Puedes convertirlo o procesarlo desde el Convertidor.';
    } else {
      desc.textContent = 'Selecciona o arrastra un archivo compatible para usar "' + tituloAccion + '" o abre el Convertidor.';
    }
    st.appendChild(desc);

    var row = document.createElement('div');
    row.className = 'result-actions';

    var btnElegir = document.createElement('button');
    btnElegir.type = 'button';
    btnElegir.className = 'pill';
    btnElegir.textContent = archivos.length > 0 ? 'Cambiar archivo' : 'Elegir archivo';
    btnElegir.addEventListener('click', function () {
      playFeedbackTone(540, 0.09);
      var fInput = byId('file');
      if (fInput) fInput.click();
    });

    var btnConvertidor = document.createElement('button');
    btnConvertidor.type = 'button';
    btnConvertidor.className = 'pill';
    btnConvertidor.textContent = 'Abrir Convertidor';
    btnConvertidor.addEventListener('click', function () {
      playFeedbackTone(660, 0.1);
      abrirConvertidorCentrado();
    });

    row.appendChild(btnElegir);
    row.appendChild(btnConvertidor);
    st.appendChild(row);

    playFeedbackTone(480, 0.09);

    if (panel) {
      panel.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  };

  /**
   * Intenta cargar un File en el flujo principal de FormatoCircle
   * usando setFiles() de ui.js o los selectores disponibles.
   */
  function cargarArchivoExterno(file) {
    if (!file) return;
    ultimoArchivoCompartible = file;

    if (typeof window.setFiles === 'function') {
      window.setFiles([file]);
      abrirConvertidorCentrado();
      return;
    }

    var universalInput = byId('universalFile');
    if (universalInput && typeof DataTransfer !== 'undefined') {
      try {
        var dt = new DataTransfer();
        dt.items.add(file);
        universalInput.files = dt.files;
        universalInput.dispatchEvent(new Event('change', { bubbles: true }));
        abrirConvertidorCentrado();
        return;
      } catch (err) {
        console.warn('No se pudo asignar el archivo al selector universal:', err);
      }
    }

    var fileInput = byId('file');
    if (fileInput && typeof DataTransfer !== 'undefined') {
      try {
        var dtMain = new DataTransfer();
        dtMain.items.add(file);
        fileInput.files = dtMain.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (err2) {
        console.warn('No se pudo asignar el archivo al selector principal:', err2);
      }
    }
  }

  /**
   * Actualiza y muestra la barra para compartir el último archivo generado/seleccionado.
   * Se llama automáticamente desde dl() en converters/utils.js.
   */
  window.fcPrepararCompartir = function (blobOrFile, nombreArchivo, mimeType) {
    var shareBar = byId('shareBar');
    var btnNative = byId('btnShareNative');
    var btnWA = byId('btnShareWhatsApp');
    var btnGmail = byId('btnShareGmail');
    if (!shareBar || !blobOrFile) return;

    var nombre = nombreArchivo || (blobOrFile && blobOrFile.name) || 'archivo_convertido';
    var tipo = mimeType || (blobOrFile && blobOrFile.type) || 'application/octet-stream';
    var fileObj = blobOrFile instanceof File
      ? blobOrFile
      : new File([blobOrFile], nombre, { type: tipo });

    ultimoArchivoCompartible = fileObj;
    shareBar.hidden = false;

    var texto = encodeURIComponent('Te comparto "' + nombre + '" convertido con FormatoCircle.');
    var asunto = encodeURIComponent('Archivo convertido: ' + nombre);

    if (btnWA) {
      btnWA.href = 'https://api.whatsapp.com/send?text=' + texto;
    }
    if (btnGmail) {
      btnGmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&su=' + asunto + '&body=' + texto;
    }
    if (btnNative) {
      btnNative.onclick = async function () {
        if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
          try {
            await navigator.share({
              title: nombre,
              text: 'Compartido desde FormatoCircle',
              files: [fileObj]
            });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }

        if (navigator.share) {
          try {
            await navigator.share({
              title: nombre,
              text: 'Archivo "' + nombre + '" generado en FormatoCircle.'
            });
            return;
          } catch (e2) {
            if (e2 && e2.name === 'AbortError') return;
          }
        }

        var url = URL.createObjectURL(fileObj);
        var a = document.createElement('a');
        a.href = url;
        a.download = nombre;
        a.click();
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 2000);
      };
    }
  };

  /**
   * Escucha archivos abiertos desde el sistema (File Handling API en celular/PC)
   */
  function registrarAperturaArchivos() {
    if ('launchQueue' in window && typeof window.launchQueue.setConsumer === 'function') {
      window.launchQueue.setConsumer(async function (launchParams) {
        if (!launchParams || !launchParams.files || !launchParams.files.length) return;
        try {
          var file = await launchParams.files[0].getFile();
          cargarArchivoExterno(file);
        } catch (err) {
          console.warn('Error al leer archivo abierto desde el sistema:', err);
        }
      });
    }
  }

  /**
   * Recupera archivos enviados desde el menú "Compartir" de Android/celular (share_target)
   */
  async function leerArchivoCompartidoSW() {
    if (!location.search.includes('shared=1') || !('caches' in window)) return;
    try {
      var tempCache = await caches.open('fc-shared-temp');
      var res = await tempCache.match('/__shared_file__');
      if (!res) return;
      var blob = await res.blob();
      var rawName = res.headers.get('X-File-Name');
      var fileName = rawName ? decodeURIComponent(rawName) : 'archivo_compartido';
      var file = new File([blob], fileName, { type: blob.type || 'application/octet-stream' });
      await tempCache.delete('/__shared_file__');
      history.replaceState(null, '', location.pathname || './index.html');
      cargarArchivoExterno(file);
    } catch (err) {
      console.warn('No se pudo recuperar el archivo compartido:', err);
    }
  }

  function configurarBotonSonido() {
    var btn = byId('soundBtn');
    setSoundEnabled(isSoundEnabled());
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = !isSoundEnabled();
      setSoundEnabled(next);
    });
  }

  function conectarFeedbackAcciones() {
    var actsEl = byId('acts');
    if (!actsEl) return;
    actsEl.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button, .act') : null;
      if (!btn) return;
      var accionTexto = (btn.textContent || '').trim();
      var ptEl = byId('pt');
      var catNombre = ptEl ? (ptEl.textContent || '').trim() : '';
      var catObj = Array.isArray(window.CATS)
        ? window.CATS.find(function (c) { return c.n === catNombre; }) || null
        : null;

      setTimeout(function () {
        var st = byId('st');
        var actual = st ? (st.textContent || '').toLowerCase() : '';
        if (!actual || actual.indexOf('no está disponible') !== -1 || actual.indexOf('no disponible') !== -1) {
          window.fcFeedbackAccion(accionTexto, catObj);
        }
      }, 60);
    });
  }

  function start() {
    configurarBotonSonido();
    if (typeof window.build === 'function') window.build();
    var actsEl = byId('acts');
    if (actsEl) actsEl.hidden = true;

    conectarFeedbackAcciones();
    registrarAperturaArchivos();
    leerArchivoCompartidoSW();

    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(function (e) {
        console.warn('Service Worker:', e);
      });
    }

    var handlers = typeof window.H === 'object' && window.H ? window.H : {};
    var totalHerramientas = Object.keys(handlers).length;
    console.info('FormatoCircle listo. Herramientas cargadas:', totalHerramientas);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
