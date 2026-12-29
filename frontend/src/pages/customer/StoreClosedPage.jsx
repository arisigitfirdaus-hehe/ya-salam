import {
  ArrowLeft, ArrowRight, Clock3, Store,
  CalendarDays, MapPin, Utensils
} from "lucide-react";
import "./StoreClosedPage.css";

export default function StoreClosedPage({
  onBack,
  onBrowseMenu,
  openingTime = "08.00"
}) {
  return (
    <main className="store-closed-page">
      <div className="store-closed-shell">
        <header className="store-closed-header">
          <button
            className="store-closed-back"
            onClick={onBack}
            aria-label="Kembali"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="store-closed-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div />
        </header>

        <section className="store-closed-content">
          <span className="store-closed-eyebrow">INFORMASI OPERASIONAL</span>

          <div className="store-closed-visual">
            <div className="store-closed-illustration">
              <div className="store-closed-icon">
                <Store size={54} strokeWidth={1.4} />
              </div>
              <span className="store-closed-clock">
                <Clock3 size={23} />
              </span>
              <span className="store-closed-decoration decoration-one" />
              <span className="store-closed-decoration decoration-two" />
            </div>
          </div>

          <div className="store-closed-heading">
            <span className="store-closed-status">
              <span />
              SEDANG TUTUP
            </span>
            <h1>YA SALAM Sedang Tutup</h1>
            <p>
              Terima kasih atas minatmu untuk memesan.
              Saat ini layanan pemesanan sedang tidak beroperasi.
              Kami akan menyambutmu kembali saat jam operasional dimulai.
            </p>
          </div>

          <section className="store-closed-hours">
            <div className="store-closed-hours-title">
              <div className="store-closed-small-icon">
                <CalendarDays size={19} />
              </div>
              <div>
                <strong>Jam Operasional</strong>
                <span>Jadwal layanan YA SALAM</span>
              </div>
            </div>

            <div className="store-closed-hours-row">
              <span>Setiap hari</span>
              <strong>08.00 – 22.00 WIB</strong>
            </div>

            <div className="store-closed-opening">
              <div className="store-closed-opening-icon">
                <Clock3 size={18} />
              </div>
              <div>
                <span>Jadwal buka berikutnya</span>
                <strong>Pukul {openingTime} WIB</strong>
              </div>
            </div>
          </section>

          <div className="store-closed-note">
            <MapPin size={18} />
            <p>
              Kamu tetap bisa melihat pilihan menu YA SALAM.
              Pesanan baru dapat dilakukan kembali saat toko beroperasi.
            </p>
          </div>

          <button
            className="store-closed-primary"
            onClick={onBrowseMenu}
          >
            Lihat Menu
            <ArrowRight size={18} />
          </button>

          <button
            className="store-closed-secondary"
            onClick={onBack}
          >
            Kembali
          </button>

          <div className="store-closed-footer">
            <Utensils size={14} />
            <span>Terima kasih telah memilih YA SALAM.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
