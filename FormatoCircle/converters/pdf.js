/* Herramientas PDF. PDF-Lib, PDF.js, SheetJS y docx se cargan desde CDN. */
(function () {
  'use strict';

  window.H = window.H || {};
  var H = window.H;

  function pdfLib() {
    if (typeof requireLib === 'function') {
      requireLib('PDF-Lib', window.PDFLib);
    } else if (!window.PDFLib) {
      throw new Error('No se cargó la librería PDF-Lib.');
    }
  }

  function ensureFiles(fs, minCount, msg) {
    var list = Array.isArray(fs) ? fs : Array.prototype.slice.call(fs || []);
    if (list.length < (minCount || 1)) {
      throw new Error(msg || 'Selecciona al menos un archivo para continuar.');
    }
    return list;
  }

  function isPdfFile(file) {
    return Boolean(file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '')));
  }

  function reportProgress(opts, pct, msg) {
    if (opts && typeof opts.onProgress === 'function') {
      opts.onProgress(pct, msg);
    }
  }

  function formatPdfPageText(items, pageNum) {
    var cleanItems = (items || []).filter(function (x) {
      return x && typeof x.str === 'string' && x.str.trim() !== '';
    });
    return '--- Página ' + pageNum + ' ---\n' + cleanItems.map(function (x) { return x.str; }).join(' ');
  }

  H['Imagen a PDF'] = async function (fs, opts) {
    pdfLib();
    var files = ensureFiles(fs, 1, 'Selecciona al menos una imagen para crear el PDF.');
    var doc = await PDFLib.PDFDocument.create();

    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      reportProgress(opts, Math.round(((i + 1) / files.length) * 80), 'Procesando imagen ' + (i + 1) + ' de ' + files.length + '...');

      var img;
      if (f.type === 'image/png' || /\.png$/i.test(f.name || '')) {
        var pngBytes = new Uint8Array(await f.arrayBuffer());
        img = await doc.embedPng(pngBytes);
      } else {
        var r = await raster(f, 'image/jpeg', 0.92);
        var jpgBytes = new Uint8Array(await r.blob.arrayBuffer());
        img = await doc.embedJpg(jpgBytes);
      }

      var page = doc.addPage([595.28, 841.89]);
      var scale = Math.min(539 / img.width, 786 / img.height);
      var w = img.width * scale;
      var h = img.height * scale;
      page.drawImage(img, {
        x: (595.28 - w) / 2,
        y: (841.89 - h) / 2,
        width: w,
        height: h
      });
    }

    reportProgress(opts, 95, 'Generando archivo PDF...');
    var pdfBytes = await doc.save();
    var outName = (files.length === 1 ? base(files[0]) : 'imagenes') + '.pdf';
    return [{ b: new Blob([pdfBytes], { type: 'application/pdf' }), n: outName }];
  };

  H['Unir PDF'] = async function (fs, opts) {
    pdfLib();
    var files = ensureFiles(fs, 2, 'Selecciona dos o más archivos PDF.');
    var out = await PDFLib.PDFDocument.create();

    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!isPdfFile(f)) {
        throw new Error('Todos los archivos deben ser PDF. Revisa: ' + (f.name || 'archivo'));
      }
      reportProgress(opts, Math.round(((i + 1) / files.length) * 85), 'Uniendo PDF ' + (i + 1) + ' de ' + files.length + '...');
      var src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      var pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach(function (pg) { out.addPage(pg); });
    }

    var mergedBytes = await out.save();
    return [{ b: new Blob([mergedBytes], { type: 'application/pdf' }), n: 'PDF-unidos.pdf' }];
  };

  H['Dividir PDF'] = async function (fs, opts) {
    pdfLib();
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para dividir.');
    var out = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var f = files[fIdx];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      var src = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      var pageCount = src.getPageCount();

      for (var i = 0; i < pageCount; i++) {
        reportProgress(opts, Math.round(((i + 1) / pageCount) * 90), 'Extrayendo página ' + (i + 1) + ' de ' + pageCount + '...');
        var one = await PDFLib.PDFDocument.create();
        var pages = await one.copyPages(src, [i]);
        one.addPage(pages[0]);
        out.push({
          b: new Blob([await one.save()], { type: 'application/pdf' }),
          n: base(f) + '-pagina-' + (i + 1) + '.pdf'
        });
      }
    }

    return out;
  };

  H['Comprimir PDF'] = async function (fs, opts) {
    pdfLib();
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para optimizar.');
    var out = [];

    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      reportProgress(opts, Math.round(((i + 1) / files.length) * 90), 'Optimizando "' + f.name + '"...');
      var doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
      var bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      out.push({
        b: new Blob([bytes], { type: 'application/pdf' }),
        n: base(f) + '-optimizado.pdf'
      });
    }

    return out;
  };

  H['Extraer texto del PDF'] = async function (fs, opts) {
    requireLib('PDF.js', window.pdfjsLib);
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para extraer texto.');
    var out = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var f = files[fIdx];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      var pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      var txt = [];

      for (var i = 1; i <= pdf.numPages; i++) {
        reportProgress(opts, Math.round((i / pdf.numPages) * 90), 'Leyendo página ' + i + ' de ' + pdf.numPages + '...');
        var page = await pdf.getPage(i);
        var content = await page.getTextContent();
        txt.push(formatPdfPageText(content.items, i));
      }

      out.push({
        b: new Blob([txt.join('\n\n')], { type: 'text/plain;charset=utf-8' }),
        n: base(f) + '.txt'
      });
    }

    return out;
  };

  H['PDF a TXT'] = async function (fs, opts) {
    return H['Extraer texto del PDF'](fs, opts);
  };

  H['Frente y reverso en A4'] = async function (fs, opts) {
    pdfLib();
    var files = ensureFiles(fs, 2, 'Selecciona dos imágenes: primero el frente y luego el reverso.');
    var doc = await PDFLib.PDFDocument.create();
    var page = doc.addPage([595.28, 841.89]);

    for (var i = 0; i < 2; i++) {
      reportProgress(opts, i === 0 ? 40 : 80, 'Colocando ' + (i === 0 ? 'frente' : 'reverso') + ' en hoja A4...');
      var r = await raster(files[i], 'image/jpeg', 0.92);
      var img = await doc.embedJpg(new Uint8Array(await r.blob.arrayBuffer()));
      var scale = Math.min(243 / img.width, 153 / img.height);
      var w = img.width * scale;
      var h = img.height * scale;
      page.drawImage(img, {
        x: (595.28 - w) / 2,
        y: 841.89 - (120 + i * 193) - h,
        width: w,
        height: h
      });
    }

    return [{ b: new Blob([await doc.save()], { type: 'application/pdf' }), n: 'DNI-frente-reverso-A4.pdf' }];
  };

  H['PDF a imágenes'] = async function (fs, opts) {
    requireLib('PDF.js', window.pdfjsLib);
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para convertir a imágenes.');
    var out = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var f = files[fIdx];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      var pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;

      for (var i = 1; i <= pdf.numPages; i++) {
        reportProgress(opts, Math.round((i / pdf.numPages) * 90), 'Renderizando página ' + i + ' de ' + pdf.numPages + '...');
        var page = await pdf.getPage(i);
        var vp = page.getViewport({ scale: 1.5 });
        var c = document.createElement('canvas');
        c.width = vp.width;
        c.height = vp.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        out.push({
          b: await cv(c, 'image/png'),
          n: base(f) + '-pagina-' + i + '.png'
        });
      }
    }

    return out;
  };

  /* Exportaciones desde PDF: texto recuperable, no OCR ni reconstrucción exacta del diseño. */
  H['PDF a Excel'] = async function (fs, opts) {
    requireLib('PDF.js', window.pdfjsLib);
    requireLib('SheetJS', window.XLSX);
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para exportar a Excel.');
    var out = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var f = files[fIdx];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      var pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      var rows = [];

      for (var i = 1; i <= pdf.numPages; i++) {
        reportProgress(opts, Math.round((i / pdf.numPages) * 90), 'Extrayendo filas de página ' + i + '...');
        var page = await pdf.getPage(i);
        var c = await page.getTextContent();
        var items = (c.items || [])
          .filter(function (x) { return x.str && x.str.trim(); })
          .sort(function (a, b) {
            return Math.abs(a.transform[5] - b.transform[5]) < 3
              ? a.transform[4] - b.transform[4]
              : b.transform[5] - a.transform[5];
          });

        var grouped = [];
        items.forEach(function (x) {
          var y = Math.round(x.transform[5] / 4) * 4;
          var found = grouped.find(function (r) { return r.y === y; });
          if (!found) {
            found = { y: y, cells: [] };
            grouped.push(found);
          }
          found.cells.push({ x: x.transform[4], t: x.str.trim() });
        });

        grouped.forEach(function (r) {
          rows.push(['Página ' + i].concat(
            r.cells.sort(function (a, b) { return a.x - b.x; }).map(function (z) { return z.t; })
          ));
        });
      }

      var wb = XLSX.utils.book_new();
      var ws = XLSX.utils.aoa_to_sheet(rows.length ? rows : [['Sin texto recuperable en el PDF']]);
      XLSX.utils.book_append_sheet(wb, ws, 'Texto recuperado');
      out.push({
        b: new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }),
        n: base(f) + '-recuperado.xlsx'
      });
    }

    return out;
  };

  H['PDF a Word'] = async function (fs, opts) {
    requireLib('PDF.js', window.pdfjsLib);
    requireLib('docx', window.docx && window.docx.Document);
    var files = ensureFiles(fs, 1, 'Selecciona al menos un archivo PDF para exportar a Word.');
    var out = [];

    for (var fIdx = 0; fIdx < files.length; fIdx++) {
      var f = files[fIdx];
      if (!isPdfFile(f)) {
        throw new Error('El archivo "' + (f.name || 'seleccionado') + '" no es un PDF válido.');
      }
      var pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      var paras = [];

      for (var i = 1; i <= pdf.numPages; i++) {
        reportProgress(opts, Math.round((i / pdf.numPages) * 90), 'Construyendo sección de página ' + i + '...');
        var page = await pdf.getPage(i);
        var c = await page.getTextContent();
        var pageText = (c.items || []).map(function (x) { return x.str; }).join(' ');
        paras.push(new docx.Paragraph({ text: 'Página ' + i, bold: true }));
        paras.push(new docx.Paragraph(pageText));
      }

      var d = new docx.Document({ sections: [{ children: paras }] });
      var blob = await docx.Packer.toBlob(d);
      out.push({
        b: blob,
        n: base(f) + '-editable.docx'
      });
    }

    return out;
  };
})();
