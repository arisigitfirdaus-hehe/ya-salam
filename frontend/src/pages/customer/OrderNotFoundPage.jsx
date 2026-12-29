import React from "react";
import { SearchX, House, Search } from "lucide-react";
import "./OrderNotFoundPage.css";

export default function OrderNotFoundPage({ onBack, onRetry }) {
  return (
    <main className="ys-not-found">
      <section className="ys-not-found-card">
        <div className="ys-not-found-illustration">
          <div className="ys-search-circle">
            <SearchX size={58} strokeWidth={1.5} />
          </div>
          <span className="ys-search-dot dot-one"></span>
          <span className="ys-search-dot dot-two"></span>
          <span className="ys-search-dot dot-three"></span>
        </div>

        <span className="ys-not-found-label">PESANAN TIDAK DITEMUKAN</span>
        <h1>Oops, pesanan belum ditemukan</h1>

        <p className="ys-not-found-description">
          Kami belum menemukan pesanan dengan kode yang kamu masukkan.
          Coba periksa kembali kode pesanan atau lakukan pencarian ulang.
        </p>

        <div className="ys-not-found-info">
          <Search size={19} />
          <span>Pastikan kode pesanan yang dimasukkan sudah benar.</span>
        </div>

        <div className="ys-not-found-actions">
          <button className="ys-not-found-primary" onClick={onRetry}>
            <Search size={18} />
            Cari Pesanan Lagi
          </button>

          <button className="ys-not-found-secondary" onClick={onBack}>
            <House size={18} />
            Kembali ke Beranda
          </button>
        </div>

        <div className="ys-not-found-footer">
          <span>Butuh bantuan?</span>
          <p>Silakan hubungi kasir YA SALAM untuk bantuan pesanan.</p>
        </div>
      </section>
    </main>
  );
}
