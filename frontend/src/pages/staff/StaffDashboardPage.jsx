import { useEffect, useRef, useState } from "react";
import { clearAuth } from "../../utils/auth";
import { api, dummyMenu, dummyOrders, dummyTrx } from "../../services/kasirApi";
import "./StaffDashboardPage.css";

const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const fmt = (d, opt) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", ...opt }).format(new Date(d));
const ymd = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const jam = (d) => fmt(d, { hour: "2-digit", minute: "2-digit" }).replace(".", ":");
const tanggal = (d) => fmt(d, { weekday: "long", day: "numeric", month: "short", year: "numeric" });
const STATUS = { verifikasi: "Menunggu Verifikasi", bayar: "Menunggu Bayar", lunas: "Pembayaran Berhasil", ditolak: "Ditolak" };
const TABS = [["dashboard", "Dashboard", "⌂"], ["manual", "Pesan Manual", "🧾"], ["scan", "Scan QR Pesanan", "▣"],
  ["qris", "Verifikasi QRIS", "✅"], ["riwayat", "Riwayat & Arsip", "🕘"], ["stok", "Stok Harian", "📦"]];

export default function KasirDashboard({ staffName = "Ahmad", auth }) {
  const [tab, setTab] = useState("dashboard");
  const [now, setNow] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = auth?.user?.name || staffName || "Petugas";
  const userRole = auth?.user?.role || "kasir";
  const [orders, setOrders] = useState(dummyOrders);
  const [menu, setMenu] = useState(dummyMenu);
  const [trx, setTrx] = useState(dummyTrx);
  const [stats, setStats] = useState({ today: 84, cash: 1450000, qris: 2850000 });
  const [search, setSearch] = useState("");
  const [all, setAll] = useState(false);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    const load = (p, set) => p.then((d) => d && set(d)).catch((e) => setError(e.message));
    load(api.getOrders(), setOrders); load(api.getMenu(), setMenu);
    load(api.getTransactions(), setTrx); load(api.getStats(), setStats);

    const handleClickOutside = (e) => {
      if (notifOpen && !e.target.closest('.ks-bell-wrap')) setNotifOpen(false);
      if (profileOpen && !e.target.closest('.ks-profile-wrap')) setProfileOpen(false);
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      clearInterval(t);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notifOpen, profileOpen]);

  const pending = orders.filter((x) => x.status === "verifikasi");
  const hour = Number(fmt(now, { hour: "2-digit", hourCycle: "h23" }));
  const open = hour >= 8 && hour < 22;

  const addTrx = (total, method, proof, newOrder) => {
    setTrx((t) => [{ id: Date.now(), at: new Date().toISOString(), total, method, proof }, ...t]);
    const key = method === "Tunai" ? "cash" : "qris";
    setStats((s) => ({ ...s, [key]: s[key] + total, today: s.today + (newOrder ? 1 : 0) }));
  };

  const setStatus = async (order, status) => {
    try {
      await api.setStatus(order.code, status);
      setOrders((list) => list.map((x) => (x.code === order.code ? { ...x, status } : x)));
      if (status === "lunas") addTrx(order.total, order.method, order.proof || null);
      setDetail(null);
    } catch (e) { setError(e.message); }
  };

  const logout = () => { clearAuth(); window.location.hash = "#login"; };

  const q = search.trim().toLowerCase();
  const table = (list) => (
    <div className="ks-scroll">
      <table className="ks-table">
        <thead><tr>{["Kode Pesanan", "Nama Pelanggan", "Jenis Pesanan", "Metode Bayar", "Total", "Status", "Aksi"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {list.map((x) => (
            <tr key={x.code}>
              <td>{x.code}</td><td>{x.name}</td><td>{x.type}</td><td>{x.method}</td><td>{rp(x.total)}</td>
              <td><span className={"ks-badge " + x.status}>{STATUS[x.status]}</span></td>
              <td>
                {x.status === "verifikasi" ? <button className="ks-btn sm" onClick={() => setDetail(x)}>Verifikasi</button>
                  : x.status === "bayar" ? <button className="ks-btn sm" onClick={() => setStatus(x, "lunas")}>Terima Tunai</button>
                  : <button className="ks-btn sm ghost" onClick={() => setDetail(x)}>Detail</button>}
              </td>
            </tr>
          ))}
          {!list.length && <tr><td colSpan="7">Tidak ada pesanan yang cocok.</td></tr>}
        </tbody>
      </table>
    </div>
  );

  const found = orders.filter((x) => x.code.toLowerCase().includes(q));
  const cards = [
    ["Menunggu Verifikasi ⚠️", pending.length, "Pesanan pending", "warn"],
    ["Pesanan Hari Ini", stats.today, "Total pesanan masuk"],
    ["Omzet Tunai", rp(stats.cash), "Pembayaran cash"],
    ["Omzet QRIS", rp(stats.qris), "Pembayaran QR"],
  ];
  const quick = [
    ["🧾", "Input Pesanan Walk-in", "Input pesanan langsung & kalkulator kembalian", "Mulai Pesanan", "manual"],
    ["📱", "Scan QR Pelanggan", "Pindai kode QR pesanan dari HP pelanggan", "Buka Kamera", "scan"],
    ["✅", "Verifikasi Bukti QRIS", "Cek & verifikasi foto bukti transfer QRIS", `Periksa Bukti (${pending.length})`, "qris"],
    ["🗂️", "Riwayat & Arsip Foto", "Rekap transaksi, foto bukti & laporan omzet", "Buka Arsip", "riwayat"],
  ];

  return (
    <div className="ks">
      <aside className="ks-side">
        <div className="ks-logo">
          <div className="ks-logo-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 22c0 3 4 5 8 5s8-2 8-5" stroke="#FAF5EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 22V10a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v12" stroke="#FAF5EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6 14Q4 10 6 6M10 16Q8 11 10 6M14 18Q12 13 14 8" stroke="#FAF5EE" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <b>YA SALAM</b>
            <small>KASIR · Angkringan &amp; Prasmanan</small>
          </div>
        </div>
        <nav>
          {TABS.map(([id, label, icon]) => (
            <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
              <i>{icon}</i>{label}
              {id === "qris" && pending.length > 0 && <em>{pending.length}</em>}
            </button>
          ))}
        </nav>
        <div className="ks-user">
          <div className="ks-avatar-circle" aria-hidden="true">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <b>{displayName}</b>
            <small>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</small>
          </div>
          <button className="ks-btn-logout" onClick={logout}>Keluar</button>
        </div>
      </aside>

      <main>
        <header className="ks-head">
          <div>
            <h1>{tab === "dashboard" ? "Dashboard Kasir" : TABS.find((t) => t[0] === tab)[1]}</h1>
            <small>{tanggal(now)} • {jam(now)} WIB</small>
          </div>
          <span className={"ks-open" + (open ? "" : " closed")}>● {open ? "Buka Sekarang" : "Tutup"} | 08.00 - 22.00</span>
          <input className="ks-input ks-search" placeholder="🔍 Cari kode pesanan (YS-XXX)…" value={search}
            onChange={(e) => { setSearch(e.target.value); setTab("dashboard"); }} />
          <div className="ks-bell-wrap" onClick={(e) => { e.stopPropagation(); setNotifOpen(!notifOpen); }}>
            <button className="ks-bell" aria-label="Notifikasi" onClick={(e) => e.stopPropagation()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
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
          <div className="ks-profile-wrap" onClick={(e) => { e.stopPropagation(); setProfileOpen(!profileOpen); }}>
            <button className="ks-profile-btn" aria-label="Profil Akun" onClick={(e) => e.stopPropagation()}>
              <div className="ks-avatar-circle" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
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
                    <span>👤</span> Info Akun
                  </button>
                  <button className="ks-profile-item ks-profile-logout" onClick={logout}>
                    <span>⇥</span> Keluar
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
              {cards.map(([t, v, s, c]) => <div className="ks-card" key={t}><b>{t}</b><div className={"ks-num " + (c || "")}>{v}</div><small>{s}</small></div>)}
            </div>
            <h2>Menu Cepat Kasir</h2>
            <div className="ks-grid4">
              {quick.map(([icon, t, s, btn, to]) => (
                <div className="ks-card ks-quick" key={to}>
                  <span>{icon}</span><b>{t}</b><small>{s}</small>
                  <button className="ks-btn" onClick={() => setTab(to)}>{btn} →</button>
                </div>
              ))}
            </div>
            <div className="ks-card">
              <div className="ks-row"><h2>Antrean Pesanan Terbaru</h2><button className="ks-link" onClick={() => setAll(!all)}>{all ? "Ringkas" : "Lihat Semua"}</button></div>
              {table(all || q ? found : found.slice(0, 5))}
            </div>
          </>}

          {tab === "manual" && <Manual menu={menu} setMenu={setMenu} addTrx={addTrx} />}
          {tab === "qris" && <div className="ks-card">{table(pending)}</div>}
          {tab === "scan" && <Scan orders={orders} onFound={setDetail} />}
          {tab === "riwayat" && <Riwayat trx={trx} />}
          {tab === "stok" && <div className="ks-card">
            {menu.map((x) => (
              <div className="ks-row ks-line" key={x.id}>
                <span>{x.icon} {x.name}</span>
                <label>Sisa <input className="ks-input ks-qty" type="number" min="0" value={x.stock}
                  onChange={(e) => setMenu(menu.map((y) => y.id === x.id ? { ...y, stock: Math.max(0, +e.target.value) } : y))}
                  onBlur={() => api.setStock(x.id, x.stock).catch((e) => setError(e.message))} /></label>
              </div>
            ))}
          </div>}
        </div>
      </main>

      {detail && (
        <div className="ks-modal" onClick={() => setDetail(null)}>
          <div className="ks-card" onClick={(e) => e.stopPropagation()}>
            <h2>{detail.code} · {detail.name}</h2>
            <p>{detail.type} · {detail.method} · <b>{rp(detail.total)}</b></p>
            <span className={"ks-badge " + detail.status}>{STATUS[detail.status]}</span>
            {detail.method === "QRIS" && (detail.proof
              ? <img src={detail.proof} alt="Bukti QRIS" />
              : <p className="ks-empty">Foto bukti belum tersedia. Cek mutasi QRIS sebelum menyetujui.</p>)}
            {detail.status === "verifikasi" && <div className="ks-row">
              <button className="ks-btn danger" onClick={() => setStatus(detail, "ditolak")}>Tolak</button>
              <button className="ks-btn" onClick={() => setStatus(detail, "lunas")}>Setujui Pembayaran</button>
            </div>}
            {detail.status === "bayar" && <button className="ks-btn" onClick={() => setStatus(detail, "lunas")}>Terima Tunai</button>}
            <button className="ks-link" onClick={() => setDetail(null)}>Tutup</button>
          </div>
        </div>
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

function Manual({ menu, setMenu, addTrx }) {
  const [cat, setCat] = useState("Semua");
  const [find, setFind] = useState("");
  const [cart, setCart] = useState([]);
  const [method, setMethod] = useState("Tunai");
  const [expr, setExpr] = useState("");
  const [photo, setPhoto] = useState(null); // {blob, url, total}
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [printedOrder, setPrintedOrder] = useState(null); // {code, items, total, method, paid, change, at}

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const paid = hitung(expr);
  const proof = photo && photo.total === total ? photo : null;
  const ready = cart.length && (method === "Tunai" ? paid >= total : proof);

  const change = (item, d) => {
    setMsg("");
    setCart((c) => {
      const found = c.find((x) => x.id === item.id);
      if (!found) return [...c, { ...item, qty: 1, note: "" }];
      return c.map((x) => x.id === item.id ? { ...x, qty: Math.min(x.qty + d, item.stock) } : x).filter((x) => x.qty > 0);
    });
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
    setBusy(true);
    try {
      await api.createTransaction({ items: cart, method, paid: method === "Tunai" ? paid : total, proof: proof?.blob });
      addTrx(total, method, proof?.url || null, true);
      setMenu(menu.map((m) => ({ ...m, stock: m.stock - (cart.find((c) => c.id === m.id)?.qty || 0) })));
      const kode = "YS-" + String(Date.now()).slice(-4);
      const changeAmt = method === "Tunai" ? Math.max(0, paid - total) : 0;
      setPrintedOrder({
        code: kode,
        items: [...cart],
        total,
        method,
        paid: method === "Tunai" ? paid : total,
        change: changeAmt,
        at: new Date(),
      });
      setMsg(`Transaksi tersimpan. ${method === "Tunai" ? "Kembalian " + rp(changeAmt) : ""}`);
      setCart([]); setExpr(""); setPhoto(null);
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  return (
    <div className="ks-pos">
      <section className="ks-card">
        <h2>Katalog Menu Walk-in</h2>
        <input className="ks-input" placeholder="Cari menu…" value={find} onChange={(e) => setFind(e.target.value)} />
        <div className="ks-pills">
          {["Semua", "Nasi & Lauk", "Prasmanan", "Minuman", "Cemilan"].map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="ks-menu">
          {menu.filter((m) => (cat === "Semua" || m.cat === cat) && m.name.toLowerCase().includes(find.toLowerCase())).map((m) => (
            <div key={m.id}>
              <figure className="ks-menu-figure">
                {m.image ? <img src={m.image} alt={m.name} /> : <div className="ks-menu-icon-fallback">{m.icon}</div>}
              </figure>
              <b>{m.name}</b><span>{rp(m.price)}</span><small>Stok {m.stock}</small>
              <button className="ks-btn sm" disabled={!m.stock} onClick={() => change(m, 1)}>{m.stock ? "+ Tambah" : "Habis"}</button>
            </div>
          ))}
        </div>
      </section>

      <section className="ks-card ks-cart-panel">
        <h2>Keranjang & Pembayaran Fleksibel</h2>
        <div className="ks-cart-items">
          {!cart.length && <p className="ks-empty">Keranjang kosong. Tambahkan menu dari katalog.</p>}
          {cart.map((c) => {
            const menuItem = menu.find((m) => m.id === c.id);
            return (
              <div className="ks-cart-row" key={c.id}>
                <div className="ks-cart-thumb">
                  {menuItem?.image ? <img src={menuItem.image} alt={c.name} /> : <div className="ks-menu-icon-fallback" style={{ width: 32, height: 32, fontSize: 16 }}>{menuItem?.icon || "🍽️"}</div>}
                </div>
                <div className="ks-cart-info">
                  <div className="ks-cart-name-row">
                    <span className="ks-cart-name">{c.name}</span>
                    <span className="ks-cart-subtotal">{rp(c.price * c.qty)}</span>
                  </div>
                  <div className="ks-cart-note-row">
                    <button className="ks-step" onClick={() => change(c, -1)}>-</button>
                    <span className="ks-cart-qty">{c.qty}</span>
                    <button className="ks-step" onClick={() => change(c, 1)}>+</button>
                    <input className="ks-cart-note" type="text" placeholder="Catatan (opsional, mis. tidak pedas)" value={c.note} onChange={(e) => setCart(cart.map((x) => x.id === c.id ? { ...x, note: e.target.value } : x))} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="ks-cart-bottom">
          <div className="ks-row ks-total"><span>Total Tagihan</span><b>{rp(total)}</b></div>
          <div className="ks-pills">
            {["Tunai", "QRIS"].map((x) => <button key={x} className={method === x ? "on" : ""} onClick={() => setMethod(x)}>{x}</button>)}
          </div>

          {method === "Tunai" ? <>
            <div className="ks-screen">
              <small>{expr || "0"}</small>
              <div className="ks-row"><span>Nominal Bayar</span><b>{rp(paid)}</b></div>
              <div className="ks-row"><span>{paid < total ? "Kurang" : "Kembalian"}</span><b className={paid < total ? "red" : "green"}>{rp(Math.abs(paid - total))}</b></div>
            </div>
            <div className="ks-pills">
              <button onClick={() => setExpr(String(total))}>Uang Pas</button>
              {[10, 20, 50, 100].map((n) => <button key={n} onClick={() => setExpr(String(paid + n * 1000))}>+{n}rb</button>)}
            </div>
            <div className="ks-pad">
              {["7", "8", "9", "x", "4", "5", "6", "-", "1", "2", "3", "+", "C", "0", ".", "="].map((k) => <button key={k} onClick={() => press(k)}>{k}</button>)}
            </div>
          </> : <Camera total={total} photo={proof} onPhoto={setPhoto} />}

          <button className="ks-btn big" disabled={!ready || busy} onClick={save}>{busy ? "Menyimpan…" : "Simpan Transaksi"}</button>
          {printedOrder && (
            <button className="ks-btn big" style={{ marginTop: 8, background: "#23763a", borderColor: "#23763a" }} onClick={() => window.print()}>
              🖨️ Cetak Struk
            </button>
          )}
          {msg && <p role="status">{msg}</p>}
          {printedOrder && (
            <div className="ks-modal" onClick={() => setPrintedOrder(null)}>
              <div className="ks-card ks-receipt" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "320px" }}>
                <div style={{ textAlign: "center", marginBottom: 12 }}>
                  <div className="ks-logo-icon" style={{ width: 32, height: 32, margin: "0 auto 6px", background: "#7B1E2B" }} aria-hidden="true">
                    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 18, height: 18 }}>
                      <path d="M4 22c0 3 4 5 8 5s8-2 8-5" stroke="#FAF5EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M4 22V10a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v12" stroke="#FAF5EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M6 14Q4 10 6 6M10 16Q8 11 10 6M14 18Q12 13 14 8" stroke="#FAF5EE" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <b style={{ fontSize: 16, display: "block" }}>YA SALAM</b>
                  <small style={{ color: "#666", display: "block" }}>Angkringan &amp; Prasmanan</small>
                </div>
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
                {printedOrder.items.map((c) => (
                  <div key={c.id} className="ks-receipt-item">
                    <span>{c.name}</span>
                    <span style={{ textAlign: "right" }}>{c.qty}</span>
                    <span style={{ textAlign: "right" }}>{rp(c.price * c.qty)}</span>
                  </div>
                ))}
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
                <button className="ks-btn sm" onClick={() => setPrintedOrder(null)} style={{ marginTop: 10, width: "100%" }}>
                  Tutup Struk
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Camera({ total, photo, onPhoto }) {
  const video = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (photo) return;
    let stream, dead = false;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        if (dead) return s.getTracks().forEach((t) => t.stop());
        stream = s; video.current.srcObject = s; setLive(true);
      })
      .catch(() => setLive(false));
    return () => { dead = true; stream?.getTracks().forEach((t) => t.stop()); setLive(false); };
  }, [photo]);

  // Gambar ke canvas lalu beri cap hari, tanggal, jam, dan nominal
  const stamp = (src, w, h) => {
    const c = document.createElement("canvas");
    const k = Math.min(1, 1200 / Math.max(w, h));
    c.width = w * k; c.height = h * k;
    const g = c.getContext("2d");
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
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => { stamp(img, img.width, img.height); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(file);
  };

  if (photo) return <div className="ks-cam"><img src={photo.url} alt="Bukti QRIS" /><button className="ks-link" onClick={() => onPhoto(null)}>Ulangi Foto</button></div>;
  return (
    <div className="ks-cam">
      <video ref={video} autoPlay playsInline muted />
      <button className="ks-btn" disabled={!live || !total} onClick={() => stamp(video.current, video.current.videoWidth, video.current.videoHeight)}>Ambil Foto Bukti</button>
      <label>{live ? "Atau unggah foto:" : "Kamera tidak aktif. Unggah foto:"}
        <input type="file" accept="image/*" capture="environment" disabled={!total} onChange={fromFile} />
      </label>
    </div>
  );
}

function Scan({ orders, onFound }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const find = () => {
    const x = orders.find((o) => o.code.toLowerCase() === code.trim().toLowerCase());
    x ? onFound(x) : setMsg("Kode tidak ditemukan. Periksa lagi, contoh: YS-000256.");
  };
  return (
    <div className="ks-card">
      <p>Pemindaian kamera belum aktif. Ketik kode pesanan, atau pakai alat scanner QR USB pada kolom ini.</p>
      <div className="ks-row">
        <input className="ks-input" autoFocus placeholder="YS-000256" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && find()} />
        <button className="ks-btn" onClick={find}>Cari</button>
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}

function Riwayat({ trx }) {
  const [period, setPeriod] = useState("hari");
  const [date, setDate] = useState(ymd(new Date()));
  const [zoom, setZoom] = useState(null);
  const today = ymd(new Date());
  const prefix = { hari: today, bulan: today.slice(0, 7), tahun: today.slice(0, 4), tanggal: date }[period];
  const list = trx.filter((t) => ymd(t.at).startsWith(prefix)).sort((a, b) => b.at.localeCompare(a.at));
  const sum = (m) => list.filter((t) => !m || t.method === m).reduce((s, t) => s + t.total, 0);
  return <>
    <div className="ks-pills">
      {[["hari", "Hari Ini"], ["bulan", "Bulan Ini"], ["tahun", "Tahun Ini"]].map(([id, l]) => <button key={id} className={period === id ? "on" : ""} onClick={() => setPeriod(id)}>{l}</button>)}
      <input className="ks-input ks-date" type="date" aria-label="Pilih tanggal" value={date} onChange={(e) => { setDate(e.target.value); setPeriod("tanggal"); }} />
    </div>
    <div className="ks-grid4">
      {[["Total Omzet", rp(sum())], ["Total Tunai", rp(sum("Tunai"))], ["Total QRIS", rp(sum("QRIS"))], ["Jumlah Transaksi", list.length]].map(([t, v]) =>
        <div className="ks-card" key={t}><b>{t}</b><div className="ks-num">{v}</div></div>)}
    </div>
    <div className="ks-grid4">
      {list.map((t) => (
        <div className="ks-card" key={t.id}>
          <small>{tanggal(t.at)} · {jam(t.at)} WIB</small>
          <div className="ks-num">{rp(t.total)}</div><span>{t.method}</span>
          {t.method === "QRIS" && (t.proof
            ? <button className="ks-thumb" onClick={() => setZoom(t.proof)}><img src={t.proof} alt="Perbesar bukti QRIS" /></button>
            : <p className="ks-empty">Belum ada foto</p>)}
        </div>
      ))}
    </div>
    {!list.length && <p className="ks-empty">Belum ada transaksi pada periode ini.</p>}
    {zoom && <div className="ks-modal" onClick={() => setZoom(null)}><img src={zoom} alt="Bukti QRIS diperbesar" /></div>}
  </>;
}