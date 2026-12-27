(()=>{"use strict";
 const API="https://spring-surf-a6a7.leovbriansyh791.workers.dev";
 const R2_HOST="assets.leoostore.id";
 async function post(path,token,body,contentType){
  const response=await fetch(API+path,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":contentType},body,cache:"no-store"});
  const data=await response.json().catch(()=>({}));
  return {response,data};
 }
 async function upload(file,folder,token){
  if(!token)throw new Error("Sesi admin tidak ditemukan. Login kembali.");
  const result=await post("/api/admin/assets/upload?folder="+encodeURIComponent(folder),token,file,file.type);
  if(result.response.status===503&&result.data.code==="ASSET_STORAGE_NOT_CONFIGURED")return {notConfigured:true};
  if(!result.response.ok||!result.data.ok)throw new Error(result.data.error||("Upload R2 gagal (HTTP "+result.response.status+")."));
  return {url:result.data.url,key:result.data.key};
 }
 function isR2Url(value){try{return new URL(value).hostname.toLowerCase()===R2_HOST;}catch(_){return false;}}
 function keyFromUrl(value){
  try{
   const url=new URL(value);
   if(url.hostname.toLowerCase()!==R2_HOST)return "";
   const key=decodeURIComponent(url.pathname.slice(1)),parts=key.split("/"),name=parts[2]||"";
   const safe=parts.length===3&&parts[0]==="assets"&&["library","product-icons","currency-icons","game-icons","game-banners","banners"].includes(parts[1])&&/^[A-Za-z0-9._-]+$/.test(name)&&[".jpg",".png",".webp",".gif"].some(ext=>name.toLowerCase().endsWith(ext))&&!key.includes("..");
   return safe?key:"";
  }catch(_){return "";}
 }
 async function remove(key,token){
  if(!token)throw new Error("Sesi admin tidak ditemukan. Login kembali.");
  const result=await post("/api/admin/assets/delete",token,JSON.stringify({key}),"application/json");
  if(!result.response.ok||!result.data.ok)throw new Error(result.data.error||("Penghapusan R2 gagal (HTTP "+result.response.status+")."));
  return true;
 }
 window.LEOR2Assets={upload,isR2Url,keyFromUrl,remove};
})();