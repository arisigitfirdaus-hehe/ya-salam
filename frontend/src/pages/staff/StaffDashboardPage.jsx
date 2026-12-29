import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  ArrowRight,
  Banknote,
  Bell,
  CalendarDays,
  Camera as CameraIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  History,
  Home,
  Images,
  LogOut,
  Minus,
  Package,
  Plus,
  Printer,
  QrCode,
  Search,
  Soup,
  Trash2,
  UserRound,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { clearAuth } from "../../utils/auth";
import { api, normalizeMenuList } from "../../services/kasirApi";
import OrderQrCode from "../../components/common/OrderQrCode";
import "./StaffDashboardPage.css";

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};
const rp = (n) => "Rp " + Math.round(toNumber(n)).toLocaleString("id-ID");
const fmt = (d, opt) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", ...opt }).format(new Date(d));
const ymd = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const jam = (d) => fmt(d, { hour: "2-digit", minute: "2-digit" }).replace(".", ":");
const tanggal = (d) => fmt(d, { weekday: "long", day: "numeric", month: "short", year: "numeric" });
const orderTime = (x) => x?.created_at || x?.createdAt || x?.at || x?.waktu || x?.time || null;
const orderTimeLabel = (x) => {
  const raw = orderTime(x);
  if (!raw) return "";
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? "" : `${jam(date)} WIB`;
};
const ORDER_PRIORITY = { verifikasi: 0, bayar: 1, lunas: 2, ditolak: 3 };
const sortOrders = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const pa = ORDER_PRIORITY[a.item?.status] ?? 4;
      const pb = ORDER_PRIORITY[b.item?.status] ?? 4;
      return pa - pb || a.index - b.index;
    })
    .map(({ item }) => item);
};
const STATUS = { verifikasi: "Menunggu Verifikasi", bayar: "Menunggu Bayar", lunas: "Pembayaran Berhasil", ditolak: "Ditolak" };
const TABS = [
  ["dashboard", "Dashboard", Home],
  ["manual", "Pesan Manual", ClipboardList],
  ["scan", "Scan QR Pesanan", QrCode],
  ["qris", "Verifikasi QRIS", CheckCircle2],
  ["riwayat", "Riwayat & Arsip", History],
  ["stok", "Stok Harian", Package],
];
const ORDER_FILTERS = [
  ["semua", "Semua"],
  ["verifikasi", "Verifikasi"],
  ["bayar", "Menunggu Bayar"],
  ["lunas", "Lunas"],
  ["ditolak", "Ditolak"],
];
const extractOrderCode = (raw) => {
  const text = String(raw || "").trim();
  if (!text) return "";
  const match = text.match(/YS-[A-Z0-9-]+/i);
  return (match ? match[0] : text).toUpperCase().replace(/[^A-Z0-9-]/g, "");
};

export default function KasirDashboard({ staffName = "Ahmad", auth }) {
  const [tab, setTab] = useState("dashboard");
  const [now, setNow] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = auth?.user?.name || staffName || "Petugas";
  const userRole = auth?.user?.role || "kasir";
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [trx, setTrx] = useState([]);
  const [stats, setStats] = useState({ today: 0, cash: 0, qris: 0 });
  const [search, setSearch] = useState("");
  const [all, setAll] = useState(false);
  const [orderFilter, setOrderFilter] = useState("semua");
  const [detail, setDetail] = useState(null);
  const [cashOrder, setCashOrder] = useState(null);
  const [error, setError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const refreshAll = useCallback(async () => {
    const [ordersData, statsData, trxData, menuData] = await Promise.all([
      api.getOrders(),
      api.getStats(),
      api.getTransactions(),
      api.getMenu(),
    ]);
    setOrders(Array.isArray(ordersData) ? ordersData : []);
    const s = statsData && typeof statsData === "object" && !Array.isArray(statsData)
      ? statsData
      : {};
    setStats({ today: toNumber(s.today), cash: toNumber(s.cash), qris: toNumber(s.qris) });
    setTrx(Array.isArray(trxData) ? trxData : []);
    setMenu(normalizeMenuList(menuData));
  }, []);

  useEffect(() => {
    refreshAll().catch((e) => setError(e?.message || "Gagal memuat data kasir."));
  }, [refreshAll]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifOpen && !e.target.closest('.ks-bell-wrap')) setNotifOpen(false);
      if (profileOpen && !e.target.closest('.ks-profile-wrap')) setProfileOpen(false);
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen, profileOpen]);

  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeTrx = Array.isArray(trx) ? trx : [];
  const safeMenu = normalizeMenuList(menu);
  const rawStats = stats && typeof stats === "object" && !Array.isArray(stats) ? stats : {};
  const safeStats = { today: toNumber(rawStats.today), cash: toNumber(rawStats.cash), qris: toNumber(rawStats.qris) };

  const pending = safeOrders.filter((x) => x && x.status === "verifikasi");
  const hour = Number(fmt(now, { hour: "2-digit", hourCycle: "h23" }));
  const open = hour >= 8 && hour < 22;

  const addTrx = (total, method, proof, newOrder) => {
    const amount = toNumber(total);
    setTrx((t) => [{ id: Date.now(), at: new Date().toISOString(), total: amount, method, proof }, ...t]);
    const key = method === "Tunai" ? "cash" : "qris";
    setStats((s) => ({
      ...s,
      [key]: toNumber(s?.[key]) + amount,
      today: toNumber(s?.today) + (newOrder ? 1 : 0),
    }));
  };

  const logout = () => { clearAuth(); window.location.hash = "#login"; };

  const q = search.trim().toLowerCase();
  const table = (list) => {
    const rows = sortOrders(list);
    return (
      <div className="ks-scroll">
        <table className="ks-table">
          <thead><tr>{["Kode Pesanan", "Nama Pelanggan", "Jenis Pesanan", "Metode Bayar", "Total", "Status", "Aksi"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((x) => {
              const timeLabel = orderTimeLabel(x);
              return (
                <tr key={x?.code || `${x?.name || "order"}-${x?.status || ""}`}>
                  <td>
                    <span className="ks-code">{x?.code}</span>
                    {timeLabel && <small className="ks-order-time">{timeLabel}</small>}
                  </td>
                  <td>{x?.name}</td>
                  <td>{x?.type}</td>
                  <td>{x?.method}</td>
                  <td className="ks-total-cell" title={rp(x?.total)}>{rp(x?.total)}</td>
                  <td><span className={"ks-badge " + x?.status}>{STATUS[x?.status]}</span></td>
                  <td>
                    {x?.status === "verifikasi"
                      ? <button type="button" className="ks-btn sm" title="Verifikasi / Cek Bukti QRIS" onClick={() => setDetail(x)}>Cek Bukti</button>
                      : x?.status === "bayar"
                        ? <button type="button" className="ks-btn sm" onClick={() => setCashOrder(x)}>Terima Tunai</button>
                        : <button type="button" className="ks-btn sm ghost" onClick={() => setDetail(x)}>Detail</button>}
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan="7">Tidak ada pesanan yang cocok.</td></tr>}
          </tbody>
        </table>
      </div>
    );
  };

  const found = safeOrders.filter((x) => x && x.code.toLowerCase().includes(q));
  const filteredOrders = orderFilter === "semua"
    ? found
    : found.filter((x) => x && x.status === orderFilter);
  const compactOrders = !all && !q && orderFilter === "semua";
  const filterCount = (id) => (id === "semua" ? found.length : found.filter((x) => x && x.status === id).length);
  const cards = [
    { label: "Menunggu Verifikasi ⚠️", value: pending.length, sub: "Total belum diverifikasi (semua hari)", tone: "warn" },
    { label: "Pesanan Hari Ini", value: safeStats.today, sub: "Total pesanan masuk hari ini" },
    { label: "Omzet Tunai", value: rp(safeStats.cash), sub: "Pembayaran cash hari ini", tone: "money", title: rp(safeStats.cash) },
    { label: "Omzet QRIS", value: rp(safeStats.qris), sub: "Pembayaran QR hari ini", tone: "money", title: rp(safeStats.qris) },
  ];
  const quick = [
    [ClipboardList, "Input Pesanan Walk-in", "Input pesanan langsung & kalkulator kembalian", "Mulai Pesanan", "manual"],
    [QrCode, "Scan QR Pelanggan", "Pindai kode QR pesanan dari HP pelanggan", "Buka Kamera", "scan"],
    [CheckCircle2, "Verifikasi Bukti QRIS", "Cek & verifikasi foto bukti transfer QRIS", `Periksa Bukti (${pending.length})`, "qris"],
    [History, "Riwayat & Arsip Foto", "Rekap transaksi, foto bukti & laporan omzet", "Buka Arsip", "riwayat"],
  ];

  return (
    <div className={`ks ${!isSidebarOpen ? "collapsed" : ""}`}>
      <aside className="ks-side">
        <button
          type="button"
          className="ks-logo"
          onClick={() => setIsSidebarOpen((v) => !v)}
          aria-label={isSidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
          aria-expanded={isSidebarOpen}
          title={isSidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
        >
          <div className="ks-logo-icon" aria-hidden="true">
            <Soup size={23} strokeWidth={2.1} />
          </div>
          {isSidebarOpen && (
            <div className="ks-logo-text">
              <b>YA SALAM</b>
              <small>KASIR · Angkringan &amp; Prasmanan</small>
            </div>
          )}
          <span className="ks-logo-chevron" aria-hidden="true">
            {isSidebarOpen
              ? <ChevronLeft size={18} strokeWidth={2.4} />
              : <ChevronRight size={13} strokeWidth={2.8} />}
          </span>
        </button>

        {isSidebarOpen && <span className="ks-nav-caption">Menu Utama</span>}
        <nav>
          {TABS.map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              className={tab === id ? "on" : ""}
              onClick={() => setTab(id)}
              title={!isSidebarOpen ? label : undefined}
              aria-label={label}
            >
              <span className="ks-nav-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </span>
              {isSidebarOpen && <span className="ks-nav-label">{label}</span>}
              {id === "qris" && pending.length > 0 && <em>{pending.length}</em>}
            </button>
          ))}
        </nav>
        <div className="ks-user">
          <div className="ks-user-card">
            <div className="ks-avatar-circle" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className="ks-user-info">
                <b>{displayName}</b>
                <small>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</small>
              </div>
            )}
          </div>
          {isSidebarOpen && (
            <button type="button" className="ks-btn-logout" onClick={logout}>
              <LogOut size={15} aria-hidden="true" /> Keluar
            </button>
          )}
        </div>
      </aside>

      <main>
        <header className="ks-head">
          <div className="ks-head-title">
            <h1>{tab === "dashboard" ? "Dashboard Kasir" : TABS.find((t) => t[0] === tab)[1]}</h1>
            <small>
              <CalendarDays size={13} aria-hidden="true" /> {tanggal(now)}
              <i aria-hidden="true">•</i>
              <Clock3 size={13} aria-hidden="true" /> {jam(now)} WIB
            </small>
          </div>
          <span className={"ks-open" + (open ? "" : " closed")}>
            <i aria-hidden="true" />
            {open ? "Buka Sekarang" : "Tutup"}
            <small>08.00–22.00</small>
          </span>
          <label className="ks-head-search">
            <Search size={16} aria-hidden="true" />
            <input
              className="ks-input ks-search"
              placeholder="Cari kode pesanan (YS-XXX)…"
              value={search}
              aria-label="Cari kode pesanan"
              onChange={(e) => { setSearch(e.target.value); setTab("dashboard"); }}
            />
          </label>
          <div className="ks-bell-wrap">
            <button
              type="button"
              className="ks-bell"
              aria-label="Notifikasi"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((v) => !v)}
            >
              <Bell size={19} aria-hidden="true" />
              {pending.length > 0 && (
                <span className="ks-badge-dot">{pending.length}</span>
              )}
            </button>
            {notifOpen && (
              <div className="ks-notif-dropdown">
                <div className="ks-notif-head">
                  <span>Notifikasi</span>
                  <small className="ks-muted">{pending.length} pesanan menunggu</small>
                </div>
                <div className="ks-notif-list">
                  {pending.slice(0, 5).map((x) => (
                    <div key={x.code} className="ks-notif-item" onClick={(e) => { e.stopPropagation(); setNotifOpen(false); setTab("qris"); }}>
                      <div className="ks-notif-info">
                        <b>{x.code}</b>
                        <span>{x.name}</span>
                      </div>
                      <span className="ks-notif-total">{rp(x.total)}</span>
                    </div>
                  ))}
                  {pending.length === 0 && (
                    <div className="ks-notif-empty">Tidak ada pesanan menunggu verifikasi.</div>
                  )}
                </div>
                <div className="ks-notif-footer">
                  <button className="ks-notif-btn" onClick={(e) => { e.stopPropagation(); setNotifOpen(false); setTab("qris"); }}>
                    Lihat Semua Verifikasi
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="ks-profile-wrap">
            <button
              type="button"
              className="ks-profile-btn"
              aria-label="Profil Akun"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen((v) => !v)}
            >
              <div className="ks-avatar-circle" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
              <span className="ks-profile-btn-text">
                <b>{displayName}</b>
                <small>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</small>
              </span>
              <ChevronRight size={14} className="ks-profile-btn-caret" aria-hidden="true" />
            </button>
            {profileOpen && (
              <div className="ks-profile-dropdown">
                <div className="ks-profile-head">
                  <div className="ks-avatar-circle" style={{ width: 36, height: 36, fontSize: 16 }} aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
                  <div>
                    <b>{displayName}</b>
                    <small>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</small>
                  </div>
                </div>
                <div className="ks-profile-body">
                  <button className="ks-profile-item" onClick={(e) => { e.stopPropagation(); setProfileOpen(false); }}>
                    <span className="ks-profile-item-icon" aria-hidden="true"><UserRound size={15} /></span> Info Akun
                  </button>
                  <button className="ks-profile-item ks-profile-logout" onClick={logout}>
                    <span className="ks-profile-item-icon" aria-hidden="true"><LogOut size={15} /></span> Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="ks-body">
          {error && <p className="ks-error" role="alert" onClick={() => setError("")}>{error} ✕</p>}

          {tab === "dashboard" && <>
            <div className="ks-grid4">
              {cards.map((card) => (
                <div className="ks-card ks-stat-card" key={card.label}>
                  <b>{card.label}</b>
                  <div className={"ks-num " + (card.tone || "")} title={card.title}>{card.value}</div>
                  <small>{card.sub}</small>
                </div>
              ))}
            </div>
            <h2>Menu Cepat Kasir</h2>
            <div className="ks-grid4">
              {quick.map(([Icon, title, desc, cta, to]) => (
                <button type="button" className="ks-card ks-quick" key={to} onClick={() => setTab(to)}>
                  <span className="ks-quick-icon" aria-hidden="true">
                    <Icon size={23} strokeWidth={2} />
                  </span>
                  <b>{title}</b>
                  <small>{desc}</small>
                  <span className="ks-quick-cta">{cta} <ArrowRight size={15} aria-hidden="true" /></span>
                </button>
              ))}
            </div>
            <div className="ks-card ks-recent">
              <div className="ks-row ks-recent-head">
                <div>
                  <h2>Antrean Pesanan Terbaru</h2>
                  <small>{filteredOrders.length} pesanan ditemukan</small>
                </div>
                <button
                  type="button"
                  className="ks-link"
                  onClick={() => {
                    if (compactOrders) {
                      setAll(true);
                    } else {
                      setAll(false);
                      setSearch("");
                      setOrderFilter("semua");
                    }
                  }}
                >
                  {compactOrders ? "Lihat Semua" : "Ringkas"}
                </button>
              </div>
              <div className="ks-pills ks-order-pills" role="group" aria-label="Filter status pesanan">
                {ORDER_FILTERS.map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    className={orderFilter === id ? "on" : ""}
                    aria-pressed={orderFilter === id}
                    onClick={() => setOrderFilter(id)}
                  >
                    {label}<span className="ks-filter-count">{filterCount(id)}</span>
                  </button>
                ))}
              </div>
              {table(compactOrders ? filteredOrders.slice(0, 5) : filteredOrders)}
            </div>
          </>}

          {tab === "manual" && <Manual menu={menu} setMenu={setMenu} addTrx={addTrx} onRefresh={refreshAll} />}
          {tab === "qris" && <div className="ks-card">{table(pending)}</div>}
          {tab === "scan" && <Scan orders={safeOrders} onFound={setDetail} />}
          {tab === "riwayat" && <Riwayat trx={safeTrx} />}
          {tab === "stok" && <div className="ks-card">
            {Array.isArray(safeMenu) ? safeMenu.map((x) => (
              <div className="ks-row ks-line" key={x?.id || Math.random()}>
                <span>{x?.icon} {x?.name}</span>
                <label>Sisa <input className="ks-input ks-qty" type="number" min="0" value={Math.max(0, toNumber(x?.stock))}
                  onChange={(e) => setMenu(safeMenu.map((y) => (y && y.id === x.id ? { ...y, stock: Math.max(0, toNumber(e.target.value)) } : y)))}
                  onBlur={() => api.setStock(x.id, Math.max(0, toNumber(x.stock))).catch((e) => setError(e.message))} /></label>
              </div>
            )) : null}
          </div>}
        </div>
      </main>

      {detail && (
        <OrderDetail
          key={detail.code || "order-detail"}
          order={detail}
          menu={safeMenu}
          onClose={() => setDetail(null)}
          onRefresh={refreshAll}
          onAcceptCash={(order) => {
            setDetail(null);
            setCashOrder(order);
          }}
        />
      )}

      {cashOrder && (
        <CashPaymentModal
          key={cashOrder.code || "cash-order"}
          order={cashOrder}
          onClose={() => setCashOrder(null)}
          onRefresh={refreshAll}
        />
      )}
    </div>
  );
}

// Hitung ekspresi numpad tanpa eval (x didahulukan)
function hitung(expr) {
  const parts = expr.replace(/[+\-x.]$/, "").match(/[+-]?[^+-]+/g) || [];
  const total = parts.reduce((sum, p) => {
    const sign = p[0] === "-" ? -1 : 1;
    return sum + sign * p.replace(/^[+-]/, "").split("x").reduce((a, b) => a * Number(b), 1);
  }, 0);
  return Number.isFinite(total) ? Math.max(0, total) : 0;
}

const NUMPAD_KEYS = [
  ["7", "7"], ["8", "8"], ["9", "9"], ["x", "×", "op"],
  ["4", "4"], ["5", "5"], ["6", "6"], ["-", "−", "op"],
  ["1", "1"], ["2", "2"], ["3", "3"], ["+", "+", "op"],
  ["C", "C", "clear"], ["0", "0"], [".", "."], ["=", "=", "equal"],
];

function Manual({ menu, setMenu, addTrx, onRefresh }) {
  const [cat, setCat] = useState("Semua");
  const [find, setFind] = useState("");
  const [cart, setCart] = useState([]);
  const [method, setMethod] = useState("Tunai");
  const [expr, setExpr] = useState("");
  const [photo, setPhoto] = useState(null); // {blob, url, total}
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [printedOrder, setPrintedOrder] = useState(null); // {code, items, total, method, paid, change, at}
  const [cartOpen, setCartOpen] = useState(false);
  const safeMenu = normalizeMenuList(menu);
  const safeCart = Array.isArray(cart) ? cart : [];
  const categories = [
    "Semua",
    ...Array.from(new Set(safeMenu.map((m) => m?.category).filter(Boolean))),
  ];
  const filteredMenu = safeMenu.filter((m) => (
    m
    && (cat === "Semua" || m.category === cat)
    && String(m.name || "").toLowerCase().includes(find.trim().toLowerCase())
  ));
  const total = safeCart.reduce((s, c) => s + toNumber(c?.price) * toNumber(c?.qty), 0);
  const totalQty = safeCart.reduce((s, c) => s + toNumber(c?.qty), 0);
  const paid = hitung(expr);
  const proof = photo && photo.total === total ? photo : null;
  const hasItems = safeCart.length > 0;
  const canSave = hasItems && (method === "Tunai" ? paid >= total : Boolean(proof));

  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setCartOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen]);

  const change = (item, d) => {
    if (!item) return;
    setMsg("");
    setCart((c) => {
      const safeC = Array.isArray(c) ? c : [];
      const found = safeC.find((x) => x && x.id === item.id);
      const limit = Math.max(0, toNumber(item.stock));
      if (!found) {
        if (limit < 1) return safeC;
        return [...safeC, { ...item, qty: 1, note: "", price: toNumber(item.price), stock: limit }];
      }
      return safeC
        .map((x) => {
          if (!x || x.id !== item.id) return x;
          if (limit < 1) {
            return d > 0 ? x : { ...x, qty: Math.max(0, toNumber(x.qty) + d) };
          }
          return { ...x, qty: Math.min(toNumber(x.qty) + d, limit), stock: limit };
        })
        .filter((x) => x && toNumber(x.qty) > 0);
    });
  };
  const removeItem = (id) => {
    setMsg("");
    setCart((c) => (Array.isArray(c) ? c.filter((x) => x && x.id !== id) : []));
  };
  const clearCart = () => {
    if (!hasItems) return;
    if (!window.confirm("Kosongkan semua item di keranjang?")) return;
    setCart([]);
    setExpr("");
    setPhoto(null);
    setMsg("");
  };
  const press = (k) => {
    if (k === "C") return setExpr("");
    if (k === "=") return setExpr(String(paid));
    setExpr((e) => {
      if ("+-x".includes(k)) return e ? e.replace(/[+\-x.]$/, "") + k : "";
      if (k === "." && /\.\d*$/.test(e)) return e;
      return e + k;
    });
  };
  const save = async () => {
    if (!canSave || busy) return;
    setBusy(true);
    try {
      const saved = await api.createTransaction({ items: safeCart, method, paid: method === "Tunai" ? paid : total, proof: proof?.blob });
      if (method === "Tunai") addTrx(total, method, proof?.url || null, true);
      setMenu(safeMenu.map((m) => (
        m ? { ...m, stock: Math.max(0, toNumber(m.stock) - toNumber(safeCart.find((c) => c && c.id === m.id)?.qty)) } : m
      )));
      const kode = saved?.code || saved?.kode_pesanan || "-";
      const changeAmt = method === "Tunai" ? Math.max(0, paid - total) : 0;
      setPrintedOrder({
        code: kode,
        items: [...safeCart],
        total,
        method,
        paid: method === "Tunai" ? paid : total,
        change: changeAmt,
        at: new Date(),
      });
      setMsg(`Transaksi tersimpan. ${method === "Tunai" ? "Kembalian " + rp(changeAmt) : ""}`);
      setCart([]); setExpr(""); setPhoto(null); setCartOpen(false);
      Promise.resolve(onRefresh?.()).catch(() => undefined);
    } catch (e) {
      setMsg(e?.message || "Gagal menyimpan transaksi.");
    } finally {
      setBusy(false);
    }
  };
  const resetFilters = () => { setCat("Semua"); setFind(""); };
  const saveLabel = busy
    ? "Menyimpan…"
    : !hasItems
      ? "Pilih menu terlebih dahulu"
      : method === "Tunai" && paid < total
        ? `Kurang ${rp(total - paid)}`
        : method === "QRIS" && !proof
          ? "Ambil Foto Bukti QRIS"
          : `Simpan & Cetak Struk · ${rp(total)}`;

  return (
    <div className={"ks-pos" + (cartOpen ? " cart-open" : "")}>
      <section className="ks-card ks-catalog">
        <div className="ks-catalog-head">
          <div>
            <h2>Katalog Menu Walk-in</h2>
            <small>{filteredMenu.length} menu tersedia · klik card untuk menambah ke keranjang</small>
          </div>
        </div>
        <div className="ks-search-box">
          <Search size={16} aria-hidden="true" />
          <input
            className="ks-input"
            placeholder="Cari menu, mis. bakso, teh, nasi…"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filteredMenu.length === 1) {
                e.preventDefault();
                change(filteredMenu[0], 1);
              }
            }}
            aria-label="Cari menu"
          />
          {find && (
            <button type="button" className="ks-search-clear" aria-label="Hapus pencarian" onClick={() => setFind("")}>
              <X size={15} />
            </button>
          )}
        </div>
        <div className="ks-pills ks-cat-pills">
          {categories.map((c) => {
            const count = c === "Semua"
              ? safeMenu.length
              : safeMenu.filter((m) => m && m.category === c).length;
            return (
              <button type="button" key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>
                {c}<span className="ks-filter-count">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="ks-menu">
          {filteredMenu.map((m) => {
            const stock = Math.max(0, toNumber(m.stock));
            const inCart = toNumber(safeCart.find((c) => c && c.id === m.id)?.qty);
            const isFull = stock > 0 && inCart >= stock;
            const disabled = stock <= 0 || isFull;
            return (
              <button
                type="button"
                key={m.id}
                className={"ks-prod" + (inCart > 0 ? " in-cart" : "")}
                disabled={disabled}
                onClick={() => change(m, 1)}
                aria-label={`Tambah ${m.name} ke keranjang`}
              >
                <figure className="ks-menu-figure">
                  {m.image ? <img src={m.image} alt={m.name} /> : <div className="ks-menu-icon-fallback">{m.icon}</div>}
                  {inCart > 0 && <span className="ks-prod-badge">{inCart} di keranjang</span>}
                  {stock <= 0 && <span className="ks-prod-empty">Habis</span>}
                </figure>
                <b className="ks-prod-name">{m.name}</b>
                <div className="ks-prod-meta">
                  <span className="ks-prod-price">{rp(m.price)}</span>
                  <small>Stok {stock}</small>
                </div>
                <span className="ks-prod-add">
                  {stock <= 0
                    ? "Stok habis"
                    : isFull
                      ? "Stok di keranjang penuh"
                      : <><Plus size={15} aria-hidden="true" /> Tambah</>}
                </span>
              </button>
            );
          })}
          {!filteredMenu.length && (
            <div className="ks-menu-empty">
              <Search size={26} aria-hidden="true" />
              <b>Menu tidak ditemukan</b>
              <small>Coba kata kunci lain atau reset filter kategori.</small>
              <button type="button" className="ks-link" onClick={resetFilters}>Reset pencarian</button>
            </div>
          )}
        </div>
      </section>

      {cartOpen && (
        <div className="ks-cart-backdrop" aria-hidden="true" onClick={() => setCartOpen(false)} />
      )}

      <section
        className={"ks-card ks-cart-panel" + (cartOpen ? " open" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Pesanan"
      >
        <div className="ks-cart-head">
          <div>
            <h2>Keranjang Pesanan</h2>
            <small>{hasItems ? `${totalQty} item · ${safeCart.length} menu dipilih` : "Belum ada item dipilih"}</small>
          </div>
          <div className="ks-cart-head-actions">
            <button type="button" className="ks-link ks-clear-cart" disabled={!hasItems} onClick={clearCart}>Kosongkan</button>
            <button type="button" className="ks-cart-close" aria-label="Tutup keranjang" onClick={() => setCartOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="ks-cart-items">
          {!hasItems && (
            <div className="ks-cart-empty">
              <span aria-hidden="true"><ClipboardList size={24} /></span>
              <b>Keranjang masih kosong</b>
              <small>Pilih menu di katalog, atau klik card menu untuk menambahkannya ke pesanan.</small>
            </div>
          )}
          {safeCart.map((c, index) => {
            const menuItem = safeMenu.find((m) => m && m.id === c.id);
            const stockLimit = Math.max(0, toNumber(menuItem?.stock ?? c?.stock));
            const atMax = stockLimit <= 0 || toNumber(c?.qty) >= stockLimit;
            return (
              <div className="ks-cart-row" key={c?.id || `${c?.name || "item"}-${index}`}>
                <div className="ks-cart-thumb">
                  {menuItem?.image
                    ? <img src={menuItem.image} alt={c?.name} />
                    : <div className="ks-menu-icon-fallback">{menuItem?.icon || "🍽️"}</div>}
                </div>
                <div className="ks-cart-info">
                  <div className="ks-cart-name-row">
                    <div className="ks-cart-title">
                      <span className="ks-cart-name">{c?.name}</span>
                      <small className="ks-cart-unit">{rp(c?.price)} × {c?.qty}</small>
                    </div>
                    <span className="ks-cart-subtotal">{rp(toNumber(c?.price) * toNumber(c?.qty))}</span>
                  </div>
                  <div className="ks-cart-note-row">
                    <div className="ks-qty-control">
                      <button type="button" className="ks-step" aria-label={`Kurangi ${c?.name}`} onClick={() => change(c, -1)}><Minus size={14} /></button>
                      <span className="ks-cart-qty">{c?.qty}</span>
                      <button type="button" className="ks-step" aria-label={`Tambah ${c?.name}`} disabled={atMax} onClick={() => change(c, 1)}><Plus size={14} /></button>
                    </div>
                    <input
                      className="ks-cart-note"
                      type="text"
                      placeholder="Catatan (mis. tidak pedas)"
                      value={c?.note || ""}
                      onChange={(e) => setCart(safeCart.map((x) => x && x.id === c.id ? { ...x, note: e.target.value } : x))}
                      aria-label={`Catatan untuk ${c?.name}`}
                    />
                    <button type="button" className="ks-cart-remove" aria-label={`Hapus ${c?.name}`} onClick={() => removeItem(c.id)}><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="ks-cart-bottom">
          <div className="ks-total-row">
            <span>Total Tagihan</span>
            <div>
              <small>{totalQty} item</small>
              <b>{rp(total)}</b>
            </div>
          </div>
          <div className="ks-pay-methods" role="group" aria-label="Metode pembayaran">
            {[["Tunai", Wallet], ["QRIS", QrCode]].map(([label, Icon]) => (
              <button
                type="button"
                key={label}
                className={method === label ? "on" : ""}
                aria-pressed={method === label}
                onClick={() => { setMethod(label); setMsg(""); }}
              >
                <Icon size={17} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>

          {method === "Tunai" ? (
            <>
              <div className="ks-screen">
                <div className="ks-screen-head">
                  <span>Nominal Diterima</span>
                  <small>{expr ? `Input: ${expr}` : "Isi lewat nominal cepat atau keypad"}</small>
                </div>
                <div className="ks-screen-amount">{rp(paid)}</div>
                <div className="ks-screen-row"><span>Total Tagihan</span><b>{rp(total)}</b></div>
                <div className={"ks-screen-change " + (paid < total ? "kurang" : "cukup")}>
                  <span>{paid < total ? "Kurang" : "Kembalian"}</span>
                  <b>{rp(Math.abs(paid - total))}</b>
                </div>
              </div>
              <div className="ks-cash-quick" aria-label="Nominal cepat">
                <button type="button" className="ks-cash-exact" onClick={() => setExpr(String(total))}>Uang Pas</button>
                {[10, 20, 50, 100].map((n) => (
                  <button type="button" key={n} onClick={() => setExpr(String(paid + n * 1000))}>+{n}rb</button>
                ))}
              </div>
              <div className="ks-pad">
                {NUMPAD_KEYS.map(([k, label, kind]) => (
                  <button
                    type="button"
                    key={k}
                    className={kind ? `ks-key-${kind}` : ""}
                    aria-label={k === "x" ? "kali" : k}
                    onClick={() => press(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : <Camera total={total} photo={proof} onPhoto={setPhoto} />}

          <button type="button" className="ks-btn big ks-save-btn" disabled={!canSave || busy} onClick={save}>
            {saveLabel}
          </button>
          {msg && <p role="status" className="ks-save-msg">{msg}</p>}
        </div>
      </section>

      {printedOrder && (
            <div className="ks-modal ks-receipt-parent" onClick={() => setPrintedOrder(null)}>
              <div className="ks-card ks-receipt" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "340px" }}>
                <div style={{ textAlign: "center", marginBottom: 10 }}>
                  <div className="ks-logo-icon" style={{ width: 36, height: 36, margin: "0 auto 6px", background: "#7B1E2B" }} aria-hidden="true">
                    <Soup size={20} />
                  </div>
                  <b style={{ fontSize: 16, display: "block" }}>YA SALAM</b>
                  <small style={{ color: "#666", display: "block" }}>Angkringan &amp; Prasmanan</small>
                </div>
                <div className="ks-receipt-success"><CheckCircle2 size={15} aria-hidden="true" /> Transaksi Berhasil</div>
                <div className="ks-receipt-row">
                  <span>Kode Pesanan</span><strong>{printedOrder.code}</strong>
                </div>
                <div className="ks-receipt-row">
                  <span>Tanggal</span><strong>{tanggal(printedOrder.at)} · {jam(printedOrder.at)} WIB</strong>
                </div>
                <div className="ks-receipt-divider" />
                <div className="ks-receipt-head">
                  <span>Item</span><span style={{ textAlign: "right" }}>Jml</span><span style={{ textAlign: "right" }}>Subtotal</span>
                </div>
                {Array.isArray(printedOrder?.items) ? printedOrder.items.map((c, index) => (
                  <div key={c?.id || `${c?.name || "item"}-${index}`} className="ks-receipt-item-wrap">
                    <div className="ks-receipt-item">
                      <span>{c?.name}</span>
                      <span style={{ textAlign: "right" }}>{c?.qty}</span>
                      <span style={{ textAlign: "right" }}>{rp(toNumber(c?.price) * toNumber(c?.qty))}</span>
                    </div>
                    {c?.note && <small className="ks-receipt-note">Catatan: {c.note}</small>}
                  </div>
                )) : null}
                <div className="ks-receipt-divider" />
                <div className="ks-receipt-row">
                  <span>Total</span><strong>{rp(printedOrder.total)}</strong>
                </div>
                <div className="ks-receipt-row">
                  <span>Metode Bayar</span><strong>{printedOrder.method}</strong>
                </div>
                {printedOrder.method === "Tunai" && (
                  <>
                    <div className="ks-receipt-row">
                      <span>Nominal Bayar</span><strong>{rp(printedOrder.paid)}</strong>
                    </div>
                    <div className="ks-receipt-row">
                      <span>Kembalian</span><strong>{rp(printedOrder.change)}</strong>
                    </div>
                  </>
                )}
                <div className="ks-receipt-divider" />
                <div style={{ textAlign: "center", fontSize: 11, color: "#666" }}>
                  Terima kasih telah berkunjung!
                </div>
                <div className="ks-receipt-actions">
                  <button type="button" className="ks-btn" onClick={() => window.print()}>
                    <Printer size={16} aria-hidden="true" /> Cetak Struk
                  </button>
                  <button type="button" className="ks-btn ghost" onClick={() => setPrintedOrder(null)}>
                    Transaksi Baru
                  </button>
                </div>
              </div>
            </div>
      )}

      <div className="ks-cart-bar" role="region" aria-label="Ringkasan keranjang">
        <div className="ks-cart-bar-info">
          <div className="ks-cart-bar-top">
            <span className="ks-cart-bar-count">
              <ClipboardList size={14} aria-hidden="true" /> {totalQty} item
            </span>
            <span>· {safeCart.length} menu</span>
          </div>
          <div className="ks-cart-bar-total">
            <small>Total Tagihan</small>
            <b>{rp(total)}</b>
          </div>
        </div>
        <button
          type="button"
          className="ks-cart-bar-btn"
          onClick={() => setCartOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={cartOpen}
        >
          Lihat Keranjang / Bayar <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Camera({ total, photo, onPhoto }) {
  const video = useRef(null);
  const [live, setLive] = useState(false);
  const [camError, setCamError] = useState(() => !(typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia));

  useEffect(() => {
    if (photo) return undefined;
    if (!navigator.mediaDevices?.getUserMedia) return undefined;
    let stream;
    let dead = false;
    const videoEl = video.current;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then((s) => {
        if (dead) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoEl) {
          videoEl.srcObject = s;
          videoEl.play().catch(() => undefined);
        }
        setLive(true);
        setCamError(false);
      })
      .catch(() => {
        if (!dead) {
          setLive(false);
          setCamError(true);
        }
      });
    return () => {
      dead = true;
      stream?.getTracks().forEach((t) => t.stop());
      if (videoEl) videoEl.srcObject = null;
    };
  }, [photo]);

  // Gambar ke canvas lalu beri cap hari, tanggal, jam, dan nominal
  const stamp = (src, w, h) => {
    if (!src || !w || !h) return;
    setLive(false);
    const c = document.createElement("canvas");
    const k = Math.min(1, 1200 / Math.max(w, h));
    c.width = w * k; c.height = h * k;
    const g = c.getContext("2d");
    if (!g) return;
    g.drawImage(src, 0, 0, c.width, c.height);
    const size = Math.max(14, c.width / 32);
    g.fillStyle = "rgba(0,0,0,.65)";
    g.fillRect(0, c.height - size * 3.2, c.width, size * 3.2);
    g.fillStyle = "#fff"; g.font = `600 ${size}px sans-serif`;
    const now = new Date();
    g.fillText(`${tanggal(now)} ${jam(now)} WIB`, size / 2, c.height - size * 1.9);
    g.fillText(`YA SALAM · ${rp(total)}`, size / 2, c.height - size * 0.6);
    c.toBlob((blob) => onPhoto({ blob, total, url: URL.createObjectURL(blob) }), "image/jpeg", 0.85);
  };
  const fromFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      stamp(img, img.width, img.height);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };

  if (photo) {
    return (
      <div className="ks-qris-proof">
        <div className="ks-proof-preview">
          <img src={photo.url} alt="Bukti pembayaran QRIS" />
          <span className="ks-proof-check"><CheckCircle2 size={14} aria-hidden="true" /> Foto bukti siap</span>
        </div>
        <button type="button" className="ks-btn ghost sm" onClick={() => onPhoto(null)}>Ulangi Foto</button>
      </div>
    );
  }
  return (
    <div className="ks-qris-proof">
      <div className="ks-cam-box">
        <video ref={video} autoPlay playsInline muted aria-label="Pratinjau kamera bukti QRIS" />
        {!live && (
          <div className="ks-cam-offline">
            <CameraIcon size={26} aria-hidden="true" />
            <b>{camError ? "Kamera langsung tidak aktif" : "Menyiapkan kamera…"}</b>
            <small>{camError ? "Gunakan tombol Ambil / Unggah Foto di bawah. Kamera HP tetap bisa dipakai walau lewat HTTP." : "Mohon izinkan akses kamera jika diminta."}</small>
          </div>
        )}
      </div>
      <div className="ks-qris-proof-actions">
        <button
          type="button"
          className="ks-btn"
          disabled={!live || !total}
          onClick={() => stamp(video.current, video.current.videoWidth, video.current.videoHeight)}
        >
          <CameraIcon size={16} aria-hidden="true" /> Ambil Foto
        </button>
        <label className="ks-upload-btn">
          <CameraIcon size={16} aria-hidden="true" /> Ambil / Unggah Foto
          <input type="file" accept="image/*" capture="environment" disabled={!total} onChange={fromFile} />
        </label>
      </div>
      <small className="ks-proof-hint">Foto akan diberi cap tanggal, jam, dan nominal {rp(total)}. Pastikan QRIS/bukti transfer terlihat jelas.</small>
    </div>
  );
}

function CashPaymentModal({ order, onClose, onRefresh }) {
  const [expr, setExpr] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const rawItems = Array.isArray(order?.items) ? order.items : [];
  const items = rawItems
    .filter((item) => item && typeof item === "object")
    .map((item, index) => ({
      key: item.id ? `item-${item.id}` : `item-${item.menu_id ?? "x"}-${index}`,
      name: item.nama_menu ?? item.name ?? "Menu",
      variant: item.varian_label ?? item.variant ?? "",
      price: toNumber(item.harga ?? item.price),
      qty: Math.max(1, Math.round(toNumber(item.qty ?? item.quantity))),
      note: item.catatan_item ?? item.note ?? "",
    }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const orderTotal = toNumber(order?.total);
  const total = orderTotal > 0 ? orderTotal : subtotal;
  const serviceFee = Math.max(0, total - subtotal);
  const hasItems = items.length > 0;
  const paid = hitung(expr);
  const enough = hasItems && paid >= total;

  const press = (k) => {
    if (k === "C") return setExpr("");
    if (k === "=") return setExpr(String(paid));
    setExpr((e) => {
      if ("+-x".includes(k)) return e ? e.replace(/[+\-x.]$/, "") + k : "";
      if (k === "." && /\.\d*$/.test(e)) return e;
      return e + k;
    });
  };

  const confirm = async () => {
    if (!enough || busy) return;
    setBusy(true);
    setError("");
    try {
      await api.setStatus(order.code, "lunas");
      setReceipt({
        code: order.code,
        name: order?.name || "",
        type: order?.type || "",
        location: order?.location || "",
        items: [...items],
        subtotal,
        serviceFee,
        total,
        paid,
        change: Math.max(0, paid - total),
        at: new Date(),
      });
      try {
        await onRefresh?.();
      } catch {
        setError("Pembayaran tersimpan, tetapi data kasir gagal dimuat ulang.");
      }
    } catch (e) {
      setError(e?.message || "Gagal menerima pembayaran tunai.");
    } finally {
      setBusy(false);
    }
  };

  if (receipt) {
    return (
      <div className="ks-modal ks-receipt-parent" onClick={onClose}>
        <div className="ks-card ks-receipt" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "340px" }}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <div className="ks-logo-icon" style={{ width: 36, height: 36, margin: "0 auto 6px", background: "#7B1E2B" }} aria-hidden="true">
              <Soup size={20} />
            </div>
            <b style={{ fontSize: 16, display: "block" }}>YA SALAM</b>
            <small style={{ color: "#666", display: "block" }}>Angkringan &amp; Prasmanan</small>
          </div>
          <div className="ks-receipt-success"><CheckCircle2 size={15} aria-hidden="true" /> Pembayaran Tunai Berhasil</div>
          <div className="ks-receipt-row">
            <span>Kode Pesanan</span><strong>{receipt.code}</strong>
          </div>
          <div className="ks-receipt-row">
            <span>Tanggal</span><strong>{tanggal(receipt.at)} · {jam(receipt.at)} WIB</strong>
          </div>
          {receipt.name && (
            <div className="ks-receipt-row">
              <span>Pelanggan</span><strong>{receipt.name}</strong>
            </div>
          )}
          <div className="ks-receipt-divider" />
          <div className="ks-receipt-head">
            <span>Item</span><span style={{ textAlign: "right" }}>Jml</span><span style={{ textAlign: "right" }}>Subtotal</span>
          </div>
          {receipt.items.map((item) => (
            <div key={item.key} className="ks-receipt-item-wrap">
              <div className="ks-receipt-item">
                <span>{item.name}{item.variant ? ` (${item.variant})` : ""}</span>
                <span style={{ textAlign: "right" }}>{item.qty}</span>
                <span style={{ textAlign: "right" }}>{rp(item.price * item.qty)}</span>
              </div>
              {item.note && <small className="ks-receipt-note">Catatan: {item.note}</small>}
            </div>
          ))}
          <div className="ks-receipt-divider" />
          <div className="ks-receipt-row">
            <span>Subtotal</span><strong>{rp(receipt.subtotal)}</strong>
          </div>
          {receipt.serviceFee > 0 && (
            <div className="ks-receipt-row">
              <span>Biaya Layanan</span><strong>{rp(receipt.serviceFee)}</strong>
            </div>
          )}
          <div className="ks-receipt-row">
            <span>Total</span><strong>{rp(receipt.total)}</strong>
          </div>
          <div className="ks-receipt-row">
            <span>Metode Bayar</span><strong>Tunai</strong>
          </div>
          <div className="ks-receipt-row">
            <span>Nominal Diterima</span><strong>{rp(receipt.paid)}</strong>
          </div>
          <div className="ks-receipt-row">
            <span>Kembalian</span><strong>{rp(receipt.change)}</strong>
          </div>
          <div className="ks-receipt-divider" />
          <div style={{ textAlign: "center", fontSize: 11, color: "#666" }}>
            Terima kasih telah berkunjung!
          </div>
          <div className="ks-receipt-actions">
            <button type="button" className="ks-btn" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" /> Cetak Struk
            </button>
            <button type="button" className="ks-btn ghost" onClick={onClose}>
              Selesai
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ks-modal" onClick={onClose}>
      <div
        className="ks-card ks-cash-accept"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Terima tunai ${order?.code || ""}`}
      >
        <div className="ks-order-modal-head">
          <div>
            <span className="ks-badge bayar">Menunggu Bayar</span>
            <h2>{order?.code}</h2>
            <small>
              {order?.name || "Pelanggan"} · {order?.type || "-"}
              {order?.location ? ` · ${order.location}` : ""}
            </small>
          </div>
          <button type="button" className="ks-order-close" onClick={onClose} aria-label="Tutup input tunai">
            <X size={18} />
          </button>
        </div>

        <div className="ks-order-section ks-cash-items-section">
          <div className="ks-order-section-head">
            <div>
              <h2>Item Pesanan</h2>
              <small>{totalQty} item · semua pilihan pelanggan sudah terisi otomatis</small>
            </div>
          </div>
          <div className="ks-order-items ks-cash-items">
            {hasItems ? items.map((item) => (
              <div className="ks-order-item" key={item.key}>
                <div className="ks-order-item-info">
                  <b>{item.name}{item.variant ? ` · ${item.variant}` : ""}</b>
                  <small>{item.qty} × {rp(item.price)}</small>
                  {item.note && <em className="ks-order-item-note-read">Catatan: {item.note}</em>}
                </div>
                <div className="ks-order-item-side">
                  <b className="ks-order-item-sub">{rp(item.price * item.qty)}</b>
                </div>
              </div>
            )) : <p className="ks-empty">Belum ada item pada pesanan ini.</p>}
          </div>
          <div className="ks-order-total">
            <div><span>Subtotal ({totalQty} item)</span><b>{rp(subtotal)}</b></div>
            {serviceFee > 0 && <div><span>Biaya Layanan</span><b>{rp(serviceFee)}</b></div>}
            <div className="ks-order-grand"><span>Total Tagihan</span><b>{rp(total)}</b></div>
          </div>
        </div>

        <div className="ks-cash-input">
          <div className="ks-screen">
            <div className="ks-screen-head">
              <span>Nominal Diterima</span>
              <small>{expr ? `Input: ${expr}` : "Isi lewat nominal cepat atau keypad"}</small>
            </div>
            <div className="ks-screen-amount">{rp(paid)}</div>
            <div className="ks-screen-row"><span>Total Tagihan</span><b>{rp(total)}</b></div>
            <div className={"ks-screen-change " + (paid < total ? "kurang" : "cukup")}>
              <span>{paid < total ? "Kurang" : "Kembalian"}</span>
              <b>{rp(Math.abs(paid - total))}</b>
            </div>
          </div>
          <div className="ks-cash-quick" aria-label="Nominal cepat">
            <button type="button" className="ks-cash-exact" onClick={() => setExpr(String(total))}>Uang Pas</button>
            {[10, 20, 50, 100].map((n) => (
              <button type="button" key={n} onClick={() => setExpr(String(paid + n * 1000))}>+{n}rb</button>
            ))}
          </div>
          <div className="ks-pad">
            {NUMPAD_KEYS.map(([k, label, kind]) => (
              <button
                type="button"
                key={k}
                className={kind ? `ks-key-${kind}` : ""}
                aria-label={k === "x" ? "kali" : k}
                onClick={() => press(k)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="ks-error" role="alert">{error}</p>}

        <button type="button" className="ks-btn big ks-save-btn" disabled={!enough || busy} onClick={confirm}>
          <Wallet size={18} aria-hidden="true" />
          {busy
            ? "Memproses…"
            : !hasItems
              ? "Pesanan tidak memiliki item"
              : paid < total
                ? `Kurang ${rp(total - paid)}`
                : `Terima Tunai · ${rp(total)}`}
        </button>
      </div>
    </div>
  );
}

function Scan({ orders, onFound }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const mountedRef = useRef(true);
  const lookupBusyRef = useRef(false);
  const safeOrders = useMemo(() => (Array.isArray(orders) ? orders : []), [orders]);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const stopCamera = useCallback(() => {
    setScanning(false);
    stopStream();
  }, [stopStream]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopStream();
    };
  }, [stopStream]);

  const resolveOrder = useCallback(async (extracted) => {
    const key = extracted.toLowerCase();
    const localMatch = safeOrders.find((o) => o && String(o.code || "").toLowerCase() === key) || null;
    try {
      const remote = await api.getOrder(extracted);
      return remote && remote.code ? remote : localMatch;
    } catch {
      return localMatch;
    }
  }, [safeOrders]);

  const handleDecoded = useCallback(async (raw) => {
    const extracted = extractOrderCode(raw);
    if (!extracted) return false;
    const match = await resolveOrder(extracted);
    if (match) {
      stopCamera();
      setError("");
      setMsg("");
      onFound(match);
      return true;
    }
    setMsg("");
    setCode(extracted);
    const shown = extracted.length > 34 ? `${extracted.slice(0, 34)}…` : extracted;
    setError(`QR terbaca (${shown}), tetapi kode tidak ditemukan. Pastikan QR berasal dari halaman pesanan pelanggan.`);
    return false;
  }, [resolveOrder, onFound, stopCamera]);

  const startCamera = async () => {
    if (starting || scanning) return;
    setError("");
    setMsg("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Kamera langsung tidak tersedia di koneksi ini. Gunakan tombol Ambil Foto QR, atau buka dashboard lewat HTTPS/localhost.");
      return;
    }
    setStarting(true);
    lookupBusyRef.current = false;
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setScanning(true);
    } catch (err) {
      stopStream();
      if (mountedRef.current) {
        const denied = err?.name === "NotAllowedError" || err?.name === "SecurityError";
        setError(denied
          ? "Izin kamera ditolak. Izinkan akses kamera di browser, lalu coba lagi atau gunakan Ambil Foto QR."
          : "Kamera tidak dapat dibuka. Gunakan tombol Ambil Foto QR untuk memotret QR dengan kamera HP.");
      }
    } finally {
      if (mountedRef.current) setStarting(false);
    }
  };

  useEffect(() => {
    if (!scanning) return undefined;
    let rafId = 0;
    let last = 0;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const scanFrame = (time) => {
      if (!streamRef.current) return;
      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.videoWidth > 0 && time - last >= 160) {
        last = time;
        const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.max(1, Math.floor(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.floor(video.videoHeight * scale));
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const result = jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "dontInvert" });
          if (result?.data && !lookupBusyRef.current) {
            lookupBusyRef.current = true;
            handleDecoded(result.data)
              .then(() => { lookupBusyRef.current = false; })
              .catch(() => { lookupBusyRef.current = false; });
          }
        }
      }
      rafId = requestAnimationFrame(scanFrame);
    };
    rafId = requestAnimationFrame(scanFrame);
    return () => cancelAnimationFrame(rafId);
  }, [scanning, handleDecoded]);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setMsg("Membaca QR dari foto…");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.floor(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      URL.revokeObjectURL(url);
      if (!ctx) {
        setMsg("");
        setError("Foto tidak dapat diproses. Coba ambil ulang foto QR.");
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "attemptBoth" });
      if (!result?.data) {
        setMsg("");
        setError("QR tidak terbaca dari foto. Coba ambil foto yang lebih jelas dan pastikan seluruh QR masuk bingkai.");
        return;
      }
      handleDecoded(result.data)
        .then((found) => { if (!found) setMsg(""); })
        .catch(() => {
          setMsg("");
          setError("Gagal memeriksa kode pesanan. Coba lagi.");
        });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setMsg("");
      setError("Foto tidak dapat dibuka. Coba ambil ulang foto QR.");
    };
    img.src = url;
  };

  const find = async () => {
    const extracted = extractOrderCode(code);
    if (!extracted) {
      setMsg("");
      setError("Masukkan kode pesanan terlebih dahulu.");
      return;
    }
    setError("");
    setMsg("Mencari pesanan…");
    const match = await resolveOrder(extracted);
    if (match) {
      setError("");
      setMsg("");
      stopCamera();
      onFound(match);
      return;
    }
    setMsg("");
    setError(`Kode ${extracted} tidak ditemukan. Periksa lagi, contoh: YS-000256.`);
  };

  return (
    <div className="ks-scan-grid">
      <div className="ks-card ks-scanner-card">
        <div className="ks-scanner-head">
          <div className="ks-scanner-title">
            <span className="ks-scanner-icon" aria-hidden="true"><QrCode size={22} /></span>
            <div>
              <h2>Scan QR Pesanan</h2>
              <small>Gunakan kamera HP untuk memindai QR dari halaman pesanan pelanggan.</small>
            </div>
          </div>
          <span className={"ks-scan-status" + (scanning ? " on" : "")}>
            <i aria-hidden="true" />{scanning ? "Kamera aktif" : "Kamera siap"}
          </span>
        </div>

        <div className={"ks-scan-view" + (scanning ? " on" : "")}>
          <video ref={videoRef} autoPlay playsInline muted aria-label="Pratinjau kamera scanner QR" />
          {!scanning && (
            <div className="ks-scan-placeholder">
              <span aria-hidden="true"><QrCode size={38} /></span>
              <b>Pindai QR kode pesanan</b>
              <small>Tekan <b>Buka Kamera HP</b>, lalu arahkan kamera belakang ke QR di layar HP pelanggan.</small>
            </div>
          )}
          {scanning && <div className="ks-scan-frame" aria-hidden="true"><span /><span /><span /><span /></div>}
        </div>

        <div className="ks-scan-actions">
          {scanning ? (
            <button type="button" className="ks-btn ks-scan-stop" onClick={stopCamera}>
              <Video size={17} /> Tutup Kamera
            </button>
          ) : (
            <button type="button" className="ks-btn ks-scan-start" onClick={startCamera} disabled={starting}>
              <Video size={17} /> {starting ? "Membuka Kamera…" : "Buka Kamera HP"}
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
          <button type="button" className="ks-btn ghost" onClick={() => fileRef.current?.click()}>
            <CameraIcon size={17} /> Ambil Foto QR
          </button>
        </div>
        <p className="ks-scan-hint">
          Kamera langsung memerlukan koneksi aman (HTTPS/localhost). Jika dashboard dibuka lewat HTTP di jaringan lokal, gunakan tombol <b>Ambil Foto QR</b> — kamera HP tetap bisa dipakai untuk memotret QR.
        </p>
      </div>

      <div className="ks-card ks-scan-manual">
        <h2>Atau masukkan kode manual</h2>
        <p className="ks-muted">Bisa juga memakai scanner QR USB — pastikan kursor berada di kolom ini lalu scan.</p>
        <div className="ks-scan-input-row">
          <input
            className="ks-input"
            placeholder="YS-000256"
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && find()}
          />
          <button type="button" className="ks-btn" onClick={find}>Cari</button>
        </div>
        {error && <p className="ks-error" role="alert">{error}</p>}
        {msg && <p className="ks-scan-msg" role="status">{msg}</p>}
      </div>
    </div>
  );
}

function OrderDetail({ order, menu, onClose, onRefresh, onAcceptCash }) {
  const safeOrder = order && typeof order === "object" ? order : {};
  const code = String(safeOrder.code || "");
  const safeMenu = normalizeMenuList(menu);
  const initialRawItems = Array.isArray(safeOrder.items) ? safeOrder.items : [];

  const normalizeItems = (raw) => (Array.isArray(raw) ? raw : [])
    .filter((item) => item && typeof item === "object")
    .map((item, index) => ({
      key: item.id ? `item-${item.id}` : `item-${item.menu_id ?? "x"}-${index}`,
      menu_id: toNumber(item.menu_id ?? item.menuId),
      name: item.nama_menu ?? item.name ?? "Menu",
      variant: item.varian_label ?? item.variant ?? "",
      price: toNumber(item.harga ?? item.price),
      qty: Math.max(1, Math.round(toNumber(item.qty ?? item.quantity))),
      note: item.catatan_item ?? item.note ?? "",
    }));

  const [items, setItems] = useState(() => normalizeItems(initialRawItems));
  const [savedItems, setSavedItems] = useState(() => normalizeItems(initialRawItems));
  const [note, setNote] = useState(() => safeOrder.note || "");
  const [savedNote, setSavedNote] = useState(() => safeOrder.note || "");
  const [adding, setAdding] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const canEdit = safeOrder.status !== "lunas" && safeOrder.status !== "ditolak";
  const working = Boolean(busy);
  const statusLabel = STATUS[safeOrder.status] || safeOrder.status || "-";
  const initialSubtotal = initialRawItems.reduce((sum, item) => {
    const qty = Math.max(1, toNumber(item?.qty ?? item?.quantity));
    return sum + toNumber(item?.harga ?? item?.price) * qty;
  }, 0);
  const serviceFee = initialRawItems.length > 0
    ? Math.max(0, toNumber(safeOrder.total) - initialSubtotal)
    : 0;
  const subtotal = items.reduce((sum, item) => sum + toNumber(item.price) * toNumber(item.qty), 0);
  const totalQty = items.reduce((sum, item) => sum + toNumber(item.qty), 0);
  const total = subtotal + serviceFee;
  const createdDate = safeOrder.created_at ? new Date(safeOrder.created_at) : null;
  const createdLabel = createdDate && !Number.isNaN(createdDate.getTime())
    ? `${tanggal(createdDate)} · ${jam(createdDate)} WIB`
    : "-";

  const comparable = (list, generalNote) => JSON.stringify({
    items: list.map((item) => ({
      menu_id: toNumber(item.menu_id),
      name: item.name,
      variant: item.variant,
      price: toNumber(item.price),
      qty: toNumber(item.qty),
      note: String(item.note || "").trim(),
    })),
    note: String(generalNote || "").trim(),
  });
  const dirty = comparable(items, note) !== comparable(savedItems, savedNote);

  const filteredMenu = safeMenu.filter((item) => (
    item && String(item.name || "").toLowerCase().includes(menuSearch.trim().toLowerCase())
  ));

  const setQty = (key, delta) => {
    setMsg("");
    setError("");
    setItems((current) => current.map((item) => (
      item.key === key
        ? { ...item, qty: Math.max(1, toNumber(item.qty) + delta) }
        : item
    )));
  };

  const setItemNote = (key, value) => {
    setMsg("");
    setError("");
    setItems((current) => current.map((item) => (
      item.key === key ? { ...item, note: value } : item
    )));
  };

  const removeItem = (key) => {
    setMsg("");
    setError("");
    setItems((current) => current.filter((item) => item.key !== key));
  };

  const addMenu = (menuItem) => {
    if (!menuItem || toNumber(menuItem.stock) <= 0) return;
    setMsg("");
    setError("");
    setItems((current) => {
      const existing = current.findIndex((item) => (
        toNumber(item.menu_id) === toNumber(menuItem.id)
        && !item.variant
        && toNumber(item.price) === toNumber(menuItem.price)
      ));
      if (existing >= 0) {
        return current.map((item, index) => (
          index === existing ? { ...item, qty: toNumber(item.qty) + 1 } : item
        ));
      }
      return [
        ...current,
        {
          key: `new-${menuItem.id}-${Date.now()}-${current.length}`,
          menu_id: toNumber(menuItem.id),
          name: menuItem.name,
          variant: "",
          price: toNumber(menuItem.price),
          qty: 1,
          note: "",
        },
      ];
    });
  };

  const buildPayload = () => items.map((item) => ({
    menu_id: toNumber(item.menu_id),
    qty: Math.max(1, Math.round(toNumber(item.qty))),
    price: toNumber(item.price),
    nama_menu: item.name,
    varian_label: item.variant || null,
    catatan_item: String(item.note || "").trim() || null,
  }));

  const saveChanges = async () => {
    if (!canEdit) return null;
    if (!items.length) {
      setError("Pesanan harus memiliki minimal satu item.");
      return null;
    }
    setBusy("save");
    setError("");
    setMsg("");
    try {
      const updated = await api.updateOrder(code, {
        items: buildPayload(),
        catatan_umum: note.trim() || null,
      });
      const nextItems = normalizeItems(updated.items);
      const nextNote = updated.note ?? "";
      setItems(nextItems);
      setSavedItems(nextItems);
      setNote(nextNote);
      setSavedNote(nextNote);
      setMsg("Perubahan pesanan berhasil disimpan.");
      try {
        await onRefresh?.();
      } catch {
        setError("Perubahan tersimpan, tetapi daftar pesanan gagal dimuat ulang.");
      }
      return updated;
    } catch (e) {
      setError(e?.message || "Gagal menyimpan perubahan pesanan.");
      return null;
    } finally {
      setBusy("");
    }
  };

  const applyStatus = async (nextStatus) => {
    if (working || !code) return;
    if (dirty) {
      const saved = await saveChanges();
      if (!saved) return;
    }
    setBusy("status");
    setError("");
    setMsg("");
    try {
      await api.setStatus(code, nextStatus);
      onClose();
      Promise.resolve(onRefresh?.()).catch(() => undefined);
    } catch (e) {
      setError(e?.message || "Gagal memperbarui status pesanan.");
      setBusy("");
    }
  };

  const printReceipt = () => {
    if (dirty || working || !items.length) return;
    window.print();
  };

  const acceptCash = async () => {
    if (working || !items.length) return;
    if (dirty) {
      const saved = await saveChanges();
      if (!saved) return;
    }
    onAcceptCash?.({
      ...safeOrder,
      code,
      total: subtotal + serviceFee,
      items: items.map((item) => ({
        menu_id: item.menu_id,
        nama_menu: item.name,
        varian_label: item.variant,
        harga: item.price,
        qty: item.qty,
        catatan_item: item.note,
      })),
    });
  };

  return (
    <div className="ks-modal" onClick={onClose}>
      <div
        className="ks-card ks-order-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Detail pesanan ${code}`}
      >
        <div className="ks-order-modal-head">
          <div>
            <span className={"ks-badge " + (safeOrder.status || "")}>{statusLabel}</span>
            <h2>{code}</h2>
            <small>
              {safeOrder.name || "Pelanggan"} · {safeOrder.type || "-"}
              {safeOrder.location ? ` · ${safeOrder.location}` : ""}
            </small>
          </div>
          <button type="button" className="ks-order-close" onClick={onClose} aria-label="Tutup detail pesanan">
            <X size={18} />
          </button>
        </div>

        <div className="ks-order-meta-grid">
          <div><span>Metode</span><b>{safeOrder.method || "-"}</b></div>
          <div><span>Waktu</span><b>{createdLabel}</b></div>
          <div><span>Jumlah</span><b>{totalQty} item</b></div>
          <div><span>Total</span><b>{rp(total)}</b></div>
        </div>

        {safeOrder.method === "QRIS" && (
          safeOrder.proof
            ? <div className="ks-order-proof"><img src={safeOrder.proof} alt="Bukti QRIS" /></div>
            : <p className="ks-empty ks-order-proof-empty">Foto bukti QRIS belum tersedia. Cek mutasi QRIS sebelum menyetujui.</p>
        )}

        <section className="ks-order-section">
          <div className="ks-order-section-head">
            <div>
              <h2>Daftar Pesanan</h2>
              <small>
                {canEdit
                  ? "Cek ulang pesanan. Tambahkan item atau koreksi jika ada kesalahan."
                  : "Pesanan sudah final dan tidak dapat diubah."}
              </small>
            </div>
            {canEdit && (
              <button type="button" className="ks-btn sm ghost" onClick={() => setAdding((value) => !value)}>
                {adding ? <X size={14} /> : <Plus size={14} />}
                {adding ? "Tutup Menu" : "Tambah Item"}
              </button>
            )}
          </div>

          {adding && canEdit && (
            <div className="ks-order-add">
              <div className="ks-order-add-search">
                <Search size={16} aria-hidden="true" />
                <input
                  className="ks-input"
                  placeholder="Cari menu untuk ditambahkan…"
                  value={menuSearch}
                  onChange={(event) => setMenuSearch(event.target.value)}
                />
              </div>
              <div className="ks-order-menu-list">
                {filteredMenu.length ? filteredMenu.map((menuItem) => (
                  <button
                    type="button"
                    key={menuItem.id}
                    className="ks-order-menu-item"
                    disabled={working || toNumber(menuItem.stock) <= 0}
                    onClick={() => addMenu(menuItem)}
                  >
                    <span>
                      <b>{menuItem.name}</b>
                      <small>Stok {toNumber(menuItem.stock)} · {rp(menuItem.price)}</small>
                    </span>
                    <span className="ks-order-menu-plus" aria-hidden="true"><Plus size={15} /></span>
                  </button>
                )) : <p className="ks-empty">Menu tidak ditemukan.</p>}
              </div>
            </div>
          )}

          <div className="ks-order-items">
            {items.length ? items.map((item) => (
              <div className="ks-order-item" key={item.key}>
                <div className="ks-order-item-info">
                  <b>{item.name}{item.variant ? ` · ${item.variant}` : ""}</b>
                  <small>{rp(item.price)} / item</small>
                  {canEdit ? (
                    <input
                      className="ks-input ks-order-item-note"
                      placeholder="Catatan item (mis. tanpa sambal)…"
                      value={item.note}
                      onChange={(event) => setItemNote(item.key, event.target.value)}
                      maxLength={150}
                      disabled={working}
                    />
                  ) : item.note ? (
                    <em className="ks-order-item-note-read">Catatan: {item.note}</em>
                  ) : null}
                </div>
                <div className="ks-order-item-side">
                  <b className="ks-order-item-sub">{rp(toNumber(item.price) * toNumber(item.qty))}</b>
                  {canEdit ? (
                    <div className="ks-order-item-actions">
                      <div className="ks-qty-control">
                        <button
                          type="button"
                          className="ks-step"
                          onClick={() => setQty(item.key, -1)}
                          disabled={working || toNumber(item.qty) <= 1}
                          aria-label={`Kurangi ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="ks-cart-qty">{toNumber(item.qty)}</span>
                        <button
                          type="button"
                          className="ks-step"
                          onClick={() => setQty(item.key, 1)}
                          disabled={working}
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="ks-cart-remove"
                        onClick={() => removeItem(item.key)}
                        disabled={working}
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    <span className="ks-order-qty-static">{toNumber(item.qty)}x</span>
                  )}
                </div>
              </div>
            )) : <p className="ks-empty">Belum ada item pada pesanan ini.</p>}
          </div>

          <div className="ks-order-total">
            <div><span>Subtotal ({totalQty} item)</span><b>{rp(subtotal)}</b></div>
            {serviceFee > 0 && <div><span>Biaya Layanan</span><b>{rp(serviceFee)}</b></div>}
            <div className="ks-order-grand"><span>Total Pesanan</span><b>{rp(total)}</b></div>
          </div>
        </section>

        {canEdit ? (
          <label className="ks-order-note-field">
            <span>Catatan Pesanan</span>
            <textarea
              className="ks-input"
              rows={2}
              maxLength={250}
              placeholder="Contoh: tanpa sambal, bungkus terpisah…"
              value={note}
              onChange={(event) => { setNote(event.target.value); setMsg(""); }}
              disabled={working}
            />
          </label>
        ) : note ? (
          <p className="ks-order-note-read"><b>Catatan:</b> {note}</p>
        ) : null}

        {msg && <p className="ks-scan-msg" role="status">{msg}</p>}
        {error && <p className="ks-error" role="alert">{error}</p>}
        {dirty && <p className="ks-order-dirty">Ada perubahan yang belum disimpan. Simpan dulu sebelum mencetak; perubahan akan ikut tersimpan saat status diubah.</p>}

        <div className="ks-order-actions">
          {canEdit && (
            <button type="button" className="ks-btn" onClick={saveChanges} disabled={!dirty || working}>
              <CheckCircle2 size={16} /> {busy === "save" ? "Menyimpan…" : "Simpan Perubahan"}
            </button>
          )}
          <button
            type="button"
            className="ks-btn ghost"
            onClick={printReceipt}
            disabled={dirty || working || !items.length}
            title={dirty ? "Simpan perubahan terlebih dahulu" : "Cetak struk beserta QR pesanan"}
          >
            <Printer size={16} /> Cetak Struk &amp; QR
          </button>
          {safeOrder.status === "verifikasi" && (
            <>
              <button type="button" className="ks-btn danger" onClick={() => applyStatus("ditolak")} disabled={working}>
                <X size={16} /> Tolak
              </button>
              <button type="button" className="ks-btn" onClick={() => applyStatus("lunas")} disabled={working}>
                <CheckCircle2 size={16} /> {busy === "status" ? "Memproses…" : "Setujui Pembayaran"}
              </button>
            </>
          )}
          {safeOrder.status === "bayar" && (
            <button type="button" className="ks-btn" onClick={acceptCash} disabled={working}>
              <Wallet size={16} /> {busy === "save" ? "Menyimpan…" : "Terima Tunai"}
            </button>
          )}
          <button type="button" className="ks-link" onClick={onClose}>Tutup</button>
        </div>

        <div className="ks-order-print" aria-hidden="true">
          <div className="ks-order-print-brand">
            <b>YA SALAM</b>
            <span>Angkringan &amp; Kuliner</span>
          </div>
          <div className="ks-order-print-qrrow">
            <OrderQrCode value={code} className="ks-order-print-qr" />
            <div>
              <small>KODE PESANAN</small>
              <strong>{code}</strong>
              <span>{safeOrder.type || "-"}{safeOrder.location ? ` · ${safeOrder.location}` : ""}</span>
            </div>
          </div>
          <div className="ks-receipt-divider" />
          <div className="ks-order-print-meta"><span>Pelanggan</span><b>{safeOrder.name || "-"}</b></div>
          <div className="ks-order-print-meta"><span>Pembayaran</span><b>{safeOrder.method || "-"}</b></div>
          <div className="ks-order-print-meta"><span>Waktu</span><b>{createdLabel}</b></div>
          <div className="ks-receipt-divider" />
          {items.map((item) => (
            <div className="ks-receipt-item-wrap" key={`print-${item.key}`}>
              <div className="ks-receipt-item">
                <span>{toNumber(item.qty)}x {item.name}{item.variant ? ` (${item.variant})` : ""}</span>
                <b>{rp(toNumber(item.price) * toNumber(item.qty))}</b>
              </div>
              {String(item.note || "").trim() && (
                <span className="ks-receipt-note">Catatan: {item.note}</span>
              )}
            </div>
          ))}
          <div className="ks-receipt-divider" />
          <div className="ks-receipt-row"><span>Subtotal</span><span>{rp(subtotal)}</span></div>
          {serviceFee > 0 && <div className="ks-receipt-row"><span>Biaya Layanan</span><span>{rp(serviceFee)}</span></div>}
          <div className="ks-receipt-row"><b>Total</b><b>{rp(total)}</b></div>
          {String(note || "").trim() && (
            <p className="ks-order-print-note"><b>Catatan:</b> {note}</p>
          )}
          <p className="ks-order-print-foot">Terima kasih sudah memesan di YA SALAM.</p>
        </div>
      </div>
    </div>
  );
}

const SHIFTS = [
  { id: "pagi", label: "Shift Pagi", start: 8, end: 15, range: "08.00–15.00 WIB" },
  { id: "sore", label: "Shift Sore", start: 15, end: 22, range: "15.00–22.00 WIB" },
];
const OUTSIDE_SHIFT = { id: "luar", label: "Luar Jam Buka", start: null, end: null, range: "22.00–08.00 WIB" };

function shiftForTime(value) {
  const hour = Number(fmt(value, { hour: "2-digit", hourCycle: "h23" }));
  return SHIFTS.find((shift) => hour >= shift.start && hour < shift.end) || OUTSIDE_SHIFT;
}

function shiftRank(shift) {
  if (shift?.id === "pagi") return 0;
  if (shift?.id === "sore") return 1;
  return 2;
}

function Riwayat({ trx }) {
  const [period, setPeriod] = useState("hari");
  const [date, setDate] = useState(ymd(new Date()));
  const [openGroup, setOpenGroup] = useState(null);
  const [zoom, setZoom] = useState(null);
  const today = ymd(new Date());
  const prefix = { hari: today, bulan: today.slice(0, 7), tahun: today.slice(0, 4), tanggal: date }[period];
  const safeTrx = Array.isArray(trx) ? trx : [];
  const list = safeTrx
    .filter((item) => item && item.at && ymd(item.at).startsWith(prefix))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const sum = (method, rows = list) => rows
    .filter((item) => !method || item.method === method)
    .reduce((total, item) => total + toNumber(item.total), 0);

  const groupMap = new Map();
  list.forEach((item) => {
    const day = ymd(item.at);
    const cashier = String(item.cashier || "Kasir").trim() || "Kasir";
    const shift = shiftForTime(item.at);
    const key = `${day}|${cashier}|${shift.id}`;
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        key, day, cashier, shift,
        rows: [], times: [],
        total: 0, cash: 0, qris: 0, photos: 0,
      });
    }
    const group = groupMap.get(key);
    group.rows.push(item);
    group.times.push(item.at);
    const amount = toNumber(item.total);
    group.total += amount;
    if (item.method === "Tunai") group.cash += amount;
    else group.qris += amount;
    if (item.proof) group.photos += 1;
  });

  const groups = Array.from(groupMap.values())
    .map((group) => {
      const rows = group.rows.sort((a, b) => String(b.at).localeCompare(String(a.at)));
      const timeValues = [...group.times].sort((a, b) => new Date(a) - new Date(b));
      const first = jam(timeValues[0]);
      const last = jam(timeValues[timeValues.length - 1]);
      return {
        ...group,
        rows,
        sampleAt: rows[0]?.at,
        timeRange: first === last ? first : `${first}–${last}`,
      };
    })
    .sort((a, b) => (
      b.day.localeCompare(a.day)
      || shiftRank(a.shift) - shiftRank(b.shift)
      || a.cashier.localeCompare(b.cashier)
    ));

  const activeGroup = openGroup ? groups.find((group) => group.key === openGroup) || null : null;

  return <>
    <div className="ks-pills">
      {[["hari", "Hari Ini"], ["bulan", "Bulan Ini"], ["tahun", "Tahun Ini"]].map(([id, label]) => (
        <button type="button" key={id} className={period === id ? "on" : ""} onClick={() => { setPeriod(id); setOpenGroup(null); }}>{label}</button>
      ))}
      <input className="ks-input ks-date" type="date" aria-label="Pilih tanggal" value={date} onChange={(e) => { setDate(e.target.value); setPeriod("tanggal"); setOpenGroup(null); }} />
    </div>
    <div className="ks-grid4">
      {[["Total Omzet", rp(sum())], ["Total Tunai", rp(sum("Tunai"))], ["Total QRIS", rp(sum("QRIS"))], ["Jumlah Transaksi", list.length]].map(([label, value]) => (
        <div className="ks-card" key={label}><b>{label}</b><div className="ks-num">{value}</div></div>
      ))}
    </div>

    <div className="ks-archive-head">
      <div>
        <h2>Arsip per Kasir &amp; Shift</h2>
        <small>Pilih kartu kasir untuk melihat kumpulan foto bukti dan data pelanggan sesuai hari, jam, dan shift.</small>
      </div>
    </div>

    {groups.length > 0 ? (
      <div className="ks-archive-groups">
        {groups.map((group) => (
          <button
            type="button"
            key={group.key}
            className={`ks-card ks-archive-group shift-${group.shift.id}`}
            onClick={() => setOpenGroup(group.key)}
          >
            <span className="ks-archive-group-top">
              <span className="ks-avatar-circle ks-archive-avatar" aria-hidden="true">
                {group.cashier.charAt(0).toUpperCase()}
              </span>
              <span className="ks-archive-group-identity">
                <b>{group.cashier}</b>
                <small>
                  <CalendarDays size={12} aria-hidden="true" />
                  {group.day === today ? "Hari Ini · " : ""}{tanggal(group.sampleAt)}
                </small>
              </span>
              <span className={`ks-archive-shift shift-${group.shift.id}`}>
                <Clock3 size={12} aria-hidden="true" />
                {group.shift.label}
              </span>
            </span>
            <span className="ks-archive-info-row">
              <span><Clock3 size={13} aria-hidden="true" /> {group.shift.range}</span>
              <span><History size={13} aria-hidden="true" /> {group.rows.length} transaksi</span>
              <span><Images size={13} aria-hidden="true" /> {group.photos} foto</span>
            </span>
            <span className="ks-archive-group-body">
              <span className="ks-archive-money-total">
                <small>Total Omzet · Jam {group.timeRange} WIB</small>
                <b>{rp(group.total)}</b>
              </span>
              <span className="ks-archive-money-split">
                <i><Banknote size={12} aria-hidden="true" /> Tunai {rp(group.cash)}</i>
                <i><QrCode size={12} aria-hidden="true" /> QRIS {rp(group.qris)}</i>
              </span>
              <span className="ks-archive-open" aria-hidden="true"><ChevronRight size={18} /></span>
            </span>
          </button>
        ))}
      </div>
    ) : <p className="ks-empty">Belum ada transaksi pada periode ini.</p>}

    {activeGroup && (
      <div className="ks-modal" onClick={() => setOpenGroup(null)}>
        <div
          className="ks-card ks-archive-detail"
          onClick={(event) => event.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={`Arsip transaksi ${activeGroup.cashier}`}
        >
          <div className={`ks-archive-detail-hero shift-${activeGroup.shift.id}`}>
            <span className="ks-avatar-circle ks-archive-avatar-lg" aria-hidden="true">
              {activeGroup.cashier.charAt(0).toUpperCase()}
            </span>
            <div className="ks-archive-detail-title">
              <span className="ks-archive-hero-badge">Arsip Transaksi</span>
              <h2>{activeGroup.cashier}</h2>
              <small>
                <CalendarDays size={13} aria-hidden="true" />
                {tanggal(activeGroup.sampleAt)}
              </small>
              <span className="ks-archive-hero-meta">
                <span><Clock3 size={13} aria-hidden="true" /> {activeGroup.shift.label} · {activeGroup.shift.range}</span>
                <span><Clock3 size={13} aria-hidden="true" /> Jam transaksi {activeGroup.timeRange} WIB</span>
              </span>
            </div>
            <button type="button" className="ks-order-close ks-archive-close" onClick={() => setOpenGroup(null)} aria-label="Tutup arsip">
              <X size={18} />
            </button>
          </div>

          <div className="ks-order-meta-grid">
            <div><span>Total Omzet</span><b>{rp(activeGroup.total)}</b></div>
            <div><span>Tunai</span><b>{rp(activeGroup.cash)}</b></div>
            <div><span>QRIS</span><b>{rp(activeGroup.qris)}</b></div>
            <div><span>Transaksi / Foto</span><b>{activeGroup.rows.length} / {activeGroup.photos} foto</b></div>
          </div>

          {activeGroup.photos > 0 && (
            <section className="ks-order-section">
              <div className="ks-order-section-head">
                <div>
                  <h2>Kumpulan Foto Bukti</h2>
                  <small>Ketuk foto untuk memperbesar.</small>
                </div>
              </div>
              <div className="ks-archive-gallery">
                {activeGroup.rows.filter((item) => item.proof).map((item) => (
                  <button type="button" key={`photo-${item.id}`} className="ks-archive-photo" onClick={() => setZoom(item.proof)}>
                    <img src={item.proof} alt={`Bukti ${item.code || item.name || "transaksi"}`} />
                    <span>{item.code || item.name || "-"} · {rp(item.total)}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="ks-order-section">
            <div className="ks-order-section-head">
              <div>
                <h2>Data Pelanggan &amp; Transaksi</h2>
                <small>Semua transaksi yang ditangani kasir ini pada shift tersebut.</small>
              </div>
            </div>
            <div className="ks-archive-list">
              {activeGroup.rows.map((item) => {
                const items = Array.isArray(item.items) ? item.items : [];
                const itemShift = shiftForTime(item.at);
                return (
                  <article className="ks-archive-trx" key={item.id}>
                    <div className="ks-archive-trx-head">
                      <div>
                        <b>{item.code || `Transaksi #${item.id}`}</b>
                        <small>{tanggal(item.at)} · {jam(item.at)} WIB · {itemShift.label}</small>
                      </div>
                      <strong>{rp(item.total)}</strong>
                    </div>
                    <div className="ks-archive-trx-customer">
                      <span>Pelanggan</span>
                      <b>{item.name || "-"}</b>
                    </div>
                    <div className="ks-archive-trx-meta">
                      <span>{item.type || "-"}{item.location ? ` · ${item.location}` : ""}</span>
                      <span>Kasir: {item.cashier || "Kasir"}</span>
                      <span>Metode: {item.method || "-"}</span>
                    </div>
                    {item.note && <p className="ks-archive-note">Catatan: {item.note}</p>}
                    {items.length > 0 && (
                      <ul className="ks-archive-items">
                        {items.map((line, index) => (
                          <li key={`${item.id}-item-${index}`}>
                            <span>
                              {toNumber(line.qty ?? 1)}× {line.nama_menu || line.name || "Menu"}
                              {line.varian_label ? ` (${line.varian_label})` : ""}
                              {line.catatan_item ? ` — ${line.catatan_item}` : ""}
                            </span>
                            <b>{rp(toNumber(line.subtotal ?? toNumber(line.harga ?? line.price) * toNumber(line.qty ?? 1)))}</b>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    )}

    {zoom && (
      <div className="ks-modal ks-zoom" onClick={() => setZoom(null)}>
        <img src={zoom} alt="Bukti QRIS diperbesar" />
      </div>
    )}
  </>;
}