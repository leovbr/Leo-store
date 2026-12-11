(() => {
  const SUPABASE_URL = "https://tvdbrqskvuukxvqaqjom.supabase.co";
  const SUPABASE_KEY = "sb_publishable_2f-IadmcnaYzoCb_8Iko0w_pFp9u8eF";
  const DISMISS_KEY = "leoostore-home-popup-dismissed-v1";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ratios = ["16:9","1:1","3:4"];
  function installStyles() {
    if (document.getElementById("leoHomePopupStyles")) return;
    const style=document.createElement("style");
    style.id="leoHomePopupStyles";
    style.textContent=[
      ".leo-home-popup-backdrop{position:fixed;inset:0;z-index:100500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,18,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .2s ease}",
      ".leo-home-popup-backdrop[hidden]{display:none!important}.leo-home-popup-backdrop.is-open{opacity:1}",
      ".leo-home-popup-card{position:relative;width:min(100%,480px);max-height:min(88dvh,760px);overflow:auto;border:1px solid rgba(167,139,250,.38);border-radius:20px;background:linear-gradient(155deg,#111a2c,#080f1d 75%);color:#f8fafc;box-shadow:0 24px 80px rgba(0,0,0,.58),0 0 24px rgba(124,58,237,.12);padding:12px}",
      ".leo-home-popup-close{position:absolute;top:20px;right:20px;z-index:3;width:38px;height:38px;border:1px solid rgba(255,255,255,.2);border-radius:50%;background:rgba(9,15,29,.84);color:#fff;font-size:25px;line-height:1;cursor:pointer}",
      ".leo-home-popup-eyebrow{margin:2px 48px 10px 4px;color:#b9a0ff;font-size:10px;font-weight:800;letter-spacing:1.5px}",
      ".leo-home-popup-media{width:100%;height:min(52dvh,420px);display:grid;place-items:center;overflow:hidden;border-radius:13px;background:#080d19;border:1px solid rgba(167,139,250,.14)}",
      ".leo-home-popup-media img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}",
      ".leo-home-popup-copy{padding:16px 7px 6px}.leo-home-popup-copy h2{margin:0 0 7px;color:#fff;font-size:clamp(18px,5vw,23px);line-height:1.25;font-weight:800}",
      ".leo-home-popup-copy p{margin:0;color:#b9c5d8;font-size:13px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}",
      ".leo-home-popup-controls{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 3px 2px}",
      ".leo-home-popup-nav{width:36px;height:36px;flex:0 0 36px;border:1px solid rgba(167,139,250,.3);border-radius:11px;background:#18243a;color:#fff;font-size:21px;cursor:pointer}",
      ".leo-home-popup-nav:disabled{opacity:.3;cursor:default}.leo-home-popup-count{color:#cbd5e1;font-size:12px;font-variant-numeric:tabular-nums}",
      ".leo-home-popup-dots{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;flex:1}",
      ".leo-home-popup-dot{width:6px;height:6px;padding:0;border:0;border-radius:50%;background:#566078;cursor:pointer}.leo-home-popup-dot.active{width:18px;border-radius:6px;background:#a78bfa}",
      ".leo-home-popup-dismiss{display:flex;align-items:center;gap:8px;padding:10px 4px 2px;color:#9eabc0;font-size:11px;cursor:pointer}.leo-home-popup-dismiss input{width:15px;height:15px;accent-color:#8b5cf6}",
      "@media(max-width:480px){.leo-home-popup-card{padding:10px;border-radius:17px}.leo-home-popup-media{height:min(49dvh,360px)}.leo-home-popup-close{top:17px;right:17px}}",
      "@media(prefers-reduced-motion:reduce){.leo-home-popup-backdrop{transition:none}}"
    ].join("");
    document.head.appendChild(style);
  }
  function buildPopup(config) {
    const slides=Array.isArray(config.slides)?config.slides.filter(s=>s&&/^https?:\/\//i.test(String(s.image_url||""))&&ratios.includes(s.aspect_ratio)): [];
    if(!config.enabled||!slides.length)return;
    if(config.dismiss_once_per_session){try{if(sessionStorage.getItem(DISMISS_KEY)==="1")return;}catch(_){}}
    installStyles();
    const root=document.createElement("div");root.className="leo-home-popup-backdrop";root.hidden=true;root.setAttribute("role","presentation");
    root.innerHTML='<div class="leo-home-popup-card" role="dialog" aria-modal="true" aria-label="Informasi dan promosi LEOOSTORE"><button type="button" class="leo-home-popup-close" aria-label="Tutup popup">×</button><div class="leo-home-popup-eyebrow">INFORMASI & PROMO LEOOSTORE</div><div class="leo-home-popup-media"><img alt=""></div><div class="leo-home-popup-copy"><h2></h2><p></p></div><div class="leo-home-popup-controls"><button type="button" class="leo-home-popup-nav" data-popup-prev aria-label="Slide sebelumnya">‹</button><div class="leo-home-popup-dots"></div><span class="leo-home-popup-count">1 / '+slides.length+'</span><button type="button" class="leo-home-popup-nav" data-popup-next aria-label="Slide berikutnya">›</button></div>'+(config.dismiss_once_per_session?'<label class="leo-home-popup-dismiss"><input type="checkbox"> Jangan tampilkan lagi selama sesi ini</label>':"")+'</div>';
    document.body.appendChild(root);
    const card=root.querySelector(".leo-home-popup-card"),img=root.querySelector(".leo-home-popup-media img"),title=root.querySelector("h2"),description=root.querySelector("p"),dots=root.querySelector(".leo-home-popup-dots"),count=root.querySelector(".leo-home-popup-count"),prev=root.querySelector("[data-popup-prev]"),next=root.querySelector("[data-popup-next]"),dismiss=root.querySelector(".leo-home-popup-dismiss input");
    let current=0,startX=0,startY=0,dragging=false,previousOverflow="";
    function render(){
      const slide=slides[current],shared=config.text_mode==="shared",heading=shared?config.shared_title:slide.title,copy=shared?config.shared_description:slide.description;
      img.src=slide.image_url;img.alt=String(heading||"Informasi LEOOSTORE");img.style.aspectRatio=slide.aspect_ratio.replace(":"," / ");
      title.textContent=String(heading||"");description.textContent=String(copy||"");title.hidden=!heading;description.hidden=!copy;root.querySelector(".leo-home-popup-copy").hidden=!heading&&!copy;
      count.textContent=(current+1)+" / "+slides.length;dots.querySelectorAll("button").forEach((dot,i)=>dot.classList.toggle("active",i===current));prev.disabled=slides.length<2;next.disabled=slides.length<2;
    }
    function close(){
      if(dismiss&&dismiss.checked){try{sessionStorage.setItem(DISMISS_KEY,"1");}catch(_){}}
      root.classList.remove("is-open");root.hidden=true;document.body.style.overflow=previousOverflow;
    }
    slides.forEach((slide,i)=>{const dot=document.createElement("button");dot.type="button";dot.className="leo-home-popup-dot"+(i===0?" active":"");dot.setAttribute("aria-label","Buka slide "+(i+1));dot.addEventListener("click",()=>{current=i;render();});dots.appendChild(dot);});
    root.querySelector(".leo-home-popup-close").addEventListener("click",close);root.addEventListener("click",e=>{if(e.target===root)close();});
    prev.addEventListener("click",()=>{current=(current-1+slides.length)%slides.length;render();});next.addEventListener("click",()=>{current=(current+1)%slides.length;render();});
    card.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;startX=e.clientX;startY=e.clientY;dragging=true;},{passive:true});
    card.addEventListener("pointerup",e=>{if(!dragging)return;dragging=false;const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25){current=(current+(dx<0?1:-1)+slides.length)%slides.length;render();}},{passive:true});
    card.addEventListener("pointercancel",()=>{dragging=false;},{passive:true});
    document.addEventListener("keydown",function onKey(e){if(root.hidden)return;if(e.key==="Escape"){close();document.removeEventListener("keydown",onKey);}else if(e.key==="ArrowRight"){current=(current+1)%slides.length;render();}else if(e.key==="ArrowLeft"){current=(current-1+slides.length)%slides.length;render();}});
    render();
    window.setTimeout(()=>{previousOverflow=document.body.style.overflow;root.hidden=false;document.body.style.overflow="hidden";requestAnimationFrame(()=>root.classList.add("is-open"));},650);
  }
  document.addEventListener("DOMContentLoaded",async()=>{
    if(!window.supabase||!window.supabase.createClient)return;
    try{const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);const {data,error}=await db.from("store_homepage_settings").select("popup_config").eq("id",1).maybeSingle();if(error)throw error;if(data&&data.popup_config)buildPopup(data.popup_config);}
    catch(error){console.warn("Popup homepage LEOOSTORE tidak dapat dimuat:",error);}
  });
})();