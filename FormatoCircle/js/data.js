/* Categorías y detección de extensiones */
var CATS = [
  {
    id: 'pdf',
    n: 'PDF',
    e: '📄',
    c: '#d64545',
    d: 'Convierte, organiza y extrae contenido de PDF.',
    a: [
      'Imagen a PDF',
      'PDF a TXT',
      'PDF a imágenes',
      'PDF a Word',
      'PDF a Excel',
      'Unir PDF',
      'Dividir PDF',
      'Comprimir PDF',
      'Extraer texto del PDF'
    ]
  },
  {
    id: 'word',
    n: 'Word',
    e: '📝',
    c: '#2f6fde',
    d: 'Herramientas para documentos Word.',
    a: ['Word a PDF', 'Word a TXT', 'Word a HTML']
  },
  {
    id: 'excel',
    n: 'Excel',
    e: '📊',
    c: '#1e9e62',
    d: 'Convierte hojas de cálculo y archivos CSV.',
    a: ['Excel a PDF', 'Excel a CSV', 'Excel a JSON', 'Excel a HTML', 'CSV a Excel']
  },
  {
    id: 'img',
    n: 'Imágenes',
    e: '🖼️',
    c: '#e08a1e',
    d: 'Convierte, comprime y marca tus imágenes.',
    a: [
      'JPG a PNG',
      'PNG a JPG',
      'WEBP a JPG',
      'BMP a JPG',
      'Imagen a PDF',
      'Reducir tamaño',
      'Agregar marca de agua'
    ]
  },
  {
    id: 'dni',
    n: 'DNI',
    e: '🪪',
    c: '#7a4fd6',
    d: 'Prepara el frente y reverso de tu documento para imprimir.',
    a: ['Frente y reverso en A4']
  },
  {
    id: 'otros',
    n: 'Otros',
    e: '📦',
    c: '#5b6b7a',
    d: 'Organiza varios archivos en un ZIP.',
    a: ['Crear ZIP']
  }
];

var EXT = {
  pdf: 'pdf',
  docx: 'word',
  doc: 'word',
  txt: 'word',
  html: 'word',
  htm: 'word',
  xls: 'excel',
  xlsx: 'excel',
  csv: 'excel',
  jpg: 'img',
  jpeg: 'img',
  png: 'img',
  webp: 'img',
  bmp: 'img',
  gif: 'img',
  zip: 'otros'
};

/**
 * Devuelve las acciones configuradas para una extensión dada
 */
window.fcGetAccionesPorExt = function (ext) {
  if (!ext) return [];
  var clean = String(ext).toLowerCase().replace(/^\./, '');
  var catId = EXT[clean];
  if (!catId) return [];
  var cat = CATS.find(function (item) { return item.id === catId; });
  return cat ? cat.a.slice() : [];
};
