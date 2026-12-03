/* Datos: categorías, acciones y extensiones conocidas */
var CATS=[
 {id:'pdf',n:'PDF',e:'📄',c:'#d64545',d:'Convierte, une, divide y protege PDF.',a:['Imagen a PDF','PDF a Word','PDF a Excel','PDF a PowerPoint','Unir PDF','Dividir PDF','Comprimir PDF','Poner contraseña','Leer texto (OCR)']},
 {id:'word',n:'Word',e:'📝',c:'#2f6fde',d:'Documentos de texto.',a:['Word a PDF','Word a TXT','Word a HTML']},
 {id:'excel',n:'Excel',e:'📊',c:'#1e9e62',d:'Hojas de cálculo y tablas.',a:['Excel a PDF','Excel a CSV','CSV a Excel']},
 {id:'img',n:'Imágenes',e:'🖼️',c:'#e08a1e',d:'Cambia formato y tamaño de tus fotos.',a:['JPG a PNG','PNG a JPG','WEBP a JPG','HEIC a JPG','Imagen a PDF','Reducir tamaño','Agregar marca de agua','Quitar fondo']},
 {id:'dni',n:'DNI',e:'🪪',c:'#7a4fd6',d:'Prepara tu DNI para imprimir o enviar. Todo queda en tu equipo.',a:['Escanear con cámara','Frente y reverso en A4','Agregar marca de agua','Recortar y enderezar']},
 {id:'otros',n:'Otros',e:'📦',c:'#5b6b7a',d:'Audio, video y archivos comprimidos.',a:['Audio a MP3','Video a MP4','Crear ZIP','Abrir RAR / 7Z']}
];

var EXT={pdf:'pdf',doc:'word',docx:'word',txt:'word',xls:'excel',xlsx:'excel',csv:'excel',jpg:'img',jpeg:'img',png:'img',webp:'img',heic:'img',bmp:'img',gif:'img',zip:'otros',rar:'otros','7z':'otros',mp3:'otros',mp4:'otros'};
