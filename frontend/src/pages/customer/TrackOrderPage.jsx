import {
  ArrowLeft, Check, CheckCircle2, Clock3, Copy,
  MapPin, PackageCheck, ShoppingBag, Store, Utensils
} from "lucide-react";
import { useState } from "react";
import "./TrackOrderPage.css";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const stages = [
  {
    key: "confirmed",
    title: "Pesanan Dikonfirmasi",
    description: "Pesanan telah diterima dan dikonfirmasi oleh sistem.",
    icon: CheckCircle2
  },
  {
    key: "preparing",
    title: "Sedang Disiapkan",
    description: "Pesananmu sedang disiapkan oleh tim YA SALAM.",
    icon: Utensils
  },
  {
    key: "ready",
    title: "Siap Diambil / Disajikan",
    description: "Pesanan sudah siap. Silakan menuju area pengambilan atau tunggu disajikan.",
    icon: PackageCheck
  },
  {
    key: "completed",
    title: "Pesanan Selesai",
    description: "Pesanan telah selesai. Terima kasih telah memilih YA SALAM.",
    icon: Check
  }
];

const stageIndex = {
  confirmed: 0,
  preparing: 1,
  ready: 2,
  completed: 3
};

export default function TrackOrderPage({ order, onBack, onHome, onHistory }) {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!order) {
    return (
      <main className="track-page">
        <section className="track-empty">
          <ShoppingBag size={42} />
          <h2>Pesanan tidak ditemukan</h2>
          <p>Silakan kembali ke halaman utama.</p>
          <button onClick={onHome}>Kembali ke Beranda</button>
        </section>
      </main>
    );
  }

  // Status ini masih simulasi frontend untuk kebutuhan preview.
  const currentStatus = stageIndex[order.orderStatus] !== undefined
    ? order.orderStatus
    : "preparing";

  const activeIndex = stageIndex[currentStatus];
  const isFinished = currentStatus === "completed";
  const isDineIn =
    order.orderType === "dine-in" || order.orderType === "dinein";

  const copyOrderCode = async () => {
    try {
      await navigator.clipboard.writeText(order.orderCode || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="track-page">
      <div className="track-shell">
        <header className="track-header">
          <button className="track-back" onClick={onBack} aria-label="Kembali">
            <ArrowLeft size={19} />
          </button>

          <div className="track-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div className="track-header-spacer" />
        </header>

        <section className="track-content">
          <div className="track-heading">
            <span className="track-eyebrow">ORDER TRACKING</span>
            <h1>Lacak Pesanan</h1>
            <p>Pantau perkembangan pesananmu melalui informasi status berikut.</p>
          </div>

          <section className="track-code-card">
            <div>
              <span>KODE PESANAN</span>
              <strong>{order.orderCode || "-"}</strong>
            </div>
            <button
              type="button"
              onClick={copyOrderCode}
              className="track-copy-button"
              aria-label="Salin kode pesanan"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              <span>{copied ? "Tersalin" : "Salin"}</span>
            </button>
          </section>

          <section className="track-progress-card">
            <div className="track-progress-top">
              <div>
                <span className="track-section-label">STATUS PESANAN</span>
                <h2>{stages[activeIndex].title}</h2>
              </div>
              <span className={`track-live-pill ${isFinished ? "is-done" : ""}`}>
                <span />
                {isFinished ? "Selesai" : "Dalam Proses"}
              </span>
            </div>

            <div className="track-progress-line">
              <div
                className="track-progress-fill"
                style={{ height: `${(activeIndex / 3) * 100}%` }}
              />
            </div>

            <div className="track-timeline">
              {stages.map((stage, index) => {
                const Icon = stage.icon;
                const isDone = index < activeIndex;
                const isCurrent = index === activeIndex;

                return (
                  <div
                    className={`track-step ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
                    key={stage.key}
                  >
                    <div className="track-step-marker">
                      {isDone ? <Check size={17} strokeWidth={3} /> : <Icon size={17} />}
                    </div>

                    <div className="track-step-content">
                      <div className="track-step-title-row">
                        <h3>{stage.title}</h3>
                        {isCurrent && (
                          <span className="track-current-label">Status saat ini</span>
                        )}
                        {isDone && (
                          <span className="track-done-label">Selesai</span>
                        )}
                      </div>
                      <p>{stage.description}</p>
                      {isCurrent && (
                        <span className="track-step-time">
                          <Clock3 size={13} />
                          Sedang berlangsung
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="track-progress-footnote">
              <Clock3 size={15} />
              <span>
                Informasi progres pada halaman ini merupakan simulasi dan akan
                mengikuti pembaruan sistem setelah backend terhubung.
              </span>
            </div>
          </section>

          <section className="track-detail-card">
            <button
              type="button"
              className="track-detail-toggle"
              onClick={() => setShowDetails(value => !value)}
              aria-expanded={showDetails}
            >
              <span>
                <ShoppingBag size={18} />
                Detail Pesanan
              </span>
              <span className={`track-chevron ${showDetails ? "open" : ""}`}>⌄</span>
            </button>

            {showDetails && (
              <div className="track-detail-body">
                <div className="track-detail-row">
                  <span>Nama Pelanggan</span>
                  <strong>{order.customerName || "-"}</strong>
                </div>

                <div className="track-detail-row">
                  <span>Jenis Pesanan</span>
                  <strong>{isDineIn ? "Makan di Tempat" : "Dibawa Pulang"}</strong>
                </div>

                {isDineIn && (
                  <div className="track-detail-row">
                    <span>Nomor Meja</span>
                    <strong>Meja {order.tableNumber || "-"}</strong>
                  </div>
                )}

                <div className="track-detail-row">
                  <span>Metode Pembayaran</span>
                  <strong>{order.payment === "qris" ? "QRIS" : "Tunai / CASH"}</strong>
                </div>

                <div className="track-detail-row">
                  <span>Status Pembayaran</span>
                  <strong className={order.paymentStatus === "paid" ? "track-paid" : "track-pending"}>
                    {order.paymentStatus === "paid" ? "Lunas" : "Menunggu Pembayaran"}
                  </strong>
                </div>

                <div className="track-items">
                  <div className="track-items-heading">
                    Item Pesanan
                    <span>{(order.items || []).length} produk</span>
                  </div>

                  <div className="track-items-list">
                    {(order.items || []).map((item, index) => (
                      <div className="track-item-card" key={item.id || index}>
                        <div className="track-item-image">
                          {item.image ? (
                            <img
                              src={typeof item.image === "string" ? item.image : item.image?.src || item.image?.url}
                              alt={item.name || "Foto produk"}
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <ShoppingBag size={20} />
                          )}
                        </div>

                        <div className="track-item-info">
                          <strong>{item.name || "Produk"}</strong>
                          <span>{item.variant || "Original"}</span>
                          {item.toppings?.length > 0 && (
                            <small>
                              Tambahan: {item.toppings.map(extra =>
                                typeof extra === "string" ? extra : extra.name
                              ).join(", ")}
                            </small>
                          )}
                          {item.note && <small>Catatan: {item.note}</small>}
                          <small>{formatRupiah(item.price)} × {item.quantity}</small>
                        </div>

                        <strong className="track-item-price">
                          {formatRupiah(Number(item.price || 0) * Number(item.quantity || 1))}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="track-total-row">
                  <span>Total Pembayaran</span>
                  <strong>{formatRupiah(order.total)}</strong>
                </div>
              </div>
            )}
          </section>

          <div className="track-help">
            <div className="track-help-icon"><Store size={18} /></div>
            <div>
              <strong>Butuh bantuan terkait pesanan?</strong>
              <p>Silakan hubungi petugas YA SALAM di area kasir.</p>
            </div>
          </div>

          <button className="track-home-button" onClick={onHistory}>
            Lihat Riwayat Pesanan
          </button>

          <button className="track-home-button" onClick={onHome}>
            Kembali ke Beranda
          </button>

          <p className="track-footer">Terima kasih telah memesan di <strong>YA SALAM</strong>.</p>
        </section>
      </div>
    </main>
  );
}


