import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3,
  ClipboardList, CreditCard, MapPin, ShoppingBag,
  UserRound, Wallet, Store
} from "lucide-react";
import "./OrderConfirmationPage.css";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

export default function OrderConfirmationPage({
  order,
  onBack,
  onHome,
  onTrackOrder
}) {
  if (!order) {
    return (
      <main className="confirmation-page">
        <section className="confirmation-empty">
          <ShoppingBag size={42} />
          <h2>Data pesanan tidak ditemukan</h2>
          <p>Silakan kembali ke halaman utama untuk melanjutkan.</p>
          <button onClick={onHome}>Kembali ke Beranda</button>
        </section>
      </main>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const paymentLabel = isPaid
    ? "Lunas"
    : "Menunggu Pembayaran";

  const paymentMethod =
    order.payment === "qris" ? "QRIS" : "Tunai / CASH";

  const orderType =
    order.orderType === "dine-in" || order.orderType === "dinein"
      ? "Makan di Tempat"
      : "Dibawa Pulang";

  return (
    <main className="confirmation-page">
      <div className="confirmation-shell">
        <header className="confirmation-header">
          <button
            className="confirmation-back"
            onClick={onBack}
            aria-label="Kembali"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="confirmation-brand">
            <div className="confirmation-brand-name">
              YA SALAM
            </div>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div className="confirmation-header-space" />
        </header>

        <section className="confirmation-content">
          <div className="confirmation-success-icon">
            <Check size={39} strokeWidth={3} />
          </div>

          <div className="confirmation-heading">
            <span className="confirmation-eyebrow">
              KONFIRMASI PESANAN
            </span>
            <h1>Pesanan Berhasil Dibuat!</h1>
            <p>
              Terima kasih telah memesan di YA SALAM.
              Pesananmu sudah kami terima dan sedang diproses.
            </p>
          </div>

          <section className="confirmation-code-card">
            <span>KODE PESANAN</span>
            <strong>{order.orderCode || "Menunggu kode pesanan"}</strong>
            <small>Simpan kode ini untuk melihat pesananmu.</small>
          </section>

          <section className="confirmation-detail-card">
            <div className="confirmation-section-title">
              <div className="confirmation-title-icon">
                <ClipboardList size={18} />
              </div>
              <div>
                <h2>Ringkasan Pesanan</h2>
                <p>Periksa kembali informasi pesananmu.</p>
              </div>
            </div>

            <div className="confirmation-info-list">
              <div className="confirmation-info-row">
                <span><UserRound size={16} /> Nama Pelanggan</span>
                <strong>{order.customerName || "-"}</strong>
              </div>

              <div className="confirmation-info-row">
                <span><Store size={16} /> Jenis Pesanan</span>
                <strong>{orderType}</strong>
              </div>

              {(order.orderType === "dine-in" ||
                order.orderType === "dinein") && (
                <div className="confirmation-info-row">
                  <span><MapPin size={16} /> Nomor Meja</span>
                  <strong>{order.tableNumber ? `Meja ${order.tableNumber}` : "-"}</strong>
                </div>
              )}

              <div className="confirmation-info-row">
                <span><CreditCard size={16} /> Metode Pembayaran</span>
                <strong>{paymentMethod}</strong>
              </div>

              <div className="confirmation-info-row">
                <span><Clock3 size={16} /> Status Pembayaran</span>
                <strong className={isPaid ? "confirmation-paid" : "confirmation-pending"}>
                  <span className="confirmation-status-dot" />
                  {paymentLabel}
                </strong>
              </div>
            </div>

            <div className="confirmation-total">
              <div>
                <span>Total Pembayaran</span>
                <small>Termasuk biaya layanan</small>
              </div>
              <strong>{formatRupiah(order.total)}</strong>
            </div>
          </section>

          {!isPaid && (
            <div className="confirmation-notice">
              <Wallet size={19} />
              <div>
                <strong>Pembayaran belum dikonfirmasi</strong>
                <p>
                  {order.payment === "cash"
                    ? "Silakan lakukan pembayaran kepada kasir. Status akan diperbarui setelah pembayaran dikonfirmasi."
                    : "Silakan selesaikan pembayaran QRIS. Status akan diperbarui setelah pembayaran terverifikasi."}
                </p>
              </div>
            </div>
          )}

          {isPaid && (
            <div className="confirmation-paid-notice">
              <CheckCircle2 size={19} />
              <div>
                <strong>Pembayaran berhasil dikonfirmasi</strong>
                <p>Pembayaranmu telah diterima. Pesanan dapat dilanjutkan ke proses berikutnya.</p>
              </div>
            </div>
          )}

          <div className="confirmation-actions">
            <button
              className="confirmation-primary-button"
              onClick={onTrackOrder}
            >
              Lacak Pesanan
              <ArrowRight size={18} />
            </button>

            <button
              className="confirmation-secondary-button"
              onClick={onBack}
            >
              Lihat Status Pembayaran
            </button>

            <button
              className="confirmation-secondary-button"
              onClick={onHome}
            >
              Kembali ke Beranda
            </button>
          </div>

          <p className="confirmation-footer-note">
            Terima kasih telah memilih <strong>YA SALAM</strong>.
            Selamat menikmati!
          </p>
        </section>
      </div>
    </main>
  );
}

