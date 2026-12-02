(function () {
  'use strict';

  var currentFiles = [];

  function byId(id) {
    return document.getElementById(id);
  }

  function getExt(file) {
    if (!file || !file.name) return '';
    if (typeof window.fcGetExtension === 'function') {
      return window.fcGetExtension(file);
    }
    var idx = file.name.lastIndexOf('.');
    return idx > -1 ? file.name.slice(idx + 1).toLowerCase() : '';
  }

  function populateFormats(fileList) {
    var select = byId('targetFormat');
    var btn = byId('convertUniversal');
    var status = byId('universalStatus');
    if (!select || !btn) return;

    select.innerHTML = '';

    if (!fileList || !fileList.length) {
      var optEmpty = document.createElement('option');
      optEmpty.value = '';
      optEmpty.textContent = 'Primero selecciona un archivo';
      select.appendChild(optEmpty);
      btn.disabled = true;
      if (status) status.textContent = 'Formatos disponibles según el tipo de archivo.';
      return;
    }

    var ext = getExt(fileList[0]);
    var map = window.FC_FORMATS_BY_EXT || {};
    var options = map[ext] || [
      { value: 'txt', label: 'Texto (.txt)' },
      { value: 'pdf', label: 'PDF (.pdf)' }
    ];

    options.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      select.appendChild(opt);
    });

    if (select.options.length > 0) {
      select.selectedIndex = 0;
    }
    btn.disabled = false;

    if (status) {
      status.className = 'status show';
      status.textContent = fileList.length > 1
        ? fileList.length + ' archivos listos (base .' + (ext || 'archivo') + '). Selecciona el formato y convierte.'
        : 'Archivo "' + fileList[0].name + '" listo. Formato sugerido: ' + select.options[0].textContent + '.';
    }
  }

  function syncFiles(list, preferredTarget) {
    currentFiles = Array.prototype.slice.call(list || []);
    populateFormats(currentFiles);

    var select = byId('targetFormat');
    if (preferredTarget && select) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === preferredTarget) {
          select.selectedIndex = i;
          break;
        }
      }
    }
  }

  async function handleConvertClick() {
    var select = byId('targetFormat');
    var status = byId('universalStatus');
    var btn = byId('convertUniversal');

    if (!currentFiles.length) {
      if (status) {
        status.className = 'status show error';
        status.textContent = 'Selecciona al menos un archivo antes de convertir.';
      }
      return;
    }

    var target = select ? select.value : '';
    if (!target) {
      if (status) {
        status.className = 'status show error';
        status.textContent = 'Elige un formato de salida válido.';
      }
      return;
    }

    if (btn) btn.disabled = true;
    if (status) {
      status.className = 'status show';
      status.textContent = 'Convirtiendo ' + currentFiles.length + ' archivo(s) a ' + target.toUpperCase() + '...';
    }

    var okCount = 0;
    for (var i = 0; i < currentFiles.length; i++) {
      var file = currentFiles[i];
      try {
        if (typeof window.fcConvertirArchivoReal === 'function' && typeof window.fcDescargarBlob === 'function') {
          var res = await window.fcConvertirArchivoReal(file, target);
          window.fcDescargarBlob(res.blob, res.fileName);
          okCount += 1;
        }
      } catch (err) {
        console.warn('Error convirtiendo ' + file.name + ':', err);
      }
    }

    if (btn) btn.disabled = false;
    if (status) {
      status.className = 'status show' + (okCount ? '' : ' error');
      status.textContent = okCount
        ? 'Listo: se convirtieron y descargaron ' + okCount + ' de ' + currentFiles.length + ' archivo(s).'
        : 'No se pudo completar la conversión. Verifica el formato del archivo.';
    }
  }

  window.openUniversal = function () {
    var sec = byId('universal');
    var toggle = byId('universalBtn');
    if (sec) {
      sec.hidden = false;
      sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    populateFormats(currentFiles);
  };

  window.openConverter = function (toolName, fileList) {
    var handler = window.H && window.H[toolName];
    var target = handler && handler.target ? handler.target : null;
    if (fileList && fileList.length) {
      syncFiles(fileList, target);
    }
    window.openUniversal();
  };

  window.fcSyncUniversalFiles = function (fileList) {
    syncFiles(fileList, null);
  };

  document.addEventListener('DOMContentLoaded', function () {
    var uInput = byId('universalFile');
    var cBtn = byId('convertUniversal');
    if (uInput) {
      uInput.addEventListener('change', function (e) {
        syncFiles(e.target.files, null);
        if (typeof window.setFiles === 'function' && e.target.files && e.target.files.length) {
          window.setFiles(e.target.files);
        }
      });
    }
    if (cBtn) {
      cBtn.addEventListener('click', handleConvertClick);
    }
  });
})();
