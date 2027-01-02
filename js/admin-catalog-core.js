
(() => {
window.addEventListener("error",event=>{
 const status=document.getElementById("status")||document.getElementById("bulkProductStatus");
 if(status)status.textContent="JavaScript error: "+(event.message||"Terjadi kesalahan saat memuat admin katalog.")+". Muat ulang halaman; jika berulang, kirim pesan ini.";
});
window.addEventListener("unhandledrejection",event=>{
 const status=document.getElementById("status")||document.getElementById("bulkProductStatus");
 const reason=event.reason;
 if(status)status.textContent="Proses admin gagal: "+(reason?.message||String(reason||"Promise ditolak"))+".";
});
const API="https://spring-surf-a6a7.leovbriansyh791.workers.dev";
const URL="https://tvdbrqskvuukxvqaqjom.supabase.co", KEY="sb_publishable_2f-IadmcnaYzoCb_8Iko0w_pFp9u8eF", ADMIN_UID="3939553f-ef8d-4295-8f2f-39c86ce9ed20";
const catalogTabs=["products","games","add-game","homepage","popup","promos","images","image-studio","discounts","product-info","reviews"];
const catalogMenu=document.getElementById("adminMenu");
if(catalogMenu&&!catalogMenu.dataset.catalogNavigationBound){catalogMenu.addEventListener("click",event=>{
 const button=event.target.closest("button[data-tab]");
 if(!button||!catalogMenu.contains(button))return;
 const tab=button.dataset.tab;
 if(!catalogTabs.includes(tab))return;
 const panel=document.getElementById("tab-"+tab);
 if(!panel){const status=document.getElementById("status");if(status)status.textContent="Panel "+tab+" tidak ditemukan.";return;}
 document.querySelectorAll("#adminMenu [data-tab]").forEach(item=>item.classList.toggle("active",item===button));
 catalogTabs.forEach(name=>{const section=document.getElementById("tab-"+name);if(section)section.classList.toggle("hidden",name!==tab);});
 if(tab==="reviews"&&typeof loadAdminReviews==="function")loadAdminReviews();
 if(tab==="discounts"&&typeof renderDiscounts==="function")renderDiscounts();
 if(tab==="product-info"&&typeof renderProductInfo==="function")renderProductInfo();
});catalogMenu.dataset.catalogNavigationBound="1";}
if(!window.LEOAdminAuth?.db){const status=document.getElementById("status");if(status)status.textContent="Autentikasi belum siap. Periksa pemuatan Supabase SDK / admin-auth.js. Navigasi menu tetap aktif.";console.error("[LEOOSTORE admin] LEOAdminAuth.db tidak tersedia; katalog dihentikan.");return;}
const db=window.LEOAdminAuth.db, $=id=>document.getElementById(id); let games=[],products=[],promos=[],images=[],homepageSettings=null,editingPromoId=null,imageScales=[];
 document.querySelectorAll("#adminMenu [data-tab]").forEach(item=>item.classList.toggle("active",item===button));
 catalogTabs.forEach(name=>{const section=$("tab-"+name);if(section)section.classList.toggle("hidden",name!==tab);});
 if(tab==="reviews")loadAdminReviews();
 if(tab==="discounts")renderDiscounts();
 if(tab==="product-info")renderProductInfo();
});

const say=m=>$("status").textContent=m; const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const price=n=>"Rp"+Number(n||0).toLocaleString("id-ID");
let activeAdminId=null;function auth(user){const ok=!!user&&user.id===ADMIN_UID;const loginPanel=$("loginPanel"),app=$("app"),signout=$("signout"),authStatus=$("authStatus");if(loginPanel)loginPanel.classList.toggle("hidden",ok);if(app)app.classList.toggle("hidden",!ok);if(signout)signout.classList.toggle("hidden",!ok);if(!ok){activeAdminId=null;if(user){if(authStatus)authStatus.textContent="Akun ini bukan UID admin yang diizinkan.";db.auth.signOut();}return;}if(activeAdminId!==user.id){activeAdminId=user.id;loadAll().catch(error=>{console.error("[LEOOSTORE admin] Inisialisasi katalog gagal",error);say("Gagal menginisialisasi katalog: "+(error?.message||String(error)));});}}
// Handle a successful login that happens after the initial session check has completed.
window.addEventListener("leo-admin-ready",event=>{const session=event.detail?.session;if(session)auth(session.user);});
async function loadAll(){
 say("Memuat katalog dari Supabase…");
 const failures=[];
 const readTable=async(name,request)=>{
  try{
   const result=await request();
   if(result.error){
    const error=result.error;
    failures.push(name+": "+(error.message||"Query gagal")+(error.code?" [kode "+error.code+"]":"")+(error.details?" — "+error.details:"")+(error.hint?" — Petunjuk: "+error.hint:""));
    console.error("[LEOOSTORE admin] Supabase "+name,error);
    return [];
   }
   return result.data||[];
  }catch(error){
   failures.push(name+": "+(error?.message||String(error)));
   console.error("[LEOOSTORE admin] Supabase "+name,error);
   return [];
  }
 };
 const [nextGames,nextProducts,nextPromos,nextImages,nextScales]=await Promise.all([
  readTable("store_games",()=>db.from("store_games").select("*")),
  readTable("store_products",()=>db.from("store_products").select("*")),
  readTable("store_promos",()=>db.from("store_promos").select("*")),
  readTable("store_images",()=>db.from("store_images").select("*")),
  readTable("store_image_scales",()=>db.from("store_image_scales").select("*"))
 ]);
 games=nextGames;products=nextProducts;promos=nextPromos;images=nextImages;imageScales=nextScales;
 try{
  const hs=await db.from("store_homepage_settings").select("*").eq("id",1).maybeSingle();
  homepageSettings=hs.error?null:hs.data;
  window.homepageSettingsReadError=hs.error?{message:hs.error.message,code:hs.error.code,details:hs.error.details,hint:hs.error.hint}:null;
  if(hs.error){failures.push("store_homepage_settings: "+hs.error.message+(hs.error.code?" [kode "+hs.error.code+"]":""));console.error("[LEOOSTORE admin] Supabase store_homepage_settings",hs.error);}
 }catch(error){
  homepageSettings=null;
  window.homepageSettingsReadError={message:error?.message||String(error)};
  failures.push("store_homepage_settings: "+window.homepageSettingsReadError.message);
  console.error("[LEOOSTORE admin] Supabase store_homepage_settings",error);
 }
 $("gameCount").textContent=games.length;$("productCount").textContent=products.length;
 $("pGame").innerHTML=games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 syncProductCategoryOptions();
 $("productGameFilter").innerHTML='<option value="">Semua game</option>'+games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 renderProducts();
 $("infoGameFilter").innerHTML='<option value="">Semua game</option>'+games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 renderProductInfo();
 $("discountGameFilter").innerHTML='<option value="">Semua game</option>'+games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 renderDiscounts();renderCategoryOrderManager();renderRenameCategoryOptions();renderGames();renderPromos();renderImages();renderHomepage();refreshImagePickers();renderImageStudio();
 if(failures.length){
  const message="Diagnostik Supabase — sebagian data gagal dimuat:\\n"+failures.join("\n");
  say(message);
  const status=$("bulkProductStatus");if(status)status.textContent=message;
 }else{
  say("Data katalog dimuat. Game: "+games.length+" · Produk: "+products.length+" · Promo: "+promos.length+" · Gambar: "+images.length+".");
 }
}

function renderProductInfo(){
 const search=$("infoSearch"),filter=$("infoGameFilter"),table=$("infoProductsTable");if(!search||!filter||!table)return;
 const q=search.value.trim().toLowerCase(),game=filter.value;
 const rows=products.filter(p=>{const gn=games.find(g=>g.slug===p.game_slug)?.name||p.game_slug;return(!game||p.game_slug===game)&&(!q||(p.id+" "+p.amount+" "+p.game_slug+" "+gn).toLowerCase().includes(q));});
 table.innerHTML='<table><thead><tr><th><input type="checkbox" data-info-select-visible aria-label="Pilih semua produk yang tampil"></th><th>Produk</th><th>Informasi produk</th><th>Aksi</th></tr></thead><tbody>'+rows.map(p=>'<tr data-info-id="'+esc(p.id)+'"><td><input type="checkbox" data-info-select value="'+esc(p.id)+'" aria-label="Pilih '+esc(p.amount)+'"></td><td><b>'+esc(p.amount)+'</b><br><small class="muted">'+esc(games.find(g=>g.slug===p.game_slug)?.name||p.game_slug)+'</small></td><td><textarea data-info-text rows="3" style="min-width:220px;width:100%" placeholder="Contoh: Pastikan Player ID dan region sudah benar.">'+esc(p.info_text||"")+'</textarea></td><td><button type="button" data-save-info>Simpan</button></td></tr>').join("")+'</tbody></table><p class="muted">Menampilkan '+rows.length+' dari '+products.length+' produk.</p>';
}
function renderDiscounts(){
 const search=$("discountSearch"),filter=$("discountGameFilter"),table=$("discountsTable");
 if(!search||!filter||!table)return;
 const q=search.value.trim().toLowerCase(),game=filter.value;
 const rows=products.filter(p=>{
  const gameName=games.find(g=>g.slug===p.game_slug)?.name||"";
  const haystack=(p.id+" "+p.amount+" "+p.game_slug+" "+gameName).toLowerCase();
  return (!game||p.game_slug===game)&&(!q||haystack.includes(q));
 });
 table.innerHTML='<table><thead><tr><th>Produk</th><th>Harga normal</th><th>Jenis diskon</th><th>Nilai</th><th>Harga promo</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+
 rows.map(p=>{
  const type=p.discount_type==="fixed"?"fixed":"percent",value=Number(p.discount_value||0),active=p.discount_active===true;
  const base=Number(p.price||0),cut=type==="percent"?Math.round(base*Math.min(100,value)/100):Math.min(base,value);
  const final=active?Math.max(0,base-cut):base;
  const gameName=games.find(g=>g.slug===p.game_slug)?.name||p.game_slug;
  return '<tr data-discount-id="'+esc(p.id)+'" data-discount-normal="'+base+'"><td><b>'+esc(p.amount)+'</b><br><small class="muted">'+esc(gameName)+' · '+esc(p.id)+'</small></td><td>'+price(base)+'</td><td><select data-discount-type><option value="percent" '+(type==="percent"?"selected":"")+'>Persentase (%)</option><option value="fixed" '+(type==="fixed"?"selected":"")+'>Potongan (Rp)</option></select></td><td><input data-discount-value type="number" min="0" step="1" value="'+value+'" style="width:110px"></td><td><b data-discount-preview>'+price(final)+'</b></td><td><select data-discount-active><option value="false" '+(!active?"selected":"")+'>Nonaktif</option><option value="true" '+(active?"selected":"")+'>Aktif</option></select></td><td><button type="button" data-save-discount>Simpan</button></td></tr>';
 }).join("")+'</tbody></table><p class="muted">Menampilkan '+rows.length+' dari '+products.length+' produk.</p>';
}
function updateDiscountPreview(row){
 if(!row)return;
 const base=Number(row.dataset.discountNormal||0),type=row.querySelector("[data-discount-type]")?.value||"percent",value=Number(row.querySelector("[data-discount-value]")?.value||0),active=row.querySelector("[data-discount-active]")?.value==="true";
 const cut=type==="percent"?Math.round(base*Math.min(100,Math.max(0,value))/100):Math.min(base,Math.max(0,value));
 const final=active?Math.max(0,base-cut):base;
 const preview=row.querySelector("[data-discount-preview]");if(preview)preview.textContent=price(final);
}

function renderProducts(){const q=$("productSearch").value.toLowerCase();const selectedGame=$("productGameFilter").value;const rows=products.filter(p=>(!selectedGame||p.game_slug===selectedGame)&&(p.id+" "+p.amount+" "+p.game_slug).toLowerCase().includes(q));$("productsTable").innerHTML='<table><thead><tr><th>ID</th><th>Game</th><th>Nominal</th><th>Ikon produk</th><th>Harga Rp</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+rows.map(p=>'<tr data-id="'+esc(p.id)+'"><td>'+esc(p.id)+'</td><td>'+esc(p.game_slug)+'</td><td><input data-field="amount" value="'+esc(p.amount)+'"></td><td>'+(p.icon_url?'<img src="'+esc(p.icon_url)+'" alt="Ikon '+esc(p.amount)+'" style="width:42px;height:42px;object-fit:contain;border-radius:8px;background:#0b1220">':'<span class="muted">Ikon default game</span>')+'<input data-field="icon_url" value="'+esc(p.icon_url||"")+'" placeholder="URL ikon produk" style="width:170px;max-width:170px"><input type="file" data-product-icon-file accept="image/jpeg,image/png,image/webp" style="display:block;max-width:180px;margin-top:6px"><button type="button" data-action="uploadProductIcon" class="secondary" style="margin-top:5px">Upload ikon</button></td><td><input data-field="price" type="number" min="0" value="'+Number(p.price)+'"></td><td><select data-field="is_active"><option value="true" '+(p.is_active?'selected':'')+'>Aktif</option><option value="false" '+(!p.is_active?'selected':'')+'>Nonaktif</option></select></td><td><button data-action="saveProduct">Simpan</button> <button class="secondary" data-action="toggleProduct">'+(p.is_active?'Nonaktifkan':'Aktifkan')+'</button> <button class="danger" data-action="deleteProduct">Hapus</button></td></tr>').join("")+'</tbody></table><p class="muted">Menampilkan '+rows.length+' dari '+products.length+' produk.</p>';}
function gameConfig(g){const m=String(g.description||"").match(/\n?\[\[LEO_CONFIG:(.*?)\]\]$/);let cfg={useId:true,useServer:true,idLabel:"Player ID",idRequired:true,serverMode:null,serverOptions:[],serverRequired:true,categoryOrder:[]};if(m){try{cfg={...cfg,...JSON.parse(m[1])};}catch(_){}}if(!Array.isArray(cfg.categoryOrder))cfg.categoryOrder=[];if(!cfg.serverMode)cfg.serverMode=cfg.useServer===false||["pubg-mobile","free-fire","freefire","valorant","roblox-via-login","roblox-via-username"].includes(String(g.slug).toLowerCase())?"none":"manual";if(!Array.isArray(cfg.serverOptions))cfg.serverOptions=[];return cfg;}function cleanGameDescription(g){return String(g.description||"").replace(/\n?\[\[LEO_CONFIG:.*?\]\]$/,"").trim();}function renderCategoryOrderManager(){
 const select=$("categoryOrderGame"),list=$("categoryOrderList");if(!select||!list)return;
 const previous=select.value;
 select.innerHTML=games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 if(games.some(g=>g.slug===previous))select.value=previous;
 const game=games.find(g=>g.slug===select.value);
 if(!game){list.innerHTML='<p class="muted">Belum ada game.</p>';return;}
 const categories=[...new Set(products.filter(p=>p.game_slug===game.slug).map(p=>String(p.category||"Top Up").trim()).filter(Boolean))];
 const saved=gameConfig(game).categoryOrder.filter(c=>categories.includes(c));
 const ordered=[...saved,...categories.filter(c=>!saved.includes(c))];
 if(!ordered.length){list.innerHTML='<p class="muted">Game ini belum memiliki kategori produk.</p>';return;}
 list.innerHTML='<table style="min-width:0"><thead><tr><th>Kategori</th><th style="width:130px">Posisi</th><th>Produk</th></tr></thead><tbody>'+ordered.map((category,index)=>'<tr><td>'+esc(category)+'</td><td><input data-category-order type="number" min="1" max="'+ordered.length+'" step="1" value="'+(index+1)+'" data-category="'+esc(category)+'" style="width:90px"></td><td>'+products.filter(p=>p.game_slug===game.slug&&String(p.category||"Top Up").trim()===category).length+'</td></tr>').join("")+'</tbody></table>';
}
function renderGames(){$("gamesTable").innerHTML='<table><thead><tr><th>Game</th><th>Cover Game</th><th>Deskripsi</th><th>Player ID</th><th>Server</th><th>Status game</th><th>Aksi</th></tr></thead><tbody>'+games.map(g=>{const c=gameConfig(g),description=cleanGameDescription(g);return '<tr data-game-config="'+esc(g.slug)+'"><td><b>'+esc(g.name)+'</b><br><small>'+esc(g.slug)+'</small></td><td>'+(g.icon_url?'<img class="cover" src="'+esc(g.icon_url)+'" alt="'+esc(g.name)+'">':'—')+'</td><td class="game-description-cell">'+(description?'<span title="'+esc(description)+'">'+esc(description)+'</span>':'<span class="muted">Belum ada deskripsi</span>')+'</td><td><select data-config-id aria-label="Player ID '+esc(g.name)+'"><option value="true" '+(c.useId?'selected':'')+'>Aktif</option><option value="false" '+(!c.useId?'selected':'')+'>Nonaktif</option></select></td><td><select data-config-server aria-label="Server '+esc(g.name)+'"><option value="true" '+(c.useServer?'selected':'')+'>Aktif</option><option value="false" '+(!c.useServer?'selected':'')+'>Nonaktif</option></select></td><td><span class="pill">'+(g.is_active?'Aktif':'Nonaktif')+'</span></td><td><button data-game-config-save="'+esc(g.slug)+'">Simpan kolom</button><br><button data-game-edit="'+esc(g.slug)+'" class="secondary" style="margin-top:6px">Edit data/gambar</button> <button data-game-toggle="'+esc(g.slug)+'" style="margin-top:6px">'+(g.is_active?'Nonaktifkan':'Aktifkan')+'</button> <button class="danger" data-game-delete="'+esc(g.slug)+'" style="margin-top:6px">Hapus</button></td></tr>';}).join("")+'</tbody></table><p class="muted">Atur Player ID dan Server langsung di sini, lalu tekan “Simpan kolom”. Untuk mengubah deskripsi, gambar, atau data lainnya, pilih “Edit data/gambar”.</p>';}function renderPromos(){const now=Date.now();$("promosTable").innerHTML='<p class="muted">Banner Home mengambil promo yang aktif, punya URL gambar dan URL tujuan, serta berada dalam rentang tanggal yang berlaku. Gunakan preview untuk memastikan gambar yang dipilih benar.</p><table><thead><tr><th>Preview banner</th><th>URL tujuan</th><th>Status Home</th><th>Aksi</th></tr></thead><tbody>'+promos.map(p=>{const inDate=(!p.starts_at||new Date(p.starts_at).getTime()<=now)&&(!p.ends_at||new Date(p.ends_at).getTime()>=now);const onHome=!!(p.is_active&&p.image_url&&p.image_url.trim()&&p.target_url&&p.target_url.trim()&&inDate);return '<tr><td>'+(p.image_url?'<img class="promo-preview" src="'+esc(p.image_url)+'" alt="Preview '+esc(p.title)+'" onerror="this.style.opacity=\'0.25\';this.alt=\'Gambar gagal dimuat — periksa URL gambar\'">' : '<div class="status">Belum ada gambar</div>')+'<b>'+esc(p.title||"(tanpa judul)") +'</b><br><small>'+esc(p.description||"") +'</small><br><small>Urutan: '+esc(p.sort_order??0)+' · '+(onHome?'Memenuhi syarat tampil di Home':'Tidak tampil di Home')+'</small><br><small>URL gambar: '+esc(p.image_url||"—")+'</small></td><td><small>'+esc(p.target_url||"—")+'</small></td><td><span class="pill">'+(onHome?'Tampil / terjadwal':p.is_active?'Aktif, periksa gambar/URL/tanggal':'Nonaktif')+'</span></td><td><button type="button" data-promo-edit="'+p.id+'">Edit</button> <button type="button" class="secondary" data-promo-toggle="'+p.id+'">'+(p.is_active?'Nonaktifkan':'Aktifkan')+'</button> <button type="button" class="danger" data-promo-delete="'+p.id+'">Hapus banner</button></td></tr>';}).join("")+'</tbody></table>';}
function renderHomepage(){const notice=$("homepageSetupNotice");if(!homepageSettings){const e=window.homepageSettingsReadError;notice.textContent=e?"Gagal membaca pengaturan beranda dari Supabase ("+(e.code||"tanpa kode")+"): "+e.message+(e.details?" — "+e.details:"")+(e.hint?" — Petunjuk: "+e.hint:"")+". Tabel sudah terdeteksi di admin, jadi jangan jalankan migration ulang dulu.":"Supabase tidak mengembalikan baris pengaturan beranda id=1. Pastikan baris itu ada di public.store_homepage_settings.";["homeTrendingEnabled","homeTrendingTitle","homeTrendingLimit","homeAllEnabled","homeAllTitle","homeAllLimit","homeShowAllButton","saveTrending","saveAllGames"].forEach(id=>$(id).disabled=true);$("homepageGamesTable").innerHTML="";return;}notice.textContent="Pengaturan terhubung. Tekan Simpan untuk menerapkan perubahan ke Home.";["homeTrendingEnabled","homeTrendingTitle","homeTrendingLimit","homeAllEnabled","homeAllTitle","homeAllLimit","homeShowAllButton","saveTrending","saveAllGames"].forEach(id=>$(id).disabled=false);$("homeTrendingEnabled").value=String(homepageSettings.trending_enabled);$("homeTrendingTitle").value=homepageSettings.trending_title||"Trending";$("homeTrendingLimit").value=String(homepageSettings.trending_limit||6);$("homeAllEnabled").value=String(homepageSettings.all_games_enabled);$("homeAllTitle").value=homepageSettings.all_games_title||"All Games";$("homeAllLimit").value=String(homepageSettings.all_games_initial_limit||12);$("homeShowAllButton").value=String(homepageSettings.show_all_games_button!==false);const allSelected=new Set(Array.isArray(homepageSettings.all_games_slugs)?homepageSettings.all_games_slugs:[]);const orderedGames=[...games].sort((a,b)=>{const ai=allSelected.has(a.slug)?homepageSettings.all_games_slugs.indexOf(a.slug):99999;const bi=allSelected.has(b.slug)?homepageSettings.all_games_slugs.indexOf(b.slug):99999;return ai-bi||Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.name).localeCompare(String(b.name));});$("homepageAllGamesTable").innerHTML='<table><thead><tr><th>Tampil</th><th>Urutan</th><th>Game</th><th>Status katalog</th></tr></thead><tbody>'+orderedGames.map((g,i)=>'<tr data-allgame-row="'+esc(g.slug)+'"><td><input type="checkbox" data-allgame-slug="'+esc(g.slug)+'" '+(allSelected.has(g.slug)&&g.is_active?'checked':'')+' '+(!g.is_active?'disabled':'')+' aria-label="Tampilkan '+esc(g.name)+' di All Games"></td><td><input type="number" min="1" step="1" data-allgame-order="'+esc(g.slug)+'" value="'+(allSelected.has(g.slug)?homepageSettings.all_games_slugs.indexOf(g.slug)+1:'')+'" data-last-order="'+(allSelected.has(g.slug)?homepageSettings.all_games_slugs.indexOf(g.slug)+1:'')+'" placeholder="—" style="width:76px" '+(!g.is_active?'disabled':'')+'></td><td><b>'+esc(g.name)+'</b><br><small>'+esc(g.slug)+'</small></td><td><span class="pill">'+(g.is_active?'Aktif':'Nonaktif')+'</span></td></tr>').join("")+'</tbody></table><p class="muted">Isi nomor urutan (1, 2, 3, dst.) untuk mengatur posisi game yang dicentang. Nomor yang sama akan diurutkan berdasarkan nama.</p>';const trendingSlugs=Array.isArray(homepageSettings.trending_slugs)?homepageSettings.trending_slugs:[];const selected=new Set(trendingSlugs);const trendingGames=[...games].sort((a,b)=>{const ai=selected.has(a.slug)?trendingSlugs.indexOf(a.slug):99999;const bi=selected.has(b.slug)?trendingSlugs.indexOf(b.slug):99999;return ai-bi||Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.name).localeCompare(String(b.name));});$("homepageGamesTable").innerHTML='<table><thead><tr><th>Trending</th><th>Urutan</th><th>Game</th><th>Status katalog</th></tr></thead><tbody>'+trendingGames.map(g=>'<tr><td><input type="checkbox" data-trending-slug="'+esc(g.slug)+'" '+(selected.has(g.slug)&&g.is_active?'checked':'')+' '+(!g.is_active?'disabled':'')+' aria-label="Tampilkan '+esc(g.name)+' di Trending"></td><td><input type="number" min="1" step="1" data-trending-order="'+esc(g.slug)+'" value="'+(selected.has(g.slug)?trendingSlugs.indexOf(g.slug)+1:'')+'" data-last-order="'+(selected.has(g.slug)?trendingSlugs.indexOf(g.slug)+1:'')+'" placeholder="—" style="width:76px" '+(!g.is_active?'disabled':'')+'></td><td><b>'+esc(g.name)+'</b><br><small>'+esc(g.slug)+'</small></td><td><span class="pill">'+(g.is_active?'Aktif':'Nonaktif')+'</span></td></tr>').join("")+'</tbody></table><p class="muted">Centang game lalu isi nomor urutan (1, 2, 3, dst.). Nomor terkecil tampil lebih dulu.</p>';}function handleHomepageOrderChange(e){
 const input=e.target,table=input.closest("#homepageGamesTable,#homepageAllGamesTable");
 if(!table)return;
 const isTrending=table.id==="homepageGamesTable",slugAttr=isTrending?"data-trending-slug":"data-allgame-slug",orderAttr=isTrending?"data-trending-order":"data-allgame-order";
 const orderSelector="["+orderAttr+"]",checkSelector="["+slugAttr+"]";
 const orders=[...table.querySelectorAll(orderSelector)],checks=[...table.querySelectorAll(checkSelector)];
 const checked=()=>checks.filter(c=>c.checked&&!c.disabled);
 const getOrder=el=>Number(el.value)||0;
 if(input.matches(checkSelector)){
  const row=input.closest("tr"),field=row?.querySelector(orderSelector);
  if(!field)return;
  const old=getOrder(field);
  if(!input.checked){
   if(old)for(const other of orders){if(other!==field&&other.closest("tr")?.querySelector(checkSelector)?.checked&&getOrder(other)>old)other.value=String(getOrder(other)-1);}
   field.value="";
   field.dataset.lastOrder="";
  }else{
   const count=checked().length;
   field.value=String(count);
   field.dataset.lastOrder=String(count);
  }
 }else if(input.matches(orderSelector)){
  const row=input.closest("tr"),check=row?.querySelector(checkSelector);
  if(!check?.checked)return;
  const old=Number(input.dataset.lastOrder)||0,count=checked().length;
  let target=Math.max(1,Math.min(count,Math.trunc(Number(input.value)||count)));
  if(old&&target<old){
   for(const other of orders){if(other!==input&&other.closest("tr")?.querySelector(checkSelector)?.checked){const n=getOrder(other);if(n>=target&&n<old)other.value=String(n+1);}}
  }else if(old&&target>old){
   for(const other of orders){if(other!==input&&other.closest("tr")?.querySelector(checkSelector)?.checked){const n=getOrder(other);if(n>old&&n<=target)other.value=String(n-1);}}
  }else if(!old){
   for(const other of orders){if(other!==input&&other.closest("tr")?.querySelector(checkSelector)?.checked&&getOrder(other)>=target)other.value=String(getOrder(other)+1);}
  }
  input.value=String(target);
 }
 const selected=checked().map(c=>c.closest("tr")?.querySelector(orderSelector)).filter(Boolean);
 selected.forEach(field=>field.dataset.lastOrder=field.value);
}
document.addEventListener("change",handleHomepageOrderChange);
async function persistGameOrder(movingSlug,targetPosition){
 const ordered=[...games].sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.name||a.slug).localeCompare(String(b.name||b.slug)));
 const moving=ordered.find(g=>g.slug===movingSlug);
 if(moving)ordered.splice(ordered.indexOf(moving),1);
 const position=Math.max(1,Math.min(ordered.length+1,Math.trunc(targetPosition)));
 ordered.splice(position-1,0,moving||{slug:movingSlug,name:movingSlug,sort_order:position});
 const changed=[];
 for(let i=0;i<ordered.length;i++){
  const game=ordered[i],next=i+1,old=games.find(g=>g.slug===game.slug)?.sort_order??game.sort_order;
  if(Number(old)===next)continue;
  const {error}=await db.from("store_games").update({sort_order:next,updated_at:new Date().toISOString()}).eq("slug",game.slug);
  if(error){
   for(const item of changed.reverse())await db.from("store_games").update({sort_order:item.oldOrder}).eq("slug",item.slug);
   throw new Error("Game tersimpan, tetapi pengaturan urutan gagal pada "+game.slug+": "+error.message);
  }
  changed.push({slug:game.slug,oldOrder:old});
 }
 return position;
}
function refreshImagePickers(){const opts='<option value="">Pilih gambar yang sudah diunggah…</option>'+images.map(i=>'<option value="'+esc(i.image_url)+'">'+esc(i.image_key)+'</option>').join("");$("gIconPicker").innerHTML=opts;$("gBannerPicker").innerHTML=opts;$("gCurrencyIconPicker").innerHTML=opts;$("pIconPicker").innerHTML=opts;$("promoImagePicker").innerHTML=opts;const gameOpts='<option value="">Pilih game…</option>'+games.filter(g=>g.is_active).map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");$("promoTargetGame").innerHTML=gameOpts;}


function productGroup(gameSlug,category){return products.filter(p=>p.game_slug===gameSlug&&String(p.category||"").trim()===category).sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.amount).localeCompare(String(b.amount)));}
function syncProductCategoryOptions(){const game=$("pGame").value,select=$("pCategory"),current=select.value;const cats=[...new Set(products.filter(p=>p.game_slug===game).map(p=>String(p.category||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));select.innerHTML='<option value="">Pilih kategori…</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("")+'<option value="__new__">＋ Buat kategori baru</option>';if(cats.includes(current))select.value=current;else if(current==="__new__")select.value="__new__";else select.value="";$("pNewCategory").classList.toggle("hidden",select.value!=="__new__");updateProductPositionHint();}
function updateProductPositionHint(){const game=$("pGame").value,selected=$("pCategory").value,category=selected==="__new__"?$("pNewCategory").value.trim():selected,count=category?productGroup(game,category).length:0,max=count+1;$("pOrder").min="1";$("pOrder").max=String(max);if(!Number($("pOrder").value)||Number($("pOrder").value)>max)$("pOrder").value=String(max);$("pOrderHint").textContent=category?"Kategori ini memiliki "+count+" produk. Posisi yang tersedia: 1–"+max+".":"Pilih kategori untuk melihat posisi yang tersedia.";}
async function shiftProductOrders(gameSlug,category,startPosition){const group=productGroup(gameSlug,category),affected=group.map((p,index)=>({p,index})).reverse(),changed=[];for(const item of affected){const oldOrder=Number(item.p.sort_order||0),newOrder=item.index<startPosition-1?item.index+1:item.index+2,{error}=await db.from("store_products").update({sort_order:newOrder}).eq("id",item.p.id);if(error){for(const previous of changed.reverse())await db.from("store_products").update({sort_order:previous.oldOrder}).eq("id",previous.id);throw new Error("Gagal mengatur urutan produk "+item.p.id+": "+error.message);}changed.push({id:item.p.id,oldOrder});}return changed;}

function imageScaleRow(gameSlug,category,productId){return imageScales.find(x=>x.game_slug===gameSlug&&x.category===category&&(productId?x.product_id===productId:x.product_id===null))||null;}
function selectedStudioProducts(){const el=$("isProduct");return el?[...el.selectedOptions].map(o=>products.find(p=>p.id===o.value)).filter(Boolean):[];}
function selectedStudioProduct(){const selected=selectedStudioProducts();return selected.length===1?selected[0]:null;}
function refreshStudioIconPickers(){
 const opts='<option value="">Pilih dari perpustakaan gambar…</option>'+images.map(i=>'<option value="'+esc(i.image_url)+'">'+esc(i.image_key)+'</option>').join("");
 ["isCategoryIconPicker","isProductIconPicker"].forEach(id=>{const el=$(id),v=el.value;el.innerHTML=opts;if([...el.options].some(o=>o.value===v))el.value=v;});
}
function studioPreviewIcon(kind,url){const img=$(kind==="category"?"isCategoryIconPreview":"isProductIconPreview"),wrap=$(kind==="category"?"isCategoryIconPreviewWrap":"isProductIconPreviewWrap");if(url){img.src=url;wrap.classList.add("has-image");}else{img.removeAttribute("src");wrap.classList.remove("has-image");}const p=selectedStudioProduct(),pr=p?imageScaleRow($("isGame").value,$("isCategory").value,p.id):null,cr=imageScaleRow($("isGame").value,$("isCategory").value,null),mainUrl=(pr?.icon_url||$("isProductIconUrl").value.trim()||cr?.icon_url||$("isCategoryIconUrl").value.trim()||p?.icon_url||games.find(g=>g.slug===$("isGame").value)?.currency_icon_url||"");const main=$("isPreviewImage");if(main){if(mainUrl){main.src=mainUrl;main.style.display="block";}else{main.removeAttribute("src");main.style.display="none";}}}
function renderImageStudio(){
 const gameSelect=$("isGame"),categorySelect=$("isCategory"),productSelect=$("isProduct");
 if(!gameSelect||!categorySelect||!productSelect)return;
 const oldGame=gameSelect.value,oldCategory=categorySelect.value,oldProducts=selectedStudioProducts().map(p=>p.id);
 gameSelect.innerHTML=games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 if(games.some(g=>g.slug===oldGame))gameSelect.value=oldGame;
 refreshStudioIconPickers();renderStudioCategories(oldCategory,oldProducts);
}
function renderStudioCategories(previousCategory,previousProducts){
 const gameSlug=$("isGame").value,categories=[...new Set(products.filter(p=>p.game_slug===gameSlug).map(p=>p.category||"Top Up"))];
 $("isCategory").innerHTML=categories.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("");
 if(categories.includes(previousCategory))$("isCategory").value=previousCategory;
 renderStudioProducts(previousProducts);
}
function renderStudioProducts(previousProducts=[]){
 const gameSlug=$("isGame").value,category=$("isCategory").value,rows=products.filter(p=>p.game_slug===gameSlug&&(p.category||"Top Up")===category),select=$("isProduct"),validIds=new Set(rows.map(p=>p.id)),wanted=new Set((Array.isArray(previousProducts)?previousProducts:[previousProducts]).filter(id=>validIds.has(id)));
 select.innerHTML=rows.map(p=>'<option value="'+esc(p.id)+'"'+(wanted.has(p.id)?' selected':'')+'>'+esc(p.amount)+'</option>').join("");
 const wrap=$("isProductMultiSelect");
 wrap.innerHTML='<button type="button" id="isProductMultiTrigger" class="is-product-multi-trigger"><span id="isProductMultiSummary">Pilih produk…</span><span>⌄</span></button><div id="isProductMultiMenu" class="is-product-multi-menu" hidden><div class="is-product-multi-tools"><button type="button" id="isProductSelectAll" class="secondary">Pilih semua</button><button type="button" id="isProductClearAll" class="secondary">Hapus pilihan</button></div><input id="isProductMultiSearch" class="is-product-multi-search" type="search" placeholder="Cari nominal produk…"><div id="isProductMultiList" class="is-product-multi-list">'+rows.map(p=>'<label class="is-product-multi-option" data-product-label="'+esc(p.amount.toLowerCase())+'"><input type="checkbox" data-product-id="'+esc(p.id)+'"'+(wanted.has(p.id)?' checked':'')+'><span>'+esc(p.amount)+'</span></label>').join("")+'</div></div><span id="isProductMultiCount" class="is-product-multi-count"></span>';
 const menu=$("isProductMultiMenu"),trigger=$("isProductMultiTrigger");
 trigger.onclick=()=>{menu.hidden=!menu.hidden;};
 if(!wrap.dataset.outsideBound){document.addEventListener("click",e=>{if(!wrap.contains(e.target)){const currentMenu=$("isProductMultiMenu");if(currentMenu)currentMenu.hidden=true;}});document.addEventListener("keydown",e=>{if(e.key==="Escape"){const currentMenu=$("isProductMultiMenu");if(currentMenu)currentMenu.hidden=true;}});wrap.dataset.outsideBound="1";}
 $("isProductMultiSearch").oninput=e=>{const q=e.target.value.trim().toLowerCase();wrap.querySelectorAll("[data-product-label]").forEach(el=>{el.style.display=el.dataset.productLabel.includes(q)?"flex":"none";});};
 const syncSelection=()=>{
  const chosen=[...wrap.querySelectorAll("input[data-product-id]:checked")].map(el=>el.dataset.productId);
  [...select.options].forEach(o=>o.selected=chosen.includes(o.value));
  $("isProductIconUrl").value="";$("isProductIconPicker").value="";
  updateStudioProductMultiSummary();updateStudioControls();
 };
 wrap.querySelectorAll("input[data-product-id]").forEach(el=>el.addEventListener("change",syncSelection));
 $("isProductSelectAll").onclick=()=>{wrap.querySelectorAll("input[data-product-id]").forEach(el=>{if(el.closest("label").style.display!=="none")el.checked=true;});syncSelection();};
 $("isProductClearAll").onclick=()=>{wrap.querySelectorAll("input[data-product-id]").forEach(el=>el.checked=false);syncSelection();};
 updateStudioProductMultiSummary();updateStudioControls();
}
function updateStudioProductMultiSummary(){
 const selected=selectedStudioProducts(),summary=$("isProductMultiSummary"),count=$("isProductMultiCount");
 if(summary)summary.textContent=selected.length===0?"Pilih produk…":selected.length===1?selected[0].amount:selected.length+" produk dipilih";
 if(count)count.textContent=selected.length+" produk dipilih dari kategori ini";
}
function updateStudioControls(){
 const gameSlug=$("isGame").value,category=$("isCategory").value,selected=selectedStudioProducts(),p=selected.length===1?selected[0]:null;
 const cr=imageScaleRow(gameSlug,category,null),cs=Number(cr?.scale||100),selectedScales=selected.map(item=>{const row=imageScaleRow(gameSlug,category,item.id);return Number(row?.scale||cs);}),effective=selectedScales[0]||cs,allSame=selectedScales.every(value=>value===effective),hasProductOverride=selected.some(item=>!!imageScaleRow(gameSlug,category,item.id));
 const firstRow=p?imageScaleRow(gameSlug,category,p.id):null;const pr=firstRow;
 $("isCategoryScale").value=String(cs);$("isCategoryValue").textContent=cs+"%";
 $("isProductScale").disabled=!selected.length;$("saveProductScale").disabled=!selected.length;$("resetProductScale").disabled=!selected.length||!hasProductOverride;
 $("isProductScale").value=String(allSame?effective:effective);
 $("isProductValue").textContent=!selected.length?"Ikuti kategori":selected.length===1?(firstRow?Number(firstRow.scale)+"% (override)":"Ikuti kategori ("+cs+"%)"):allSame?effective+"% untuk "+selected.length+" produk": "Skala berbeda · atur ulang untuk semua";
 $("isProductHint").textContent=!selected.length?"Pilih satu atau beberapa produk. Hanya produk terpilih yang akan berubah.":selected.length>1?""+selected.length+" produk dipilih. Geser skala lalu simpan untuk menerapkan ukuran yang sama ke semua produk terpilih.":firstRow?"Produk ini memakai skala khusus. Atur ulang untuk mengembalikan ke 100%.":"Produk ini mengikuti skala kategori. Mengubah skala hanya memengaruhi produk ini.";
 const categoryIcon=cr?.icon_url||"",productIcon=pr?.icon_url||"";
 $("isCategoryIconUrl").value=categoryIcon;$("isCategoryIconPicker").value=categoryIcon;
 if(p){$("isProductIconUrl").value=productIcon;$("isProductIconPicker").value=productIcon;}
 else if(!selected.length){$("isProductIconUrl").value="";$("isProductIconPicker").value="";}
 ["isProductIconUrl","isProductIconPicker","isProductIconFile","uploadProductStudioIcon","saveProductStudioIcon","clearProductStudioIcon"].forEach(id=>$(id).disabled=selected.length===0);
 $("isProductIconHint").textContent=selected.length===0?"Pilih satu atau beberapa produk untuk mengatur ikon override.":selected.length>1?selected.length+" produk dipilih. Ikon yang disimpan akan diterapkan ke semuanya.":productIcon?"Produk ini memiliki ikon khusus.":"Produk ini mengikuti ikon kategori, lalu ikon produk katalog jika kategori tidak punya ikon.";
 studioPreviewIcon("category",categoryIcon);studioPreviewIcon("product",$("isProductIconUrl").value.trim()||productIcon);
 const effectiveIcon=$("isProductIconUrl").value.trim()||productIcon||categoryIcon||p?.icon_url||games.find(g=>g.slug===gameSlug)?.currency_icon_url||"";
 $("isPreviewTitle").textContent=p?.amount||(selected.length>1?selected.length+" produk dipilih":category||"Pilih produk");
 $("isPreviewPrice").textContent=p?price(p.price):selected.length>1?"Preview ikon untuk produk terpilih":"Pilih satu produk untuk preview harga";
 const img=$("isPreviewImage");if(effectiveIcon){img.src=effectiveIcon;img.style.display="block";}else{img.removeAttribute("src");img.style.display="none";}
 img.style.transform="scale("+effective/100+")";
 $("isEffectiveScale").textContent="Skala efektif: "+effective+"%"+(pr?" · override produk":" · default kategori");
}
async function saveImageScale(productId,scale,iconUrl){
 const gameSlug=$("isGame").value,category=$("isCategory").value;
 if(!gameSlug||!category){say("Pilih game dan kategori terlebih dahulu.");return false;}
 const existing=imageScaleRow(gameSlug,category,productId),payload={game_slug:gameSlug,category,product_id:productId||null,scale:Number(scale),updated_at:new Date().toISOString()};
 if(iconUrl!==undefined)payload.icon_url=iconUrl;
 let result=existing?await db.from("store_image_scales").update(payload).eq("id",existing.id):await db.from("store_image_scales").insert(payload);
 if(result.error){say("Gagal menyimpan pengaturan: "+result.error.message);return false;}
 const refreshed=await db.from("store_image_scales").select("*");if(refreshed.error){say("Tersimpan, tetapi gagal memuat ulang pengaturan: "+refreshed.error.message);return false;}
 imageScales=refreshed.data||[];updateStudioControls();say("Pengaturan "+(productId?"produk":"kategori")+" berhasil disimpan.");return true;
}
async function uploadStudioIcon(kind){
 const isCategory=kind==="category",file=$(isCategory?"isCategoryIconFile":"isProductIconFile").files?.[0];
 if(!file){say("Pilih gambar terlebih dahulu.");return;}
 const slug=$("isGame").value,selected=selectedStudioProducts(),product=selectedStudioProduct();
 if(!isCategory&&!selected.length){say("Pilih minimal satu produk terlebih dahulu.");return;}
 const url=await uploadProductIconFile(file,isCategory?"category-"+$("isCategory").value:"studio-"+(product?.id||"bulk-"+$("isCategory").value),slug);
 if(!url)return;
 const field=$(isCategory?"isCategoryIconUrl":"isProductIconUrl"),picker=$(isCategory?"isCategoryIconPicker":"isProductIconPicker");
 field.value=url;picker.value=url;studioPreviewIcon(kind,url);
 if(isCategory){const existing=imageScaleRow(slug,$("isCategory").value,null),fallback=imageScaleRow(slug,$("isCategory").value,null);await saveImageScale(null,Number(existing?.scale||fallback?.scale||100),url);}
 else say("Ikon berhasil diunggah. Tekan Simpan Override Produk untuk menerapkannya ke "+selected.length+" produk terpilih.");
}
$("isGame").addEventListener("change",()=>renderStudioCategories("",""));
$("isCategory").addEventListener("change",()=>renderStudioProducts([]));
$("isCategoryIconUrl").addEventListener("input",()=>studioPreviewIcon("category",$("isCategoryIconUrl").value.trim()));
$("isCategoryIconPicker").addEventListener("change",()=>{$("isCategoryIconUrl").value=$("isCategoryIconPicker").value;studioPreviewIcon("category",$("isCategoryIconPicker").value);});
$("isProductIconUrl").addEventListener("input",()=>studioPreviewIcon("product",$("isProductIconUrl").value.trim()));
$("isProductIconPicker").addEventListener("change",()=>{$("isProductIconUrl").value=$("isProductIconPicker").value;studioPreviewIcon("product",$("isProductIconPicker").value);});
$("uploadCategoryIcon").onclick=()=>uploadStudioIcon("category");
$("uploadProductStudioIcon").onclick=()=>uploadStudioIcon("product");
$("saveCategoryIcon").onclick=()=>{const row=imageScaleRow($("isGame").value,$("isCategory").value,null);saveImageScale(null,Number(row?.scale||100),$("isCategoryIconUrl").value.trim()||null);};
$("saveProductStudioIcon").onclick=async()=>{
 const selected=selectedStudioProducts(),url=$("isProductIconUrl").value.trim(),slug=$("isGame").value,category=$("isCategory").value;
 if(!selected.length){say("Pilih minimal satu produk terlebih dahulu.");return;}
 if(!url){say("Pilih atau upload ikon terlebih dahulu.");return;}
 const btn=$("saveProductStudioIcon");btn.disabled=true;
 let succeeded=0,failed=[];
 try{
  for(let i=0;i<selected.length;i++){
   const product=selected[i],existing=imageScaleRow(slug,category,product.id),categoryRow=imageScaleRow(slug,category,null);
   const payload={game_slug:slug,category,product_id:product.id,scale:Number(existing?.scale||categoryRow?.scale||100),icon_url:url,updated_at:new Date().toISOString()};
   const result=existing?await db.from("store_image_scales").update(payload).eq("id",existing.id):await db.from("store_image_scales").insert(payload);
   if(result.error)failed.push(product.amount+": "+result.error.message);else succeeded++;
   if((i+1)%10===0||i===selected.length-1)say("Menyimpan override ikon… "+(i+1)+"/"+selected.length+" · "+succeeded+" berhasil");
  }
  const refreshed=await db.from("store_image_scales").select("*");
  if(refreshed.error){say("Override tersimpan "+succeeded+"/"+selected.length+", tetapi gagal memuat ulang data: "+refreshed.error.message);return;}
  imageScales=refreshed.data||[];updateStudioControls();
  if(!failed.length)say("Berhasil: ikon override diterapkan ke "+succeeded+" produk.");
  else say("Sebagian berhasil: "+succeeded+" berhasil, "+failed.length+" gagal. "+failed.slice(0,5).join(" | "));
 }catch(err){say("Penyimpanan override terhenti: "+(err?.message||String(err))+" · "+succeeded+" berhasil dari "+selected.length+".");}
 finally{btn.disabled=selectedStudioProducts().length===0;}
};
$("clearCategoryIcon").onclick=()=>{$("isCategoryIconUrl").value="";$("isCategoryIconPicker").value="";studioPreviewIcon("category","");const row=imageScaleRow($("isGame").value,$("isCategory").value,null);saveImageScale(null,Number(row?.scale||100),null);};
$("clearProductStudioIcon").onclick=async()=>{
 const selected=selectedStudioProducts();if(!selected.length)return;
 let succeeded=0,failed=[];
 for(const p of selected){const row=imageScaleRow($("isGame").value,$("isCategory").value,p.id);if(!row||!row.icon_url){succeeded++;continue;}const {error}=await db.from("store_image_scales").update({icon_url:null,updated_at:new Date().toISOString()}).eq("id",row.id);if(error)failed.push(p.amount+": "+error.message);else succeeded++;}
 const refreshed=await db.from("store_image_scales").select("*");if(!refreshed.error)imageScales=refreshed.data||[];
 $("isProductIconUrl").value="";$("isProductIconPicker").value="";studioPreviewIcon("product","");
 say(failed.length?"Sebagian override dihapus: "+succeeded+" berhasil, "+failed.length+" gagal. "+failed.slice(0,5).join(" | "):"Override ikon berhasil dihapus dari "+succeeded+" produk terpilih.");
 updateStudioControls();
};
$("isCategoryScale").addEventListener("input",()=>{$("isCategoryValue").textContent=$("isCategoryScale").value+"%";const p=selectedStudioProduct(),pr=p?imageScaleRow($("isGame").value,$("isCategory").value,p.id):null;if(!pr){$("isProductScale").value=$("isCategoryScale").value;$("isProductValue").textContent="Ikuti kategori ("+$("isCategoryScale").value+"%)";}const scale=pr?.scale||$("isCategoryScale").value;$("isPreviewImage").style.transform="scale("+Number(scale)/100+")";$("isEffectiveScale").textContent="Preview skala kategori: "+$("isCategoryScale").value+"%";});
$("isProductScale").addEventListener("input",()=>{$("isProductValue").textContent=$("isProductScale").value+"% (preview override)";$("isPreviewImage").style.transform="scale("+Number($("isProductScale").value)/100+")";$("isEffectiveScale").textContent="Preview skala produk: "+$("isProductScale").value+"%";});
$("saveCategoryScale").onclick=()=>saveImageScale(null,Number($("isCategoryScale").value));
$("resetCategoryScale").onclick=()=>{saveImageScale(null,100);};
$("saveProductScale").onclick=async()=>{const selected=selectedStudioProducts();if(!selected.length)return;const slug=$("isGame").value,category=$("isCategory").value,scale=Number($("isProductScale").value),btn=$("saveProductScale");btn.disabled=true;let saved=0,failed=[];for(const p of selected){const existing=imageScaleRow(slug,category,p.id),payload={game_slug:slug,category,product_id:p.id,scale,updated_at:new Date().toISOString()};const result=existing?await db.from("store_image_scales").update(payload).eq("id",existing.id):await db.from("store_image_scales").insert(payload);if(result.error)failed.push(p.amount+": "+result.error.message);else saved++;}const refreshed=await db.from("store_image_scales").select("*");if(!refreshed.error)imageScales=refreshed.data||[];updateStudioControls();btn.disabled=selectedStudioProducts().length===0;say(failed.length?"Skala tersimpan untuk "+saved+" produk, "+failed.length+" gagal. "+failed.slice(0,4).join(" | "):"Skala "+scale+"% berhasil diterapkan ke "+saved+" produk terpilih saja.");};
$("resetProductScale").onclick=async()=>{const selected=selectedStudioProducts();if(!selected.length)return;let reset=0,failed=[];for(const p of selected){const row=imageScaleRow($("isGame").value,$("isCategory").value,p.id);if(!row)continue;const {error}=await db.from("store_image_scales").update({scale:100,updated_at:new Date().toISOString()}).eq("id",row.id);if(error)failed.push(p.amount+": "+error.message);else reset++;}const refreshed=await db.from("store_image_scales").select("*");if(!refreshed.error)imageScales=refreshed.data||[];updateStudioControls();say(failed.length?"Reset skala: "+reset+" berhasil, "+failed.length+" gagal.":"Override skala direset ke 100% untuk "+reset+" produk terpilih.");};
async function uploadStoreAsset(file,folder,legacyPath){
 try{
  if(!window.LEOR2Assets)throw new Error("Modul penyimpanan gambar belum dimuat. Muat ulang admin.");
  const sessionResult=await db.auth.getSession(),token=sessionResult?.data?.session?.access_token;
  const uploadOne=async(uploadFile,path)=>{
   const result=await window.LEOR2Assets.upload(uploadFile,folder,token);
   if(result.notConfigured){
    const legacy=await db.storage.from("leo-store-images").upload(path,uploadFile,{upsert:false,contentType:uploadFile.type,cacheControl:"31536000"});
    if(legacy.error)throw legacy.error;
    return db.storage.from("leo-store-images").getPublicUrl(path).data.publicUrl;
   }
   return result.url;
  };
  // Keep the original as a separate immutable object before attempting the derivative.
  const originalUrl=await uploadOne(file,legacyPath);
  const optimized=window.LEOImageOptimizer?await window.LEOImageOptimizer.optimize(file):null;
  if(!optimized)return originalUrl;
  const webpPath=legacyPath.replace(/\.[^.\/]+$/,"")+".optimized.webp";
  try{
   const webpUrl=await uploadOne(optimized,webpPath);
   return webpUrl||originalUrl;
  }catch(derivativeError){
   say("WebP gagal diunggah; file asli tetap aman dan digunakan. "+(derivativeError.message||derivativeError));
   return originalUrl;
  }
 }catch(error){say("Upload gambar gagal: "+(error&&error.message?error.message:String(error)));return null;}
}
function renderImages(){$("imagesTable").innerHTML='<table><thead><tr><th>Preview</th><th>Kunci gambar</th><th>URL publik</th><th>Aksi</th></tr></thead><tbody>'+images.map(i=>'<tr><td><img class="cover" src="'+esc(i.image_url)+'" alt="'+esc(i.image_key)+'"></td><td><b>'+esc(i.image_key)+'</b></td><td><input readonly value="'+esc(i.image_url)+'" aria-label="URL gambar '+esc(i.image_key)+'"></td><td><button type="button" data-copy-image="'+esc(i.image_url)+'">Salin URL</button> <button type="button" class="danger" data-delete-image="'+esc(i.image_key)+'">Hapus gambar</button></td></tr>').join("")+'</tbody></table><p class="muted">Hapus gambar akan menghapus file R2 atau Storage Supabase lama beserta catatan perpustakaannya. Gambar yang masih dipakai akan dilindungi.</p>';}async function saveHomepagePart(part){if(!homepageSettings){say("Pengaturan beranda belum tersedia.");return;}const payload={updated_at:new Date().toISOString()};if(part==="trending"){payload.trending_slugs=Array.from($("homepageGamesTable").querySelectorAll("[data-trending-slug]:checked")).map(el=>({slug:el.dataset.trendingSlug,order:Number($("homepageGamesTable").querySelector('[data-trending-order="'+el.dataset.trendingSlug+'"]')?.value)||99999})).sort((a,b)=>a.order-b.order||a.slug.localeCompare(b.slug)).map(item=>item.slug);payload.trending_title=$("homeTrendingTitle").value.trim()||"Trending";payload.trending_limit=Number($("homeTrendingLimit").value)||6;payload.trending_enabled=$("homeTrendingEnabled").value==="true";if(!payload.trending_slugs.length&&payload.trending_enabled&&!await leoModal.confirm("Belum ada game yang dipilih untuk Trending. Simpan agar bagian Trending kosong?"))return;}else{payload.all_games_title=$("homeAllTitle").value.trim()||"All Games";payload.all_games_initial_limit=Number($("homeAllLimit").value)||12;payload.all_games_enabled=$("homeAllEnabled").value==="true";payload.show_all_games_button=$("homeShowAllButton").value==="true";payload.all_games_slugs=Array.from($("homepageAllGamesTable").querySelectorAll("[data-allgame-slug]:checked")).map(el=>({slug:el.dataset.allgameSlug,order:Number($("homepageAllGamesTable").querySelector('[data-allgame-order="'+el.dataset.allgameSlug+'"]')?.value)||99999})).sort((a,b)=>a.order-b.order||a.slug.localeCompare(b.slug)).map(item=>item.slug);if(!payload.all_games_slugs.length&&!await leoModal.confirm("Belum ada game yang dipilih untuk All Games. Home akan menampilkan semua game tersedia berdasarkan urutan katalog. Lanjutkan?"))return;}const {error}=await db.from("store_homepage_settings").update(payload).eq("id",1);if(error){say("Gagal menyimpan "+(part==="trending"?"Trending":"All Games")+": "+error.message);return;}homepageSettings={...homepageSettings,...payload};renderHomepage();say("Pengaturan "+(part==="trending"?"Trending":"All Games")+" tersimpan. Muat ulang Home untuk melihat perubahan.");}$("saveTrending").onclick=()=>saveHomepagePart("trending");$("saveAllGames").onclick=()=>saveHomepagePart("allgames");// Login panel visibility is controlled by the shared authentication state.
$("productSearch").oninput=renderProducts; $("productGameFilter").onchange=renderProducts;
$("gIconPicker").onchange=()=>{if($("gIconPicker").value){$("gIconFile").value="";$("gIcon").value=$("gIconPicker").value;previewGameImage("icon",$("gIcon").value);}};$("gBannerPicker").onchange=()=>{if($("gBannerPicker").value){$("gBannerFile").value="";$("gBanner").value=$("gBannerPicker").value;previewGameImage("banner",$("gBanner").value);}};
function previewGameImage(kind,url){const wrap=$(kind==="icon"?"gIconPreviewWrap":"gBannerPreviewWrap"),img=$(kind==="icon"?"gIconPreview":"gBannerPreview");if(!url){img.removeAttribute("src");wrap.classList.remove("has-image");return;}img.onload=()=>wrap.classList.add("has-image");img.onerror=()=>{wrap.classList.remove("has-image");say("Preview gambar "+(kind==="icon"?"ikon":"banner")+" gagal dimuat. Periksa URL atau upload ulang.");};img.src=url;}
$("gIcon").addEventListener("input",()=>previewGameImage("icon",$("gIcon").value.trim()));
$("gBanner").addEventListener("input",()=>previewGameImage("banner",$("gBanner").value.trim()));
function previewLocalImage(inputId,kind){const input=$(inputId),file=input.files&&input.files[0];if(!file)return;const allowed=kind==="banner"?/^image\/(jpeg|png|webp|gif)$/.test(file.type):/^image\/(jpeg|png|webp)$/.test(file.type);if(!allowed){say(kind==="banner"?"Format banner harus JPG, PNG, WebP, atau GIF.":"Format file harus JPG, PNG, atau WebP.");input.value="";return;}const max=kind==="currency"?5:kind==="banner"&&file.type==="image/gif"?10:50;if(file.size>max*1024*1024){say("Ukuran file maksimal "+max+" MB.");input.value="";return;}const url=URL.createObjectURL(file),img=$(kind==="currency"?"gCurrencyIconPreview":kind==="icon"?"gIconPreview":"gBannerPreview");img.addEventListener("load",()=>URL.revokeObjectURL(url),{once:true});img.addEventListener("error",()=>URL.revokeObjectURL(url),{once:true});if(kind==="currency"){$("gCurrencyIcon").value="";$("gCurrencyIconPicker").value="";previewCurrencyIcon(url);}else{const field=kind==="icon"?"gIcon":"gBanner",picker=kind==="icon"?"gIconPicker":"gBannerPicker";$(field).value="";$(picker).value="";previewGameImage(kind,url);}say("Preview "+(kind==="currency"?"ikon default produk":kind==="icon"?"gambar game":"banner checkout")+" tampil. Tekan tombol Upload untuk menyimpan ke perpustakaan gambar.");}
$("gIconFile").addEventListener("change",()=>previewLocalImage("gIconFile","icon"));
$("gBannerFile").addEventListener("change",()=>previewLocalImage("gBannerFile","banner"));
$("gCurrencyIconFile").addEventListener("change",()=>previewLocalImage("gCurrencyIconFile","currency"));
function previewProductIcon(url){const w=$("pIconPreviewWrap"),im=$("pIconPreview");if(!url){im.removeAttribute("src");w.classList.remove("has-image");return;}im.onload=()=>w.classList.add("has-image");im.onerror=()=>{w.classList.remove("has-image");say("Preview ikon produk gagal dimuat.");};im.src=url;}
$("pIcon").addEventListener("input",()=>previewProductIcon($("pIcon").value.trim()));$("pIconPicker").onchange=()=>{if($("pIconPicker").value){$("pIcon").value=$("pIconPicker").value;previewProductIcon($("pIcon").value);}};
async function uploadProductIconFile(file,productId,gameSlug){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5*1024*1024){say("Gunakan JPG, PNG, atau WebP maksimal 5 MB.");return null;}const safe=String(productId||"produk").replace(/[^a-z0-9_-]/gi,"-"),slug=String(gameSlug||"game").replace(/[^a-z0-9-]/gi,"-"),ext=(file.name.split(".").pop()||"webp").toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",path="product-icons/"+slug+"-"+safe+"-"+Date.now()+"."+ext;const url=await uploadStoreAsset(file,"product-icons",path);if(!url)return null;const key="product-icon-"+safe+"-"+Date.now();const saved=await db.from("store_images").upsert({image_key:key,image_url:url,updated_at:new Date().toISOString()},{onConflict:"image_key"});if(saved.error){say("File terunggah, tetapi perpustakaan gambar gagal diperbarui: "+saved.error.message);return null;}await loadAll();return url;}
$("uploadProductIcon").onclick=async()=>{const file=$("pIconFile").files[0];if(!file){say("Pilih ikon produk terlebih dahulu.");return;}const id=$("pId").value.trim()||"produk-baru",slug=$("pGame").value||"game",url=await uploadProductIconFile(file,id,slug);if(!url)return;$("pIcon").value=url;$("pIconPicker").value=url;previewProductIcon(url);say("Ikon produk terunggah. Tekan Tambah produk untuk menyimpan produk dengan ikon ini.");};
function previewCurrencyIcon(url){const w=$("gCurrencyIconPreviewWrap"),im=$("gCurrencyIconPreview");if(!url){im.removeAttribute("src");w.classList.remove("has-image");return;}im.onload=()=>w.classList.add("has-image");im.onerror=()=>w.classList.remove("has-image");im.src=url;}
$("gCurrencyIcon").addEventListener("input",()=>previewCurrencyIcon($("gCurrencyIcon").value.trim()));
$("gCurrencyIconPicker").onchange=()=>{if($("gCurrencyIconPicker").value){$("gCurrencyIconFile").value="";$("gCurrencyIcon").value=$("gCurrencyIconPicker").value;previewCurrencyIcon($("gCurrencyIcon").value);}};
async function uploadCurrencyIcon(){const file=$("gCurrencyIconFile").files[0];if(!file){say("Pilih ikon mata uang terlebih dahulu.");return;}if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5*1024*1024){say("Gunakan JPG, PNG, atau WebP maksimal 5 MB.");return;}const dims=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve({w:im.naturalWidth,h:im.naturalHeight});im.onerror=()=>resolve(null);im.src=URL.createObjectURL(file);});if(!dims||Math.abs(dims.w/dims.h-1)>0.03){say("Ikon mata uang harus persegi 1:1.");return;}const slug=($("gSlug").value||"game").replace(/[^a-z0-9-]/gi,"-"),ext=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",path="currency-icons/"+slug+"-"+Date.now()+"."+ext;const url=await uploadStoreAsset(file,"currency-icons",path);if(!url)return;const saved=await db.from("store_images").upsert({image_key:"currency-icon-"+slug,image_url:url,updated_at:new Date().toISOString()},{onConflict:"image_key"});if(saved.error){say("Gambar terunggah, tetapi perpustakaan gambar gagal diperbarui: "+saved.error.message);return;}await loadAll();$("gCurrencyIcon").value=url;$("gCurrencyIconPicker").value=url;previewCurrencyIcon(url);say("Ikon mata uang berhasil diunggah. Tekan Simpan game untuk menerapkan.");}
$("uploadCurrencyIcon").onclick=uploadCurrencyIcon;
async function uploadGameImage(kind){const isIcon=kind==="icon",file=$(isIcon?"gIconFile":"gBannerFile").files[0];if(!file){say("Pilih file "+(isIcon?"ikon":"banner checkout")+" terlebih dahulu.");return;}const allowed=isIcon?/^image\/(jpeg|png|webp)$/.test(file.type):/^image\/(jpeg|png|webp|gif)$/.test(file.type);if(!allowed){say(isIcon?"Format ikon harus JPG, PNG, atau WebP.":"Format banner harus JPG, PNG, WebP, atau GIF.");return;}const max=!isIcon&&file.type==="image/gif"?10:50;if(file.size>max*1024*1024){say("Ukuran file maksimal "+max+" MB.");return;}const slug=$("gSlug").value.trim().toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")||"game";const dimensions=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve({w:im.naturalWidth,h:im.naturalHeight});im.onerror=()=>resolve(null);im.src=URL.createObjectURL(file);});if(!dimensions){say("File gambar tidak bisa dibaca.");return;}const ratio=dimensions.w/dimensions.h,expected=isIcon?1:16/9;if(Math.abs(ratio-expected)>(isIcon?0.02:0.035)){say((isIcon?"Ikon harus 1:1 (persegi).":"Banner checkout harus 16:9 (landscape).")+" Ukuran file saat ini "+dimensions.w+" × "+dimensions.h+". Sesuaikan/crop gambar lalu upload lagi.");return;}const ext=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",path="game-"+(isIcon?"icons":"banners")+"/"+slug+"-"+Date.now()+"."+ext;say("Mengunggah "+(isIcon?"ikon":"banner checkout")+"…");const url=await uploadStoreAsset(file,isIcon?"game-icons":"game-banners",path);if(!url)return;const field=isIcon?"gIcon":"gBanner";$(field).value=url;previewGameImage(kind,url);const key="game-"+(isIcon?"icon-":"checkout-banner-")+slug;const saved=await db.from("store_images").upsert({image_key:key,image_url:url,updated_at:new Date().toISOString()},{onConflict:"image_key"});if(saved.error){say("File terunggah dan URL sudah diisi, tetapi perpustakaan gambar gagal diperbarui: "+saved.error.message+". Tekan Simpan game untuk menyimpan URL.");return;}await loadAll();$(field).value=url;if(isIcon)$("gIconPicker").value=url;say("Upload berhasil. URL "+(isIcon?"ikon":"banner checkout")+" sudah terisi; tekan Tambah / simpan game untuk menerapkannya.");}
$("uploadGameIcon").onclick=()=>uploadGameImage("icon");
$("uploadGameBanner").onclick=()=>uploadGameImage("banner");
$("clearGameForm").onclick=()=>{["gSlug","gName","gPublisher","gIcon","gCurrencyIcon","gBanner","gDesc"].forEach(id=>$(id).value="");$("gCurrencyIconFile").value="";previewCurrencyIcon("");$("gOrder").value="0";$("gActive").value="true";$("gUseId").value="true";$("gIdLabel").value="Player ID";$("gIdCustomLabel").value="";$("gIdRequired").value="true";$("gServerMode").value="manual";$("gServerOptions").value="";$("gServerRequired").value="true";$("saveGame").textContent="Tambah / simpan game";$("gameFormStatus").textContent="Mode tambah game baru.";$("gIconFile").value="";$("gBannerFile").value="";$("gIconPicker").value="";$("gBannerPicker").value="";previewGameImage("icon","");previewGameImage("banner","");say("Formulir game dikosongkan. Data game lama tidak dihapus.");};
$("promoTargetPreset").onchange=()=>{const mode=$("promoTargetPreset").value,gameSelect=$("promoTargetGame"),target=$("promoTarget");gameSelect.classList.toggle("hidden",mode!=="game");target.style.display=mode==="custom"?"":"none";target.readOnly=mode!=="custom";target.placeholder=mode==="custom"?"Masukkan URL tujuan sendiri":"URL otomatis dari pilihan tujuan";if(mode==="home")target.value="https://leovbr.github.io/Leo-store/index.html";else if(mode==="shop")target.value="https://leovbr.github.io/Leo-store/shop.html";else if(mode==="order")target.value="https://leovbr.github.io/Leo-store/order.html";else if(mode==="game"){if(gameSelect.value)target.value="https://leovbr.github.io/Leo-store/checkout.html?game="+encodeURIComponent(gameSelect.value);else target.value="";}else if(mode==="custom")target.value="";};$("promoTargetGame").onchange=()=>{if($("promoTargetPreset").value==="game"&&$("promoTargetGame").value)$("promoTarget").value="https://leovbr.github.io/Leo-store/checkout.html?game="+encodeURIComponent($("promoTargetGame").value);};$("promoImagePicker").onchange=()=>{if($("promoImagePicker").value){$("promoImage").value=$("promoImagePicker").value;showPromoImagePreview();const preview=$("promoImagePreview");if(preview.classList.contains("visible")){preview.scrollIntoView({behavior:"smooth",block:"center"});say("Preview gambar ada tepat di atas/bawah pilihan gambar. Jika gambarnya terlihat benar, tekan Tambah promo / banner.");}else{say("Gambar dipilih, tetapi preview belum tampil. Tunggu sebentar atau pilih gambar lain; jika tetap gagal, coba upload ulang.");}}};function showPromoImagePreview(){const url=$("promoImage").value.trim(),img=$("promoImagePreview");if(!url){img.removeAttribute("src");img.classList.remove("visible");return;}img.onerror=()=>{img.classList.add("visible");say("Preview gagal dimuat: file tidak bisa ditampilkan dari URL ini. Coba upload ulang gambar.");};img.onload=()=>{img.classList.add("visible");img.scrollIntoView({behavior:"smooth",block:"center"});};img.src=url;} $("promoImage").addEventListener("input",showPromoImagePreview);$("uploadPromoImage").onclick=async()=>{const file=$("promoUploadFile").files[0];if(!file){say("Pilih file gambar banner terlebih dahulu.");return;}if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){say("Format gambar tidak didukung.");return;}if(file.size>50*1024*1024){say("Ukuran file maksimal 50 MB.");return;}const key="home-banner-"+Date.now(),ext=(file.name.split(".").pop()||"webp").toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",path=key+"/"+Date.now()+"."+ext;const url=await uploadStoreAsset(file,"banners",path);if(!url)return;const {error}=await db.from("store_images").upsert({image_key:key,image_url:url,updated_at:new Date().toISOString()},{onConflict:"image_key"});if(error){say("File terunggah tetapi gagal mencatat gambar: "+error.message);return;}$("promoImage").value=url;showPromoImagePreview();await loadAll();$("promoImagePicker").value=url;say("UPLOAD BERHASIL: gambar sudah dipilih. Langkah berikutnya: tekan tombol Tambah promo / banner sekali lagi untuk menyimpan bannernya.");};
$("productsTable").onclick=async e=>{const b=e.target.closest("button");if(!b)return;const tr=b.closest("tr"),id=tr.dataset.id,p=products.find(x=>x.id===id);if(!p)return;if(b.dataset.action==="saveProduct"){const amount=tr.querySelector('[data-field="amount"]').value.trim(),raw=tr.querySelector('[data-field="price"]').value,active=tr.querySelector('[data-field="is_active"]').value==="true",priceN=Number(raw);if(!amount||!Number.isFinite(priceN)||priceN<0){say("Nominal dan harga harus valid.");return;}const iconUrl=tr.querySelector('[data-field="icon_url"]').value.trim();const {error}=await db.from("store_products").update({amount,price:Math.round(priceN),icon_url:iconUrl,is_active:active}).eq("id",id);if(error){say("Gagal menyimpan: "+error.message);return;}say("Produk "+id+" tersimpan.");await loadAll();}if(b.dataset.action==="uploadProductIcon"){const file=tr.querySelector("[data-product-icon-file]")?.files?.[0];if(!file){say("Pilih file ikon produk terlebih dahulu.");return;}const url=await uploadProductIconFile(file,id,p.game_slug);if(!url)return;const {error}=await db.from("store_products").update({icon_url:url,updated_at:new Date().toISOString()}).eq("id",id);if(error){say("Ikon terunggah tetapi gagal disimpan ke produk: "+error.message);return;}say("Ikon produk "+id+" berhasil diperbarui.");await loadAll();return;}if(b.dataset.action==="toggleProduct"){const {error}=await db.from("store_products").update({is_active:!p.is_active}).eq("id",id);if(error){say(error.message);return;}await loadAll();}if(b.dataset.action==="deleteProduct"){if(!await leoModal.confirm("Hapus produk "+id+" ("+p.amount+") secara permanen?"))return;const {error}=await db.from("store_products").delete().eq("id",id);if(error){say("Gagal menghapus produk: "+error.message);return;}say("Produk "+id+" dihapus.");await loadAll();}};
$("bulkApply").onclick=async()=>{const pct=Number($("bulkPercent").value);if(!Number.isFinite(pct)||pct<=-100){say("Masukkan persentase valid di atas -100.");return;}const q=$("productSearch").value.toLowerCase(),targets=products.filter(p=>(p.id+" "+p.amount+" "+p.game_slug).toLowerCase().includes(q));if(!targets.length){say("Tidak ada produk sesuai pencarian.");return;}if(!await leoModal.confirm("Terapkan perubahan "+pct+"% ke "+targets.length+" produk?"))return;for(let i=0;i<targets.length;i+=100){const batch=targets.slice(i,i+100);for(const p of batch){const {error}=await db.from("store_products").update({price:Math.max(0,Math.round(Number(p.price)*(1+pct/100)))}).eq("id",p.id);if(error){say("Berhenti di "+p.id+": "+error.message);return;}}}say("Perubahan harga selesai.");await loadAll();};

$("categoryOrderGame").onchange=renderCategoryOrderManager;
$("saveCategoryOrder").onclick=async()=>{
 const game=games.find(g=>g.slug===$("categoryOrderGame").value);if(!game)return;
 const inputs=[...$("categoryOrderList").querySelectorAll("[data-category-order]")];
 if(!inputs.length){say("Game ini belum memiliki kategori produk.");return;}
 const rows=inputs.map(input=>({category:input.dataset.category,position:Number(input.value)})),positions=rows.map(x=>x.position);
 if(rows.some(x=>!Number.isInteger(x.position)||x.position<1||x.position>rows.length)||new Set(positions).size!==rows.length){say("Posisi kategori harus unik dan berurutan dari 1 sampai "+rows.length+".");return;}
 const categoryOrder=rows.sort((x,y)=>x.position-y.position).map(x=>x.category),cfg={...gameConfig(game),categoryOrder};
 const description=(cleanGameDescription(game)+"\n[[LEO_CONFIG:"+JSON.stringify(cfg)+"]] ").trim();
 const {error}=await db.from("store_games").update({description,updated_at:new Date().toISOString()}).eq("slug",game.slug);
 if(error){say("Gagal menyimpan urutan kategori: "+error.message);return;}
 say("Urutan kategori "+game.name+" berhasil disimpan. Game lain tidak berubah.");
 await loadAll();$("categoryOrderGame").value=game.slug;renderCategoryOrderManager();
};
function renderRenameCategoryOptions(){
 const gameSelect=$("renameCategoryGame"),fromSelect=$("renameCategoryFrom");
 if(!gameSelect||!fromSelect)return;
 const previousGame=gameSelect.value,previousCategory=fromSelect.value;
 gameSelect.innerHTML=games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join("");
 if(games.some(g=>g.slug===previousGame))gameSelect.value=previousGame;
 const slug=gameSelect.value;
 const cats=[...new Set(products.filter(p=>p.game_slug===slug).map(p=>String(p.category||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 fromSelect.innerHTML=cats.length?cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join(""):'<option value="">Belum ada kategori</option>';
 if(cats.includes(previousCategory))fromSelect.value=previousCategory;
}
$("renameCategoryGame").onchange=renderRenameCategoryOptions;
$("renameCategoryBtn").onclick=async()=>{
 const slug=$("renameCategoryGame").value,oldName=$("renameCategoryFrom").value,newName=$("renameCategoryTo").value.trim();
 const game=games.find(g=>g.slug===slug);
 if(!game||!oldName){say("Pilih game dan kategori lama terlebih dahulu.");return;}
 if(!newName){say("Masukkan nama kategori baru.");return;}
 if(newName===oldName){say("Nama kategori baru sama dengan nama lama.");return;}
 const affected=products.filter(p=>p.game_slug===slug&&String(p.category||"").trim()===oldName);
 if(!affected.length){say("Tidak ada produk pada kategori tersebut.");return;}
 const collision=products.some(p=>p.game_slug===slug&&String(p.category||"").trim()===newName);
 const question="Ganti nama kategori '"+oldName+"' menjadi '"+newName+"' untuk "+affected.length+" produk?"+(collision?" Kategori tujuan sudah ada; produk akan digabung ke kategori tersebut.":"")+" Pengaturan urutan kategori dan skala ikon terkait juga akan disesuaikan.";
 if(!await leoModal.confirm(question))return;
 const status=$("renameCategoryStatus"),btn=$("renameCategoryBtn");btn.disabled=true;status.textContent="Memperbarui kategori dan pengaturan…";
 try{
  const moved=await db.from("store_products").update({category:newName,updated_at:new Date().toISOString()}).eq("game_slug",slug).eq("category",oldName);
  if(moved.error)throw new Error("Produk gagal diperbarui: "+moved.error.message);
  const scales=await db.from("store_image_scales").update({category:newName,updated_at:new Date().toISOString()}).eq("game_slug",slug).eq("category",oldName);
  if(scales.error)throw new Error("Produk sudah berpindah, tetapi skala ikon gagal diperbarui: "+scales.error.message);
  const cfg=gameConfig(game),order=cfg.categoryOrder.map(c=>c===oldName?newName:c);
  cfg.categoryOrder=[...new Set(order)];
  const description=(cleanGameDescription(game)+"\n[[LEO_CONFIG:"+JSON.stringify(cfg)+"]] ").trim();
  const saved=await db.from("store_games").update({description,updated_at:new Date().toISOString()}).eq("slug",slug);
  if(saved.error)throw new Error("Produk dan skala sudah diperbarui, tetapi urutan kategori gagal disesuaikan: "+saved.error.message);
  status.textContent="Kategori berhasil diganti. Memuat ulang data…";
  await loadAll();$("renameCategoryGame").value=slug;$("renameCategoryTo").value="";renderRenameCategoryOptions();
  status.textContent="Berhasil: "+affected.length+" produk dipindahkan ke kategori '"+newName+"'.";
 }catch(error){status.textContent="Gagal: "+(error.message||String(error))+" Jika sebagian data sudah berubah, muat ulang halaman dan periksa kategori sebelum mencoba lagi.";await loadAll();renderRenameCategoryOptions();}
 finally{btn.disabled=false;}
};
$("deleteCategoryBtn").onclick=async()=>{
 const slug=$("renameCategoryGame").value,category=$("renameCategoryFrom").value;
 const game=games.find(g=>g.slug===slug);
 if(!game||!category){say("Pilih game dan kategori yang ingin dihapus.");return;}
 const affected=products.filter(p=>p.game_slug===slug&&String(p.category||"").trim()===category);
 if(!affected.length){say("Kategori ini tidak memiliki produk. Muat ulang data terlebih dahulu.");return;}
 const typed=await leoModal.prompt("Hapus kategori '"+category+"' beserta "+affected.length+" produk secara permanen? Ketik HAPUS untuk melanjutkan.");
 if(typed!=="HAPUS"){say("Penghapusan dibatalkan.");return;}
 const btn=$("deleteCategoryBtn"),status=$("renameCategoryStatus");btn.disabled=true;status.textContent="Menghapus produk dan pengaturan kategori…";
 try{
  const removedProducts=await db.from("store_products").delete().eq("game_slug",slug).eq("category",category);
  if(removedProducts.error)throw new Error("Gagal menghapus produk: "+removedProducts.error.message);
  const removedScales=await db.from("store_image_scales").delete().eq("game_slug",slug).eq("category",category);
  if(removedScales.error)throw new Error("Produk sudah terhapus, tetapi pengaturan skala ikon gagal dibersihkan: "+removedScales.error.message);
  const cfg=gameConfig(game);cfg.categoryOrder=cfg.categoryOrder.filter(c=>c!==category);
  const description=(cleanGameDescription(game)+"\n[[LEO_CONFIG:"+JSON.stringify(cfg)+"]] ").trim();
  const saved=await db.from("store_games").update({description,updated_at:new Date().toISOString()}).eq("slug",slug);
  if(saved.error)throw new Error("Produk sudah terhapus, tetapi urutan kategori gagal diperbarui: "+saved.error.message);
  await loadAll();$("renameCategoryGame").value=slug;renderRenameCategoryOptions();
  $("renameCategoryTo").value="";status.textContent="Kategori '"+category+"' dan "+affected.length+" produknya berhasil dihapus.";
  say("Kategori dan "+affected.length+" produk berhasil dihapus.");
 }catch(error){status.textContent="Penghapusan tidak selesai sepenuhnya: "+(error.message||String(error))+" Muat ulang data dan periksa hasilnya sebelum mengulangi.";say(status.textContent);await loadAll();renderRenameCategoryOptions();}
 finally{btn.disabled=false;}
};
function bulkCategoryOptions(selected=""){
 const game=$("pGame").value,cats=[...new Set(products.filter(p=>p.game_slug===game).map(p=>String(p.category||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 return '<option value="">Pilih kategori…</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("")+'<option value="__new__">＋ Buat kategori baru</option>';
}
function refreshBulkProductRows(){
 const game=$("pGame").value,rows=[...$("bulkProductRows").querySelectorAll(".bulk-product-row")];
 rows.forEach(row=>{
  const select=row.querySelector("[data-bulk-category]"),old=select.value;
  select.innerHTML=bulkCategoryOptions(old);
  if(old==="__new__"||[...select.options].some(o=>o.value===old))select.value=old;
  const category=select.value==="__new__"?row.querySelector("[data-bulk-new-category]").value.trim():select.value;
  const count=category?productGroup(game,category).length:0;
  const position=row.querySelector("[data-bulk-position]");
  const preceding=rows.slice(0,rows.indexOf(row)).filter(r=>{const s=r.querySelector("[data-bulk-category]");const c=s.value==="__new__"?r.querySelector("[data-bulk-new-category]").value.trim():s.value;return c===category;}).length;
  if(row.dataset.bulkLastCategory!==category){position.value=String(count+preceding+1);row.dataset.bulkLastCategory=category;}
  const sameCategory=rows.filter(r=>{const s=r.querySelector("[data-bulk-category]");const c=s.value==="__new__"?r.querySelector("[data-bulk-new-category]").value.trim():s.value;return c===category;}).length;
  position.max=String(Math.max(1,count+sameCategory));
  if(!Number(position.value)||Number(position.value)>Number(position.max))position.value=String(count+preceding+1);
  row.querySelector("[data-bulk-new-wrap]").classList.toggle("hidden",select.value!=="__new__");
 });
}
function addBulkProductRow(){
 const row=document.createElement("div");row.className="bulk-product-row";row.style.cssText="padding:12px;border:1px solid #303d54;border-radius:10px;background:#101a29";
 row.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px"><b class="muted" data-bulk-row-number>Produk baru</b><button type="button" class="danger" data-bulk-remove style="padding:6px 9px;font-size:12px">Hapus baris</button></div><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:9px"><div class="field"><label>ID unik</label><input data-bulk-id placeholder="ml-86-diamond"></div><div class="field"><label>Nominal / nama</label><input data-bulk-amount placeholder="86 Diamonds"></div><div class="field"><label>Harga (Rp)</label><input data-bulk-price type="number" min="0" step="1" placeholder="15000"></div><div class="field"><label>Ikon produk (URL, opsional)</label><input data-bulk-icon placeholder="https://…"></div><div class="field"><label>Kategori</label><select data-bulk-category></select><div data-bulk-new-wrap class="hidden" style="margin-top:7px"><input data-bulk-new-category placeholder="Nama kategori baru"></div></div><div class="field"><label>Posisi akhir kategori</label><input data-bulk-position type="number" min="1" step="1" value="1"><small class="muted" data-bulk-position-hint>Posisi dihitung setelah semua produk batch dimasukkan.</small></div></div>';
 $("bulkProductRows").appendChild(row);
 refreshBulkProductRows();
}
$("bulkAddRow").onclick=addBulkProductRow;
$("bulkProductRows").addEventListener("click",event=>{
 const remove=event.target.closest("[data-bulk-remove]");if(!remove)return;
 const rows=$("bulkProductRows").querySelectorAll(".bulk-product-row");
 if(rows.length<=1){say("Minimal sisakan satu baris produk.");return;}
 remove.closest(".bulk-product-row").remove();refreshBulkProductRows();
});
$("bulkProductRows").addEventListener("change",event=>{
 if(event.target.matches("[data-bulk-category]")){const row=event.target.closest(".bulk-product-row");row.querySelector("[data-bulk-new-wrap]").classList.toggle("hidden",event.target.value!=="__new__");refreshBulkProductRows();}
});
$("bulkProductRows").addEventListener("input",event=>{
 if(event.target.matches("[data-bulk-new-category]"))refreshBulkProductRows();
});
$("pGame").addEventListener("change",refreshBulkProductRows);
$("bulkSaveProducts").onclick=async()=>{
 const button=$("bulkSaveProducts"),status=$("bulkProductStatus"),gameSlug=$("pGame").value;
 if(button.disabled)return;
 const rows=[...$("bulkProductRows").querySelectorAll(".bulk-product-row")];
 const payloads=rows.map((row,index)=>{
  const choice=row.querySelector("[data-bulk-category]").value;
  return {row,index,id:row.querySelector("[data-bulk-id]").value.trim(),amount:row.querySelector("[data-bulk-amount]").value.trim(),price:Number(row.querySelector("[data-bulk-price]").value),icon_url:row.querySelector("[data-bulk-icon]").value.trim(),category:choice==="__new__"?row.querySelector("[data-bulk-new-category]").value.trim():choice,position:Number(row.querySelector("[data-bulk-position]").value),game_slug:gameSlug,is_active:true};
 });
 const ids=payloads.map(p=>p.id),knownIds=new Set(products.map(p=>p.id));
 if(!gameSlug||payloads.some(p=>!p.id||!p.amount||!p.category||!Number.isFinite(p.price)||p.price<0||!Number.isInteger(p.position)||p.position<1)){
  status.textContent="Periksa kembali: game, ID, nominal, harga, kategori, dan posisi wajib valid.";return;
 }
 if(new Set(ids).size!==ids.length||ids.some(id=>knownIds.has(id))){status.textContent="Ada ID produk duplikat, baik di database maupun di antara baris batch.";return;}
 const groups=new Map();
 for(const p of payloads){p._bulkNew=true;if(!groups.has(p.category))groups.set(p.category,[]);groups.get(p.category).push(p);}
 const plans=[];
 for(const [category,newItems] of groups){
  const existing=productGroup(gameSlug,category),finalCount=existing.length+newItems.length,positions=newItems.map(p=>p.position);
  if(positions.some(pos=>pos>finalCount)||new Set(positions).size!==positions.length){status.textContent='Posisi kategori "'+category+'" harus unik dan berada di rentang 1–'+finalCount+".";return;}
  const slots=Array(finalCount).fill(null);
  newItems.forEach(p=>slots[p.position-1]=p);
  let oldIndex=0;
  for(let i=0;i<slots.length;i++)if(!slots[i])slots[i]=existing[oldIndex++];
  plans.push({category,existing,slots});
 }
 const updates=plans.flatMap(plan=>plan.slots.map((item,index)=>item&&!item._bulkNew?{id:item.id,oldOrder:Number(item.sort_order||0),newOrder:index+1}:null).filter(Boolean));
 const inserts=plans.flatMap(plan=>plan.slots.map((item,index)=>item&&item._bulkNew?{id:item.id,game_slug:item.game_slug,amount:item.amount,price:item.price,icon_url:item.icon_url,category:item.category,sort_order:index+1,is_active:true}:null).filter(Boolean));
 button.disabled=true;status.textContent="Memvalidasi dan menyimpan "+inserts.length+" produk…";
 const changed=[];
 try{
  for(const update of updates){
   const {error}=await db.from("store_products").update({sort_order:update.newOrder}).eq("id",update.id);
   if(error)throw new Error("Gagal mengatur urutan produk lama "+update.id+": "+error.message);
   changed.push(update);
  }
  const {error}=await db.from("store_products").insert(inserts);
  if(error)throw new Error("Gagal menyimpan produk baru: "+error.message);
  status.textContent=inserts.length+" produk berhasil ditambahkan ke "+groups.size+" kategori. Urutan produk lama sudah disesuaikan.";
  $("bulkProductRows").innerHTML="";addBulkProductRow();
$("discountSearch")?.addEventListener("input",renderDiscounts);
$("discountGameFilter")?.addEventListener("change",renderDiscounts);await loadAll();refreshBulkProductRows();
 }catch(error){
  status.textContent="Penyimpanan gagal: "+(error.message||String(error))+". Mengembalikan urutan produk lama…";
  let rollbackErrors=[];
  for(const item of changed.reverse()){
   const {error:rollbackError}=await db.from("store_products").update({sort_order:item.oldOrder}).eq("id",item.id);
   if(rollbackError)rollbackErrors.push(item.id);
  }
  if(rollbackErrors.length)status.textContent+=" Rollback belum tuntas untuk: "+rollbackErrors.join(", ")+". Periksa daftar produk.";
  await loadAll();
 }finally{button.disabled=false;}
};
addBulkProductRow();

$("pGame").onchange=syncProductCategoryOptions;
$("pCategory").onchange=()=>{$("pNewCategory").classList.toggle("hidden",$("pCategory").value!=="__new__");updateProductPositionHint();};
$("pNewCategory").oninput=updateProductPositionHint;$("pOrder").onchange=updateProductPositionHint;
$("addProduct").onclick=async()=>{const gameSlug=$("pGame").value,choice=$("pCategory").value,category=choice==="__new__"?$("pNewCategory").value.trim():choice,position=Number($("pOrder").value),payload={id:$("pId").value.trim(),game_slug:gameSlug,amount:$("pAmount").value.trim(),price:Number($("pPrice").value),icon_url:$("pIcon").value.trim(),category,sort_order:position,is_active:true};if(!payload.id||!payload.amount||!Number.isFinite(payload.price)||payload.price<0||!gameSlug||!category||!Number.isInteger(position)||position<1){say("Lengkapi ID, game, kategori, nominal, harga, dan posisi yang valid.");return;}if(products.some(p=>p.id===payload.id)){say("ID produk sudah digunakan. Gunakan ID yang unik.");return;}const count=productGroup(gameSlug,category).length;if(position>count+1){say("Posisi maksimal untuk kategori ini adalah "+(count+1)+".");return;}try{const shifted=await shiftProductOrders(gameSlug,category,position);const {error}=await db.from("store_products").insert(payload);if(error){for(const item of shifted.reverse())await db.from("store_products").update({sort_order:item.oldOrder}).eq("id",item.id);say("Gagal tambah produk: "+error.message);return;}say("Produk berhasil ditambahkan di posisi "+position+". Produk setelahnya otomatis bergeser.");$("pId").value=$("pAmount").value=$("pPrice").value=$("pIcon").value="";$("pIconFile").value="";previewProductIcon("");$("pCategory").value="";$("pNewCategory").value="";$("pNewCategory").classList.add("hidden");await loadAll();}catch(error){say(error.message||String(error));await loadAll();}};

$("saveGame").onclick=async()=>{const slug=$("gSlug").value.trim(),name=$("gName").value.trim();if(!slug||!name){say("Slug dan nama game wajib diisi.");return;}if($("gServerMode").value==="select"&&!$("gServerOptions").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).length){say("Mode dropdown server membutuhkan minimal satu pilihan server.");return;}const existingGame=games.find(g=>g.slug===slug);const preservedCategoryOrder=existingGame?gameConfig(existingGame).categoryOrder:[];const requestedOrder=Number($("gOrder").value)||existingGame?.sort_order||games.length+1;if(!Number.isInteger(requestedOrder)||requestedOrder<1){say("Urutan game harus berupa bilangan bulat mulai dari 1.");return;}const targetOrder=Math.min(requestedOrder,existingGame?games.length:games.length+1);const payload={slug,name,publisher:$("gPublisher").value.trim(),sort_order:existingGame?existingGame.sort_order:targetOrder,icon_url:$("gIcon").value.trim(),currency_icon_url:$("gCurrencyIcon").value.trim(),banner_url:$("gBanner").value.trim(),description:(($("gDesc").value.trim())+"\n[[LEO_CONFIG:"+JSON.stringify({useId:$("gUseId").value==="true",useServer:$("gServerMode").value!=="none",idLabel:$("gIdLabel").value==="custom"?$("gIdCustomLabel").value.trim():$("gIdLabel").value,idRequired:$("gIdRequired").value==="true",serverMode:$("gServerMode").value,serverOptions:$("gServerOptions").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,100),serverRequired:$("gServerRequired").value==="true",categoryOrder:preservedCategoryOrder})+"]]").trim(),is_active:$("gActive").value==="true",updated_at:new Date().toISOString()};const {error}=await db.from("store_games").upsert(payload,{onConflict:"slug"});if(error){say("Gagal simpan game: "+error.message);return;}try{await persistGameOrder(slug,targetOrder);}catch(orderError){say(orderError.message);await loadAll();return;}say("Game tersimpan di urutan "+targetOrder+". Game lain otomatis menyesuaikan.");await loadAll();if(games.some(g=>g.slug===slug)){$("pGame").value=slug;syncProductCategoryOptions();refreshBulkProductRows();} };
$("gamesTable").onclick=async e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.gameConfigSave){const slug=b.dataset.gameConfigSave,tr=b.closest("tr"),g=games.find(x=>x.slug===slug);if(!g||!tr)return;const cfg={...gameConfig(g),useId:tr.querySelector("[data-config-id]").value==="true",useServer:tr.querySelector("[data-config-server]").value==="true"};cfg.serverMode=cfg.useServer?(cfg.serverMode==="none"?"manual":cfg.serverMode):"none";const description=(cleanGameDescription(g)+"\n[[LEO_CONFIG:"+JSON.stringify(cfg)+"]] ").trim();const {error}=await db.from("store_games").update({description,updated_at:new Date().toISOString()}).eq("slug",slug);if(error){say("Gagal menyimpan pengaturan kolom: "+error.message);return;}say("Pengaturan Player ID dan Server untuk "+g.name+" berhasil disimpan.");await loadAll();return;}if(b.dataset.gameEdit){const g=games.find(x=>x.slug===b.dataset.gameEdit);if(!g)return;for(const [id,val] of [["gSlug",g.slug],["gName",g.name],["gPublisher",g.publisher],["gOrder",g.sort_order],["gIcon",g.icon_url||""],["gCurrencyIcon",g.currency_icon_url||""],["gBanner",g.banner_url||""],["gDesc",cleanGameDescription(g)],["gActive",String(g.is_active)],["gUseId",String(gameConfig(g).useId)],["gIdLabel",["Player ID","User ID","UID","AID","Character ID","Username"].includes(gameConfig(g).idLabel)?gameConfig(g).idLabel:"custom"],["gIdCustomLabel",["Player ID","User ID","UID","AID","Character ID","Username"].includes(gameConfig(g).idLabel)?"":gameConfig(g).idLabel],["gIdRequired",String(gameConfig(g).idRequired!==false)],["gServerMode",gameConfig(g).serverMode],["gServerOptions",gameConfig(g).serverOptions.join("\n")],["gServerRequired",String(gameConfig(g).serverRequired!==false)]])$(id).value=val;$("gIconFile").value="";$("gCurrencyIconFile").value="";$("gBannerFile").value="";$("gIconPicker").value=g.icon_url||"";$("gCurrencyIconPicker").value=g.currency_icon_url||"";$("gBannerPicker").value=g.banner_url||"";previewGameImage("icon",g.icon_url||"");previewCurrencyIcon(g.currency_icon_url||"");previewGameImage("banner",g.banner_url||"");$("saveGame").textContent="Simpan perubahan game";$("gameFormStatus").textContent="Mengedit game: "+g.name;document.querySelectorAll("[data-tab]").forEach(t=>t.classList.toggle("active",t.dataset.tab==="add-game"));["products","games","add-game","homepage","popup","promos","images","image-studio","discounts","product-info","reviews"].forEach(t=>$("tab-"+t).classList.toggle("hidden",t!=="add-game"));window.scrollTo({top:0,behavior:"smooth"});}if(b.dataset.gameToggle){const g=games.find(x=>x.slug===b.dataset.gameToggle);const {error}=await db.from("store_games").update({is_active:!g.is_active,updated_at:new Date().toISOString()}).eq("slug",g.slug);if(error){say(error.message);return;}await loadAll();}if(b.dataset.gameDelete){const g=games.find(x=>x.slug===b.dataset.gameDelete);if(!g)return;const linked=products.filter(p=>p.game_slug===g.slug);if(linked.length){say("Game tidak dihapus: masih memiliki "+linked.length+" produk. Nonaktifkan game atau hapus/pindahkan produknya terlebih dahulu.");return;}if(!await leoModal.confirm("Hapus game "+g.name+" secara permanen?"))return;const {error}=await db.from("store_games").delete().eq("slug",g.slug);if(error){say("Gagal menghapus game: "+error.message);return;}say("Game "+g.name+" dihapus.");await loadAll();}};
function resetPromoForm(){editingPromoId=null;["promoTitle","promoDesc","promoImage","promoTarget","promoValue","promoStart","promoEnd"].forEach(id=>$(id).value="");$("promoTargetPreset").value="home";$("promoTargetGame").value="";$("promoTargetGame").classList.add("hidden");$("promoTarget").readOnly=true;$("promoTarget").style.display="none";$("promoTarget").placeholder="Masukkan URL tujuan sendiri";$("promoTarget").value="https://leovbr.github.io/Leo-store/index.html";$("promoUploadFile").value="";$("promoImagePreview").removeAttribute("src");$("promoImagePreview").classList.remove("visible");$("promoOrder").value="0";$("promoType").value="none";$("addPromo").textContent="Tambah promo / banner";$("cancelPromoEdit").classList.add("hidden");}
$("cancelPromoEdit").onclick=resetPromoForm;
$("importLegacyBanners").onclick=async()=>{const btn=$("importLegacyBanners");btn.disabled=true;say("Menyiapkan banner bawaan…");try{const base="https://leovbr.github.io/Leo-store/";const defaults=[{title:"Mobile Legends",description:"TOP UP SEKARANG",image_url:base+"assets/icons/mobile-legends.webp",target_url:base+"checkout.html?game=mobile-legends",sort_order:0},{title:"Free Fire",description:"TOP UP SEKARANG",image_url:base+"assets/icons/free-fire.webp",target_url:base+"checkout.html?game=free-fire",sort_order:1},{title:"PUBG Mobile",description:"TOP UP SEKARANG",image_url:base+"assets/icons/pubg-mobile.webp",target_url:base+"checkout.html?game=pubg-mobile",sort_order:2}];const known=new Set(promos.map(p=>(p.title||"").trim().toLowerCase()));const missing=defaults.filter(p=>!known.has(p.title.toLowerCase()));if(!missing.length){say("Banner bawaan sudah terdaftar. Lihat daftar di bawah lalu pilih Edit atau Aktifkan.");return;}const now=Date.now(),hasActive=promos.some(p=>p.is_active&&p.image_url&&p.target_url&&(!p.starts_at||new Date(p.starts_at).getTime()<=now)&&(!p.ends_at||new Date(p.ends_at).getTime()>=now));let inserted=0;for(const p of missing){const {error}=await db.from("store_promos").insert({...p,discount_type:"none",discount_value:0,is_active:!hasActive});if(error){say("Gagal memasukkan "+p.title+": "+error.message+" ("+inserted+" banner berhasil ditambahkan)");return;}inserted++;}say(inserted+" banner bawaan berhasil dimasukkan. "+(hasActive?"Banner baru dibuat nonaktif agar tidak menggandakan banner aktif.":"Banner baru aktif."));await loadAll();}catch(err){say("Impor banner gagal: "+(err?.message||String(err)));}finally{btn.disabled=false;}};
$("addPromo").onclick=async()=>{
 const btn=$("addPromo");
 if(btn.disabled)return;
 btn.disabled=true;
 say("Memproses penyimpanan banner…");
 try{
  const title=$("promoTitle").value.trim(),description=$("promoDesc").value.trim();
  const imageUrl=$("promoImage").value.trim();
  const mode=$("promoTargetPreset").value;
  let targetUrl=$("promoTarget").value.trim();
  if(mode==="home")targetUrl="https://leovbr.github.io/Leo-store/index.html";
  else if(mode==="shop")targetUrl="https://leovbr.github.io/Leo-store/shop.html";
  else if(mode==="order")targetUrl="https://leovbr.github.io/Leo-store/order.html";
  else if(mode==="game"){
   const slug=$("promoTargetGame").value;
   if(!slug){say("Pilih game tujuan checkout terlebih dahulu.");$("promoTargetGame").classList.remove("hidden");$("promoTargetGame").scrollIntoView({behavior:"smooth",block:"center"});$("promoTargetGame").focus();return;}
   targetUrl="https://leovbr.github.io/Leo-store/checkout.html?game="+encodeURIComponent(slug);
  }else if(mode==="custom")targetUrl=$("promoTarget").value.trim();
  if(!targetUrl&&mode!=="custom"){targetUrl="https://leovbr.github.io/Leo-store/index.html";$("promoTargetPreset").value="home";}
  if(!targetUrl&&mode==="custom"){say("Masukkan URL tujuan sendiri atau pilih tujuan otomatis seperti Beranda.");$("promoTarget").focus();return;}
  $("promoTarget").value=targetUrl;
  const validHttpUrl=/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(targetUrl);
  if(!validHttpUrl){say("URL tujuan tidak valid. Pilih tujuan otomatis atau isi URL lengkap yang diawali http:// atau https://.");if(mode==="custom")$("promoTarget").focus();return;}
  if(!imageUrl){say("Gambar belum dipilih. Pilih gambar dari perpustakaan atau upload foto banner terlebih dahulu.");$("promoImagePicker").scrollIntoView({behavior:"smooth",block:"center"});return;}
  const iso=id=>$(id).value?new Date($(id).value).toISOString():null;
  const payload={title,description,image_url:imageUrl,target_url:targetUrl,discount_type:$("promoType").value,discount_value:Number($("promoValue").value)||0,starts_at:iso("promoStart"),ends_at:iso("promoEnd"),sort_order:Number($("promoOrder").value)||0,is_active:true};
  if(payload.ends_at&&payload.starts_at&&payload.ends_at<payload.starts_at){say("Waktu selesai harus setelah waktu mulai.");return;}
  say(editingPromoId?"Menyimpan perubahan banner ke database…":"Menyimpan banner baru ke database…");
  const result=editingPromoId
   ?await db.from("store_promos").update(payload).eq("id",editingPromoId)
   :await db.from("store_promos").insert(payload);
  if(result.error){say("GAGAL MENYIMPAN BANNER: "+result.error.message);return;}
  say(editingPromoId?"Banner / promo berhasil diperbarui.":"Banner / promo berhasil ditambahkan.");
  resetPromoForm();
  await loadAll();
 }catch(err){
  say("ERROR saat menyimpan banner: "+(err&&err.message?err.message:String(err))+". Coba tekan sekali lagi; jika berulang, kirim teks status ini.");
 }finally{
  btn.disabled=false;
 }
};
$("promosTable").onclick=async e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.promoEdit){const p=promos.find(x=>String(x.id)===b.dataset.promoEdit);if(!p)return;editingPromoId=p.id;for(const [id,val] of [["promoTitle",p.title],["promoDesc",p.description],["promoImage",p.image_url],["promoTarget",p.target_url],["promoType",p.discount_type],["promoValue",p.discount_value],["promoStart",p.starts_at?new Date(p.starts_at).toISOString().slice(0,16):""],["promoEnd",p.ends_at?new Date(p.ends_at).toISOString().slice(0,16):""],["promoOrder",p.sort_order??0]])$(id).value=val??"";$("addPromo").textContent="Simpan perubahan";$("cancelPromoEdit").classList.remove("hidden");showPromoImagePreview();$("tab-promos").scrollIntoView({behavior:"smooth",block:"start"});return;}if(b.dataset.promoToggle){const p=promos.find(x=>String(x.id)===b.dataset.promoToggle);const {error}=await db.from("store_promos").update({is_active:!p.is_active}).eq("id",p.id);if(error){say(error.message);return;}await loadAll();}if(b.dataset.promoDelete){if(!await leoModal.confirm("Hapus promo ini?"))return;const {error}=await db.from("store_promos").delete().eq("id",b.dataset.promoDelete);if(error){say(error.message);return;}await loadAll();}};
$("imagesTable").onclick=async e=>{const del=e.target.closest("[data-delete-image]");if(del){const item=images.find(x=>x.image_key===del.dataset.deleteImage);if(!item)return;const url=String(item.image_url||"").trim();const usedByGame=games.some(g=>String(g.icon_url||"").trim()===url||String(g.currency_icon_url||"").trim()===url||String(g.banner_url||"").trim()===url);const usedByProduct=products.some(p=>String(p.icon_url||"").trim()===url);const usedByPromo=promos.some(p=>String(p.image_url||"").trim()===url);const usedByScale=imageScales.some(x=>String(x.icon_url||"").trim()===url);if(usedByGame||usedByProduct||usedByPromo||usedByScale){say("Tidak dihapus: gambar masih dipakai "+(usedByGame?"oleh game ":"")+(usedByProduct?"oleh produk ":"")+(usedByPromo?"oleh promo":(usedByScale?"oleh pengaturan ikon kategori/produk":""))+". Ganti URL di data terkait dan simpan dulu.");return;}if(!await leoModal.confirm("Hapus file gambar dan catatan perpustakaannya? Gambar yang masih dipakai akan dilindungi. Tindakan ini permanen."))return;let path="";try{if(window.LEOR2Assets.isR2Url(url)){path=window.LEOR2Assets.keyFromUrl(url);if(!path)throw new Error("key R2 tidak valid");const sessionResult=await db.auth.getSession(),token=sessionResult?.data?.session?.access_token;await window.LEOR2Assets.remove(path,token);}else{const marker="/storage/v1/object/public/leo-store-images/";const rawUrl=String(url);const pos=rawUrl.indexOf(marker);if(pos<0){say("Gagal: URL bukan aset R2 atau file bucket leo-store-images.");return;}path=decodeURIComponent(rawUrl.slice(pos+marker.length).split(/[?#]/)[0]);if(!path||path.split("/").some(part=>part===".."))throw new Error("path tidak valid");const removed=await db.storage.from("leo-store-images").remove([path]);if(removed.error)throw removed.error;const remaining=await db.storage.from("leo-store-images").list(path.includes("/")?path.slice(0,path.lastIndexOf("/")):"",{search:path.split("/").pop(),limit:100});if(remaining.error)throw remaining.error;const filename=path.split("/").pop();if((remaining.data||[]).some(x=>x.name===filename))throw new Error("File masih terdeteksi di Storage setelah penghapusan.");}}catch(err){say("Penghapusan file gagal: "+(err&&err.message?err.message:"URL tidak valid"));return;}const deleted=await db.from("store_images").delete().eq("image_key",item.image_key).select("image_key");if(deleted.error){say("File Storage sudah terhapus, tetapi catatan perpustakaan gagal dihapus: "+deleted.error.message);await loadAll();return;}if(!deleted.data||!deleted.data.length){say("File Storage sudah terhapus, tetapi database menolak menghapus catatan perpustakaan. Periksa DELETE policy tabel store_images.");await loadAll();return;}await loadAll();say("Berhasil: file Storage dan catatan perpustakaan sudah dihapus.");}catch(err){say("Penghapusan gagal: "+(err.message||String(err)));}return;}const copy=e.target.closest("[data-copy-image]");if(!copy)return;try{await navigator.clipboard.writeText(copy.dataset.copyImage);say("URL gambar disalin.");}catch(_){say("Salin URL dari kolom URL publik.");}};$("uploadImage").onclick=async()=>{const file=$("imageFile").files[0];if(!file){say("Pilih foto terlebih dahulu.");return;}const baseName=(file.name.replace(/\.[^.]+$/,"").toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,35)||"gambar"),key=baseName+"-"+Date.now();if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){say("Format gambar tidak didukung.");return;}if(file.size>50*1024*1024){say("Ukuran file maksimal 50 MB.");return;}const ext=(file.name.split(".").pop()||"webp").toLowerCase().replace(/[^a-z0-9]/g,"")||"webp",path=key+"/"+Date.now()+"."+ext;const pub=await uploadStoreAsset(file,"library",path);if(!pub)return;const {error}=await db.from("store_images").upsert({image_key:key,image_url:pub,updated_at:new Date().toISOString()},{onConflict:"image_key"});if(error){say("Gambar terunggah, tetapi gagal mencatat URL: "+error.message);return;}say("Upload berhasil: "+pub);$("imageFile").value="";await loadAll();};
async function loadAdminReviews(){
 const status=$("adminReviewsStatus"),table=$("adminReviewsTable");
 if(!status||!table)return;
 status.textContent="Memuat ulasan pelanggan…";table.innerHTML="";
 try{
  const sessionResult=await db.auth.getSession(),token=sessionResult?.data?.session?.access_token;
  if(!token)throw new Error("Sesi admin tidak ditemukan. Login kembali.");
  const response=await fetch(API+"/api/admin/reviews",{headers:{Authorization:"Bearer "+token},cache:"no-store"});
  const data=await response.json();
  if(!response.ok||!data.ok)throw new Error(data.error||"Gagal memuat ulasan.");
  const items=Array.isArray(data.items)?data.items:[];
  status.textContent=items.length+" ulasan tersimpan.";
  if(!items.length){table.innerHTML='<p class="muted">Belum ada ulasan pelanggan.</p>';return;}
  table.innerHTML='<table><thead><tr><th>ID</th><th>Pelanggan</th><th>Transaksi</th><th>Produk</th><th>Rating</th><th>Ulasan</th><th>Tanggal</th><th>Aksi</th></tr></thead><tbody>'+items.map(item=>'<tr><td><b>#'+String(Number(item.reviewNumber)||0).padStart(3,"0")+'</b></td><td>'+esc(String(item.displayName||"Pelanggan LEOOSTORE").replace(/ #\d{3,}$/,""))+'</td><td><small>'+esc(item.orderId||"—")+'</small><br><small>'+esc(item.status||"")+'</small></td><td>'+esc(item.productName||"")+'<br><small>'+esc(item.denomination||"")+'</small></td><td>'+("★".repeat(Math.max(0,Math.min(5,Number(item.rating)||0))))+'</td><td>'+esc(item.comment||"—")+'</td><td>'+esc(item.createdAt?new Date(item.createdAt).toLocaleString("id-ID"):"—")+'</td><td><button type="button" class="danger" data-review-delete="'+esc(item.orderId)+'">Hapus</button></td></tr>').join("")+'</tbody></table>';
 }catch(error){status.textContent="Gagal: "+(error.message||String(error));}
}
$("adminReviewsTable").addEventListener("click",async event=>{
 const button=event.target.closest("[data-review-delete]");if(!button)return;
 const orderId=button.dataset.reviewDelete;
 if(!await leoModal.confirm("Hapus ulasan "+(button.closest("tr")?.querySelector("td")?.textContent||"ini")+" secara permanen? Ulasan akan hilang dari halaman publik dan rating dihitung ulang."))return;
 button.disabled=true;
 try{
  const sessionResult=await db.auth.getSession(),token=sessionResult?.data?.session?.access_token;
  if(!token)throw new Error("Sesi admin tidak ditemukan. Login kembali.");
  const response=await fetch(API+"/api/admin/reviews/delete",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({orderId})});
  const data=await response.json();
  if(!response.ok||!data.ok)throw new Error(data.error||"Gagal menghapus ulasan.");
  await loadAdminReviews();
 }catch(error){button.disabled=false;$("adminReviewsStatus").textContent="Gagal menghapus: "+(error.message||String(error));}
});
$("infoSearch").addEventListener("input",renderProductInfo);
$("infoGameFilter").addEventListener("change",renderProductInfo);
$("infoProductsTable").addEventListener("change",event=>{if(event.target.matches("[data-info-select-visible]")){$("infoProductsTable").querySelectorAll("[data-info-select]").forEach(cb=>cb.checked=event.target.checked);}const count=$("infoProductsTable").querySelectorAll("[data-info-select]:checked").length;$("bulkInfoCount").textContent=count+" produk dipilih";});
$("infoProductsTable").addEventListener("click",async event=>{const button=event.target.closest("[data-save-info]");if(!button)return;const row=button.closest("tr[data-info-id]"),id=row?.dataset.infoId,p=products.find(x=>String(x.id)===String(id));if(!p)return;const info=row.querySelector("[data-info-text]").value.trim();if(info.length>3000){say("Informasi maksimal 3.000 karakter.");return;}button.disabled=true;const {error}=await db.from("store_products").update({info_text:info,updated_at:new Date().toISOString()}).eq("id",id);button.disabled=false;if(error){say("Gagal menyimpan informasi: "+error.message);return;}say("Informasi "+p.amount+" berhasil disimpan.");await loadAll();});
$("applyBulkInfo").addEventListener("click",async()=>{const ids=[...$("infoProductsTable").querySelectorAll("[data-info-select]:checked")].map(cb=>cb.value);const info=$("bulkInfoText").value.trim();if(!ids.length){say("Pilih minimal satu produk terlebih dahulu.");return;}if(!info){say("Tulis informasi yang ingin diterapkan.");return;}if(info.length>3000){say("Informasi maksimal 3.000 karakter.");return;}if(!confirm("Terapkan informasi yang sama ke "+ids.length+" produk terpilih? Informasi lama akan diganti."))return;const button=$("applyBulkInfo");button.disabled=true;const {error}=await db.from("store_products").update({info_text:info,updated_at:new Date().toISOString()}).in("id",ids);button.disabled=false;if(error){say("Gagal menerapkan informasi: "+error.message);return;}say("Informasi berhasil diterapkan ke "+ids.length+" produk.");await loadAll();});
$("discountSearch").addEventListener("input",renderDiscounts);
$("discountGameFilter").addEventListener("change",renderDiscounts);
$("discountsTable").addEventListener("input",event=>{const row=event.target.closest("tr[data-discount-id]");if(row)updateDiscountPreview(row);});
$("discountsTable").addEventListener("change",event=>{const row=event.target.closest("tr[data-discount-id]");if(row)updateDiscountPreview(row);});
$("discountsTable").addEventListener("click",async event=>{
 const button=event.target.closest("[data-save-discount]");if(!button)return;
 const row=button.closest("tr[data-discount-id]"),id=row?.dataset.discountId,p=products.find(x=>String(x.id)===String(id));if(!p)return;
 const type=row.querySelector("[data-discount-type]").value,value=Number(row.querySelector("[data-discount-value]").value),active=row.querySelector("[data-discount-active]").value==="true";
 if(!Number.isSafeInteger(value)||value<0||(type==="percent"&&value>100)){say("Nilai diskon tidak valid. Persentase harus 0–100 dan potongan Rupiah harus bilangan bulat positif.");return;}
 if(type==="fixed"&&value>Number(p.price)){say("Potongan tidak boleh melebihi harga normal produk.");return;}
 button.disabled=true;
 const {error}=await db.from("store_products").update({discount_type:type,discount_value:value,discount_active:active,updated_at:new Date().toISOString()}).eq("id",id);
 button.disabled=false;
 if(error){say("Gagal menyimpan diskon "+id+": "+error.message);return;}
 say("Diskon "+p.amount+" berhasil disimpan.");await loadAll();
});

// Recover the session even if leo-admin-ready fired before this file attached its listener.
window.LEOAdminAuth.ready.then(session=>{if(session?.user)auth(session.user);}).catch(error=>{console.error("[LEOOSTORE admin] Session bootstrap failed",error);say("Gagal memulihkan sesi admin: "+(error?.message||String(error)));});
})();
