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
      n: 'DNI',
      e: '🪪',
      c: '#7a4fd6',
      d: 'Organiza frente y reverso de DNI o documentos en formato listo para imprimir.',
      a: [
        'DNI a A4',
        'Tarjetas a A4'
      ]
    },
    {
      id: 'otros',
      n: 'MP3 / MP4 y Otros',
      e: '🎵',
      c: '#5b6b7a',
      d: 'Trabaja con audio MP3, video MP4, paquetes ZIP y otros formatos variados.',
      a: [
        'MP3 / MP4 info y formato',
        'Extraer audio / recortar MP3',
        'Preparar clip MP4',
        'Crear ZIP',
        'Ver contenido ZIP',
        'Inspeccionar otros formatos'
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
    mp3: 'otros',
    mp4: 'otros',
    wav: 'otros',
    ogg: 'otros',
    m4a: 'otros',
    avi: 'otros',
    mkv: 'otros',
    webm: 'otros',
    zip: 'otros',
    rar: 'otros',
    '7z': 'otros',
    txt: 'otros',
    json: 'otros',
    xml: 'otros',
    md: 'otros',
    html: 'otros'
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
