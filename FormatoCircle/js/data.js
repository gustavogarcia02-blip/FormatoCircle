/* Datos de categorías, extensiones y detección dinámica de FormatoCircle (js/data.js) */
(function () {
  'use strict';

  var CATS = [
    {
      id: 'pdf',
      n: 'PDF',
      e: '📄',
      c: '#d64545',
      d: 'Une, divide, extrae texto o convierte páginas de PDF.',
      a: [
        'Unir PDF',
        'Dividir PDF',
        'PDF a TXT',
        'PDF a imágenes',
        'PDF a Word',
        'PDF a Excel',
        'Comprimir PDF'
      ]
    },
    {
      id: 'word',
      n: 'Word',
      e: '📝',
      c: '#2f6fde',
      d: 'Convierte documentos DOCX/DOC a PDF, TXT o HTML.',
      a: [
        'Word a PDF',
        'Word a TXT',
        'Word a HTML'
      ]
    },
    {
      id: 'excel',
      n: 'Excel',
      e: '📊',
      c: '#1e9e62',
      d: 'Convierte hojas XLSX/XLS/CSV a PDF, CSV, JSON, HTML o XLSX.',
      a: [
        'Excel a PDF',
        'Excel a CSV',
        'Excel a JSON',
        'Excel a HTML',
        'CSV a Excel'
      ]
    },
    {
      id: 'img',
      n: 'Imágenes',
      e: '🖼️',
      c: '#e08a1e',
      d: 'Convierte imágenes entre JPG, PNG, WEBP, BMP o arma un PDF.',
      a: [
        'JPG a PNG',
        'PNG a JPG',
        'WEBP a JPG',
        'BMP a JPG',
        'Imagen a PDF'
      ]
    },
    {
      id: 'dni',
      n: 'DNI / Tarjetas',
      e: '🪪',
      c: '#7a4fd6',
      d: 'Organiza frente y reverso de documentos o tarjetas en formato listo para imprimir.',
      a: [
        'DNI a A4',
        'Tarjetas a A4'
      ]
    },
    {
      id: 'otros',
      n: 'ZIP y Otros',
      e: '📦',
      c: '#5b6b7a',
      d: 'Empaqueta archivos en ZIP o inspecciona su contenido.',
      a: [
        'Crear ZIP',
        'Ver contenido ZIP'
      ]
    }
  ];

  var EXT = {
    pdf: 'pdf',
    doc: 'word',
    docx: 'word',
    xls: 'excel',
    xlsx: 'excel',
    csv: 'excel',
    jpg: 'img',
    jpeg: 'img',
    png: 'img',
    webp: 'img',
    gif: 'img',
    bmp: 'img',
    zip: 'otros'
  };

  function fcGetExtension(fileOrName) {
    if (!fileOrName) return '';
    var raw = typeof fileOrName === 'string' ? fileOrName : (fileOrName.name || '');
    var clean = String(raw).trim().toLowerCase();
    var dotIdx = clean.lastIndexOf('.');
    if (dotIdx <= 0 || dotIdx === clean.length - 1) return '';
    return clean.slice(dotIdx + 1);
  }

  function fcGetCategoriaPorExt(ext) {
    var cleanExt = String(ext || '').replace(/^\./, '').toLowerCase();
    var catId = EXT[cleanExt];
    if (!catId) return null;
    return CATS.find(function (c) { return c.id === catId; }) || null;
  }

  function fcGetAccionesPorExt(ext, fileCount) {
    var count = Number(fileCount) || 1;
    var cat = fcGetCategoriaPorExt(ext);
    var actions = cat && Array.isArray(cat.a) ? cat.a.slice() : [];

    if (count > 1 && actions.indexOf('Crear ZIP') === -1) {
      actions.push('Crear ZIP');
    }
    return actions;
  }

  window.CATS = CATS;
  window.EXT = EXT;
  window.fcGetExtension = fcGetExtension;
  window.fcGetCategoriaPorExt = fcGetCategoriaPorExt;
  window.fcGetAccionesPorExt = fcGetAccionesPorExt;
})();
