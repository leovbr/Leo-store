/* =========================================================
   LEOOSTORE — PAYMENT ENGINE
   ========================================================= */

document.addEventListener("DOMContentLoaded", async () => {

  const container =
    document.getElementById(
      "paymentContainer"
    );


  if (!container) return;


  const ORDERS_KEY =
  "LEOOSTORE_orders";

const LAST_ORDER_KEY =
  "LEOOSTORE_last_order";


  const params =
    new URLSearchParams(
      window.location.search
    );


  const orderId =
    params.get("id");


  if (!orderId) {

    showError(
      container,
      "Order ID tidak ditemukan."
    );

    return;

  }


  let orders = [];


  try {

    orders =
      JSON.parse(
        localStorage.getItem(
          ORDERS_KEY
        )
      ) || [];

  } catch (error) {

    orders = [];

  }


  let order =
    orders.find(
      item =>
        String(item.orderId) ===
        String(orderId)
    );


  if (!order) {

    try {

      const lastOrder =
        JSON.parse(
          localStorage.getItem(
            LAST_ORDER_KEY
          )
        );


      if (
        lastOrder &&
        String(lastOrder.orderId) ===
        String(orderId)
      ) {

        order =
          lastOrder;

      }

    } catch (error) {

      console.error(error);

    }

  }


  if (!order) {

    showError(
      container,
      "Pesanan tidak ditemukan."
    );

    return;

  }

  // Refresh authoritative payment details from the backend.
  try {
    const response = await fetch("https://spring-surf-a6a7.leovbriansyh791.workers.dev/api/orders/" + encodeURIComponent(orderId), { cache: "no-store" });
    const result = await response.json().catch(() => ({}));
    if (response.ok && result.ok && result.order) {
      const backendOrder = result.order;
      order = {
        ...order,
        payment: backendOrder.paymentId || order.payment,
        gameImage: backendOrder.gameImage || order.gameImage || order.image || "",
        gameBanner: backendOrder.gameBanner || order.gameBanner || "",
        gameName: backendOrder.gameName || backendOrder.productName || order.gameName || order.game || "Game",
        playerId: backendOrder.playerId || order.playerId || "",
        server: backendOrder.server || order.server || "",
        subtotal: Number(backendOrder.subtotal ?? order.subtotal ?? 0),
        fee: Number(backendOrder.fee ?? order.fee ?? 0),
        price: Number(backendOrder.total ?? order.price),
        status: backendOrder.status || order.status,
        transactionId: backendOrder.transactionId || order.transactionId || null,
        paymentUrl: backendOrder.redirectUrl || order.paymentUrl || order.redirectUrl || "",
        paymentData: backendOrder.paymentData || order.paymentData || null,
        paymentExpiryTime: backendOrder.paymentExpiryTime || order.paymentExpiryTime || backendOrder.qrisExpiryTime || order.qrisExpiryTime || null,
        paymentRedirectUrl: backendOrder.paymentRedirectUrl || order.paymentRedirectUrl || "",
        qrisExpiryTime: backendOrder.qrisExpiryTime || order.qrisExpiryTime || null,
        qrisImageUrl: backendOrder.qrisUrl ? "https://spring-surf-a6a7.leovbriansyh791.workers.dev" + backendOrder.qrisUrl : "",
        qrisDownloadUrl: backendOrder.qrisDownloadUrl ? "https://spring-surf-a6a7.leovbriansyh791.workers.dev" + backendOrder.qrisDownloadUrl : ""
      };
      saveOrder(order);
    }
  } catch (error) { console.warn("Payment details could not be refreshed:", error); }


  /* =========================================================
     ALREADY PAID
  ========================================================= */

  if (
    order.status ===
      "Pembayaran Berhasil" ||
    order.status ===
      "Pesanan Diproses" ||
    order.status ===
      "Top Up Berhasil"
  ) {

    renderAlreadyPaid(
      container,
      order
    );

    return;

  }


  renderPayment(
    container,
    order
  );

  // Live countdown follows the expiry timestamp supplied by Midtrans.
  const qrisCountdown = document.getElementById("paymentCountdown");
  if (qrisCountdown && qrisCountdown.dataset.expiry) {
    const expiryMs = Date.parse(qrisCountdown.dataset.expiry || "");
    const updateQrisCountdown = () => {
      if (!Number.isFinite(expiryMs)) {
        qrisCountdown.textContent = "";
        qrisCountdown.hidden = true;
        return;
      }
      const remaining = expiryMs - Date.now();
      if (remaining <= 0) {
        qrisCountdown.textContent = "QR sudah kedaluwarsa";
        qrisCountdown.classList.add("is-expired");
        return;
      }
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      qrisCountdown.textContent = "Berlaku " + minutes + ":" + String(seconds).padStart(2, "0") + " lagi";
    };
    updateQrisCountdown();
    const qrisTimer = setInterval(updateQrisCountdown, 1000);
    window.addEventListener("pagehide", () => clearInterval(qrisTimer), { once: true });
  }

  const paidButton =
    document.getElementById(
      "paidButton"
    );

  paidButton?.addEventListener(
    "click",
    async () => {
      paidButton.disabled = true;
      paidButton.textContent = "Mengecek Status...";

      try {
        const response = await fetch(
          "https://spring-surf-a6a7.leovbriansyh791.workers.dev/api/orders/" +
          encodeURIComponent(order.orderId),
          { cache: "no-store" }
        );
        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Status pembayaran belum dapat dicek.");
        }

        order.status = result.order?.status || order.status;
        saveOrder(order);

        window.location.replace(
          "order.html?id=" + encodeURIComponent(order.orderId)
        );
      } catch (error) {
        paidButton.disabled = false;
        paidButton.textContent = "Cek Status Pembayaran";
        showPaymentAlert(error.message || "Gagal mengecek status pembayaran.");
      }
    }
  );

});

/* =========================================================
   CUSTOMER THEMED ALERT
========================================================= */

function showPaymentAlert(message) {
  const existing = document.getElementById("leo-payment-alert");
  if (existing) existing.remove();

  if (!document.getElementById("leo-payment-alert-style")) {
    const style = document.createElement("style");
    style.id = "leo-payment-alert-style";
    style.textContent = [
      "#leo-payment-alert{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,7,18,.76);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);animation:leoPayFade .18s ease}",
      "#leo-payment-alert .leo-pay-dialog{width:min(100%,390px);padding:26px 22px 20px;border:1px solid rgba(167,139,250,.28);border-radius:22px;background:linear-gradient(145deg,#17152b,#0c1020 72%);color:#f5f3ff;box-shadow:0 24px 80px rgba(0,0,0,.48),0 0 35px rgba(124,58,237,.13);font-family:Plus Jakarta Sans,Arial,sans-serif;text-align:center}",
      "#leo-payment-alert .leo-pay-icon{width:52px;height:52px;margin:0 auto 15px;display:grid;place-items:center;border-radius:17px;background:rgba(139,92,246,.16);border:1px solid rgba(167,139,250,.28);color:#c4b5fd;font-size:25px;font-weight:800}",
      "#leo-payment-alert h2{margin:0 0 9px;font-size:18px;font-weight:800;letter-spacing:-.02em}",
      "#leo-payment-alert p{margin:0;color:#b8b5ca;font-size:13px;line-height:1.65;overflow-wrap:anywhere}",
      "#leo-payment-alert button{width:100%;margin-top:22px;padding:12px 16px;border:0;border-radius:12px;background:linear-gradient(100deg,#7c3aed,#a855f7);color:#fff;font:700 13px Plus Jakarta Sans,Arial,sans-serif;cursor:pointer;box-shadow:0 7px 22px rgba(124,58,237,.25)}",
      "#leo-payment-alert button:focus-visible{outline:2px solid #ddd6fe;outline-offset:3px}",
      "@keyframes leoPayFade{from{opacity:0}to{opacity:1}}",
      "@media(prefers-reduced-motion:reduce){#leo-payment-alert{animation:none}}"
    ].join("");
    document.head.appendChild(style);
  }

  const overlay = document.createElement("div");
  overlay.id = "leo-payment-alert";
  overlay.innerHTML = '<section class="leo-pay-dialog" role="alertdialog" aria-modal="true" aria-labelledby="leo-pay-alert-title" aria-describedby="leo-pay-alert-message"><div class="leo-pay-icon" aria-hidden="true">!</div><h2 id="leo-pay-alert-title">Status Belum Dapat Dicek</h2><p id="leo-pay-alert-message"></p><button type="button" id="leo-pay-alert-ok">Mengerti</button></section>';
  overlay.querySelector("#leo-pay-alert-message").textContent = String(message || "Terjadi kesalahan. Silakan coba kembali.");
  document.body.appendChild(overlay);

  const close = () => {
    overlay.remove();
    document.removeEventListener("keydown", onKeydown);
  };
  const onKeydown = event => {
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      close();
    }
  };
  overlay.querySelector("#leo-pay-alert-ok").addEventListener("click", close);
  overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
  document.addEventListener("keydown", onKeydown);
  overlay.querySelector("#leo-pay-alert-ok").focus();
}
/* =========================================================
   RENDER PAYMENT
========================================================= */

function renderPayment(container, order) {
  renderTransactionPage(container, order, false);
}

function renderAlreadyPaid(container, order) {
  renderTransactionPage(container, order, true);
}

function formatPaymentDate(value) {
  if (!value) return "Tanggal transaksi tidak tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal transaksi tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).format(date);
}


function getTransactionAnimation(order) {
  const status = String(order?.status || "Menunggu Pembayaran").trim();
  const normalized = status.toLowerCase();
  let state = "payment", label = "Pembayaran sedang menunggu";
  if (/kadaluarsa|kedaluwarsa|expired/.test(normalized)) { state="expired"; label="Pembayaran kedaluwarsa"; }
  else if (/dibatalkan|cancelled|canceled/.test(normalized)) { state="cancelled"; label="Pesanan dibatalkan"; }
  else if (/top\s*up\s+(berhasil|sukses)|pesanan\s+selesai|transaksi\s+selesai|^selesai$|^completed?$/.test(normalized)) { state="success"; label="Pesanan selesai"; }
  else if (/diproses|processing|pembayaran berhasil|paid/.test(normalized)) { state="processing"; label="Pesanan sedang diproses"; }
  else if (/pesanan dibuat|pesanan diterima|pesanan baru|order created/.test(normalized)) { state="order"; label="Pesanan diterima"; }
  const art = {
    order:'<svg viewBox="0 0 240 150" aria-hidden="true"><ellipse class="art-shadow" cx="120" cy="128" rx="54" ry="8"/><g class="bag-body"><path d="M78 57h84l8 63H70l8-63Z"/><path d="M96 60V45a24 24 0 0 1 48 0v15"/></g><path class="bag-flap" d="m78 57 42 22 42-22"/><g class="receipt"><path d="M104 49h32v45l-6-5-6 5-6-5-7 5-7-5Z"/><path d="M111 61h18m-18 9h18m-18 9h12"/></g><circle class="spark spark-a" cx="57" cy="64" r="3"/><circle class="spark spark-b" cx="183" cy="76" r="3"/></svg>',
    payment:'<svg viewBox="0 0 240 150" aria-hidden="true"><defs><linearGradient id="payMachineFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#39466d"/><stop offset="1" stop-color="#171f3b"/></linearGradient><linearGradient id="payCardFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b7bff"/><stop offset="1" stop-color="#4c35a0"/></linearGradient><clipPath id="atmCardClip"><rect x="142" y="88" width="66" height="18" rx="3"/></clipPath></defs><g class="pay-edc-scene"><ellipse cx="169" cy="132" rx="61" ry="6" fill="#020617" opacity=".55"/><path d="M111 43 185 25q10-2 10 8v84q0 7-8 9l-76 18q-8 2-8-7V53q0-8 8-10Z" fill="url(#payMachineFace)" stroke="#9b8aff" stroke-width="2"/><path d="m119 50 64-15v32l-64 15Z" fill="#101a33" stroke="#6f65b4" stroke-width="1.5"/><path d="m128 59 45-11m-45 18 31-8" stroke="#67e8f9" stroke-width="2" stroke-linecap="round"/><circle cx="183" cy="78" r="3" fill="#4ade80"/><path d="m105 100 88-21v10l-88 22Z" fill="#090f20" stroke="#b69cff" stroke-width="1.5"/><path d="m113 102 70-17" stroke="#67e8f9" stroke-width="2.5" stroke-linecap="round" class="edc-light"/><path d="M104 39 91 43v76l13-3Z" fill="#5a4aa1" opacity=".8"/><g class="edc-card"><rect x="15" y="59" width="75" height="48" rx="6" fill="url(#payCardFace)" stroke="#e9ddff" stroke-width="1.8"/><path d="M15 72h75" stroke="#c4b5fd" stroke-width="2"/><rect x="25" y="81" width="15" height="12" rx="2" fill="#f4d58b"/><path d="M60 87h20m-20 7h13" stroke="#ddd6fe" stroke-width="1.8" stroke-linecap="round"/><circle cx="79" cy="66" r="2" fill="#67e8f9"/></g><path class="edc-trail" d="M28 115q48 19 91-8" fill="none" stroke="#67e8f9" stroke-width="2.5" stroke-dasharray="4 5"/><path d="M112 27h70" stroke="#a78bfa" stroke-width="1" opacity=".5"/><circle cx="104" cy="27" r="2" fill="#67e8f9"/></g><g class="pay-atm-scene"><ellipse cx="170" cy="132" rx="60" ry="6" fill="#020617" opacity=".55"/><rect x="82" y="10" width="128" height="124" rx="12" fill="url(#payMachineFace)" stroke="#a78bfa" stroke-width="2"/><rect x="94" y="20" width="104" height="45" rx="6" fill="#101a33" stroke="#7166b9" stroke-width="1.5"/><rect x="102" y="27" width="88" height="30" rx="3" fill="#172d49" stroke="#67e8f9" stroke-width="1"/><path d="M112 38h68m-68 8h42" stroke="#a5f3fc" stroke-width="2" stroke-linecap="round"/><path d="M96 76h100v38H96Z" fill="#252f4d" stroke="#6d639f" stroke-width="1.5"/><rect x="132" y="87" width="75" height="20" rx="4" fill="#070d1b" stroke="#b69cff" stroke-width="1.5"/><path d="M140 91h58" stroke="#67e8f9" stroke-width="2.5" stroke-linecap="round" class="atm-light"/><circle cx="190" cy="120" r="3" fill="#4ade80"/><g clip-path="url(#atmCardClip)"><g class="atm-card"><rect x="138" y="87" width="75" height="48" rx="6" fill="url(#payCardFace)" stroke="#e9ddff" stroke-width="1.8"/><path d="M138 100h75" stroke="#c4b5fd" stroke-width="2"/><rect x="148" y="109" width="15" height="12" rx="2" fill="#f4d58b"/><path d="M180 115h20m-20 7h13" stroke="#ddd6fe" stroke-width="1.8" stroke-linecap="round"/></g></g><path class="atm-scan" d="M135 96h70" fill="none" stroke="#67e8f9" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M92 72h18m-9-5v10" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/><circle cx="188" cy="14" r="2" fill="#67e8f9"/></g></svg>',
    processing:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="scan-package"><path d="m120 29 43 21v52l-43 22-43-22V50l43-21Z"/><path d="m77 50 43 22 43-22m-43 22v52m-21-84 43 22 22-11"/></g><path class="scan-beam" d="M67 64h106"/><path class="scan-beam-glow" d="M67 64h106"/><circle class="scan-dot" cx="67" cy="64" r="4"/><circle class="spark spark-a" cx="59" cy="38" r="3"/><circle class="spark spark-b" cx="181" cy="103" r="3"/></svg>',
    success:'<svg viewBox="0 0 240 150" aria-hidden="true"><circle class="success-ring" cx="120" cy="73" r="43"/><path class="success-check" d="m98 74 15 15 31-34"/><path class="confetti confetti-a" d="M58 38v12m-6-6h12"/><path class="confetti confetti-b" d="m177 29 8 8m0-8-8 8"/><path class="confetti confetti-c" d="m69 104 8 8m0-8-8 8"/><circle class="confetti-dot confetti-d" cx="178" cy="105" r="3"/><circle class="confetti-dot confetti-e" cx="91" cy="25" r="2.5"/></svg>',
    cancelled:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="cancel-bag"><path d="M78 57h84l8 63H70l8-63Z"/><path d="M96 60V45a24 24 0 0 1 48 0v15"/></g><circle class="cancel-ring" cx="120" cy="80" r="27"/><path class="cancel-cross" d="m109 69 22 22m0-22-22 22"/></svg>',
    expired:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="hourglass"><path d="M91 25h58m-58 94h58M96 29c0 24 8 31 24 43-16 12-24 19-24 43m48-86c0 24-8 31-24 43 16 12 24 19 24 43"/></g><path class="sand-top" d="M104 39h32l-16 23Z"/><path class="sand-fall" d="M120 64v22"/><path class="sand-bottom" d="m104 110 16-20 16 20Z"/><circle class="expired-ring" cx="120" cy="77" r="51"/><path class="expired-cross" d="m110 67 20 20m0-20-20 20"/></svg>'
  };
  return '<div class="leo-status-art is-' + state + '" role="img" aria-label="' + label + '"><div class="leo-status-art-glow"></div>' + art[state] + '</div>';
}

function renderTransactionPage(container, order, alreadyPaid) {
  const status = String(order.status || "Menunggu Pembayaran");
  const paymentName = order.paymentName || getPaymentName(order.payment);
  const paymentKey = String(order.payment || order.paymentId || "").toLowerCase();
  const isQris = paymentKey === "qris";
  const paymentData = order.paymentData && typeof order.paymentData === "object" ? order.paymentData : {};
  const isCoreRedirect = ["gopay","shopeepay"].includes(paymentKey) && !!(order.paymentRedirectUrl || paymentData.redirectUrl);
  const isVirtualAccount = paymentKey.endsWith("-va") && !!(paymentData.vaNumbers?.length || paymentData.billKey);
  const isWaiting = status === "Menunggu Pembayaran";
  const isProcessing = status === "Pesanan Diproses" || status === "Pembayaran Berhasil";
  const isComplete = status === "Top Up Berhasil";
  const isExpired = status === "Kadaluarsa" || status === "Expired";
  const isCancelled = status === "Dibatalkan";
  const step = isComplete ? 4 : isProcessing ? 3 : isWaiting ? 1 : 1;
  const gameName = order.gameName || order.game || "Game";
  const gameImage = order.gameImage || order.image || order.gameImg || order.gameLogo || "";
  const subtotal = Number(order.subtotal);
  const fee = Number(order.fee);
  const total = Number(order.price ?? order.total ?? 0);
  const hasSubtotal = Number.isFinite(subtotal) && subtotal >= 0;
  const hasFee = Number.isFinite(fee) && fee > 0;
  const message = isExpired
    ? "Batas waktu pembayaran telah berakhir. Buat pesanan baru untuk melanjutkan."
    : isCancelled
      ? "Transaksi ini dibatalkan dan tidak dapat dilanjutkan."
      : isComplete
        ? "Pesanan berhasil diselesaikan. Terima kasih sudah berbelanja di LEOOSTORE.id!"
        : isProcessing || alreadyPaid
          ? "Pembayaran diterima. Pesanan sedang diproses."
          : "Silakan selesaikan pembayaran sebelum batas waktu berakhir.";

  const steps = [
    ["Pesanan", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'],
    ["Pembayaran", '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></svg>'],
    ["Diproses", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7 12 3l9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10M8 5l9 4"/></svg>'],
    ["Selesai", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16.5 9"/></svg>']
  ];
  const progress = steps.map((item, index) => {
    const completed = index + 1 < step || isComplete;
    const current = index + 1 === step;
    const stateClass = completed ? "is-complete" : current ? "is-current" : "";
    return '<div class="leo-progress-step ' + stateClass + '">' +
      '<span class="leo-progress-icon">' + item[1] + '</span><span class="leo-progress-label">' + item[0] + '</span></div>';
  }).join("");

  const image = gameImage
    ? '<img class="leo-account-image" src="' + escapeHTML(gameImage) + '" alt="' + escapeHTML(gameName) + '" loading="lazy" onerror="this.style.display=\'none\'">'
    : '<div class="leo-account-image leo-account-placeholder">' + escapeHTML(gameName.slice(0, 1).toUpperCase()) + '</div>';

  const accountName = order.nickname || order.accountName || order.username || "";
  const accountRows =
    (accountName ? '<div class="leo-account-row"><span>Username / Nickname:</span><strong class="leo-account-nickname" title="' + escapeHTML(accountName) + '">' + escapeHTML(accountName) + '</strong></div>' : "") +
    '<div class="leo-account-row"><span>Player ID:</span><strong>' + escapeHTML(order.playerId || "-") + '</strong></div>' +
    (order.server ? '<div class="leo-account-row"><span>Server:</span><strong>' + escapeHTML(order.server) + '</strong></div>' : "");
  const purchasedProduct = order.amount || order.denomination || order.productName || "Produk digital";

  const qrisMarkup = isQris && isWaiting
    ? '<section class="leo-payment-qr-section"><div class="leo-section-kicker">PEMBAYARAN QRIS</div><h2>Pindai QRIS untuk membayar</h2><div class="leo-real-qris"><img src="' + escapeHTML(order.qrisImageUrl || order.qrisUrl || "") + '" alt="Kode QR pembayaran Midtrans" loading="eager"></div><p class="leo-qris-countdown" id="paymentCountdown" data-expiry="' + escapeHTML(order.paymentExpiryTime || order.qrisExpiryTime || "") + '" role="timer" aria-live="off"></p>' +
      (order.qrisDownloadUrl ? '<a class="leo-qris-download" href="' + escapeHTML(order.qrisDownloadUrl) + '" download><span>Unduh QRIS</span></a>' : "") + '</section>'
    : "";
  const vaMarkup = isVirtualAccount && isWaiting
    ? '<section class="leo-payment-qr-section"><div class="leo-section-kicker">VIRTUAL ACCOUNT</div><h2>Bayar melalui ' + escapeHTML(paymentData.bank || paymentKey.replace("-va","").toUpperCase()) + '</h2>' +
      (paymentData.vaNumbers || []).map(item => '<div class="leo-va-number"><span>Nomor Virtual Account</span><strong>' + escapeHTML(item.vaNumber) + '</strong><button type="button" class="leo-copy-button" data-copy="' + escapeHTML(item.vaNumber) + '">Salin</button></div>').join("") +
      (paymentData.billKey ? '<div class="leo-va-number"><span>Biller Code</span><strong>' + escapeHTML(paymentData.billerCode || "") + '</strong></div><div class="leo-va-number"><span>Bill Key</span><strong>' + escapeHTML(paymentData.billKey) + '</strong><button type="button" class="leo-copy-button" data-copy="' + escapeHTML(paymentData.billKey) + '">Salin</button></div>' : '') +
      '<p class="leo-qris-countdown" id="paymentCountdown" data-expiry="' + escapeHTML(order.paymentExpiryTime || "") + '" role="timer" aria-live="off"></p></section>'
    : "";
  const ewalletMarkup = isCoreRedirect && isWaiting
    ? '<section class="leo-payment-qr-section"><div class="leo-section-kicker">PEMBAYARAN EWALLET</div><h2>Lanjutkan di aplikasi ' + escapeHTML(paymentName) + '</h2><p class="leo-payment-instruction">Tekan tombol di bawah untuk membuka aplikasi pembayaran resmi.</p><a class="leo-qris-download" href="' + escapeHTML(order.paymentRedirectUrl || paymentData.redirectUrl || "") + '"><span>Buka ' + escapeHTML(paymentName) + '</span></a><p class="leo-qris-countdown" id="paymentCountdown" data-expiry="' + escapeHTML(order.paymentExpiryTime || "") + '" role="timer" aria-live="off"></p></section>'
    : "";

  const billingRows =
    '<div class="leo-billing-row"><span>Produk</span><strong>' + escapeHTML(purchasedProduct) + '</strong></div>' +
    '<div class="leo-billing-row"><span>Jumlah</span><strong>' + Number(order.quantity || 1) + 'x</strong></div>' +
    (hasSubtotal ? '<div class="leo-billing-row"><span>Subtotal</span><strong>' + formatPrice(subtotal) + '</strong></div>' : '<div class="leo-billing-row"><span>Subtotal</span><strong>' + formatPrice(total) + '</strong></div>') +
    (hasFee ? '<div class="leo-billing-divider"></div><div class="leo-billing-row"><span>Biaya pembayaran</span><strong>' + formatPrice(fee) + '</strong></div>' : "");

  const paymentStatus = isWaiting ? "MENUNGGU" : isExpired ? "EXPIRED" : isCancelled ? "CANCELLED" : "BERHASIL";
  const paymentStatusClass = isWaiting ? "waiting" : (isExpired || isCancelled ? "cancelled" : "success");
  const transactionStatusClass = isComplete ? "success" : (isExpired || isCancelled ? "cancelled" : (isProcessing ? "processing" : "waiting"));

  container.innerHTML =
    '<div class="leo-transaction-page">' +
      getTransactionAnimation(order) +
      '<section class="leo-transaction-progress"><div class="leo-section-title">Progress Transaksi</div><div class="leo-progress-track" style="--progress-width:' + (isComplete ? 75 : ((step - 1) * 25 + 12.5)) + '%"><span class="leo-progress-fill" aria-hidden="true"></span>' + progress + '</div><div class="leo-transaction-date">' + escapeHTML(formatPaymentDate(order.createdAt)) + '</div></section>' +
      '<section class="leo-account-card"><div class="product-card leo-account-product"><div class="product-image-wrap">' + image.replace('class="leo-account-image"','class="product-game-image"').replace('class="leo-account-image leo-account-placeholder"','class="product-game-image game-icon-empty"') + '</div><div class="product-info"><h3>' + escapeHTML(gameName) + '</h3><p class="product-publisher">' + escapeHTML(purchasedProduct) + '</p></div></div><div class="leo-account-details"><h2>Informasi Akun</h2>' + accountRows + '</div></section>' +
      '<section class="leo-billing-section"><details class="leo-billing-details"><summary>Rincian Pembayaran</summary><div class="leo-billing-card">' + billingRows + '</div></details>' +
      '<div class="leo-total-card"><strong>Total Pembayaran</strong><div><strong>' + formatPrice(total) + '</strong><button type="button" class="leo-copy-button leo-copy-total" data-copy="' + total + '" aria-label="Salin total pembayaran" title="Salin total pembayaran"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg></button></div></div></section>' +
      '<section class="leo-transaction-meta">' +
        '<div class="leo-meta-item"><span>Metode Pembayaran</span><strong>' + escapeHTML(paymentName) + '</strong></div>' +
        '<div class="leo-meta-item"><span>Nomor Pesanan</span><strong class="leo-copy-value">' + escapeHTML(order.orderId || "-") + ' <button type="button" class="leo-copy-button leo-copy-order" data-copy="' + escapeHTML(order.orderId || "") + '" aria-label="Salin nomor pesanan" title="Salin nomor pesanan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg></button></strong></div>' +
        '<div class="leo-meta-item"><span>Status Pembayaran</span><strong><span class="leo-status-pill ' + paymentStatusClass + '">' + paymentStatus + '</span></strong></div>' +
        '<div class="leo-meta-item"><span>Status Transaksi</span><strong><span class="leo-status-pill ' + transactionStatusClass + '">' + escapeHTML(status.toUpperCase()) + '</span></strong></div>' +
        '<div class="leo-meta-item leo-message-item"><span>Pesan</span><strong>' + escapeHTML(message) + '</strong></div>' +
      '</section>' +
      (isWaiting ? '<button id="leo-start-payment" class="leo-start-payment" type="button">Lakukan Pembayaran <span aria-hidden="true">→</span></button>' : "") +
      '<section class="leo-payment-stage" id="leo-payment-stage" hidden>' +
        (isQris && isWaiting ? '<div class="leo-payment-instruction">Pindai kode QR menggunakan aplikasi pembayaran yang mendukung QRIS.</div>' : (!isQris && isWaiting ? '<div class="leo-payment-instruction">Ikuti instruksi pembayaran dari ' + escapeHTML(paymentName) + ' untuk menyelesaikan transaksi.</div>' : "")) +
        qrisMarkup + vaMarkup + ewalletMarkup +
        (isWaiting ? '<button id="paidButton" class="leo-payment-check" type="button">Cek Status Pembayaran</button>' : "") +
        '<a class="leo-back-order" href="order.html?id=' + encodeURIComponent(order.orderId || "") + '">Lihat Detail Pesanan</a>' +
      '</section>' +
    '</div>';

  const accountCard = container.querySelector(".leo-account-card");
  const accountBanner = String(order.gameBanner || "").trim();
  if (accountCard && accountBanner) {
    try {
      const bannerUrl = new URL(accountBanner, window.location.href);
      if (bannerUrl.protocol === "https:" || bannerUrl.protocol === "http:") {
        accountCard.style.setProperty("--leo-game-banner", "url(" + JSON.stringify(bannerUrl.href) + ")");
        accountCard.classList.add("has-game-banner");
      }
    } catch (_) {}
  }

  const startPaymentButton = container.querySelector("#leo-start-payment");
  const paymentStage = container.querySelector("#leo-payment-stage");
  startPaymentButton?.addEventListener("click", () => {
    if (!paymentStage) return;

    // Core API details render here; DANA/OVO retain the Snap redirect.
    const snapUrl = String(order.paymentUrl || order.redirectUrl || "").trim();
    if (!isQris && !isVirtualAccount && !isCoreRedirect && !snapUrl) {
      showPaymentAlert("Tautan pembayaran Midtrans belum tersedia. Muat ulang halaman atau hubungi admin.");
      return;
    }

    const progressSteps = container.querySelectorAll(".leo-progress-step");
    progressSteps.forEach((item, index) => {
      item.classList.toggle("is-complete", index === 0);
      item.classList.toggle("is-current", index === 1);
    });
    const progressTrack = container.querySelector(".leo-progress-track");
    if (progressTrack) progressTrack.style.setProperty("--progress-width", "37.5%");

    if (!isQris && !isVirtualAccount && !isCoreRedirect) {
      startPaymentButton.disabled = true;
      startPaymentButton.textContent = "Membuka pembayaran...";
      window.location.assign(snapUrl);
      return;
    }

    paymentStage.hidden = false;
    startPaymentButton.hidden = true;
    paymentStage.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  container.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        if (button.classList.contains("leo-copy-total")) {
          button.classList.add("is-copied");
          button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>';
          setTimeout(() => {
            button.classList.remove("is-copied");
            button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';
          }, 1300);
        } else {
          const old = button.textContent;
          button.textContent = "✓";
          setTimeout(() => { button.textContent = old; }, 1200);
        }
      } catch (_) {
        showPaymentAlert("Tidak dapat menyalin otomatis. Silakan salin secara manual.");
      }
    });
  });
}

/* =========================================================
   SAVE ORDER
========================================================= */

function saveOrder(order) {

  const ORDERS_KEY =
    "LEOOSTORE_orders";

  const LAST_ORDER_KEY =
    "LEOOSTORE_last_order";


  let orders = [];


  try {

    orders =
      JSON.parse(
        localStorage.getItem(
          ORDERS_KEY
        )
      ) || [];

  } catch (error) {

    orders = [];

  }


  const index =
    orders.findIndex(
      item =>
        item.orderId ===
        order.orderId
    );


  if (index !== -1) {

    orders[index] =
      order;

  } else {

    orders.push(
      order
    );

  }


  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(orders)
  );


  localStorage.setItem(
    LAST_ORDER_KEY,
    JSON.stringify(order)
  );

}


/* =========================================================
   PAYMENT NAME
========================================================= */

function getPaymentName(payment) {

  const names = {

    qris: "QRIS",

    dana: "DANA",

    ovo: "OVO",

    shopeepay: "ShopeePay",

    gopay: "GoPay",

    linkaja: "LinkAja",

    "bca-va": "BCA VA",

    "bri-va": "BRI VA",

    "bni-va": "BNI VA",

    "permata-va": "Permata VA",

    "maybank-va": "Maybank VA",

    "danamon-va": "Danamon VA",

    "mandiri-va": "Mandiri VA",

    "btn-va": "BTN VA",

    "doku-va": "DOKU VA",

    "cimb-va": "CIMB Niaga VA"

  };


  return (
    names[payment] ||
    payment ||
    "Pembayaran"
  );

}


/* =========================================================
   FORMAT
========================================================= */

function formatPrice(price) {

  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }
  ).format(
    Number(price || 0)
  );

}


/* =========================================================
   ERROR
========================================================= */

function showError(
  container,
  message
) {

  container.innerHTML = `

    <div class="order-empty">

      <h3>
        Terjadi Kesalahan
      </h3>

      <p>
        ${escapeHTML(
          message
        )}
      </p>

      <a href="shop.html">

        <button type="button">
          Kembali ke Top Up
        </button>

      </a>

    </div>

  `;

}


/* =========================================================
   SECURITY
========================================================= */

function escapeHTML(value) {

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}
