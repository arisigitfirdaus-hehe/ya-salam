import "./PaymentStatusPage.css";
import {
  ArrowLeft, CheckCircle2, Clock3, XCircle,
  Store, ClipboardList, Wallet, QrCode, Banknote,
  ShoppingBag, ArrowRight, ShieldCheck
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value || 0);

export default function PaymentStatusPage({
  order,
  onBack,
  onContinue
}) {
  const status = order?.paymentStatus || "pending";

  const statusContent = {
    pending: {
      title: "Menunggu Pembayaran",
      description: order?.payment === "cash"
        ? "Silakan selesaikan pembayaran di kasir agar pesanan dapat diproses."
        : "Kami sedang menunggu konfirmasi pembayaran QRIS kamu.",
      icon: Clock3,
      className: "pending",
      label: "Belum Dibayar"
    },
    paid: {
      title: "Pembayaran Berhasil!",
      description: "Pembayaran kamu sudah terverifikasi. Pesanan siap dilanjutkan ke proses berikutnya.",
      icon: CheckCircle2,
      className: "paid",
      label: "Pembayaran Berhasil"
    },
    failed: {
      title: "Pembayaran Gagal",
      description: "Pembayaran belum berhasil diverifikasi. Silakan periksa kembali atau hubungi kasir.",
      icon: XCircle,
      className: "failed",
      label: "Pembayaran Gagal"
    }
  };

  const current = statusContent[status] || statusContent.pending;
  const StatusIcon = current.icon;
  const paymentLabel = order?.payment === "cash" ? "Tunai (CASH)" : "QRIS";
  const orderCode = order?.orderCode || "Belum tersedia";

  return (
    <div className="ys-payment-status-page">
      <header className="ys-status-header">
        <button onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={21} />
        </button>

        <div className="ys-status-brand">
          <Store size={27} />
          <div>
            <strong>YA SALAM</strong>
            <span>ANGKRINGAN & KULINER</span>
          </div>
        </div>

        <div className="ys-status-header-space" />
      </header>

      <main className="ys-status-main">
        <section className={`ys-status-hero ${current.className}`}>
          <div className="ys-status-icon">
            <StatusIcon size={48} strokeWidth={1.8} />
          </div>

          <span className="ys-status-eyebrow">STATUS TRANSAKSI</span>
          <h1>{current.title}</h1>
          <p>{current.description}</p>

          <div className="ys-status-pill">
            <span />
            {current.label}
          </div>
        </section>

        <section className="ys-status-order-card">
          <div className="ys-status-card-heading">
            <div>
              <span>INFORMASI PESANAN</span>
              <h2>Detail Transaksi</h2>
            </div>
            <ClipboardList size={25} />
          </div>

          <div className="ys-status-code">
            <span>Kode Pesanan</span>
            <strong>{orderCode}</strong>
          </div>

          <div className="ys-status-divider" />

          <div className="ys-status-detail-row">
            <span>Nama Pemesan</span>
            <strong>{order?.customerName || "-"}</strong>
          </div>

          <div className="ys-status-detail-row">
            <span>Jenis Pesanan</span>
            <strong>
              {order?.orderType === "takeaway" ? "Bawa Pulang" : "Makan di Tempat"}
            </strong>
          </div>

          {order?.orderType !== "takeaway" && (
            <div className="ys-status-detail-row">
              <span>Nomor Meja</span>
              <strong>{order?.tableNumber ? `Meja ${order.tableNumber}` : "-"}</strong>
            </div>
          )}

          <div className="ys-status-detail-row">
            <span>Metode Pembayaran</span>
            <strong className="ys-status-method">
              {order?.payment === "cash"
                ? <Banknote size={17} />
                : <QrCode size={17} />}
              {paymentLabel}
            </strong>
          </div>

          <div className="ys-status-detail-row">
            <span>Jumlah Menu</span>
            <strong>{(order?.items || []).reduce((sum, item) => sum + item.quantity, 0)} item</strong>
          </div>

          <div className="ys-status-divider" />

          <div className="ys-status-total-row">
            <span>Total Pembayaran</span>
            <strong>{rupiah(order?.total)}</strong>
          </div>
        </section>

        <section className="ys-status-progress-card">
          <h2>Informasi Selanjutnya</h2>

          <div className={`ys-status-step ${status === "paid" ? "completed" : "active"}`}>
            <div className="ys-status-step-icon">
              {status === "paid" ? <CheckCircle2 size={19} /> : <Clock3 size={19} />}
            </div>
            <div>
              <strong>
                {order?.payment === "cash" ? "Pembayaran di Kasir" : "Verifikasi Pembayaran"}
              </strong>
              <p>
                {status === "paid"
                  ? "Pembayaran sudah dikonfirmasi."
                  : order?.payment === "cash"
                    ? "Tunjukkan kode pesanan kepada kasir dan lakukan pembayaran."
                    : "Menunggu konfirmasi dari penyedia pembayaran."}
              </p>
            </div>
          </div>

          <div className={`ys-status-step ${status === "paid" ? "active" : "waiting"}`}>
            <div className="ys-status-step-icon">
              <CookingPotIcon />
            </div>
            <div>
              <strong>Pesanan Diproses</strong>
              <p>
                {status === "paid"
                  ? "Pesanan dapat diteruskan ke bagian dapur."
                  : "Pesanan akan diproses setelah pembayaran berhasil."}
              </p>
            </div>
          </div>
        </section>

        {status === "pending" && (
          <div className="ys-status-notice">
            <ShieldCheck size={20} />
            <p>
              Status pembayaran akan diperbarui setelah sistem menerima konfirmasi yang valid.
              Jangan melakukan pembayaran berulang sebelum memeriksa status transaksi.
            </p>
          </div>
        )}

        {(status === "paid" || status === "pending") && (
          <button className="ys-status-primary" onClick={onContinue}>
            Preview Konfirmasi Pesanan
            <ArrowRight size={20} />
          </button>
        )}

        {status === "failed" && (
          <button className="ys-status-primary" onClick={onBack}>
            Kembali ke Pembayaran
            <ArrowRight size={20} />
          </button>
        )}

        <button className="ys-status-secondary" onClick={onBack}>
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="ys-status-footer">
          <ShoppingBag size={16} />
          Terima kasih telah memesan di YA SALAM.
        </div>
      </main>
    </div>
  );
}

function CookingPotIcon() {
  return <Store size={19} />;
}

