import "./QrisPaymentPage.css";
import { useState } from "react";
import {
  ArrowLeft, Store, CookingPot, QrCode,
  Clock3, ArrowRight, ShieldCheck
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value || 0);

export default function QrisPaymentPage({ order, onBack, onCheckStatus }) {
  const [checked, setChecked] = useState(false);

  const orderCode = order?.orderCode || "YS-000256";
  const total = order?.total || 0;

  return (
    <div className="ys-qris-page">
      <header className="ys-qris-header">
        <button onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={21} />
        </button>

        <div className="ys-qris-brand">
          <Store size={27} />
          <div>
            <strong>YA SALAM</strong>
            <span>ANGKRINGAN & KULINER</span>
          </div>
        </div>

        <div className="ys-qris-header-space" />
      </header>

      <main className="ys-qris-content">
        <div className="ys-qris-illustration">
          <CookingPot size={67} strokeWidth={1.5} />
        </div>

        <h1>Pembayaran QRIS</h1>
        <p className="ys-qris-subtitle">
          Selesaikan pembayaran untuk memproses pesananmu.
        </p>

        <section className="ys-qris-order-card">
          <div className="ys-qris-order-code">
            <span>Kode Pesanan</span>
            <strong>{orderCode}</strong>
          </div>
          <div className="ys-qris-total">
            <span>Total Pembayaran</span>
            <strong>{rupiah(total)}</strong>
          </div>
        </section>

        <section className="ys-qris-code-card">
          <div className="ys-qris-logo">
            <QrCode size={24} />
            <strong>QRIS</strong>
          </div>

          <div className="ys-qris-placeholder">
            <QrCode size={145} strokeWidth={1.5} />
            <span>QRIS</span>
          </div>

          <p className="ys-qris-demo-note">
            QRIS pembayaran asli akan ditampilkan setelah terhubung dengan backend.
          </p>
        </section>

        <section className="ys-qris-instructions">
          <h2>Cara Pembayaran:</h2>
          <ol>
            <li>Buka aplikasi pembayaran yang mendukung QRIS.</li>
            <li>Pilih menu QRIS atau Scan QR.</li>
            <li>Scan kode QR pembayaran.</li>
            <li>Periksa nominal dan selesaikan pembayaran.</li>
          </ol>
        </section>

        <div className="ys-qris-timer">
          <Clock3 size={20} />
          <div>
            <span>Batas waktu pembayaran</span>
            <strong>15:00</strong>
          </div>
        </div>

        {checked && (
          <div className="ys-qris-pending">
            <Clock3 size={19} />
            Pembayaran masih menunggu konfirmasi dari sistem.
          </div>
        )}

        <button
          className="ys-qris-check-button"
          onClick={() => { setChecked(true); onCheckStatus?.(); }}
        >
          Cek Status Pembayaran
          <ArrowRight size={21} />
        </button>

        <div className="ys-qris-security">
          <ShieldCheck size={16} />
          Status pembayaran akan diverifikasi oleh sistem YA SALAM.
        </div>
      </main>
    </div>
  );
}

