import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2,
  Clock3, CreditCard, MapPin, Package, Receipt,
  ShoppingBag, Store, UserRound
} from "lucide-react";
import "./OrderDetailPage.css";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
};

const getOrderStatus = (order) => {
  const status = order.orderStatus || "preparing";

  if (status === "completed") return "Selesai";
  if (status === "ready") return "Siap Diambil / Disajikan";
  if (status === "cancelled") return "Dibatalkan";
  if (order.paymentStatus === "failed") return "Pembayaran Gagal";
  if (order.paymentStatus !== "paid") return "Menunggu Pembayaran";

  return "Sedang Disiapkan";
};

export default function OrderDetailPage({
  order,
  onBack,
  onTrackOrder
}) {
  if (!order) {
    return (
      <main className="order-detail-page">
        <section className="order-detail-empty">
          <Package size={42} />
          <h2>Detail pesanan tidak ditemukan</h2>
          <p>Silakan kembali ke halaman riwayat pesanan.</p>
          <button onClick={onBack}>Kembali ke Riwayat</button>
        </section>
      </main>
    );
  }

  const isDineIn =
    order.orderType === "dine-in" ||
    order.orderType === "dinein";

  const paymentLabel =
    order.payment === "qris" ? "QRIS" : "Tunai / CASH";

  const isPaid = order.paymentStatus === "paid";
  const orderStatus = getOrderStatus(order);

  const items = order.items || [];
  const subtotal = Number(
    order.subtotal ??
    items.reduce((sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0), 0
    )
  );

  const serviceFee = Number(order.serviceFee || 0);
  const discount = Number(order.discount || 0);
  const total = Number(order.total ?? subtotal + serviceFee - discount);

  return (
    <main className="order-detail-page">
      <div className="order-detail-shell">
        <header className="order-detail-header">
          <button
            className="order-detail-back"
            onClick={onBack}
            aria-label="Kembali ke riwayat"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="order-detail-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div />
        </header>

        <section className="order-detail-content">
          <div className="order-detail-heading">
            <span className="order-detail-eyebrow">TRANSACTION INFORMATION</span>
            <h1>Detail Pesanan</h1>
            <p>Informasi lengkap transaksi dan rincian pesananmu.</p>
          </div>

          <section className="order-detail-code">
            <div>
              <span>KODE PESANAN</span>
              <strong>{order.orderCode || "-"}</strong>
            </div>
            <div className="order-detail-code-icon">
              <Receipt size={22} />
            </div>
          </section>

          <section className="order-detail-info-card">
            <div className="order-detail-card-heading">
              <div className="order-detail-heading-icon">
                <ClipboardIcon />
              </div>
              <div>
                <h2>Informasi Transaksi</h2>
                <p>Data pemesanan pelanggan</p>
              </div>
            </div>

            <div className="order-detail-info-list">
              <div className="order-detail-info-row">
                <span><CalendarDays size={15} /> Tanggal & Waktu</span>
                <strong>{formatDate(order.createdAt)}</strong>
              </div>

              <div className="order-detail-info-row">
                <span><UserRound size={15} /> Nama Pelanggan</span>
                <strong>{order.customerName || "-"}</strong>
              </div>

              <div className="order-detail-info-row">
                <span><Store size={15} /> Jenis Pesanan</span>
                <strong>{isDineIn ? "Makan di Tempat" : "Dibawa Pulang"}</strong>
              </div>

              {isDineIn && (
                <div className="order-detail-info-row">
                  <span><MapPin size={15} /> Nomor Meja</span>
                  <strong>Meja {order.tableNumber || "-"}</strong>
                </div>
              )}

              <div className="order-detail-info-row">
                <span><Package size={15} /> Status Pesanan</span>
                <strong className="order-detail-order-status">{orderStatus}</strong>
              </div>

              <div className="order-detail-info-row">
                <span><CreditCard size={15} /> Metode Pembayaran</span>
                <strong>{paymentLabel}</strong>
              </div>

              <div className="order-detail-info-row">
                <span><CheckCircle2 size={15} /> Status Pembayaran</span>
                <strong className={isPaid ? "order-detail-paid" : "order-detail-pending"}>
                  {isPaid ? "Lunas" : "Menunggu Pembayaran"}
                </strong>
              </div>
            </div>
          </section>

          <section className="order-detail-items-card">
            <div className="order-detail-card-heading">
              <div className="order-detail-heading-icon">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h2>Rincian Pesanan</h2>
                <p>{items.length} jenis produk dalam transaksi</p>
              </div>
            </div>

            <div className="order-detail-items-list">
              {items.length > 0 ? items.map((item, index) => {
                const quantity = Number(item.quantity || 0);
                const price = Number(item.price || 0);
                const extras = item.toppings || item.selectedExtras || [];

                return (
                  <div className="order-detail-product" key={item.id || index}>
                    <div className="order-detail-product-image">
                      {(typeof item.image === "string" ? item.image : item.image?.src || item.image?.url || item.image?.default || item.imageUrl || item.photo || item.thumbnail) ? (
                        <img
                          src={typeof item.image === "string" ? item.image : item.image?.src || item.image?.url || item.image?.default || item.imageUrl || item.photo || item.thumbnail}
                          alt={item.name || "Foto produk"}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <ShoppingBag size={21} />
                      )}
                    </div>

                    <div className="order-detail-product-info">
                      <strong>{item.name || "Produk"}</strong>
                      <span>{item.variant || "Original"}</span>

                      {extras.length > 0 && (
                        <small>
                          Tambahan: {extras.map(extra =>
                            typeof extra === "string" ? extra : extra.name
                          ).join(", ")}
                        </small>
                      )}

                      {item.note && (
                        <small>Catatan: {item.note}</small>
                      )}

                      <small>{formatRupiah(price)} × {quantity}</small>
                    </div>

                    <strong className="order-detail-product-total">
                      {formatRupiah(price * quantity)}
                    </strong>
                  </div>
                );
              }) : (
                <p className="order-detail-no-items">Rincian produk tidak tersedia.</p>
              )}
            </div>

            <div className="order-detail-calculation">
              <div>
                <span>Subtotal</span>
                <strong>{formatRupiah(subtotal)}</strong>
              </div>

              {serviceFee > 0 && (
                <div>
                  <span>Biaya Layanan</span>
                  <strong>{formatRupiah(serviceFee)}</strong>
                </div>
              )}

              {discount > 0 && (
                <div>
                  <span>Diskon</span>
                  <strong className="order-detail-discount">- {formatRupiah(discount)}</strong>
                </div>
              )}

              <div className="order-detail-grand-total">
                <span>Total Pembayaran</span>
                <strong>{formatRupiah(total)}</strong>
              </div>
            </div>
          </section>

          <div className="order-detail-payment-note">
            <CheckCircle2 size={18} />
            <div>
              <strong>{isPaid ? "Pembayaran telah dikonfirmasi" : "Menunggu konfirmasi pembayaran"}</strong>
              <p>
                {isPaid
                  ? "Transaksi ini telah tercatat sebagai pembayaran lunas."
                  : "Status pembayaran akan mengikuti hasil verifikasi sistem."}
              </p>
            </div>
          </div>

          <div className="order-detail-actions">
            <button
              className="order-detail-primary"
              onClick={onTrackOrder}
            >
              Lacak Pesanan
              <ArrowRight size={17} />
            </button>

            <button
              className="order-detail-secondary"
              onClick={onBack}
            >
              Kembali ke Riwayat Pesanan
            </button>
          </div>

          <p className="order-detail-footer">
            Terima kasih telah memilih <strong>YA SALAM</strong>.
          </p>
        </section>
      </div>
    </main>
  );
}

function ClipboardIcon() {
  return <Receipt size={18} />;
}

