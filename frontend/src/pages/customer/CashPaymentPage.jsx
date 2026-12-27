import "./CashPaymentPage.css";
import { useState } from "react";
import {
  ArrowLeft, Store, CookingPot, Wallet, Clock3,
  QrCode, ClipboardList, ArrowRight, AlertCircle,
  CheckCircle2
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value || 0);

export default function CashPaymentPage({ order, onBack, onViewOrder }) {
  const [showInfo, setShowInfo] = useState(false);

  const orderCode = order?.orderCode || "YS-000256";
  const total = order?.total || 0;

  return (
    <div className="ys-cash-page">
      <header className="ys-cash-header">
        <button onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={21} />
        </button>

        <div className="ys-cash-brand">
          <Store size={27} />
          <div>
            <strong>YA SALAM</strong>
            <span>ANGKRINGAN & KULINER</span>
          </div>
        </div>

        <div />
      </header>

      <main className="ys-cash-content">
        <div className="ys-cash-illustration">
          <div className="ys-cash-illustration-icon">
            <Wallet size={43} />
          </div>
          <Store size={40} />
        </div>

        <h1>Pembayaran Tunai</h1>
        <p className="ys-cash-subtitle">
          Selesaikan pembayaran langsung di kasir YA SALAM.
        </p>

        <section className="ys-cash-order-card">
          <div className="ys-cash-order-code">
            <span>Kode Pesanan</span>
            <strong>{orderCode}</strong>
          </div>
          <div className="ys-cash-total">
            <span>Total Pembayaran</span>
            <strong>{rupiah(total)}</strong>
          </div>
        </section>

        <section className="ys-cash-warning">
          <div className="ys-cash-warning-title">
            <AlertCircle size={21} />
            <strong>Silakan lakukan pembayaran</strong>
          </div>
          <p>
            Bayar secara langsung kepada kasir YA SALAM.
            Pesanan akan diproses setelah pembayaran dikonfirmasi oleh kasir.
          </p>
        </section>

        <section className="ys-cash-order-code-display">
          <div className="ys-cash-qr-placeholder">
            <QrCode size={105} strokeWidth={1.5} />
          </div>
          <strong>Tunjukkan kode pesanan ini ke kasir</strong>
          <span>{orderCode}</span>
          <p>
            Kasir akan menggunakan kode pesanan untuk menemukan transaksi kamu.
          </p>
        </section>

        <div className="ys-cash-status">
          <Clock3 size={21} />
          <div>
            <span>Status Pembayaran</span>
            <strong>Menunggu Pembayaran</strong>
          </div>
        </div>

        {showInfo && (
          <div className="ys-cash-info">
            <CheckCircle2 size={19} />
            Silakan tunjukkan kode pesanan kepada kasir. Pesanan belum masuk ke dapur sampai pembayaran dikonfirmasi.
          </div>
        )}

        <button
          className="ys-cash-order-button"
          onClick={() => {
            setShowInfo(true);
            onViewOrder?.();
          }}
        >
          <ClipboardList size={22} />
          Lihat Pesanan Saya
          <ArrowRight size={21} />
        </button>

        <div className="ys-cash-footer">
          <Store size={16} />
          Pembayaran dilakukan langsung di kasir YA SALAM.
        </div>
      </main>
    </div>
  );
}

