import React from "react";
import { ClockAlert, RefreshCw, House, Info } from "lucide-react";
import "./PaymentExpiredPage.css";

export default function PaymentExpiredPage({ onRetry, onBack }) {
  return (
    <main className="ys-payment-expired">
      <section className="ys-expired-card">
        <div className="ys-expired-icon">
          <ClockAlert size={58} strokeWidth={1.6} />
        </div>

        <span className="ys-expired-label">WAKTU PEMBAYARAN HABIS</span>

        <h1>Waktu pembayaran telah berakhir</h1>

        <p className="ys-expired-description">
          Batas waktu pembayaran pesanan kamu sudah habis.
          Silakan lakukan pembayaran kembali untuk melanjutkan pesanan.
        </p>

        <div className="ys-expired-info">
          <Info size={20} />
          <div>
            <strong>Pembayaran kedaluwarsa</strong>
            <span>Transaksi ini tidak dapat dilanjutkan.</span>
          </div>
        </div>

        <div className="ys-expired-actions">
          <button className="ys-expired-primary" onClick={onRetry}>
            <RefreshCw size={18} />
            Buat Pembayaran Baru
          </button>

          <button className="ys-expired-secondary" onClick={onBack}>
            <House size={18} />
            Kembali ke Beranda
          </button>
        </div>

        <div className="ys-expired-footer">
          <span>Perlu bantuan?</span>
          <p>Hubungi kasir YA SALAM jika kamu mengalami kendala.</p>
        </div>
      </section>
    </main>
  );
}
