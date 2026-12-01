/* Interfaz principal: rueda, acciones, archivos, tema e instalación */
var cur = null, files = [], recents = [];
var $ = function (id) { return document.getElementById(id); };

function arc(i) {
  var a0 = (-90 + i * 60 + 1.5) * Math.PI / 180,
      a1 = (-90 + (i + 1) * 60 - 1.5) * Math.PI / 180,
      R = 176, r = 88, cx = 180, cy = 180,
      p = function (rad, a) { return (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1); };
  return 'M' + p(R, a0) + ' A' + R + ' ' + R + ' 0 0 1 ' + p(R, a1) + ' L' + p(r, a1) + ' A' + r + ' ' + r + ' 0 0 0 ' + p(r, a0) + 'Z';
}

function build() {
  var ring = $('ring');
  if (!ring || !Array.isArray(CATS)) return;

  var h = '';
  CATS.forEach(function (c, i) {
    var m = (-90 + i * 60 + 30) * Math.PI / 180,
        x = 180 + 132 * Math.cos(m),
        y = 180 + 132 * Math.sin(m);
    h += '<g class="sec" id="s-' + c.id + '" tabindex="0" role="button" aria-pressed="false" aria-label="' + c.n + '" data-i="' + i + '">' +
      '<path d="' + arc(i) + '" fill="' + c.c + '"/>' +
      '<text class="em" x="' + x.toFixed(1) + '" y="' + (y - 2).toFixed(1) + '">' + c.e + '</text>' +
      '<text x="' + x.toFixed(1) + '" y="' + (y + 16).toFixed(1) + '">' + c.n + '</text>' +
      '</g>';
  });
  ring.innerHTML = h;

  ring.querySelectorAll('.sec').forEach(function (g) {
    var go = function () {
      var cat = CATS[+g.dataset.i];
      if (cat) pick(cat.id);
    };
    g.addEventListener('click', go);
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });
}

function closeActions() {
  cur = null;
  if ($('acts')) {
    $('acts').hidden = true;
    $('acts').innerHTML = '';
  }
  if ($('shareBar')) $('shareBar').hidden = true;
  document.querySelectorAll('.sec').forEach(function (g) {
    g.classList.remove('on');
    g.setAttribute('aria-pressed', 'false');
  });
  if ($('pt')) $('pt').textContent = 'Elige una categoría';
  if ($('pd')) $('pd').textContent = 'Toca un sector del círculo o suelta un archivo para ver las herramientas.';
  if ($('st')) {
    $('st').className = 'status';
    $('st').textContent = '';
  }
}

function pick(id, forceOpen) {
  if (!Array.isArray(CATS)) return;
  var next = CATS.find(function (c) { return c.id === id; });
  if (!next) return;
  if (cur && cur.id === id && !forceOpen) {
    closeActions();
    return;
  }
  cur = next;

  document.querySelectorAll('.sec').forEach(function (g) {
    var active = g.id === 's-' + id;
    g.classList.toggle('on', active);
    g.setAttribute('aria-pressed', String(active));
  });

  if ($('pt')) $('pt').textContent = cur.n;
  if ($('pd')) $('pd').textContent = cur.d;

  var acts = $('acts');
  if (acts) {
    var handlers = typeof H === 'object' && H ? H : {};
    acts.innerHTML = cur.a.map(function (name, i) {
      var ready = !!handlers[name];
      return '<button type="button" class="act' + (ready ? '' : ' soon') + '" style="background:' + cur.c + '" data-i="' + i + '" title="' + (ready ? 'Disponible' : 'No disponible en esta versión') + '">' + name + '</button>';
    }).join('');
    acts.hidden = false;
    acts.querySelectorAll('.act').forEach(function (b) {
      b.addEventListener('click', function () {
        run(cur.a[+b.dataset.i]);
      });
    });
  }
}

function setFiles(list) {
  files = Array.from(list || []);
  if (!files.length) return;
  var f = files[0],
      parts = f.name.split('.'),
      ext = parts.length > 1 ? parts.pop().toLowerCase() : '',
      extMap = typeof EXT === 'object' && EXT ? EXT : {},
      id = extMap[ext];

  if ($('dropT')) {
    $('dropT').textContent = files.length > 1
      ? files.length + ' archivos'
      : (f.name.length > 22 ? f.name.slice(0, 19) + '…' : f.name);
  }
  if ($('dropS')) $('dropS').textContent = 'Listo para convertir';

  if (id) {
    pick(id, true);
    if ($('pd')) $('pd').textContent = 'Archivo detectado: .' + ext + '. Selecciona una herramienta.';
  } else {
    if ($('pt')) $('pt').textContent = 'Archivo seleccionado';
    if ($('pd')) {
      $('pd').textContent = ext
        ? 'No hay una categoría automática para .' + ext + '. Prueba el Convertidor universal.'
        : 'Archivo sin extensión detectada. Prueba el Convertidor universal.';
    }
  }
}

function addRecent(name) {
  recents.unshift({ t: name, c: cur ? cur.c : '#5b6b7a' });
  recents = recents.slice(0, 6);
  var r = $('rec');
  if (!r) return;
  r.hidden = false;
  r.innerHTML = '<span>Recientes:</span>' + recents.map(function (x) {
    return '<span class="chip" title="' + x.t + '" style="background:' + x.c + '">' + x.t.slice(0, 3) + '</span>';
  }).join('');
}

async function run(name) {
  var handlers = typeof H === 'object' && H ? H : {};
  if (!handlers[name]) {
    var st = $('st');
    if (st) {
      st.className = 'status show';
      st.textContent = 'Esta herramienta todavía no está disponible.';
    }
    return;
  }
  if (window.openConverter) {
    window.openConverter(name, files);
    addRecent(name);
  } else if (!files.length && $('file')) {
    $('file').click();
  }
}

var drop = $('drop');
var fileInput = $('file');
if (drop && fileInput) {
  drop.addEventListener('click', function () { fileInput.click(); });
  drop.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  ['dragenter', 'dragover'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) {
      e.preventDefault();
      drop.classList.add('over');
    });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    drop.addEventListener(ev, function (e) {
      e.preventDefault();
      drop.classList.remove('over');
    });
  });
  drop.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files) setFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', function (e) {
    setFiles(e.target.files);
    e.target.value = '';
  });
}

var themeBtn = $('theme');
if (themeBtn) {
  themeBtn.addEventListener('click', function () {
    var root = document.documentElement,
        dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    localStorage.setItem('fc-theme', root.dataset.theme);
  });
}
var savedTheme = localStorage.getItem('fc-theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;

var deferredPrompt = null;
var installBtn = $('install');
var pcLink = $('pcInstallerLink');
var apkLink = $('apkLink');

async function triggerAppInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  var choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  if (installBtn) installBtn.hidden = true;
  if (pcLink && choice && choice.outcome === 'accepted') {
    pcLink.textContent = 'App instalada en PC';
  }
  return true;
}

window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  deferredPrompt = e;
  if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
  installBtn.addEventListener('click', triggerAppInstall);
}

if (pcLink) {
  pcLink.addEventListener('click', async function (e) {
    var href = pcLink.getAttribute('href') || '';
    if (href === '#' || href === '') {
      e.preventDefault();
      var installed = await triggerAppInstall();
      if (!installed && $('st')) {
        $('st').className = 'status show';
        $('st').textContent = 'Usa el botón "Instalar app" o el ícono de instalar en la barra del navegador para agregar FormatoCircle en tu PC.';
      }
    }
  });
}

if (apkLink) {
  apkLink.addEventListener('click', function (e) {
    var href = apkLink.getAttribute('href') || '';
    if (href === '#' || href === '') {
      e.preventDefault();
      if ($('st')) {
        $('st').className = 'status show';
        $('st').textContent = 'En Android, abre formatocircle.vercel.app en Chrome y toca "Instalar aplicación" desde el menú (⋮) mientras publicas el .apk.';
      }
    }
  });
}

if ($('universalBtn') && window.openUniversal) {
  $('universalBtn').addEventListener('click', window.openUniversal);
}
if ($('closeUniversal') && $('universal')) {
  $('closeUniversal').addEventListener('click', function () { $('universal').hidden = true; });
}
