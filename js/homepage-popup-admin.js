(() => {
  const db = window.LEOAdminAuth && window.LEOAdminAuth.db;
  const ADMIN_UID = "3939553f-ef8d-4295-8f2f-39c86ce9ed20";
  const $ = id => document.getElementById(id);
  const say = message => { const el = $("popupAdminStatus") || $("status"); if (el) el.textContent = message; };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ratios = ["16:9", "1:1", "3:4"];
  let config = null;
  let loaded = false;
  function defaults() { return {enabled:false,text_mode:"per_slide",shared_title:"",shared_description:"",dismiss_once_per_session:true,slides:[]}; }
  function normalise(raw) {
    const value = raw && typeof raw === "object" ? raw : {};
    const slides = Array.isArray(value.slides) ? value.slides : [];
    return {enabled:value.enabled===true,text_mode:value.text_mode==="shared"?"shared":"per_slide",shared_title:String(value.shared_title||""),shared_description:String(value.shared_description||""),dismiss_once_per_session:value.dismiss_once_per_session!==false,slides:slides.slice(0,10).map((slide,i)=>({id:String(slide.id||("slide-"+(i+1)+"-"+Date.now())),image_url:String(slide.image_url||""),aspect_ratio:ratios.includes(slide.aspect_ratio)?slide.aspect_ratio:"16:9",title:String(slide.title||""),description:String(slide.description||"")}))};
  }
  function renderSlides() {
    const wrap=$("popupSlides"); if(!wrap)return;
    if(!config.slides.length){wrap.innerHTML='<div class="popup-empty">Belum ada slide. Tambahkan slide pertama untuk mulai membuat popup.</div>';return;}
    wrap.innerHTML=config.slides.map((slide,index)=>{
      const ratioOptions=ratios.map(r=>'<option value="'+r+'"'+(slide.aspect_ratio===r?" selected":"")+'>'+r+'</option>').join("");
      const textFields=config.text_mode==="per_slide"?'<div class="field"><label>Judul slide</label><input data-popup-field="title" data-popup-index="'+index+'" value="'+esc(slide.title)+'" maxlength="90" placeholder="Contoh: Promo Spesial"></div><div class="field"><label>Deskripsi slide</label><textarea data-popup-field="description" data-popup-index="'+index+'" rows="3" maxlength="260" placeholder="Informasi singkat promo…">'+esc(slide.description)+'</textarea></div>':'<p class="muted popup-shared-note">Slide ini menggunakan judul dan deskripsi bersama yang diatur di atas.</p>';
      return '<article class="popup-slide-card" data-popup-slide="'+index+'"><div class="popup-slide-heading"><b>Slide '+(index+1)+'</b><div class="popup-slide-actions"><button type="button" class="secondary" data-popup-move="-1" data-popup-index="'+index+'"'+(index===0?" disabled":"")+' aria-label="Geser slide ke atas">↑</button><button type="button" class="secondary" data-popup-move="1" data-popup-index="'+index+'"'+(index===config.slides.length-1?" disabled":"")+' aria-label="Geser slide ke bawah">↓</button><button type="button" class="danger" data-popup-remove data-popup-index="'+index+'">Hapus</button></div></div><div class="popup-slide-grid"><div class="field"><label>Rasio gambar</label><select data-popup-field="aspect_ratio" data-popup-index="'+index+'">'+ratioOptions+'</select><label style="margin-top:12px">Gambar slide</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-popup-file="'+index+'"><button type="button" class="secondary" data-popup-upload data-popup-index="'+index+'" style="margin-top:8px">Upload gambar</button><small class="muted">JPG, PNG, WebP, atau GIF. Maksimal 10 MB; rasio file harus sesuai pilihan.</small></div><div class="popup-slide-image">'+(slide.image_url?'<img src="'+esc(slide.image_url)+'" alt="Preview slide '+(index+1)+'">':'<span>Preview gambar '+(index+1)+'</span>')+'</div></div>'+textFields+'</article>';
    }).join("");
  }
  function renderPreview() {
    const wrap=$("popupAdminPreview");if(!wrap||!config)return;
    const slide=config.slides[0];
    if(!slide||!slide.image_url){wrap.innerHTML='<div class="popup-empty">Preview akan tampil setelah gambar slide pertama diunggah.</div>';return;}
    const title=config.text_mode==="shared"?config.shared_title:slide.title;
    const description=config.text_mode==="shared"?config.shared_description:slide.description;
    wrap.innerHTML='<div class="popup-preview-card"><img src="'+esc(slide.image_url)+'" alt="Preview popup">'+((title||description)?'<div class="popup-preview-copy">'+(title?'<strong>'+esc(title)+'</strong>':"")+(description?'<p>'+esc(description)+'</p>':"")+'</div>':"")+'<small>Preview slide pertama · '+esc(slide.aspect_ratio)+'</small></div>';
  }
  function syncFields() {
    $("popupEnabled").value=String(config.enabled);$("popupTextMode").value=config.text_mode;$("popupSharedTitle").value=config.shared_title;$("popupSharedDescription").value=config.shared_description;$("popupDismissSession").checked=config.dismiss_once_per_session;$("popupSharedFields").classList.toggle("hidden",config.text_mode!=="shared");renderSlides();renderPreview();
  }
  async function load() {
    if(!db){say("Koneksi Supabase admin belum tersedia.");return;}
    say("Memuat pengaturan popup…");
    const {data,error}=await db.from("store_homepage_settings").select("popup_config").eq("id",1).maybeSingle();
    if(error||!data){say("Gagal memuat popup: "+(error?error.message:"baris pengaturan homepage tidak ditemukan."));return;}
    config=normalise(data.popup_config||defaults());loaded=true;syncFields();say("Pengaturan popup berhasil dimuat.");
  }
  async function uploadSlide(index) {
    const input=document.querySelector('[data-popup-file="'+index+'"]'),file=input&&input.files&&input.files[0];
    if(!file){say("Pilih gambar untuk slide "+(index+1)+" terlebih dahulu.");return;}
    if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){say("Gunakan JPG, PNG, WebP, atau GIF.");return;}
    if(file.size>10*1024*1024){say("Ukuran gambar popup maksimal 10 MB.");return;}
    const dimensions=await new Promise(resolve=>{const objectUrl=URL.createObjectURL(file),image=new Image();image.onload=()=>{URL.revokeObjectURL(objectUrl);resolve({width:image.naturalWidth,height:image.naturalHeight});};image.onerror=()=>{URL.revokeObjectURL(objectUrl);resolve(null);};image.src=objectUrl;});
    if(!dimensions||!dimensions.width||!dimensions.height){say("Gambar tidak bisa dibaca. Coba file lain.");return;}
    const ratioParts=config.slides[index].aspect_ratio.split(":").map(Number),expected=ratioParts[0]/ratioParts[1],actual=dimensions.width/dimensions.height;
    if(Math.abs(actual/expected-1)>0.05){say("Rasio gambar tidak cocok. Pilih rasio "+config.slides[index].aspect_ratio+" atau ubah pilihan rasio slide.");return;}
    const ext=(file.name.split(".").pop()||"webp").toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",stamp=Date.now(),path="homepage-popup/"+stamp+"-"+index+"."+ext;
    say("Mengunggah gambar slide "+(index+1)+"…");
    const uploaded=await db.storage.from("leo-store-images").upload(path,file,{upsert:false,contentType:file.type});
    if(uploaded.error){say("Upload gagal: "+uploaded.error.message);return;}
    const url=db.storage.from("leo-store-images").getPublicUrl(path).data.publicUrl,key="homepage-popup-"+stamp+"-"+index;
    const saved=await db.from("store_images").upsert({image_key:key,image_url:url,updated_at:new Date().toISOString()},{onConflict:"image_key"});
    if(saved.error){say("Gambar terunggah, tetapi gagal dicatat di perpustakaan: "+saved.error.message);return;}
    config.slides[index].image_url=url;renderSlides();renderPreview();say("Gambar slide "+(index+1)+" berhasil diunggah.");
  }
  async function save() {
    if(!loaded||!config){say("Pengaturan popup belum selesai dimuat.");return;}
    config.enabled=$("popupEnabled").value==="true";config.text_mode=$("popupTextMode").value==="shared"?"shared":"per_slide";config.shared_title=$("popupSharedTitle").value.trim();config.shared_description=$("popupSharedDescription").value.trim();config.dismiss_once_per_session=$("popupDismissSession").checked;
    if(config.enabled&&!config.slides.length){say("Tambahkan minimal satu slide sebelum mengaktifkan popup.");return;}
    if(config.enabled&&config.slides.some(slide=>!slide.image_url)){say("Setiap slide aktif wajib memiliki gambar. Upload gambar yang masih kosong.");return;}
    if(config.slides.length>10){say("Maksimal 10 slide dalam satu popup.");return;}
    $("saveHomepagePopup").disabled=true;say("Menyimpan popup homepage…");
    const {data,error}=await db.from("store_homepage_settings").update({popup_config:{...config,updated_at:new Date().toISOString()},updated_at:new Date().toISOString()}).eq("id",1).select("popup_config").single();
    $("saveHomepagePopup").disabled=false;
    if(error){say("Gagal menyimpan popup: "+error.message);return;}
    config=normalise(data.popup_config);syncFields();say("Popup homepage berhasil disimpan. Perubahan tampil setelah homepage dimuat ulang.");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const add=$("addPopupSlide"),slides=$("popupSlides");if(!add||!slides)return;
    $("popupEnabled").addEventListener("change",e=>{if(config)config.enabled=e.target.value==="true";});
    $("popupTextMode").addEventListener("change",e=>{if(!config)return;config.text_mode=e.target.value==="shared"?"shared":"per_slide";syncFields();});
    $("popupSharedTitle").addEventListener("input",e=>{if(config)config.shared_title=e.target.value;renderPreview();});
    $("popupSharedDescription").addEventListener("input",e=>{if(config)config.shared_description=e.target.value;renderPreview();});
    $("popupDismissSession").addEventListener("change",e=>{if(config)config.dismiss_once_per_session=e.target.checked;});
    add.addEventListener("click",()=>{if(!config)return;if(config.slides.length>=10){say("Maksimal 10 slide.");return;}config.slides.push({id:"slide-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),image_url:"",aspect_ratio:"16:9",title:"",description:""});renderSlides();say("Slide baru ditambahkan. Pilih gambar untuk slide tersebut.");});
    $("saveHomepagePopup").addEventListener("click",save);
    slides.addEventListener("input",e=>{const index=Number(e.target.dataset.popupIndex),field=e.target.dataset.popupField;if(!config||!field||!config.slides[index])return;config.slides[index][field]=e.target.value;if(field==="title"||field==="description")renderPreview();});
    slides.addEventListener("change",e=>{const index=Number(e.target.dataset.popupIndex),field=e.target.dataset.popupField;if(config&&field&&config.slides[index]){config.slides[index][field]=e.target.value;renderPreview();}});
    slides.addEventListener("click",async e=>{
      const remove=e.target.closest("[data-popup-remove]"),move=e.target.closest("[data-popup-move]"),upload=e.target.closest("[data-popup-upload]");
      if(remove){config.slides.splice(Number(remove.dataset.popupIndex),1);renderSlides();renderPreview();return;}
      if(move){const i=Number(move.dataset.popupIndex),to=i+Number(move.dataset.popupMove);if(to<0||to>=config.slides.length)return;[config.slides[i],config.slides[to]]=[config.slides[to],config.slides[i]];renderSlides();renderPreview();return;}
      if(upload)await uploadSlide(Number(upload.dataset.popupIndex));
    });
    window.LEOAdminAuth.ready.then(session=>{if(session&&session.user&&session.user.id===ADMIN_UID)load();else say("Login dengan akun admin LEOOSTORE untuk mengelola popup.");}).catch(error=>say("Gagal memeriksa sesi admin: "+(error.message||String(error))));
  });
})();