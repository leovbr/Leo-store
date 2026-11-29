// ================================
// LEO STORE — ADMIN DASHBOARD
// ================================

const ORDERS_KEY = "LEOOSTORE_orders";
const LAST_ORDER_KEY = "LEOOSTORE_last_orders";
const STATUS_OPTIONS = [
  "Menunggu Pembayaran",
  "Pembayaran Berhasil",
  "Pesanan Diproses",
  "Top Up Berhasil"
];

// ================================
// ELEMENTS
// ================================

const totalOrdersEl = document.getElementById("totalOrders");
const totalRevenueEl = document.getElementById("totalRevenue");
const successOrdersEl = document.getElementById("successOrders");
const pendingOrdersEl = document.getElementById("pendingOrders");

const orderCountEl = document.getElementById("orderCount");
const adminSearchEl = document.getElementById("adminSearch");
const gameFilterEl = document.getElementById("gameFilter");
const adminStatusFilterEl = document.getElementById("adminStatusFilter");
const orderSortFilterEl = document.getElementById("orderSortFilter");
const adminOrderListEl = document.getElementById("adminOrderList");
const refreshBtnEl = document.getElementById("refreshBtn");
const resetOrdersBtnEl = document.getElementById("resetOrdersBtn");
const adminApiStatusEl = document.getElementById("adminApiStatus");
const ADMIN_API_URL = "https://spring-surf-a6a7.leovbriansyh791.workers.dev/api/admin/orders";
let remoteOrders = null;
let lastAdminSessionToken = "";

// ================================
// STORAGE
// ================================

function getOrders() {
  if (Array.isArray(remoteOrders)) return remoteOrders;
  try {
    const orders = JSON.parse(
      localStorage.getItem(ORDERS_KEY) || "[]"
    );

    return Array.isArray(orders) ? orders : [];
  } catch (error) {
    console.error("Gagal membaca orders:", error);
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(orders)
  );

  if (orders.length > 0) {
    localStorage.setItem(
      LAST_ORDER_KEY,
      JSON.stringify(orders[orders.length - 1])
    );
  }
}

// ================================
// HELPERS
// ================================

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatPrice(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatDate(date) {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }

  return parsed.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getOrderId(order) {
  return order.orderId || "";
}

function normalizeGameSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getGameSlug(order) {
  // Prefer a real game slug when the order schema provides one.
  const explicit = order.gameSlug || order.game_slug || order.gameSlugId;
  if (explicit) return normalizeGameSlug(explicit);

  // Product IDs can be SKU/UUIDs, so don't treat them as game slugs.
  const name = order.gameName || order.game_name || order.game || order.productName || "";
  const normalizedName = normalizeGameSlug(name);
  const aliases = {
    "mobile-legends-bang-bang": "mobile-legends",
    "mlbb": "mobile-legends",
    "free-fire-battlegrounds": "free-fire",
    "pubg-mobile-global": "pubg-mobile",
    "honor-of-kings-global": "honor-of-kings",
    "roblox-via-login": "roblox",
    "roblox-via-username": "roblox"
  };
  return aliases[normalizedName] || normalizedName || normalizeGameSlug(order.productId || "");
}

function populateGameFilter(orders) {
  if (!gameFilterEl) return;
  const current = gameFilterEl.value || "all";
  const games = new Map();
  orders.forEach(order => {
    const slug = getGameSlug(order), name = getGameName(order);
    if (slug && name && slug !== "game") {
      const existing = games.get(slug);
      if (!existing || name.length < existing.length) games.set(slug, name);
    }
  });
  const sorted = [...games.entries()].sort((a,b)=>a[1].localeCompare(b[1],"id"));
  gameFilterEl.innerHTML = '<option value="all">Semua Game</option>' + sorted.map(([slug,name])=>'<option value="'+escapeHTML(slug)+'">'+escapeHTML(name)+'</option>').join("");
  gameFilterEl.value = games.has(current) || current === "all" ? current : "all";
  renderGameFilterOptions();
}
function renderGameFilterOptions() {
  const root=document.getElementById("gameFilterCustom");
  if(!root||!gameFilterEl)return;
  const menu=root.querySelector(".leo-select-menu"), label=root.querySelector(".leo-select-label");
  if(!menu||!label)return;
  const selected=gameFilterEl.options[gameFilterEl.selectedIndex];
  label.textContent=selected?selected.textContent.trim():"Semua Game";
  menu.innerHTML=Array.from(gameFilterEl.options).map(option=>{
    const value=escapeHTML(option.value), text=escapeHTML(option.textContent.trim()), active=option.value===gameFilterEl.value;
    return '<button type="button" class="leo-select-option'+(active?' is-selected':'')+'" role="option" aria-selected="'+active+'" data-value="'+value+'"><span class="leo-option-game-icon">🎮</span><span class="leo-option-text">'+text+'</span>'+(active?'<span class="leo-option-check">✓</span>':'')+'</button>';
  }).join("");
}
function initGameFilterDropdown() {
  const root=document.getElementById("gameFilterCustom");
  if(!root||!gameFilterEl||root.dataset.ready==="true")return;
  root.dataset.ready="true";
  const trigger=root.querySelector(".leo-select-trigger"),menu=root.querySelector(".leo-select-menu");
  const close=()=>{menu.hidden=true;trigger.setAttribute("aria-expanded","false");root.classList.remove("is-open");};
  trigger.addEventListener("click",()=>{const open=menu.hidden;menu.hidden=!open;trigger.setAttribute("aria-expanded",String(open));root.classList.toggle("is-open",open);});
  menu.addEventListener("click",event=>{const option=event.target.closest(".leo-select-option");if(!option)return;gameFilterEl.value=option.dataset.value;renderGameFilterOptions();close();render();});
  document.addEventListener("click",event=>{if(!root.contains(event.target))close();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
}

function getGameName(order) {
  return (
    order.gameName ||
    order.productName ||
    order.game ||
    "Game"
  );
}

function getStatusClass(status) {
  switch (status) {
    case "Top Up Berhasil":
      return "success";

    case "Pesanan Diproses":
      return "processing";

    case "Pembayaran Berhasil":
      return "paid";

    case "Menunggu Pembayaran":
    default:
      return "waiting";
  }
}

function getGameIcon(order) {
  return '<span class="admin-game-icon-fallback" aria-label="Ikon game dikelola dari katalog Admin">🎮</span>';
}

// ================================
// STATS
// ================================

function updateStats(orders) {
  const total = orders.length;

  const revenue = orders.reduce(
    (sum, order) =>
      sum + (Number(order.total ?? order.price) || 0),
    0
  );

  const success = orders.filter(
    order =>
      ["Top Up Berhasil", "Pembayaran Berhasil"].includes(order.status)
  ).length;

  const pending = orders.filter(
    order =>
      !["Top Up Berhasil", "Pembayaran Berhasil"].includes(order.status)
  ).length;

  if (totalOrdersEl) {
    totalOrdersEl.textContent = total;
  }

  if (totalRevenueEl) {
    totalRevenueEl.textContent =
      formatPrice(revenue);
  }

  if (successOrdersEl) {
    successOrdersEl.textContent = success;
  }

  if (pendingOrdersEl) {
    pendingOrdersEl.textContent = pending;
  }
}

// ================================
// FILTER
// ================================

function getFilteredOrders() {
  const orders = getOrders();

  const search = (
    adminSearchEl?.value || ""
  )
    .trim()
    .toLowerCase();

  const gameFilter =
    gameFilterEl?.value || "all";

  const statusFilter =
    adminStatusFilterEl?.value || "all";

  const filtered = orders.filter(order => {

    const searchableText = [
      getOrderId(order),
      order.playerId,
      order.server,
      getGameName(order),
      order.amount,
      order.denominationId,
      order.payment
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      !search ||
      searchableText.includes(search);

    const matchesGame =
      gameFilter === "all" ||
      getGameSlug(order) === gameFilter;

    const matchesStatus =
      statusFilter === "all" ||
      order.status === statusFilter;

    return (
      matchesSearch &&
      matchesGame &&
      matchesStatus
    );
  });

  const direction = orderSortFilterEl?.value || "newest";
  const timestamp = order => {
    const value = order.createdAt || order.created_at || order.created;
    const parsed = value ? new Date(value).getTime() : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  };
  return filtered.sort((a, b) => direction === "oldest"
    ? timestamp(a) - timestamp(b)
    : timestamp(b) - timestamp(a)
  );
}

// ================================
// STATUS
// ================================

function updateOrderStatus(
  orderId,
  newStatus
) {
  const orders = getOrders();

  const index = orders.findIndex(
    order =>
      getOrderId(order) === orderId
  );

  if (index === -1) {
    console.error(
      "Order tidak ditemukan:",
      orderId
    );
    return;
  }

  const order = orders[index];

  order.status = newStatus;

  const now =
    new Date().toISOString();

  if (
    newStatus ===
    "Pembayaran Berhasil"
  ) {
    order.paidAt =
      order.paidAt || now;
  }

  if (
    newStatus ===
    "Pesanan Diproses"
  ) {
    order.processingAt =
      order.processingAt || now;
  }

  if (
    newStatus ===
    "Top Up Berhasil"
  ) {
    order.completedAt =
      order.completedAt || now;
  }

  orders[index] = order;

  saveOrders(orders);

  render();
}

// ================================
// STATUS SELECT
// ================================

function createStatusSelect(order) {
  if (order._remote) return `<div class="admin-status-control"><span class="status-control-label">Status dari database pusat · ${escapeHTML(order.rawStatus || order.status || "-")}</span></div>`;
  const orderId =
    getOrderId(order);

  const currentStatus =
    order.status ||
    "Menunggu Pembayaran";

  return `
    <div class="admin-status-control">
      <span class="status-control-label">
        Ubah Status
      </span>

      <select
        class="admin-status-select"
        data-status-id="${escapeHTML(orderId)}"
      >
        ${STATUS_OPTIONS.map(status => `
          <option
            value="${escapeHTML(status)}"
            ${status === currentStatus ? "selected" : ""}
          >
            ${escapeHTML(status)}
          </option>
        `).join("")}
      </select>
    </div>
  `;
}

// ================================
// ORDER CARD
// ================================

function createOrderCard(order) {

  const orderId =
    getOrderId(order);

  const gameName =
    getGameName(order);

  const gameIcon =
    getGameIcon(order);

  const playerId =
    order.playerId || "-";

  const server =
    order.server || "-";

  const amount =
    order.amount || order.denomination || order.denominationName || "-";

  const payment =
    order.payment || order.paymentId || order.paymentMethod || "-";

  // Prefer the amount recorded by the payment backend; never use the current catalog price.
  const price =
    Number(order.total ?? order.price ?? order.paidAmount) || 0;

  const status =
    order.status ||
    "Menunggu Pembayaran";

  const statusClass =
    getStatusClass(status);

  const isRobloxOrder = ["roblox-via-login", "roblox-via-username"].includes(String(order.productId || "").toLowerCase()) || /roblox/i.test(String(gameName));
  const robloxCredentialAction = isRobloxOrder
    ? (status === "Pembayaran Berhasil"
      ? '<div class="admin-order-bottom"><button type="button" class="admin-detail-btn" data-roblox-reveal="' + escapeHTML(orderId) + '">Buka Password Roblox (1 kali)</button><span class="admin-order-date">Berlaku 2 jam sejak checkout.</span></div>'
      : '<div class="admin-order-date">Password Roblox terkunci sampai pembayaran berhasil.</div>')
    : "";

  const detailUrl =
    `order.html?id=${encodeURIComponent(orderId)}`;

  return `
    <article class="admin-order">

      <div class="admin-order-top">

        <div class="admin-order-game">

          <div class="admin-game-icon">
            ${gameIcon}
          </div>

          <div>
            <div class="admin-game-name">
              ${escapeHTML(gameName)}
            </div>

            <div class="admin-game-type">
              ${escapeHTML(amount)}
            </div>
          </div>

        </div>

        <span class="admin-status ${statusClass}">
          <span class="status-dot"></span>
          ${escapeHTML(status)}
        </span>

      </div>

      <div class="admin-details-grid">

        <div class="admin-detail">
          <span class="admin-detail-label">
            Order ID
          </span>

          <span class="admin-detail-value order-id-value">
            ${escapeHTML(orderId || "-")}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Player ID
          </span>

          <span class="admin-detail-value">
            ${escapeHTML(playerId)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Server
          </span>

          <span class="admin-detail-value">
            ${escapeHTML(server)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Nominal
          </span>

          <span class="admin-detail-value">
            ${escapeHTML(amount)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Harga
          </span>

          <span class="admin-detail-value price-value">
            ${formatPrice(price)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Pembayaran
          </span>

          <span class="admin-detail-value">
            ${escapeHTML(payment)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Dibuat
          </span>

          <span class="admin-detail-value">
            ${formatDate(order.createdAt)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Dibayar
          </span>

          <span class="admin-detail-value">
            ${formatDate(order.paidAt || (order.status === "Pembayaran Berhasil" ? order.updatedAt : ""))}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Diproses
          </span>

          <span class="admin-detail-value">
            ${formatDate(order.processingAt)}
          </span>
        </div>

        <div class="admin-detail">
          <span class="admin-detail-label">
            Selesai
          </span>

          <span class="admin-detail-value">
            ${formatDate(order.completedAt)}
          </span>
        </div>

      </div>

      ${createStatusSelect(order)}

      ${robloxCredentialAction}

      <div class="admin-order-bottom">

        <a
          class="admin-detail-btn"
          href="${detailUrl}"
        >
          Lihat Detail →
        </a>

        <div class="admin-order-date">
          ID: ${escapeHTML(orderId || "-")}
        </div>

      </div>

    </article>
  `;
}

// ================================
// RENDER
// ================================

function render() {

  const orders =
    getOrders();

  populateGameFilter(orders);
  updateStats(orders);

  const filteredOrders =
    getFilteredOrders();

  if (orderCountEl) {
    orderCountEl.textContent =
      `${filteredOrders.length} transaksi`;
  }

  if (!adminOrderListEl) {
    return;
  }

  if (
    filteredOrders.length === 0
  ) {

    adminOrderListEl.innerHTML = `
      <div class="admin-empty">
        <div class="empty-icon">📭</div>
        <p>Tidak ada transaksi ditemukan.</p>
        <span>Coba ubah kata pencarian atau filter.</span>
      </div>
    `;

    return;
  }

  adminOrderListEl.innerHTML =
    filteredOrders
      .map(createOrderCard)
      .join("");

  bindStatusEvents();
}

// ================================
// STATUS EVENTS
// ================================

function bindStatusEvents() {

  const selects =
    document.querySelectorAll(
      ".admin-status-select"
    );

  selects.forEach(select => {

    select.addEventListener(
      "change",
      event => {

        const orderId =
          event.target.dataset.statusId;

        const newStatus =
          event.target.value;

        if (!orderId) {
          console.error(
            "Order ID kosong."
          );
          return;
        }

        updateOrderStatus(
          orderId,
          newStatus
        );
      }
    );
  });
}

// ================================
// LIVE SEARCH
// ================================

if (adminSearchEl) {
  adminSearchEl.addEventListener(
    "input",
    render
  );
}

if (gameFilterEl) {
  gameFilterEl.addEventListener(
    "change",
    render
  );
}

if (adminStatusFilterEl) {
  adminStatusFilterEl.addEventListener(
    "change",
    render
  );
}

if (orderSortFilterEl) {
  orderSortFilterEl.addEventListener("change", render);
}

if (refreshBtnEl) {
  refreshBtnEl.addEventListener(
    "click",
    () => { if (Array.isArray(remoteOrders)) loadRemoteOrders(window.LEOAdminAuth?.session); else render(); }
  );
}

if (resetOrdersBtnEl) {
  resetOrdersBtnEl.addEventListener("click", async () => {
    const session = window.LEOAdminAuth?.session;
    const token = String(session?.access_token || "").trim();
    if (!token) {
      if (adminApiStatusEl) adminApiStatusEl.textContent = "Sesi admin tidak tersedia. Login kembali.";
      return;
    }
    const confirmed = leoModal.confirm(
      "RESET STATISTIK TRANSAKSI LEOOSTORE?\n\nAngka dan daftar transaksi di dashboard akan dimulai dari nol. Riwayat transaksi lama tetap tersimpan aman di database."
    );
    if (!confirmed) return;
    resetOrdersBtnEl.disabled = true;
    if (adminApiStatusEl) adminApiStatusEl.textContent = "Mengatur ulang titik awal statistik...";
    try {
      const response = await fetch(ADMIN_API_URL + "/reset", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ confirm: true }),
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || ("HTTP " + response.status));
      localStorage.removeItem(ORDERS_KEY);
      localStorage.removeItem(LAST_ORDER_KEY);
      localStorage.removeItem("LEOOSTORE_last_order");
      remoteOrders = [];
      lastAdminSessionToken = "";
      const refreshed = await loadRemoteOrders(session, true);
      if (adminApiStatusEl) {
        adminApiStatusEl.textContent = refreshed
          ? "Statistik berhasil direset. Riwayat transaksi lama tetap tersimpan."
          : "Titik awal statistik tersimpan, tetapi daftar belum bisa diverifikasi. Tekan Refresh.";
      }
    } catch (error) {
      if (adminApiStatusEl) adminApiStatusEl.textContent = "Reset gagal: " + (error.message || "Periksa koneksi dan coba lagi.");
    } finally {
      resetOrdersBtnEl.disabled = false;
    }
  });
}

// ================================
// AUTO REFRESH
// ================================

window.addEventListener(
  "storage",
  event => {

    if (
      event.key === ORDERS_KEY ||
      event.key === LAST_ORDER_KEY
    ) {
      render();
    }
  }
);


async function loadRemoteOrders(session,force=false){
  const token=String(session?.access_token || "").trim();
  if(!token){if(adminApiStatusEl)adminApiStatusEl.textContent="Sesi admin tidak tersedia. Silakan login kembali.";return false;}
  if(!force&&token===lastAdminSessionToken&&Array.isArray(remoteOrders))return;
  lastAdminSessionToken=token;
  if(adminApiStatusEl)adminApiStatusEl.textContent="Mengambil transaksi dari database...";
  try{
    const response=await fetch(ADMIN_API_URL+"?limit=100",{method:"GET",headers:{Authorization:"Bearer "+token,Accept:"application/json"},cache:"no-store"});
    const data=await response.json().catch(()=>({}));
    if(!response.ok||!data.ok)throw new Error(data.error||("HTTP "+response.status));
    remoteOrders=(Array.isArray(data.orders)?data.orders:[]).map(order=>({...order,_remote:true,gameSlug:order.gameSlug || order.game_slug || "",gameName:order.gameName || order.game_name || order.game || order.productName || order.product_name || "",amount:order.denomination || order.denomination_name,price:order.total,paidAt:order.status==="Pembayaran Berhasil"?order.updatedAt:""}));
    if(adminApiStatusEl)adminApiStatusEl.textContent="";
    render();
    return true;
  }catch(error){
    remoteOrders=null;
    if(adminApiStatusEl)adminApiStatusEl.textContent="Gagal terhubung: "+(error.message||"Periksa token dan koneksi.");
    render();
    return false;
  }
}
// ================================
// INITIAL
// ================================

document.addEventListener("click", async event => {
  const button = event.target.closest("[data-roblox-reveal]");
  if (!button) return;
  const orderId = button.dataset.robloxReveal || "";
  const token = String(window.LEOAdminAuth?.session?.access_token || "").trim();
  if (!token) { leoModal.alert("Sesi admin tidak tersedia. Login kembali."); return; }
  if (!await leoModal.confirm("Buka password Roblox untuk pesanan " + orderId + "? Password hanya bisa dibuka satu kali.")) return;
  button.disabled = true;
  button.textContent = "Membuka...";
  try {
    const response = await fetch("https://spring-surf-a6a7.leovbriansyh791.workers.dev/api/admin/roblox-credentials/reveal", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ orderId }),
      cache: "no-store"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || ("HTTP " + response.status));
    await leoModal.password(data.password || "", {title:"Password Roblox", message:"Salin password sekarang. Password hanya dapat dibuka satu kali."});
    button.textContent = "Password sudah dibuka";
  } catch (error) {
    button.disabled = false;
    button.textContent = "Buka Password Roblox (1 kali)";
    leoModal.alert(error.message || "Gagal membuka password Roblox.");
  }
});

initGameFilterDropdown();
render();
window.LEOAdminAuth?.ready.then(session=>{if(session)loadRemoteOrders(session);});
window.addEventListener("leo-admin-ready",event=>{if(event.detail?.session)loadRemoteOrders(event.detail.session);});
