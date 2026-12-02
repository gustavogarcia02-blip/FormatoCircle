(function () {
  'use strict';

  window.CATS = [
    { id: 'pdf', n: 'PDF', e: '📄', c: '#d93829', d: 'Extrae texto u optimiza documentos PDF.', a: ['PDF a TXT', 'Optimizar PDF', 'Enlace de archivo'] },
    { id: 'word', n: 'Word', e: '📝', c: '#2563eb', d: 'Convierte DOCX o DOC a TXT, HTML o PDF.', a: ['Word a TXT', 'Word a HTML', 'Word a PDF'] },
    { id: 'excel', n: 'Excel', e: '📊', c: '#15803d', d: 'Exporta hojas XLSX, XLS o CSV a PDF o CSV.', a: ['Excel a PDF', 'Excel a CSV', 'Enlace de archivo'] },
    { id: 'img', n: 'Imágenes', e: '🖼️', c: '#c026d3', d: 'Convierte imágenes entre PNG, JPG y WEBP.', a: ['Imagen a PNG', 'Imagen a JPG', 'Imagen a WEBP'] },
    { id: 'zip', n: 'ZIP y Otros', e: '📦', c: '#d97706', d: 'Procesa archivos comprimidos o texto.', a: ['Convertir archivo', 'Enlace multimedia'] }
  ];

  window.EXT = {
    pdf: 'pdf',
    doc: 'word',
    docx: 'word',
    xls: 'excel',
    xlsx: 'excel',
    csv: 'excel',
    png: 'img',
    jpg: 'img',
    jpeg: 'img',
    webp: 'img',
    bmp: 'img',
    gif: 'img',
    zip: 'zip',
    txt: 'zip'
  };

  window.FC_FORMATS_BY_EXT = {
    xlsx: [
      { value: 'pdf', label: 'PDF (.pdf)' },
      { value: 'csv', label: 'CSV (.csv)' }
    ],
    xls: [
      { value: 'pdf', label: 'PDF (.pdf)' },
      { value: 'csv', label: 'CSV (.csv)' }
    ],
    csv: [
      { value: 'pdf', label: 'PDF (.pdf)' },
      { value: 'csv', label: 'CSV (.csv)' }
    ],
    docx: [
      { value: 'txt', label: 'Texto plano (.txt)' },
      { value: 'html', label: 'HTML (.html)' },
      { value: 'pdf', label: 'PDF (.pdf)' }
    ],
    doc: [
      { value: 'txt', label: 'Texto plano (.txt)' },
      { value: 'html', label: 'HTML (.html)' },
      { value: 'pdf', label: 'PDF (.pdf)' }
    ],
    pdf: [
      { value: 'txt', label: 'Texto plano (.txt)' },
      { value: 'pdf', label: 'PDF optimizado (.pdf)' }
    ],
    png: [
      { value: 'jpg', label: 'JPG (.jpg)' },
      { value: 'webp', label: 'WEBP (.webp)' },
      { value: 'png', label: 'PNG (.png)' }
    ],
    jpg: [
      { value: 'png', label: 'PNG (.png)' },
      { value: 'webp', label: 'WEBP (.webp)' },
      { value: 'jpg', label: 'JPG (.jpg)' }
    ],
    jpeg: [
      { value: 'png', label: 'PNG (.png)' },
      { value: 'webp', label: 'WEBP (.webp)' },
      { value: 'jpg', label: 'JPG (.jpg)' }
    ],
    webp: [
      { value: 'png', label: 'PNG (.png)' },
      { value: 'jpg', label: 'JPG (.jpg)' },
      { value: 'webp', label: 'WEBP (.webp)' }
    ]
  };

  window.fcGetExtension = function (file) {
    if (!file || !file.name) return '';
    var idx = file.name.lastIndexOf('.');
    return idx > -1 ? file.name.slice(idx + 1).trim().toLowerCase() : '';
  };

  window.H = {
    'PDF a TXT': { target: 'txt' },
    'Optimizar PDF': { target: 'pdf' },
    'Word a TXT': { target: 'txt' },
    'Word a HTML': { target: 'html' },
    'Word a PDF': { target: 'pdf' },
    'Excel a PDF': { target: 'pdf' },
    'Excel a CSV': { target: 'csv' },
    'Imagen a PNG': { target: 'png' },
    'Imagen a JPG': { target: 'jpg' },
    'Imagen a WEBP': { target: 'webp' },
    'Convertir archivo': { target: null }
  };
})();
