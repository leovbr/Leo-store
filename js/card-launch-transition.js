/* LEOOSTORE — card launch feedback before opening checkout. */
(function(){
  "use strict";
  const DELAY=240;
  document.addEventListener("click",function(event){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const card=event.target.closest("a.home-game-card, a.product-card");
    if(!card||card.hasAttribute("download")||(card.target&&card.target!=="_self"))return;
    let destination;
    try{destination=new URL(card.href,window.location.href);}catch(_){return;}
    if(destination.origin!==window.location.origin||!/(^|\/)checkout\.html$/.test(destination.pathname))return;
    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(card.dataset.launching==="true"){event.preventDefault();return;}
    event.preventDefault();
    card.dataset.launching="true";
    card.classList.add("is-launching");
    window.setTimeout(function(){window.location.assign(destination.href);},DELAY);
  },true);
})();
