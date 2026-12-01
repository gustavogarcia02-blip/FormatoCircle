/* Conversión de imágenes */
(function () {
  'use strict';

  window.H = window.H || {};

  function assertImageDeps(fs) {
    if (!Array.isArray(fs) || !fs.length) {
      throw new Error('Selecciona al menos una imagen para continuar.');
    }
    if (typeof window.raster !== 'function' || typeof window.base !== 'function') {
      throw new Error('Las utilidades de imagen (raster / base) no están disponibles.');
    }
  }

  function imageConv(type, ext, quality, max, suffix) {
    return async function (fs, opts) {
      assertImageDeps(fs);
      var onProgress = opts && typeof opts.onProgress === 'function' ? opts.onProgress : null;
      var out = [];

      for (var i = 0; i < fs.length; i++) {
        var f = fs[i];
        if (onProgress) {
          onProgress(
            Math.round((i / fs.length) * 100),
            'Procesando imagen ' + (i + 1) + ' de ' + fs.length + '…'
          );
        }
        var r = await window.raster(f, type, quality, max);
        var blob = r && r.blob ? r.blob : r;
        if (!blob) {
          throw new Error('No se pudo generar la imagen de "' + (f.name || 'archivo') + '".');
        }
        out.push({
          b: blob,
          n: window.base(f) + (suffix || '') + '.' + ext
        });
      }

      if (onProgress) onProgress(100, 'Imágenes listas.');
      return out;
    };
  }

  window.H['JPG a PNG'] = imageConv('image/png', 'png', 1);
  window.H['PNG a JPG'] = imageConv('image/jpeg', 'jpg', 0.92);
  window.H['WEBP a JPG'] = imageConv('image/jpeg', 'jpg', 0.92);
  window.H['BMP a JPG'] = imageConv('image/jpeg', 'jpg', 0.92);
  window.H['Reducir tamaño'] = imageConv('image/jpeg', 'jpg', 0.65, 1600, '-comprimido');

  window.H['Agregar marca de agua'] = async function (fs, opts) {
    assertImageDeps(fs);
    var rawText = window.prompt('Escribe el texto de la marca de agua:', 'COPIA');
    if (rawText === null || !String(rawText).trim()) {
      throw new Error('Operación cancelada.');
    }
    var text = String(rawText).trim();
    var onProgress = opts && typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var out = [];

    for (var i = 0; i < fs.length; i++) {
      var f = fs[i];
      if (onProgress) {
        onProgress(
          Math.round((i / fs.length) * 100),
          'Aplicando marca de agua (' + (i + 1) + '/' + fs.length + ')…'
        );
      }
      var r = await window.raster(f, 'image/jpeg', 0.9, 0, text);
      var blob = r && r.blob ? r.blob : r;
      if (!blob) {
        throw new Error('No se pudo aplicar la marca de agua a "' + (f.name || 'archivo') + '".');
      }
      out.push({
        b: blob,
        n: window.base(f) + '-marca.jpg'
      });
    }

    if (onProgress) onProgress(100, 'Marca de agua aplicada.');
    return out;
  };
})();
