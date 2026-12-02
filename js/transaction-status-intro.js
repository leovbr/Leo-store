/* LEOOSTORE — status banner rises from fullscreen into its normal slot */
(() => {
  "use strict";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seenState = new WeakMap();
  const selectors = "#orderContainer, #paymentContainer";
  const DURATION = 3000;

  function animateStatusArt(art) {
    if (!art || reduceMotion || typeof art.animate !== "function") return;
    const host = art.closest(selectors);
    if (!host) return;
    const state = [...art.classList].find(name => name.startsWith("is-")) || "default";
    if (seenState.get(host) === state) return;

    const rect = art.getBoundingClientRect();
    const vw = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    const vh = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
    if (!rect.width || !rect.height || !vw || !vh) return;
    seenState.set(host, state);

    const bodyOverflow = document.body.style.overflow;
    const inline = {
      position: art.style.position,
      top: art.style.top,
      left: art.style.left,
      right: art.style.right,
      bottom: art.style.bottom,
      width: art.style.width,
      height: art.style.height,
      maxWidth: art.style.maxWidth,
      maxHeight: art.style.maxHeight,
      margin: art.style.margin,
      zIndex: art.style.zIndex,
      boxSizing: art.style.boxSizing
    };

    // The banner itself fills the viewport below the navbar. Its bottom edge
    // then travels upward while the banner docks into its original layout slot.
    const startTop = Math.max(0, rect.top);
    const fullscreenHeight = Math.max(rect.height, vh - startTop);
    document.body.style.overflow = "hidden";
    Object.assign(art.style, {
      position: "fixed",
      top: startTop + "px",
      left: "0",
      right: "auto",
      bottom: "auto",
      width: vw + "px",
      height: fullscreenHeight + "px",
      maxWidth: "none",
      maxHeight: "none",
      margin: "0",
      zIndex: "10000",
      boxSizing: "border-box"
    });
    art.classList.add("leo-intro-fullscreen");

    const animation = art.animate([
      { height: fullscreenHeight + "px" },
      { height: rect.height + "px" }
    ], {
      duration: DURATION,
      easing: "cubic-bezier(.22,.72,.22,1)",
      fill: "forwards"
    });

    animation.onfinish = () => {
      art.classList.remove("leo-intro-fullscreen");
      Object.assign(art.style, inline);
      document.body.style.overflow = bodyOverflow;
      animation.cancel();
    };
  }

  function scan(node) {
    if (!(node instanceof Element)) return;
    if (node.matches(".leo-status-art")) animateStatusArt(node);
    node.querySelectorAll?.(".leo-status-art").forEach(animateStatusArt);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(scan);
  });

  function start() {
    document.querySelectorAll(".leo-status-art").forEach(animateStatusArt);
    document.querySelectorAll(selectors).forEach(target => observer.observe(target, { childList: true, subtree: true }));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
