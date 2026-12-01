/* Utilidades compartidas */
var H = window.H || {};
window.H = H;

function dl(blob, name) {
  var finalName = name || 'descarga';
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = finalName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1500);

  // Activa los botones de Compartir / WhatsApp / Gmail al generar o descargar un archivo
  if (typeof window.fcPrepararCompartir === 'function' && blob) {
    try {
      window.fcPrepararCompartir(blob, finalName, blob.type || 'application/octet-stream');
    } catch (e) {
      console.warn('No se pudo preparar la barra de compartir:', e);
    }
  }
}

function base(f) {
  return (f.name || 'archivo').replace(/\.[^.]+$/, '');
}

function cv(canvas, type, q) {
  return new Promise(function (resolve, reject) {
    canvas.toBlob(function (b) {
      b ? resolve(b) : reject(new Error('No se pudo generar la imagen.'));
    }, type, q);
  });
}

async function raster(file, type, quality, max, watermark) {
  var bmp;
  try {
    bmp = await createImageBitmap(file);
  } catch (e) {
    throw new Error('No se pudo abrir la imagen ' + file.name + '. Formato no compatible con este navegador.');
  }
  var scale = max && Math.max(bmp.width, bmp.height) > max ? max / Math.max(bmp.width, bmp.height) : 1;
  var c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * scale));
  c.height = Math.max(1, Math.round(bmp.height * scale));
  var ctx = c.getContext('2d');
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  if (watermark) {
    var size = Math.max(18, c.width / 18);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#111';
    ctx.font = 'bold ' + size + 'px sans-serif';
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(-Math.PI / 5);
    ctx.textAlign = 'center';
    for (var y = -c.height; y < c.height; y += size * 3) {
      for (var x = -c.width; x < c.width; x += Math.max(180, ctx.measureText(watermark).width + 80)) {
        ctx.fillText(watermark, x, y);
      }
    }
    ctx.restore();
  }
  bmp.close && bmp.close();
  return { blob: await cv(c, type, quality || 0.92), w: c.width, h: c.height };
}

function requireLib(name, ok) {
  if (!ok) throw new Error('No se cargó ' + name + '. Comprueba tu conexión a Internet y recarga la página.');
}

/* Vista de impresión para archivos generados */
function printBlob(blob, name) {
  if (!blob) throw new Error('No hay un archivo para imprimir.');
  var url = URL.createObjectURL(blob);
  var w = window.open('', '_blank');
  if (!w) {
    URL.revokeObjectURL(url);
    throw new Error('El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes.');
  }
  var type = (blob.type || '').toLowerCase();
  var title = String(name || 'Documento').replace(/[<>]/g, '');
  var body = '';
  if (type.indexOf('image/') === 0) {
    body = '<img src="' + url + '" alt="' + title + '">';
  } else if (type === 'application/pdf' || /\.pdf$/i.test(title)) {
    body = '<iframe src="' + url + '" title="' + title + '"></iframe>';
  } else if (type.indexOf('text/') === 0 || /json|csv|xml/.test(type)) {
    blob.text().then(function (text) {
      var safe = text.replace(/[&<>]/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch];
      });
      w.document.body.innerHTML = '<pre>' + safe + '</pre>';
      w.document.title = title;
      w.focus();
      setTimeout(function () { w.print(); }, 350);
    });
    w.document.write('<!doctype html><html><head><title>' + title + '</title><style>body{font:12pt Arial;padding:20mm}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style></head><body>Preparando impresión…</body></html>');
    w.document.close();
    return;
  } else {
    w.close();
    URL.revokeObjectURL(url);
    throw new Error('Este tipo de archivo no tiene vista de impresión. Convierte primero a PDF.');
  }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + title + '</title><style>@page{margin:10mm}html,body{margin:0;width:100%;height:100%;font-family:Arial}img{display:block;max-width:100%;max-height:96vh;margin:auto;object-fit:contain}iframe{border:0;width:100%;height:100vh}</style></head><body>' + body + '</body></html>');
  w.document.close();
  w.focus();
  if (type.indexOf('image/') === 0) {
    var img = w.document.querySelector('img');
    img.onload = function () { setTimeout(function () { w.print(); }, 300); };
  } else {
    setTimeout(function () { w.print(); }, 900);
  }
}
