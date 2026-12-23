/* LEOOSTORE — idle-time background preparation for public pages/assets. */
(() => {
  "use strict";
  if (!("serviceWorker" in navigator) || location.protocol !== "https:" || window.__LEO_BACKGROUND_CACHE__) return;
  window.__LEO_BACKGROUND_CACHE__ = true;

  const root = new URL("./", location.href);
  const isLocal = value => {
    try { const url = new URL(value, location.href); return url.origin === location.origin && url.pathname.startsWith(root.pathname); }
    catch (_) { return false; }
  };
  const isHtml = value => {
    try { return /\.html?$/i.test(new URL(value, location.href).pathname); } catch (_) { return false; }
  };
  const idle = callback => {
    if ("requestIdleCallback" in window) requestIdleCallback(callback, { timeout: 2500 });
    else setTimeout(() => callback({ timeRemaining: () => 8 }), 900);
  };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function fetchPublicResource(url) {
    try {
      const response = await fetch(url, { credentials: "same-origin" });
      return response.ok ? response : null;
    } catch (_) { return null; }
  }

  async function run() {
    try {
      const registration = await navigator.serviceWorker.register(new URL("service-worker.js", root).href, { scope: root.pathname });
      await navigator.serviceWorker.ready;
      try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch (_) {}

      const pages = new Set();
      document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute("href");
        if (href && isLocal(href) && isHtml(href)) {
          const url = new URL(href, location.href);
          url.hash = "";
          pages.add(url.href);
        }
      });
      ["index.html", "shop.html", "checkout.html"].forEach(path => pages.add(new URL(path, root).href));
      pages.delete(location.href.split("#")[0]);

      const queue = [...pages].map(url => ({ type: "page", url }));
      const seenAssets = new Set();
      let cursor = 0;

      while (cursor < queue.length) {
        if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || "")) break;
        if (document.visibilityState === "hidden") break;
        const task = queue[cursor++];
        if (!isLocal(task.url)) continue;

        if (task.type === "page") {
          const response = await fetchPublicResource(task.url);
          if (response) {
            try {
              const html = await response.text();
              const parsed = new DOMParser().parseFromString(html, "text/html");
              const refs = [
                ...[...parsed.querySelectorAll('link[rel~="stylesheet"][href]')].map(node => node.getAttribute("href")),
                ...[...parsed.querySelectorAll('script[src]')].map(node => node.getAttribute("src"))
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
        } else {
          await fetchPublicResource(task.url);
        }
        await wait(180);
      }
    } catch (error) {
      console.warn("[LEOOSTORE] Background cache preparation skipped:", error);
    }
  }

  const start = () => idle(() => { run(); });
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
})();
