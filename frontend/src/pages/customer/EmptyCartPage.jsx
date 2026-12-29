import { ArrowLeft, ArrowRight, ShoppingBag, Utensils } from "lucide-react";
import "./EmptyCartPage.css";

export default function EmptyCartPage({ onBack, onBrowseMenu }) {
  return (
    <main className="empty-cart-page">
      <div className="empty-cart-shell">
        <header className="empty-cart-header">
          <button
            className="empty-cart-back"
            onClick={onBack}
            aria-label="Kembali"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="empty-cart-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div />
        </header>

        <section className="empty-cart-content">
          <span className="empty-cart-eyebrow">KERANJANG BELANJA</span>

          <div className="empty-cart-illustration">
            <div className="empty-cart-circle">
              <ShoppingBag size={66} strokeWidth={1.35} />
              <span className="empty-cart-utensil">
                <Utensils size={23} />
              </span>
            </div>
            <span className="empty-cart-dot dot-one" />
            <span className="empty-cart-dot dot-two" />
            <span className="empty-cart-dot dot-three" />
          </div>

          <div className="empty-cart-message">
            <h1>Keranjangmu Masih Kosong</h1>
            <p>
              Sepertinya kamu belum memilih menu apa pun.
              Yuk, temukan makanan dan minuman favoritmu di YA SALAM.
            </p>
          </div>

          <div className="empty-cart-suggestion">
            <div className="empty-cart-suggestion-icon">
              <Utensils size={19} />
            </div>
            <div>
              <strong>Temukan menu favoritmu</strong>
              <span>Pilih menu, sesuaikan pesanan, lalu tambahkan ke keranjang.</span>
            </div>
          </div>

          <button
            className="empty-cart-primary"
            onClick={onBrowseMenu}
          >
            Jelajahi Menu
            <ArrowRight size={18} />
          </button>

          <button
            className="empty-cart-secondary"
            onClick={onBack}
          >
            Kembali
          </button>

          <p className="empty-cart-footer">
            <strong>YA SALAM</strong> · Angkringan & Prasmanan
          </p>
        </section>
      </div>
    </main>
  );
}
