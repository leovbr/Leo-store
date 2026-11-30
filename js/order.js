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

    if (merged.status === "Menunggu Pembayaran") {
      setTimeout(() => syncOrderFromBackend(merged), 3000);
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

function renderOrder(container, order) {
  const status = String(order.status || "Menunggu Pembayaran");
  const isExpired = /kadaluarsa|kedaluwarsa|expired/i.test(status);
  const isCancelled = /dibatalkan|cancelled|canceled/i.test(status);
  const isDone = status === "Top Up Berhasil";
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
  const invoice = order.transactionId || order.invoiceNumber || order.invoice || order.orderId;
  const accountName = order.nickname || order.playerName || order.accountName || order.username || "";
  const qrisUrlRaw = order.qrisImageUrl || order.qrisUrl || "";
  const apiBase = PAYMENT_API.replace(/\/$/, "");
  const qrisUrl = qrisUrlRaw && /^https?:\/\//i.test(qrisUrlRaw) ? qrisUrlRaw : (qrisUrlRaw ? apiBase + (qrisUrlRaw.startsWith("/") ? "" : "/") + qrisUrlRaw : "");
  const qrisDownloadRaw = order.qrisDownloadUrl || "";
  const qrisDownload = qrisDownloadRaw && /^https?:\/\//i.test(qrisDownloadRaw) ? qrisDownloadRaw : (qrisDownloadRaw ? apiBase + (qrisDownloadRaw.startsWith("/") ? "" : "/") + qrisDownloadRaw : "");
  const message = order.message || (isWaiting ? "Menunggu pembayaran. Selesaikan pembayaran sebelum batas waktu." : isExpired ? "Batas waktu pembayaran telah berakhir. Buat pesanan baru jika masih ingin melanjutkan." : isCancelled ? "Transaksi ini telah dibatalkan." : isDone ? "Pesanan berhasil diselesaikan. Terima kasih telah berbelanja di LEOOSTORE.id." : isProcessing ? "Pembayaran berhasil diterima dan pesanan sedang diproses." : isPaid ? "Pembayaran berhasil diterima. Pesanan menunggu proses selanjutnya." : "Status transaksi diperbarui otomatis dari sistem.");
  const statusClass = isDone || isPaid ? "is-success" : isExpired || isCancelled ? "is-danger" : "is-waiting";
  const stepLabels = ["Pesanan", "Pembayaran", "Diproses", "Selesai"];
  const stepIcons = ["▣", "◇", "▦", "✓"];
  const progressMarkup = stepLabels.map((label, index) => {
    const active = index < step;
    const current = index === step && !isDone;
    return '<div class="od-step ' + (active ? "is-done " : "") + (current ? "is-current" : "") + '"><span class="od-step-icon">' + stepIcons[index] + '</span><span>' + label + '</span></div>';
  }).join("");
  const progressWidth = Math.round((step / 3) * 100);
  const playerRows = [
    accountName ? '<div class="od-account-row"><span>Nickname</span><b>:</b><strong>' + escapeHTML(accountName) + '</strong></div>' : "",
    '<div class="od-account-row"><span>Player ID</span><b>:</b><strong>' + escapeHTML(order.playerId || "-") + '</strong></div>',
    order.server ? '<div class="od-account-row"><span>Server</span><b>:</b><strong>' + escapeHTML(order.server) + '</strong></div>' : ""
  ].filter(Boolean).join("");
  const imageMarkup = gameImage ? '<img src="' + escapeHTML(gameImage) + '" alt="' + escapeHTML(gameName) + '" onerror="this.style.display=\'none\'">' : '<div style="aspect-ratio:1;display:grid;place-items:center;color:#a78bfa;font-size:34px">🎮</div>';
  const qrisMarkup = payment.toLowerCase() === "qris" && isWaiting ? (
    qrisUrl
      ? '<section class="od-qris-card"><h2 class="od-section-title">Pembayaran QRIS</h2><p class="od-empty-note">Pindai kode QR menggunakan aplikasi pembayaran yang mendukung QRIS.</p><a class="od-qris-image" href="' + escapeHTML(qrisUrl) + '" target="_blank" rel="noopener"><img src="' + escapeHTML(qrisUrl) + '" alt="QRIS pembayaran ' + escapeHTML(order.orderId) + '"></a><div id="od-qris-countdown" class="od-empty-note" data-expiry="' + escapeHTML(order.qrisExpiryTime || "") + '"></div><div class="od-qris-actions">' + (qrisDownload ? '<a class="od-action-link" href="' + escapeHTML(qrisDownload) + '" download>Unduh QRIS</a>' : '<a class="od-action-link" href="' + escapeHTML(qrisUrl) + '" target="_blank" rel="noopener">Buka QRIS</a>') + '</div></section>'
      : '<section class="od-qris-card"><h2 class="od-section-title">Pembayaran QRIS</h2><p class="od-empty-note">QRIS tersedia melalui halaman pembayaran.</p><a class="od-action-link" href="payment.html?id=' + encodeURIComponent(order.orderId) + '">Buka Halaman Pembayaran</a></section>'
  ) : "";
  const payAction = isWaiting ? '<a href="payment.html?id=' + encodeURIComponent(order.orderId) + '" class="od-action-link">Lanjut Pembayaran</a>' : "";
  const reviewArea = '<div id="orderReviewArea"></div>';

  container.innerHTML = `
    <div class="order-detail-page">
      <div class="order-detail-redesign">
        <section class="od-progress-card">
          <h2 class="od-section-title">Progress Transaksi</h2>
          <div class="od-progress">${progressMarkup}</div>
          <div class="od-progress-line"><div class="od-progress-fill" style="width:${progressWidth}%"></div></div>
          ${(isExpired || isCancelled) ? '<div class="od-message">' + escapeHTML(status) + '</div>' : ''}
        </section>
        <div class="od-date">${escapeHTML(formatDate(order.createdAt))}</div>
        <section class="od-account-card">
          <div class="od-product-visual">${imageMarkup}<div class="od-product-caption">${escapeHTML(gameName)}<small>${escapeHTML(order.amount || order.denomination || "Detail produk")}</small></div></div>
          <div class="od-account-details"><h3>Informasi Akun</h3>${playerRows}<div class="od-account-row"><span>Produk</span><b>:</b><strong>${escapeHTML(order.amount || order.denomination || "-")}</strong></div><div class="od-account-row"><span>Jumlah</span><b>:</b><strong>${Number(order.quantity || 1)}x</strong></div></div>
        </section>
        <section class="od-payment-card">
          <button class="od-payment-heading" id="odPaymentToggle" type="button" aria-expanded="true" aria-controls="odPaymentBreakdown"><span>Rincian Pembayaran</span><span class="od-chevron">⌄</span></button>
          <div class="od-payment-breakdown" id="odPaymentBreakdown">
            ${hasBreakdown ? '<div class="od-price-row"><span>Harga</span><strong>' + formatPrice(subtotal) + '</strong></div><div class="od-price-row"><span>Jumlah</span><strong>' + Number(order.quantity || 1) + 'x</strong></div><div class="od-price-divider"></div><div class="od-price-row"><strong>Subtotal</strong><strong>' + formatPrice(subtotal * Number(order.quantity || 1)) + '</strong></div><div class="od-price-row"><span>Biaya pembayaran</span><strong>' + formatPrice(fee) + '</strong></div>' : '<div class="od-price-row"><span>Produk</span><strong>' + escapeHTML(order.amount || order.denomination || gameName) + '</strong></div><div class="od-price-row"><span>Jumlah</span><strong>' + Number(order.quantity || 1) + 'x</strong></div><div class="od-price-divider"></div><div class="od-price-row"><strong>Total pesanan</strong><strong>' + formatPrice(total) + '</strong></div>'}
          </div>
        </section>
        <section class="od-total-card"><strong>Total Pembayaran</strong><div class="od-total-value"><span>${formatPrice(total)}</span><button type="button" class="od-copy" data-copy="${total}" aria-label="Salin total pembayaran">▢</button></div></section>
        <section class="od-meta-card">
          <div class="od-meta-list">
            <div class="od-meta-item"><span class="od-meta-label">Metode Pembayaran</span><strong class="od-meta-value">${escapeHTML(paymentName)}</strong></div>
            <div class="od-meta-item"><span class="od-meta-label">Nomor Invoice</span><div class="od-meta-value" style="display:flex;align-items:center;gap:8px">${escapeHTML(invoice)}<button type="button" class="od-copy" data-copy="${escapeHTML(invoice)}" aria-label="Salin nomor invoice">▢</button></div></div>
            <div class="od-meta-item"><span class="od-meta-label">Status Pembayaran</span><strong class="od-status ${statusClass}">${escapeHTML(status)}</strong></div>
            <div class="od-meta-item"><span class="od-meta-label">Status Transaksi</span><strong class="od-status ${statusClass}">${isDone ? "SELESAI" : isCancelled ? "DIBATALKAN" : isExpired ? "EXPIRED" : isProcessing ? "DIPROSES" : isPaid ? "PEMBAYARAN BERHASIL" : "MENUNGGU"}</strong></div>
            <div class="od-meta-item"><span class="od-meta-label">Pesan</span><strong class="od-meta-value">${escapeHTML(message)}</strong></div>
          </div>
        </section>
        ${qrisMarkup}
        ${reviewArea}
        <div class="od-actions">${payAction}<a href="order.html" class="od-action-link secondary">← Riwayat Pesanan</a><a href="shop.html" class="od-action-link secondary">Top Up Lagi</a></div>
      </div>
    </div>
  `;

  const toggle = container.querySelector("#odPaymentToggle");
  const breakdown = container.querySelector("#odPaymentBreakdown");
  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    breakdown.hidden = expanded;
  });
  container.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "✓";
        setTimeout(() => { button.textContent = "▢"; }, 1300);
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


  const searchButton =
    document.getElementById(
      "orderSearchButton"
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

      window.location.href =
        `order.html?id=${encodeURIComponent(
          exactOrder.orderId
        )}`;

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

          window.location.href =
            "order.html?id=" +
            encodeURIComponent(remoteOrder.orderId);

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

          const playerId =
            String(
              order.playerId || ""
            ).toLowerCase();

          const phone =
            String(
              order.phone ||
              order.phoneNumber ||
              order.whatsapp ||
              order.customerPhone ||
              ""
            ).toLowerCase();

          const game =
            String(
              order.gameName ||
              order.game ||
              ""
            ).toLowerCase();

          return (
            orderId.includes(
              keyword
            ) ||
            playerId.includes(
              keyword
            ) ||
            phone.includes(
              keyword
            ) ||
            game.includes(
              keyword
            )
          );

        }
      );

    renderHistoryList(
      filtered
    );

  }

  searchButton?.addEventListener(
    "click",
    performSearch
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
  orders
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
          Data tidak ditemukan!
        </h3>

        <p>
          Tidak ada aktifitasi data.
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

