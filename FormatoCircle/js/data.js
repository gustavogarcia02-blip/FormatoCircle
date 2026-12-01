/* Categorías, detección de extensiones y utilidades de datos para FormatoCircle */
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
 * Extrae la extensión en minúsculas sin punto a partir de un nombre o File.
 */
window.fcGetExtension = function (input) {
  if (!input) return '';
  var name = typeof input === 'string' ? input : (input.name || '');
  var cleanName = String(name).split('?')[0].split('#')[0].trim();
  var idx = cleanName.lastIndexOf('.');
  if (idx === -1 || idx === cleanName.length - 1) return '';
  return cleanName.slice(idx + 1).toLowerCase();
};

/**
 * Obtiene el objeto de categoría correspondiente a una extensión.
 */
window.fcGetCategoriaPorExt = function (ext) {
  var clean = window.fcGetExtension(ext) || String(ext || '').toLowerCase().replace(/^\./, '');
  var catId = EXT[clean];
  if (!catId) return null;
  return CATS.find(function (item) { return item.id === catId; }) || null;
};

/**
 * Devuelve las acciones configuradas para una extensión dada,
 * adaptándose opcionalmente según la cantidad de archivos seleccionados.
 */
window.fcGetAccionesPorExt = function (ext, fileCount) {
  var cat = window.fcGetCategoriaPorExt(ext);
  if (!cat) return [];

  var acciones = cat.a.slice();
  var count = typeof fileCount === 'number' ? fileCount : 1;

  // Si hay varios archivos de cualquier tipo, priorizar o incluir Crear ZIP
  if (count > 1 && acciones.indexOf('Crear ZIP') === -1) {
    acciones.push('Crear ZIP');
  }

  // Para 1 solo archivo PDF, 'Unir PDF' suele requerir más de 1 archivo
  if (cat.id === 'pdf' && count === 1) {
    acciones = acciones.filter(function (acc) { return acc !== 'Unir PDF'; });
  }

  return acciones;
};

window.FC_DATA = {
  categories: CATS,
  extensions: EXT,
  getExtension: window.fcGetExtension,
  getCategoryByExt: window.fcGetCategoriaPorExt,
  getActionsByExt: window.fcGetAccionesPorExt
};
