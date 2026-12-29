import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2,
  Clock3, Package, Search, ShoppingBag, Utensils
} from "lucide-react";
import { useMemo, useState } from "react";
import "./OrderHistoryPage.css";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const getOrderStatus = (order) => {
  const status = order.orderStatus || "preparing";

  if (status === "completed") return { label: "Selesai", type: "success" };
  if (status === "ready") return { label: "Siap Diambil", type: "ready" };
  if (status === "cancelled") return { label: "Dibatalkan", type: "danger" };
  if (order.paymentStatus === "failed") return { label: "Pembayaran Gagal", type: "danger" };
  if (order.paymentStatus !== "paid") return { label: "Menunggu Pembayaran", type: "pending" };

  return { label: "Sedang Disiapkan", type: "process" };
};

const formatDate = (value) => {
  if (!value) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
};

export default function OrderHistoryPage({
  orders = [],
  onBack,
  onOpenOrder,
  onTrackOrder
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [orders]);

  const filteredOrders = sortedOrders.filter(order => {
    const code = (order.orderCode || "").toLowerCase();
    const matchesSearch = code.includes(search.toLowerCase());

    const status = getOrderStatus(order);
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && ["pending", "process", "ready"].includes(status.type)) ||
      (filter === "completed" && status.type === "success");

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="history-page">
      <div className="history-shell">
        <header className="history-header">
          <button className="history-back" onClick={onBack} aria-label="Kembali">
            <ArrowLeft size={19} />
          </button>
          <div className="history-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>
          <div />
        </header>

        <section className="history-content">
          <div className="history-heading">
            <span className="history-eyebrow">CUSTOMER ACCOUNT</span>
            <h1>Riwayat Pesanan</h1>
            <p>Lihat kembali transaksi dan perkembangan pesananmu.</p>
          </div>

          <section className="history-summary">
            <div className="history-summary-icon">
              <ShoppingBag size={20} />
            </div>
            <div className="history-summary-text">
              <span>TOTAL PESANAN</span>
              <strong>{orders.length} <small>pesanan</small></strong>
            </div>
            <div className="history-summary-decoration">
              <Package size={43} />
            </div>
          </section>

          <div className="history-list-heading">
            <div>
              <h2>Daftar Pesanan</h2>
              <p>Transaksi terbaru ditampilkan lebih dahulu.</p>
            </div>
            <span className="history-count">{filteredOrders.length} data</span>
          </div>

          <div className="history-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Cari kode pesanan..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="history-filters">
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              Semua
            </button>
            <button
              className={filter === "active" ? "active" : ""}
              onClick={() => setFilter("active")}
            >
              Berlangsung
            </button>
            <button
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              Selesai
            </button>
          </div>

          {filteredOrders.length > 0 ? (
            <div className="history-order-list">
              {filteredOrders.map((order, index) => {
                const status = getOrderStatus(order);
                const isDineIn =
                  order.orderType === "dine-in" ||
                  order.orderType === "dinein";

                const itemCount = (order.items || []).reduce(
                  (total, item) => total + Number(item.quantity || 0), 0
                );

                return (
                  <article className="history-order-card" key={order.orderCode || index}>
                    <div className="history-order-top">
                      <div className="history-order-code">
                        <span>KODE PESANAN</span>
                        <strong>{order.orderCode || "-"}</strong>
                      </div>
                      <span className={`history-status ${status.type}`}>
                        <i />
                        {status.label}
                      </span>
                    </div>

                    <div className="history-order-meta">
                      <span><CalendarDays size={14} /> {formatDate(order.createdAt)}</span>
                      <span>
                        {isDineIn ? <Utensils size={14} /> : <ShoppingBag size={14} />}
                        {isDineIn ? `Makan di Tempat${order.tableNumber ? ` · Meja ${order.tableNumber}` : ""}` : "Dibawa Pulang"}
                      </span>
                    </div>

                    <div className="history-order-bottom">
                      <div>
                        <span>{itemCount} item pesanan</span>
                        <strong>{formatRupiah(order.total)}</strong>
                      </div>
                      <button
                        onClick={() => onOpenOrder?.(order)}
                        className="history-detail-button"
                      >
                        Detail <ArrowRight size={15} />
                      </button>
                    </div>

                    {status.type !== "success" && status.type !== "danger" && (
                      <button
                        className="history-track-link"
                        onClick={() => onTrackOrder?.(order)}
                      >
                        <Clock3 size={14} /> Lacak pesanan ini
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <section className="history-empty">
              <div className="history-empty-icon">
                <ShoppingBag size={28} />
              </div>
              <h3>{orders.length === 0 ? "Belum Ada Pesanan" : "Pesanan Tidak Ditemukan"}</h3>
              <p>
                {orders.length === 0
                  ? "Pesanan yang kamu buat akan muncul di halaman riwayat ini."
                  : "Coba periksa kembali kode pesanan atau filter yang dipilih."}
              </p>
              {search && (
                <button onClick={() => setSearch("")}>Hapus Pencarian</button>
              )}
            </section>
          )}

          <p className="history-footer">
            Informasi riwayat pesanan ditampilkan berdasarkan data transaksi yang tersedia.
          </p>
        </section>
      </div>
    </main>
  );
}
