/* =========================================================
   LEOOSTORE — ORDER TRACKING
   FINAL VERSION
   ========================================================= */

const ORDERS_KEY = "LEOOSTORE_orders";
const LAST_ORDER_KEY = "LEOOSTORE_last_order";
const PAYMENT_API = "https://spring-surf-a6a7.leovbriansyh791.workers.dev";


document.addEventListener("DOMContentLoaded", () => {

  const container =
    document.getElementById("orderContainer");

  if (!container) return;

  const params =
    new URLSearchParams(window.location.search);

  const requestedId =
    params.get("id");

  let orders =
    getOrders();

  const lastOrder =
    getLastOrder();


  /* =======================================================
     DETAIL MODE
  ======================================================= */

  if (requestedId) {

    let order =
      orders.find(
        item =>
          String(item.orderId) ===
          String(requestedId)
      );


    if (
      !order &&
      lastOrder &&
      String(lastOrder.orderId) ===
      String(requestedId)
    ) {

      order =
        lastOrder;

    }


    if (!order) {

      renderEmpty(
        container,
        "Pesanan tidak ditemukan."
      );

      return;

    }


    renderOrder(
      container,
      order
    );

    syncOrderFromBackend(order);

    return;

  }


  /* =======================================================
     HISTORY MODE
  ======================================================= */

  if (
    !orders.length &&
    lastOrder
  ) {

    orders = [
      lastOrder
    ];

  }


  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  renderHistoryPage(
    container,
    sortedOrders
  );

  renderHistoryList(sortedOrders);
  syncHistoryOrders(sortedOrders);

});


/* =========================================================
   STORAGE
   ========================================================= */

function getOrders() {

  try {

    const orders =
      JSON.parse(
        localStorage.getItem(
          ORDERS_KEY
        )
      ) || [];


    return Array.isArray(
      orders
    )
      ? orders
      : [];

  } catch (error) {

    return [];

  }

}


function getLastOrder() {

  try {

    return JSON.parse(
      localStorage.getItem(
        LAST_ORDER_KEY
      )
    );

  } catch (error) {

    return null;

  }

}


/* =========================================================
   BACKEND STATUS SYNC
========================================================= */

async function syncOrderFromBackend(order) {
  if (!order?.orderId) return;

  try {
    const response = await fetch(
      PAYMENT_API + "/api/orders/" + encodeURIComponent(order.orderId),
      { cache: "no-store" }
    );
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok || !result.order) return;

    const backendOrder = result.order;
    const merged = {
      ...order,
      ...backendOrder,
      orderId: backendOrder.orderId || order.orderId,
      gameId: backendOrder.productId || order.gameId,
      gameName: backendOrder.productName || order.gameName || order.game,
      game: backendOrder.productName || order.game,
      amount: backendOrder.denomination || order.amount,
      denomination: backendOrder.denomination || order.denomination,
      paymentId: backendOrder.paymentId || order.paymentId,
      payment: backendOrder.paymentName || order.payment,
      paymentName: backendOrder.paymentName || order.paymentName,
      transactionId: backendOrder.transactionId || order.transactionId || null,
      qrisUrl: backendOrder.qrisUrl || order.qrisUrl || order.qrisImageUrl || "",
      qrisDownloadUrl: backendOrder.qrisDownloadUrl || order.qrisDownloadUrl || "",
      qrisExpiryTime: backendOrder.qrisExpiryTime || order.qrisExpiryTime || null,
      price: Number(backendOrder.total ?? order.price ?? 0),
      total: Number(backendOrder.total ?? order.total ?? 0),
      createdAt: backendOrder.createdAt || order.createdAt,
      review: backendOrder.review || null,
      _backendVerified: true,
      _reviewEnabled: result.reviewEnabled === true
    };

    const orders = getOrders();
    const index = orders.findIndex(item => String(item.orderId) === String(merged.orderId));
    if (index !== -1) orders[index] = merged;
    else orders.unshift(merged);
    saveOrders(orders);
    saveLastOrder(merged);

    renderCurrentPage(merged);

    // Keep the detail page synchronized while payment is pending or fulfillment is in progress.
    // Terminal states (Top Up Berhasil, Kadaluarsa, Dibatalkan) stop polling.
    if (["Menunggu Pembayaran", "Pembayaran Berhasil", "Pesanan Diproses"].includes(String(merged.status || ""))) {
      setTimeout(() => syncOrderFromBackend(merged), merged.status === "Menunggu Pembayaran" ? 3000 : 8000);
    }
  } catch (error) {
    console.error("Order status sync failed:", error);
    setTimeout(() => syncOrderFromBackend(order), 5000);
  }
}



function saveOrders(
  orders
) {

  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(orders)
  );

}


function saveLastOrder(
  order
) {

  localStorage.setItem(
    LAST_ORDER_KEY,
    JSON.stringify(order)
  );

}


/* =========================================================
   HISTORY BACKEND SYNC
========================================================= */

async function syncHistoryOrders(orders) {
  if (!Array.isArray(orders) || !orders.length) return;

  const updated = await Promise.all(
    orders.map(async (order) => {
      if (!order?.orderId) return order;

      try {
        const response = await fetch(
          PAYMENT_API + "/api/orders/" + encodeURIComponent(order.orderId),
          { cache: "no-store" }
        );
        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok || !result.order) {
          return order;
        }

        const backendOrder = result.order;
        return {
          ...order,
          ...backendOrder,
          orderId: backendOrder.orderId || order.orderId,
          gameId: backendOrder.productId || order.gameId,
          gameName: backendOrder.productName || order.gameName || order.game,
          game: backendOrder.productName || order.game,
          amount: backendOrder.denomination || order.amount,
          denomination: backendOrder.denomination || order.denomination,
          paymentId: backendOrder.paymentId || order.paymentId,
          payment: backendOrder.paymentName || order.payment,
          paymentName: backendOrder.paymentName || order.paymentName,
          price: Number(backendOrder.total ?? order.price ?? 0),
          total: Number(backendOrder.total ?? order.total ?? 0),
          createdAt: backendOrder.createdAt || order.createdAt
        };
      } catch (error) {
        console.error("History status sync failed:", error);
        return order;
      }
    })
  );

  const localOrders = getOrders();
  updated.forEach((order) => {
    const index = localOrders.findIndex(
      item => String(item.orderId) === String(order.orderId)
    );
    if (index !== -1) localOrders[index] = order;
    else localOrders.unshift(order);
  });

  saveOrders(localOrders);

  const latest = updated
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    );

  renderHistoryList(latest);

  latest.forEach((order) => {
    if (order.status === "Menunggu Pembayaran") {
      setTimeout(() => syncHistoryOrders([order]), 3000);
    }
  });
}


/* =========================================================
   CURRENT PAGE
   ========================================================= */

function renderCurrentPage(
  order
) {

  const container =
    document.getElementById(
      "orderContainer"
    );


  if (!container) {

    return;

  }


  renderOrder(
    container,
    order
  );

}


/* =========================================================
   ORDER DETAIL
   ========================================================= */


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
    payment:'<svg viewBox="0 0 240 150" aria-hidden="true"><defs><linearGradient id="payTerminal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#66718c"/><stop offset="1" stop-color="#29334f"/></linearGradient><linearGradient id="payPanel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#46516c"/><stop offset="1" stop-color="#252f49"/></linearGradient><linearGradient id="payCard" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a78bfa"/><stop offset="1" stop-color="#5535a5"/></linearGradient></defs><ellipse cx="122" cy="139" rx="76" ry="6" fill="#020617" opacity=".62"/><g class="pay-terminal"><rect x="58" y="5" width="124" height="73" rx="12" fill="url(#payTerminal)" stroke="#a78bfa" stroke-width="1.8"/><rect x="72" y="14" width="96" height="18" rx="4" fill="#101a31" stroke="#7180a2" stroke-width="1"/><path d="M82 23h76" stroke="#67e8f9" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><g fill="#e2e8f0" stroke="#a5b4cf" stroke-width=".6"><rect x="73" y="39" width="20" height="12" rx="2"/><rect x="99" y="39" width="20" height="12" rx="2"/><rect x="125" y="39" width="20" height="12" rx="2"/><rect x="151" y="39" width="18" height="12" rx="2"/><rect x="73" y="56" width="20" height="12" rx="2"/><rect x="99" y="56" width="20" height="12" rx="2"/><rect x="125" y="56" width="20" height="12" rx="2"/><rect x="151" y="56" width="18" height="12" rx="2"/></g><rect x="43" y="76" width="154" height="62" rx="12" fill="url(#payPanel)" stroke="#9b8aff" stroke-width="2"/><rect x="70" y="86" width="110" height="43" rx="7" fill="#111a30" stroke="#647398" stroke-width="1.2"/><circle cx="125" cy="111" r="13" fill="#172442" stroke="#8b7be1" stroke-width="1.5"/><circle cx="125" cy="111" r="5" fill="#26375b" stroke="#67e8f9" stroke-width="1.3"/><path class="pay-nfc-wave" d="M137 103q8 8 0 16m5-21q13 13 0 26m-29-21q-8 8 0 16m-5-21q-13 13 0 26" fill="none" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/><circle cx="184" cy="128" r="3" fill="#4ade80" class="pay-status-led"/><path d="M52 128h136" stroke="#a78bfa" stroke-width="1" opacity=".3"/></g><g class="pay-card-entry"><rect x="0" y="0" width="76" height="48" rx="5" fill="url(#payCard)" stroke="#eee7ff" stroke-width="1.6"/><path d="M0 13h76" stroke="#d8ccff" stroke-width="1.6"/><rect x="10" y="22" width="14" height="11" rx="2" fill="#f4d58b" stroke="#fff0b8" stroke-width=".7"/><path d="M42 27h23m-23 7h15" stroke="#e9ddff" stroke-width="1.6" stroke-linecap="round"/><circle cx="65" cy="7" r="2" fill="#67e8f9"/><path class="pay-card-scan" d="M8 18h60" stroke="#a5f3fc" stroke-width="2.4" stroke-linecap="round" filter="url(#none)"/><path class="pay-card-glint" d="M8 4h60" stroke="#fff" stroke-width="1.5" opacity=".8"/></g><path class="pay-tap-beam" d="M124 91V77" stroke="#67e8f9" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/><path class="pay-entry-trail" d="M14 121q28 12 56-4" fill="none" stroke="#67e8f9" stroke-width="2" stroke-dasharray="3 5"/><g class="pay-tap-check" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="176" cy="78" r="10" fill="#123b39" stroke="#4ade80"/><path d="m171 78 3 3 6-7"/></g></svg>',
    processing:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="scan-package"><path d="m120 29 43 21v52l-43 22-43-22V50l43-21Z"/><path d="m77 50 43 22 43-22m-43 22v52m-21-84 43 22 22-11"/></g><path class="scan-beam" d="M67 64h106"/><path class="scan-beam-glow" d="M67 64h106"/><circle class="scan-dot" cx="67" cy="64" r="4"/><circle class="spark spark-a" cx="59" cy="38" r="3"/><circle class="spark spark-b" cx="181" cy="103" r="3"/></svg>',
    success:'<svg viewBox="0 0 240 150" aria-hidden="true"><circle class="success-ring" cx="120" cy="73" r="43"/><path class="success-check" d="m98 74 15 15 31-34"/><path class="confetti confetti-a" d="M58 38v12m-6-6h12"/><path class="confetti confetti-b" d="m177 29 8 8m0-8-8 8"/><path class="confetti confetti-c" d="m69 104 8 8m0-8-8 8"/><circle class="confetti-dot confetti-d" cx="178" cy="105" r="3"/><circle class="confetti-dot confetti-e" cx="91" cy="25" r="2.5"/></svg>',
    cancelled:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="cancel-bag"><path d="M78 57h84l8 63H70l8-63Z"/><path d="M96 60V45a24 24 0 0 1 48 0v15"/></g><circle class="cancel-ring" cx="120" cy="80" r="27"/><path class="cancel-cross" d="m109 69 22 22m0-22-22 22"/></svg>',
    expired:'<svg viewBox="0 0 240 150" aria-hidden="true"><g class="hourglass"><path d="M91 25h58m-58 94h58M96 29c0 24 8 31 24 43-16 12-24 19-24 43m48-86c0 24-8 31-24 43 16 12 24 19 24 43"/></g><path class="sand-top" d="M104 39h32l-16 23Z"/><path class="sand-fall" d="M120 64v22"/><path class="sand-bottom" d="m104 110 16-20 16 20Z"/><circle class="expired-ring" cx="120" cy="77" r="51"/><path class="expired-cross" d="m110 67 20 20m0-20-20 20"/></svg>'
  };
  return '<div class="leo-status-art is-' + state + '" role="img" aria-label="' + label + '"><div class="leo-status-art-glow"></div>' + art[state] + '</div>';
}

function renderOrder(container, order) {
  const status = String(order.status || "Menunggu Pembayaran");
  const isExpired = /kadaluarsa|kedaluwarsa|expired/i.test(status);
  const isCancelled = /dibatalkan|cancelled|canceled/i.test(status);
  const isDone = /top\s*up\s+(?:berhasil|sukses)|pesanan\s+selesai|transaksi\s+selesai|^selesai$|^completed?$/i.test(status.trim());
  const isProcessing = status === "Pesanan Diproses";
  const isPaid = status === "Pembayaran Berhasil";
  const isWaiting = status === "Menunggu Pembayaran";
  const step = isDone ? 3 : isProcessing ? 2 : (isPaid ? 2 : 1);
  const gameName = order.gameName || order.game || "Game";
  const gameImage = getGameImage(order);
  const payment = order.payment || order.paymentId || "";
  const paymentName = order.paymentName || getPaymentName(payment);
  const total = Number(order.total ?? order.price ?? 0);
  const subtotalRaw = order.subtotal ?? order.subTotal ?? order.productSubtotal;
  const feeRaw = order.paymentFee ?? order.feeAmount ?? order.adminFee ?? order.fee;
  const hasBreakdown = subtotalRaw != null || feeRaw != null;
  const subtotal = Number(subtotalRaw ?? total);
  const fee = Number(feeRaw ?? 0);
  const orderNumber = order.orderId || order.orderNumber || order.transactionId || order.invoiceNumber || order.invoice || "-";
  const accountName = order.nickname || order.playerName || order.accountName || order.username || "";
  const qrisUrlRaw = order.qrisImageUrl || order.qrisUrl || "";
  const apiBase = PAYMENT_API.replace(/\/$/, "");
  const qrisUrl = qrisUrlRaw && /^https?:\/\//i.test(qrisUrlRaw) ? qrisUrlRaw : (qrisUrlRaw ? apiBase + (qrisUrlRaw.startsWith("/") ? "" : "/") + qrisUrlRaw : "");
  const qrisDownloadRaw = order.qrisDownloadUrl || "";
  const qrisDownload = qrisDownloadRaw && /^https?:\/\//i.test(qrisDownloadRaw) ? qrisDownloadRaw : (qrisDownloadRaw ? apiBase + (qrisDownloadRaw.startsWith("/") ? "" : "/") + qrisDownloadRaw : "");
  const message = isPaid ? "Pembayaran berhasil diterima." : (order.message || (isWaiting ? "Menunggu pembayaran. Selesaikan pembayaran sebelum batas waktu." : isExpired ? "Batas waktu pembayaran telah berakhir. Buat pesanan baru jika masih ingin melanjutkan." : isCancelled ? "Transaksi ini telah dibatalkan." : isDone ? "Pesanan berhasil diselesaikan. Terima kasih telah berbelanja di LEOOSTORE.id." : isProcessing ? "Pembayaran berhasil diterima dan pesanan sedang diproses." : "Status transaksi diperbarui otomatis dari sistem."));
  const statusClass = isDone || isPaid ? "is-success" : isExpired || isCancelled ? "is-danger" : "is-waiting";
  const steps = [
    ["Pesanan", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'],
    ["Pembayaran", '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></svg>'],
    ["Diproses", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7 12 3l9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10M8 5l9 4"/></svg>'],
    ["Selesai", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16.5 9"/></svg>']
  ];
  const progressMarkup = steps.map((item, index) => {
    const completed = index < step || isDone;
    const current = index === step && !isDone;
    const stateClass = completed ? "is-complete" : current ? "is-current" : "";
    const iconClass = ["order", "payment", "processing", "complete"][index];
    return '<div class="leo-progress-step ' + stateClass + '"><span class="leo-progress-icon leo-progress-icon--' + iconClass + '">' + item[1] + '</span><span class="leo-progress-label">' + item[0] + '</span></div>';
  }).join("");
  const progressWidth = isDone ? 75 : Math.max(12.5, Math.min(62.5, step * 25 - 12.5));
  const playerRows =
    (accountName ? '<div class="leo-account-row"><span>Username / Nickname:</span><strong class="leo-account-nickname" title="' + escapeHTML(accountName) + '">' + escapeHTML(accountName) + '</strong></div>' : "") +
    '<div class="leo-account-row"><span>Player ID:</span><strong>' + escapeHTML(order.playerId || "-") + '</strong></div>' +
    (order.server ? '<div class="leo-account-row"><span>Server:</span><strong>' + escapeHTML(order.server) + '</strong></div>' : "");
  const purchasedProduct = order.amount || order.denomination || order.productName || "Produk digital";
  const imageMarkup = gameImage
    ? '<img class="leo-account-image" src="' + escapeHTML(gameImage) + '" alt="' + escapeHTML(gameName) + '" loading="lazy" onerror="this.style.display=\'none\'">'
    : '<div class="leo-account-image leo-account-placeholder">' + escapeHTML(gameName.slice(0, 1).toUpperCase()) + '</div>';
  const billingRows =
    '<div class="leo-billing-row"><span>Produk</span><strong>' + escapeHTML(purchasedProduct) + '</strong></div>' +
    '<div class="leo-billing-row"><span>Jumlah</span><strong>' + Number(order.quantity || 1) + 'x</strong></div>' +
    '<div class="leo-billing-row"><span>Subtotal</span><strong>' + formatPrice(subtotal) + '</strong></div>' +
    '<div class="leo-billing-divider"></div><div class="leo-billing-row"><span>Biaya pembayaran</span><strong>' + formatPrice(fee) + '</strong></div>';
  const paymentStatusText = isWaiting ? "MENUNGGU" : isExpired ? "EXPIRED" : isCancelled ? "CANCELLED" : "BERHASIL";
  const paymentStatusClass = isWaiting ? "waiting" : (isExpired || isCancelled ? "cancelled" : "success");
  const transactionStatusClass = isDone ? "success" : (isExpired || isCancelled ? "cancelled" : (isProcessing ? "processing" : isPaid ? "success" : "waiting"));
  const qrisMarkup = payment.toLowerCase() === "qris" && isWaiting ? (
    qrisUrl
      ? '<section class="od-qris-card"><h2 class="od-section-title">Pembayaran QRIS</h2><p class="od-empty-note">Pindai kode QR menggunakan aplikasi pembayaran yang mendukung QRIS.</p><a class="od-qris-image" href="' + escapeHTML(qrisUrl) + '" target="_blank" rel="noopener"><img src="' + escapeHTML(qrisUrl) + '" alt="QRIS pembayaran ' + escapeHTML(order.orderId) + '"></a><div id="od-qris-countdown" class="od-empty-note" data-expiry="' + escapeHTML(order.qrisExpiryTime || "") + '"></div><div class="od-qris-actions">' + (qrisDownload ? '<a class="od-action-link" href="' + escapeHTML(qrisDownload) + '" download>Unduh QRIS</a>' : '<a class="od-action-link" href="' + escapeHTML(qrisUrl) + '" target="_blank" rel="noopener">Buka QRIS</a>') + '</div></section>'
      : '<section class="od-qris-card"><h2 class="od-section-title">Pembayaran QRIS</h2><p class="od-empty-note">QRIS tersedia melalui halaman pembayaran.</p><a class="od-action-link" href="payment.html?id=' + encodeURIComponent(order.orderId) + '">Buka Halaman Pembayaran</a></section>'
  ) : "";
  const payAction = isWaiting ? '<a href="payment.html?id=' + encodeURIComponent(order.orderId) + '" class="od-action-link">Lanjut Pembayaran</a>' : "";
  const reviewArea = '<div id="orderReviewArea"></div>';

  container.innerHTML = `
    <div class="leo-transaction-page">
      <section class="leo-transaction-progress">
        <div class="leo-section-title">Progress Transaksi</div>
        <div class="leo-progress-track" style="--progress-width:${progressWidth}%"><span class="leo-progress-fill" aria-hidden="true"></span>${progressMarkup}</div>
      </section>
      <div class="leo-transaction-date">${escapeHTML(formatDate(order.createdAt))}</div>
      <section class="leo-account-card">
        <div class="product-card leo-account-product">
          <div class="product-image-wrap">${imageMarkup.replace('class="leo-account-image"','class="product-game-image"').replace('class="leo-account-image leo-account-placeholder"','class="product-game-image game-icon-empty"')}</div>
          <div class="product-info"><h3>${escapeHTML(gameName)}</h3><p class="product-publisher">${escapeHTML(purchasedProduct)}</p></div>
        </div>
        <div class="leo-account-details"><h2>Informasi Akun</h2>${playerRows}</div>
      </section>
      <section class="leo-billing-section">
        <details class="leo-billing-details">
          <summary>Rincian Pembayaran</summary>
          <div class="leo-billing-card">${billingRows}</div>
        </details>
        <div class="leo-total-card"><strong>Total Pembayaran</strong><div><strong>${formatPrice(total)}</strong><button type="button" class="leo-copy-button leo-copy-order leo-copy-total" data-copy="${total}" aria-label="Salin total pembayaran" title="Salin total pembayaran"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg></button></div></div>
      </section>
      <section class="leo-transaction-meta">
        <div class="leo-meta-item"><span>Metode Pembayaran</span><strong>${escapeHTML(paymentName)}</strong></div>
        <div class="leo-meta-item"><span>Nomor Pesanan</span><strong class="leo-copy-value">${escapeHTML(orderNumber)} <button type="button" class="leo-copy-button leo-copy-order" data-copy="${escapeHTML(orderNumber)}" aria-label="Salin nomor pesanan" title="Salin nomor pesanan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg></button></strong></div>
        <div class="leo-meta-item"><span>Status Pembayaran</span><strong><span class="leo-status-pill ${paymentStatusClass}">${paymentStatusText}</span></strong></div>
        <div class="leo-meta-item"><span>Status Transaksi</span><strong><span class="leo-status-pill ${transactionStatusClass}">${escapeHTML(status.toUpperCase())}</span></strong></div>
        <div class="leo-meta-item leo-message-item"><span>Pesan</span><strong>${escapeHTML(message)}</strong></div>
      </section>
      ${qrisMarkup}
      ${reviewArea}
      <div class="leo-order-actions">
        ${payAction}
        <a href="order.html" class="leo-back-order">← Riwayat Pesanan</a>
        <a href="shop.html" class="leo-back-order">Top Up Lagi</a>
      </div>
    </div>
  `;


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

  container.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        button.classList.add("is-copied");
        button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>';
        setTimeout(() => {
          button.classList.remove("is-copied");
          button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path></svg>';
        }, 1300);
      } catch (_) {
        button.textContent = "Salin manual";
      }
    });
  });
  const countdown = container.querySelector("#od-qris-countdown");
  if (countdown?.dataset.expiry) {
    const expiry = Date.parse(countdown.dataset.expiry);
    const update = () => {
      if (!Number.isFinite(expiry)) return;
      const remaining = expiry - Date.now();
      countdown.textContent = remaining <= 0 ? "QRIS mungkin sudah kedaluwarsa. Periksa status pembayaran." : "Sisa waktu pembayaran: " + Math.floor(remaining / 60000) + ":" + String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
    };
    update();
    const timer = setInterval(update, 1000);
    window.addEventListener("pagehide", () => clearInterval(timer), { once: true });
  }
  if (window.LEOOrderReview) window.LEOOrderReview(order);
}


/* =========================================================
   HISTORY PAGE
   ========================================================= */

function renderHistoryPage(
  container,
  orders
) {

  const sortedOrders =
    [...orders].sort(
      (a, b) =>
        new Date(
          b.createdAt || 0
        ) -
        new Date(
          a.createdAt || 0
        )
    );


  container.innerHTML = `

    <div class="order-history-page">








      <section class="order-transactions-section">


        <form class="order-search-box" id="orderSearchForm" role="search">
          <div class="order-search-field">
            <svg class="order-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
            <input type="text" id="orderSearch" placeholder="Masukkan nomor order · Contoh: LEO-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Cari berdasarkan nomor order">
            <button type="button" id="orderPasteButton" class="order-paste-button" aria-label="Tempel nomor order"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="paste-icon"><rect x="8" y="4" width="12" height="16" rx="2"></rect><path d="M10 4.5V3h8v1.5M5 8v12a2 2 0 0 0 2 2h9"></path></g><path class="paste-check" d="m5 12.5 4.2 4.2L19 7"></path></svg></button>
          </div>
        </form>

        <div class="order-transactions-heading">

          <h2>
            Transaksi Terakhir
          </h2>

          <p>
            Berikut ini adalah data pesanan masuk terbaru LEOOSTORE.id.
          </p>

        </div>

        <div class="order-transactions-divider"></div>


        <div class="order-table-wrap">

          <div class="order-table">


            <div class="order-table-head">

              <div>
                Tanggal
              </div>

              <div>
                Nomor Order
              </div>

              <div>
                No. Handphone
              </div>

              <div>
                Harga
              </div>

              <div>
                Status
              </div>

              <div>
                Detail
              </div>

            </div>


            <div id="historyList"></div>


          </div>

        </div>


        <div class="order-transactions-divider bottom"></div>


        <div class="order-history-bottom-action">

          <a
            href="shop.html"
            class="order-topup-button"
          >
            + Top Up Lagi
          </a>

        </div>


      </section>




    </div>

  `;


  const searchInput =
    document.getElementById(
      "orderSearch"
    );


  const searchForm =
    document.getElementById(
      "orderSearchForm"
    );


  const pasteButton =
    document.getElementById(
      "orderPasteButton"
    );


  /* =======================================================
     PASTE
  ======================================================= */

  pasteButton?.addEventListener(
    "click",
    async () => {

      try {

        const text =
          await navigator.clipboard.readText();


        if (!text) {

          return;

        }


        searchInput.value =
          text.trim();

        searchInput.focus();

        pasteButton.classList.remove("is-pasted");
        void pasteButton.offsetWidth;
        pasteButton.classList.add("is-pasted");
        window.clearTimeout(pasteButton._pasteFeedbackTimer);
        pasteButton._pasteFeedbackTimer = window.setTimeout(() => {
          pasteButton.classList.remove("is-pasted");
        }, 1400);

      }

      catch (error) {

        searchInput.focus();

      }

    }
  );


  /* =======================================================
     SEARCH
  ======================================================= */

  async function performSearch() {

    const keyword =
      searchInput.value
        .trim()
        .toLowerCase();

    if (!keyword) {

      renderHistoryList(
        sortedOrders
      );

      return;

    }

    const exactOrder =
      sortedOrders.find(
        order =>
          String(
            order.orderId || ""
          ).toLowerCase() ===
          keyword
      );

    if (exactOrder) {

      renderHistoryList([exactOrder]);

      return;

    }

    /*
     * Search the backend when the order is not
     * present in this browser's localStorage.
     */
    const rawOrderId = searchInput.value.trim();

    if (/^leo-[a-z0-9]+$/i.test(rawOrderId)) {

      try {

        const response = await fetch(
          PAYMENT_API + "/api/orders/" +
          encodeURIComponent(rawOrderId),
          { cache: "no-store" }
        );

        const result =
          await response.json().catch(() => ({}));

        if (response.ok && result.ok && result.order) {

          const backendOrder = result.order;

          const remoteOrder = {
            orderId: backendOrder.orderId,
            gameId: backendOrder.productId || "",
            gameName: backendOrder.productName || "Game",
            game: backendOrder.productName || "Game",
            amount: backendOrder.denomination || "",
            denomination: backendOrder.denomination || "",
            playerId: backendOrder.playerId || "",
            server: backendOrder.server || "",
            paymentId: backendOrder.paymentId || "",
            payment: backendOrder.paymentId || "",
            paymentName: backendOrder.paymentName || backendOrder.paymentId || "Pembayaran",
            price: Number(backendOrder.total || 0),
            total: Number(backendOrder.total || 0),
            quantity: Number(backendOrder.quantity || 1),
            status: backendOrder.status || "Menunggu Pembayaran",
            createdAt: backendOrder.createdAt || new Date().toISOString()
          };

          const localOrders = getOrders();
          const index = localOrders.findIndex(
            item => String(item.orderId) === String(remoteOrder.orderId)
          );

          if (index !== -1) {
            localOrders[index] = { ...localOrders[index], ...remoteOrder };
          } else {
            localOrders.unshift(remoteOrder);
          }

          saveOrders(localOrders);
          saveLastOrder(remoteOrder);

          renderHistoryList([remoteOrder]);

          return;

        }

      } catch (error) {

        console.error("Backend order lookup failed:", error);

      }

    }

    const filtered =
      sortedOrders.filter(
        order => {

          const orderId =
            String(
              order.orderId || ""
            ).toLowerCase();

          return orderId.includes(keyword);

        }
      );

    renderHistoryList(
      filtered,
      true
    );

  }

  searchForm?.addEventListener(
    "submit",
    event => {
      event.preventDefault();
      performSearch();
    }
  );


  searchInput?.addEventListener(
    "keydown",
    event => {

      if (
        event.key ===
        "Enter"
      ) {

        event.preventDefault();

        performSearch();

      }

    }
  );


  renderHistoryList(
    sortedOrders
  );

}


/* =========================================================
   HISTORY LIST
   ========================================================= */

function renderHistoryList(
  orders,
  isSearchResult = false
) {

  const list =
    document.getElementById(
      "historyList"
    );


  if (!list) {

    return;

  }


  if (!orders.length) {

    list.innerHTML = `

      <div class="order-empty-state">

        <div class="order-empty-icon">
          📦
        </div>

        <h3>
          ${isSearchResult ? "Pesanan tidak ditemukan" : "Belum ada riwayat pesanan"}
        </h3>

        <p>
          ${isSearchResult ? "Periksa kembali nomor order yang kamu masukkan." : "Masukkan nomor order di atas untuk melihat detail pesanan kamu."}
        </p>

      </div>

    `;

    return;

  }


  list.innerHTML =
    orders
      .map(
        order => {

          const status =
            order.status ||
            "Menunggu Pembayaran";


          return `

            <div class="order-table-row">


              <div
                class="order-table-date"
                data-label="Tanggal"
              >
                ${escapeHTML(
                  formatShortDate(
                    order.createdAt
                  )
                )}
              </div>


              <div
                class="order-table-id"
                data-label="Nomor Order"
              >

                <a
                  href="order.html?id=${encodeURIComponent(
                    order.orderId
                  )}"
                >
                  ${escapeHTML(
                    order.orderId || "-"
                  )}
                </a>

              </div>


              <div
                class="order-table-phone"
                data-label="No. Handphone"
              >
                ${escapeHTML(
                  getOrderPhone(order)
                )}
              </div>


              <div
                class="order-table-price"
                data-label="Harga"
              >
                ${formatPrice(
                  order.price
                )}
              </div>


              <div
                class="order-table-status"
                data-label="Status"
              >

                <span
                  class="order-table-status-badge ${getStatusClass(
                    status
                  )}"
                >
                  ${escapeHTML(
                    status
                  )}
                </span>

              </div>

              <div class="order-table-detail">
                <a href="order.html?id=${encodeURIComponent(order.orderId || "")}">
                  Lihat Detail <span aria-hidden="true">→</span>
                </a>
              </div>

            </div>

          `;

        }
      )
      .join("");

}


/* =========================================================
   EMPTY
   ========================================================= */

function renderEmpty(
  container,
  message
) {

  container.innerHTML = `

    <div class="order-empty-state order-empty-page">

      <div class="order-empty-icon">
        📦
      </div>

      <h3>
        ${escapeHTML(
          message
        )}
      </h3>

      <p>
        Periksa kembali Order ID kamu.
      </p>

      <a
        href="shop.html"
        class="order-topup-button"
      >
        Kembali ke Top Up
      </a>

    </div>

  `;

}


/* =========================================================
   GAME IMAGE
   ========================================================= */

function getGameImage(
  order
) {

  if (
    order.gameImage
  ) {

    return order.gameImage;

  }


  if (
    order.image
  ) {

    return order.image;

  }


  if (
    order.gameImg
  ) {

    return order.gameImg;

  }


  if (
    order.gameLogo
  ) {

    return order.gameLogo;

  }


  /*
   * Jika tidak ada gambar,
   * jangan tampilkan sword / emoji.
   */

  return "";

}


/* =========================================================
   STATUS CLASS
   ========================================================= */

function getStatusClass(
  status
) {

  switch (status) {

    case "Top Up Berhasil":
      return "success";

    case "Pesanan Diproses":
      return "processing";

    case "Pembayaran Berhasil":
      return "paid";

    case "Menunggu Pembayaran":
      return "waiting";

    case "Kadaluarsa":
      return "expired";

    case "Dibatalkan":
      return "cancelled";

    default:
      return "waiting";

  }

}


/* =========================================================
   PHONE
   ========================================================= */

function getOrderPhone(
  order
) {

  return (
    order.phone ||
    order.phoneNumber ||
    order.whatsapp ||
    order.customerPhone ||
    "-"
  );

}


/* =========================================================
   PAYMENT NAME
   ========================================================= */

function getPaymentName(
  payment
) {

  const names = {

    qris: "QRIS",

    dana: "DANA",

    ovo: "OVO",

    shopeepay: "ShopeePay",

    linkaja: "LinkAja",

    "bni-va": "BNI VA",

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
   FORMAT PRICE
   ========================================================= */

function formatPrice(
  price
) {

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
   FORMAT DATE
   ========================================================= */

function formatDate(
  date
) {

  if (!date) {

    return "Tanggal tidak tersedia";

  }


  const parsed =
    new Date(date);


  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {

    return "Tanggal tidak tersedia";

  }


  return new Intl.DateTimeFormat(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short"
    }
  ).format(parsed);

}


/* =========================================================
   SHORT DATE
   ========================================================= */

function formatShortDate(
  date
) {

  if (!date) {

    return "-";

  }


  const parsed =
    new Date(date);


  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {

    return "-";

  }


  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }
  ).format(parsed);

}


/* =========================================================
   SECURITY
   ========================================================= */

function escapeHTML(
  value
) {

  return String(
    value ?? ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );

}

