/* LEOOSTORE client-side image optimization. Original files are never deleted. */
(()=>{"use strict";
 const LIMIT=1000*1024,QUALITY=.82;
 async function optimize(file){
  if(!(file instanceof Blob)||file.size<=LIMIT||!["image/jpeg","image/png"].includes(file.type))return null;
  if(typeof createImageBitmap!=="function")return null;
  let bitmap;
  try{
   bitmap=await createImageBitmap(file);
   const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;
   const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return null;
   ctx.drawImage(bitmap,0,0);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",QUALITY));
   if(!blob||blob.size>=file.size)return null;
   const base=(file.name||"image").replace(/\.[^.]+$/,"")||"image";
   return new File([blob],base+".webp",{type:"image/webp",lastModified:Date.now()});
  }catch(_){return null;}finally{if(bitmap)bitmap.close();}
 }
 window.LEOImageOptimizer=Object.freeze({thresholdBytes:LIMIT,optimize});
})();