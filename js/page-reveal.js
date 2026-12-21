(() => {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const style = document.createElement("style");
  style.id = "leo-page-reveal-style";
  style.textContent = `
    @keyframes leoPageCascadeDrop {
      from { opacity: 0; transform: translate3d(0,-18px,0) scale(.99); clip-path: inset(0 0 100% 0); }
      to { opacity: 1; transform: translate3d(0,0,0) scale(1); clip-path: inset(0 0 0 0); }
    }
    .leo-page-reveal {
      animation: leoPageCascadeDrop .5s cubic-bezier(.2,.75,.25,1) both;
      animation-delay: var(--leo-page-reveal-delay, 0ms);
      transform-origin: top center;
    }
    @media (prefers-reduced-motion: reduce) {
      .leo-page-reveal { animation: none !important; }
    }
  `;
  document.head.appendChild(style);

  const selector = [
    ".shop-section", ".product-grid > *",
    ".article-banner-section", ".article-tools", ".article-grid > *",
    ".article-detail-content", ".info-content > *", ".info-item",
    ".lb-hero", ".lb-panel", ".notif-hero", ".notif-card",
    ".wr-grid > *", ".wr-card",
    ".reviews-heading", ".leo-review-summary", ".leo-public-review-grid > *",
    ".game-hero", ".game-info-tabs", ".game-description-panel",
    ".game-review-heading", ".game-review-summary", ".game-review-list > *",
    ".checkout-card", ".order-container > *", ".order-section > *",
    ".admin-content > *", ".admin-card", ".admin-panel", ".admin-section", ".admin-stat-card", ".admin-table-wrap",
    ".site-footer > *"
  ].join(",");

  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      if (seen.has(el) || el.hidden || el.closest("[hidden]")) return;
      seen.add(el);
      el.classList.add("leo-page-reveal");
      el.addEventListener("animationend", () => {
        el.classList.remove("leo-page-reveal");
        el.style.removeProperty("--leo-page-reveal-delay");
      }, { once: true });
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -24px 0px" });

  const queue = root => {
    if (!root || root.nodeType !== 1 && root !== document) return;
    const nodes = [];
    if (root.matches && root.matches(selector)) nodes.push(root);
    if (root.querySelectorAll) nodes.push(...root.querySelectorAll(selector));
    nodes.forEach((el, index) => {
      if (seen.has(el) || el.dataset.leoRevealQueued === "true") return;
      if (el.hidden || el.closest("[hidden]")) return;
      el.dataset.leoRevealQueued = "true";
      el.style.setProperty("--leo-page-reveal-delay", (Math.min(index, 8) * 70) + "ms");
      observer.observe(el);
    });
  };

  const start = () => {
    queue(document);
    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) queue(node);
      }));
    });
    mutationObserver.observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();