import React from "react";
import { CheckCircle2, House, ReceiptText, Star } from "lucide-react";
import "./OrderCompletedPage.css";

export default function OrderCompletedPage({
  tableNumber,
  orderCode = "YS-20261227-001",
  onViewOrder,
  onBack,
}) {
  return (
    <main className="ys-completed-page">
      <section className="ys-completed-card">
        <div className="ys-completed-icon">
          <CheckCircle2 size={65} strokeWidth={1.6} />
        </div>

        <span className="ys-completed-badge">PESANAN SELESAI</span>

        <h1>Terima kasih sudah memesan!</h1>

        <p className="ys-completed-description">
          Pesananmu telah selesai dan berhasil diantarkan ke meja.
          Semoga kamu menikmati hidangan dari YA SALAM.
        </p>

        <div className="ys-completed-table">
          <span>Pesanan diantarkan ke</span>
          <strong>Meja {tableNumber || "-"}</strong>
        </div>

        <div className="ys-completed-details">
          <div>
            <span>Kode Pesanan</span>
            <strong>{orderCode}</strong>
          </div>
          <div>
            <span>Status</span>
            <strong className="ys-completed-status">
              <CheckCircle2 size={15} /> Selesai
            </strong>
          </div>
        </div>

        <div className="ys-completed-thanks">
          <Star size={21} />
          <p>
            Terima kasih telah menjadi bagian dari YA SALAM.
            Kami tunggu kunjunganmu berikutnya!
          </p>
        </div>

        <div className="ys-completed-actions">
          <button className="ys-completed-primary" onClick={onViewOrder}>
            <ReceiptText size={18} />
            Lihat Detail Pesanan
          </button>
          <button className="ys-completed-secondary" onClick={onBack}>
            <House size={18} />
            Kembali ke Beranda
          </button>
        </div>

        <p className="ys-completed-footer">YA SALAM · Angkringan & Prasmanan</p>
      </section>
    </main>
  );
}
