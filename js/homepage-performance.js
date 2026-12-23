/* LEOOSTORE — pause decorative motion outside the viewport. */
(() => {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  const selector = ".home-banner-slide, #homeTrendingGames .home-game-card, #homeAllGames .product-card";
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle("leo-home-offscreen", !entry.isIntersecting);
    });
  }, { rootMargin: "100px 0px", threshold: 0.01 });

  function observe(root = document) {
    root.querySelectorAll(selector).forEach(element => {
      if (seen.has(element)) return;
      seen.add(element);
      observer.observe(element);
    });
  }
  observe();
  const grids = ["banner-track", "homeTrendingGames", "homeAllGames"]
    .map(id => document.getElementById(id)).filter(Boolean);
  if ("MutationObserver" in window) {
    const mutations = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          if (node.matches?.(selector) && !seen.has(node)) { seen.add(node); observer.observe(node); }
          observe(node);
        }
      }));
    });
    grids.forEach(grid => mutations.observe(grid, { childList: true }));
  }
})();