/* LEOOSTORE — fullscreen-to-inline status intro */
(() => {
  "use strict";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seenState = new WeakMap();
  const selectors = "#orderContainer, #paymentContainer";

  function animateStatusArt(art) {
    if (!art || reduceMotion || typeof art.animate !== "function") return;
    const host = art.closest(selectors);
    if (!host) return;

    const state = [...art.classList].find(name => name.startsWith("is-")) || "default";
    if (seenState.get(host) === state) return;
    seenState.set(host, state);

    const rect = art.getBoundingClientRect();
    const vw = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    const vh = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
    if (!rect.width || !rect.height || !vw || !vh) return;

    const bodyOverflow = document.body.style.overflow;
    const inline = {
      position: art.style.position,
      inset: art.style.inset,
      top: art.style.top,
      left: art.style.left,
      right: art.style.right,
      bottom: art.style.bottom,
      width: art.style.width,
      height: art.style.height,
      maxWidth: art.style.maxWidth,
      maxHeight: art.style.maxHeight,
      margin: art.style.margin,
      borderRadius: art.style.borderRadius,
      zIndex: art.style.zIndex,
      transform: art.style.transform,
      transformOrigin: art.style.transformOrigin,
      boxSizing: art.style.boxSizing
    };

    document.body.style.overflow = "hidden";
    Object.assign(art.style, {
      position: "fixed",
      inset: "auto",
      top: "0",
      left: "0",
      right: "auto",
      bottom: "auto",
      width: vw + "px",
      height: vh + "px",
      maxWidth: "none",
      maxHeight: "none",
      margin: "0",
      borderRadius: "0",
      zIndex: "10000",
      transform: "none",
      transformOrigin: "top left",
      boxSizing: "border-box"
    });
    art.classList.add("leo-intro-fullscreen");

    const targetTransform = "translate(" + rect.left + "px," + rect.top + "px) scale(" + (rect.width / vw) + "," + (rect.height / vh) + ")";
    const animation = art.animate([
      { transform: "translate(0,0) scale(1,1)", borderRadius: "0px" },
      { transform: targetTransform, borderRadius: getComputedStyle(art).borderRadius || "20px" }
    ], {
      duration: 1450,
      easing: "cubic-bezier(.18,.78,.22,1)",
      fill: "forwards"
    });

    animation.onfinish = () => {
      art.classList.remove("leo-intro-fullscreen");
      Object.assign(art.style, inline);
      document.body.style.overflow = bodyOverflow;
    };
    animation.oncancel = () => {
      art.classList.remove("leo-intro-fullscreen");
      Object.assign(art.style, inline);
      document.body.style.overflow = bodyOverflow;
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
    const targets = document.querySelectorAll(selectors);
    targets.forEach(target => observer.observe(target, { childList: true, subtree: true }));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
