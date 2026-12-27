import React from "react";
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock3,
  MapPin,
  Utensils,
} from "lucide-react";
import "./OrderOnTheWayPage.css";

export default function OrderOnTheWayPage({
  tableNumber,
  orderCode = "YS-20261227-001",
  onViewOrder,
  onBack,
}) {
  return (
    <main className="ys-delivery-page">
      <section className="ys-delivery-card">
        <div className="ys-delivery-hero">
          <div className="ys-delivery-icon">
            <Bike size={55} strokeWidth={1.5} />
          </div>

          <span className="ys-delivery-badge">
            PESANAN SEDANG DIANTARKAN
          </span>

          <h1>Pesananmu menuju meja!</h1>

          <p>
            Pesanan sudah selesai disiapkan dan sekarang sedang
            diantarkan oleh pelayan YA SALAM.
          </p>
        </div>

        <div className="ys-delivery-table">
          <div className="ys-delivery-table-icon">
            <Utensils size={22} />
          </div>
          <div>
            <span>Pesanan akan diantar ke</span>
            <strong>
              Meja {tableNumber || "-"}
            </strong>
          </div>
          <MapPin size={20} className="ys-delivery-pin" />
        </div>

        <div className="ys-delivery-progress">
          <h2>Status Pesanan</h2>

          <div className="ys-delivery-step completed">
            <div className="ys-delivery-step-icon">
              <CheckCircle2 size={19} />
            </div>
            <div className="ys-delivery-step-content">
              <strong>Pesanan diterima</strong>
              <span>Pesanan berhasil masuk ke sistem.</span>
            </div>
          </div>

          <div className="ys-delivery-line completed-line"></div>

          <div className="ys-delivery-step completed">
            <div className="ys-delivery-step-icon">
              <ChefHat size={19} />
            </div>
            <div className="ys-delivery-step-content">
              <strong>Pesanan selesai disiapkan</strong>
              <span>Dapur telah menyelesaikan pesananmu.</span>
            </div>
          </div>

          <div className="ys-delivery-line active-line"></div>

          <div className="ys-delivery-step active">
            <div className="ys-delivery-step-icon">
              <Bike size={19} />
            </div>
            <div className="ys-delivery-step-content">
              <strong>Pesanan sedang diantarkan</strong>
              <span>Pelayan sedang menuju meja kamu.</span>
              <small>
                <Clock3 size={13} />
                Dalam proses pengantaran
              </small>
            </div>
          </div>

          <div className="ys-delivery-line"></div>

          <div className="ys-delivery-step pending">
            <div className="ys-delivery-step-icon">
              <Utensils size={19} />
            </div>
            <div className="ys-delivery-step-content">
              <strong>Pesanan diterima pelanggan</strong>
              <span>Menunggu pesanan sampai di meja.</span>
            </div>
          </div>
        </div>

        <div className="ys-delivery-reminder">
          <Utensils size={20} />
          <p>
            Silakan tetap berada di meja. Pelayan kami akan
            segera mengantarkan pesananmu.
          </p>
        </div>

        <div className="ys-delivery-code">
          <span>KODE PESANAN</span>
          <strong>{orderCode}</strong>
        </div>

        <div className="ys-delivery-actions">
          <button
            className="ys-delivery-primary"
            onClick={onViewOrder}
          >
            Lihat Detail Pesanan
          </button>

          <button
            className="ys-delivery-secondary"
            onClick={onBack}
          >
            Kembali ke Beranda
          </button>
        </div>

        <p className="ys-delivery-footer">
          Terima kasih telah memesan di YA SALAM.
        </p>
      </section>
    </main>
  );
}
