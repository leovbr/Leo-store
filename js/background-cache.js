/* LEOOSTORE — low-priority preparation of public pages and assets. */
(() => {
  "use strict";
  if (!("serviceWorker" in navigator) || location.protocol !== "https:" || window.__LEO_BACKGROUND_CACHE__) return;
  window.__LEO_BACKGROUND_CACHE__ = true;

  const root = new URL("./", location.href);
  const priorityPages = ["index.html", "shop.html", "checkout.html", "order.html", "payment.html"];
  const isLocal = value => {
    try {
      const url = new URL(value, location.href);
      return url.origin === location.origin && url.pathname.startsWith(root.pathname);
    } catch (_) { return false; }
  };
  const idle = callback => {
    if ("requestIdleCallback" in window) requestIdleCallback(callback, { timeout: 4000 });
    else setTimeout(() => callback({ timeRemaining: () => 8 }), 1200);
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  let queue = [];
  let running = false;
  let lastInteraction = Date.now();
  const noteInteraction = () => { lastInteraction = Date.now(); };
  ["pointerdown", "touchstart", "keydown", "wheel", "scroll"].forEach(type =>
    window.addEventListener(type, noteInteraction, { passive: true })
  );

  async function fetchOne(task) {
    try {
      const response = await fetch(task.url, { credentials: "same-origin" });
      if (!response.ok) return;
      if (task.type !== "page") return;
      const html = await response.text();
      const parsed = new DOMParser().parseFromString(html, "text/html");
      const refs = [
        ...[...parsed.querySelectorAll('link[rel~="stylesheet"][href]')].map(node => node.getAttribute("href")),
        ...[...parsed.querySelectorAll("script[src]")].map(node => node.getAttribute("src"))
      ];
      refs.forEach(ref => {
        if (!ref) return;
        const absolute = new URL(ref, task.url).href;
        if (isLocal(absolute) && !seenAssets.has(absolute)) {
          seenAssets.add(absolute);
          queue.push({ type: "asset", url: absolute });
        }
      });
    } catch (_) {}
  }

  const seenAssets = new Set();
  function scheduleNext() {
    if (running || !queue.length) return;
    if (document.visibilityState !== "visible" || navigator.connection?.saveData ||
        /(^|-)2g$/.test(navigator.connection?.effectiveType || "")) return;
    if (Date.now() - lastInteraction < 1400) {
      setTimeout(scheduleNext, 900);
      return;
    }
    idle(async deadline => {
      if (running || document.visibilityState !== "visible") return;
      if (!deadline.didTimeout && deadline.timeRemaining() < 8) { setTimeout(scheduleNext, 700); return; }
      if (Date.now() - lastInteraction < 1200) { setTimeout(scheduleNext, 900); return; }
      running = true;
      const task = queue.shift();
      if (task && isLocal(task.url)) await fetchOne(task);
      running = false;
      if (queue.length) setTimeout(scheduleNext, 500);
    });
  }

  async function start() {
    try {
      await wait(3500);
      if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || "")) return;
      await navigator.serviceWorker.register(new URL("service-worker.js", root).href, { scope: root.pathname });
      await navigator.serviceWorker.ready;
      try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch (_) {}

      const currentPath = new URL(location.href).pathname;
      queue = priorityPages
        .map(path => new URL(path, root).href)
        .filter(url => new URL(url).pathname !== currentPath)
        .map(url => ({ type: "page", url }));
      scheduleNext();
    } catch (error) {
      console.warn("[LEOOSTORE] Background cache preparation skipped:", error);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") scheduleNext();
  });
  window.addEventListener("load", start, { once: true });
  if (document.readyState === "complete") start();
})();