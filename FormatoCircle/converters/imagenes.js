/* Conversión de imágenes */
function imageConv(type,ext,quality,max,suffix){return async function(fs){var out=[];for(var f of fs){var r=await raster(f,type,quality,max);out.push({b:r.blob,n:base(f)+(suffix||'')+'.'+ext})}return out}}
H['JPG a PNG']=imageConv('image/png','png',1);H['PNG a JPG']=imageConv('image/jpeg','jpg',.92);H['WEBP a JPG']=imageConv('image/jpeg','jpg',.92);H['BMP a JPG']=imageConv('image/jpeg','jpg',.92);H['Reducir tamaño']=imageConv('image/jpeg','jpg',.65,1600,'-comprimido');
H['Agregar marca de agua']=async function(fs){var text=prompt('Escribe el texto de la marca de agua:','COPIA');if(!text)throw new Error('Operación cancelada.');var out=[];for(var f of fs){var r=await raster(f,'image/jpeg',.9,0,text);out.push({b:r.blob,n:base(f)+'-marca.jpg'})}return out};
