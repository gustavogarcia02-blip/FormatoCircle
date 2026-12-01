/* Arranque de FormatoCircle (js/main.js) */
(function () {
  'use strict';

  var ultimoArchivoCompartible = null;
  var SOUND_KEY = 'fc_sound_enabled';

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

  function setSoundEnabled(enabled) {
    try {
      localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
    } catch (e) {}
    var btn = byId('soundBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.textContent = enabled ? 'Sonido: ON' : 'Sonido: OFF';
    }
  }

  window.fcIsSoundEnabled = isSoundEnabled;

  /**
   * Intenta cargar un File en el flujo principal de FormatoCircle
   * usando setFiles() de ui.js o los selectores disponibles.
   */
  function cargarArchivoExterno(file) {
    if (!file) return;
    ultimoArchivoCompartible = file;

    if (typeof window.setFiles === 'function') {
      window.setFiles([file]);
      return;
    }

    var universalInput = byId('universalFile');
    if (universalInput && typeof DataTransfer !== 'undefined') {
      try {
        var dt = new DataTransfer();
        dt.items.add(file);
        universalInput.files = dt.files;
        universalInput.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof window.openUniversal === 'function') window.openUniversal();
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

  function start() {
    configurarBotonSonido();
    if (typeof window.build === 'function') window.build();
    var actsEl = byId('acts');
    if (actsEl) actsEl.hidden = true;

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
