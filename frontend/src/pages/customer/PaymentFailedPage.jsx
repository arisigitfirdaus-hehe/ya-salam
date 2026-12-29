import React from "react";
import { XCircle, RefreshCw, ReceiptText, House, Headset } from "lucide-react";
import "./PaymentFailedPage.css";

export default function PaymentFailedPage({
  onRetry,
  onBack,
  onContact,
}) {
  return (
    <main className="ys-payment-failed">
      <section className="ys-failed-card">
        <div className="ys-failed-icon">
          <XCircle size={58} strokeWidth={1.6} />
        </div>

        <span className="ys-failed-label">PEMBAYARAN GAGAL</span>

        <h1>Oops, pembayaran belum berhasil</h1>

        <p className="ys-failed-description">
          Maaf, transaksi pembayaran kamu belum dapat diproses.
          Jangan khawatir, kamu bisa mencoba kembali pembayaran.
        </p>

        <div className="ys-failed-notice">
          <ReceiptText size={21} />
          <div>
            <strong>Status Pembayaran</strong>
            <span>Belum berhasil diproses</span>
          </div>
        </div>

        <div className="ys-failed-actions">
          <button className="ys-failed-primary" onClick={onRetry}>
            <RefreshCw size={18} />
            Coba Bayar Lagi
          </button>

          <button className="ys-failed-secondary" onClick={onBack}>
            <House size={18} />
            Kembali ke Beranda
          </button>
        </div>

        <div className="ys-failed-help">
          <Headset size={19} />
          <div>
            <strong>Masih mengalami kendala?</strong>
            <p>Hubungi kasir YA SALAM untuk mendapatkan bantuan.</p>
            <button onClick={onContact}>Butuh Bantuan?</button>
          </div>
        </div>
      </section>
    </main>
  );
}
