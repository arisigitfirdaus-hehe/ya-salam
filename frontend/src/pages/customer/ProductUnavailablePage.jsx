import {
  ArrowLeft, ArrowRight, CheckCircle2,
  Clock3, ShoppingBag, Store, Utensils
} from "lucide-react";
import "./ProductUnavailablePage.css";

export default function ProductUnavailablePage({
  product,
  onBack,
  onBrowseMenu
}) {
  return (
    <main className="unavailable-page">
      <div className="unavailable-shell">
        <header className="unavailable-header">
          <button
            className="unavailable-back"
            onClick={onBack}
            aria-label="Kembali"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="unavailable-brand">
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>

          <div />
        </header>

        <section className="unavailable-content">
          <span className="unavailable-eyebrow">INFORMASI MENU</span>

          <div className="unavailable-visual">
            <div className="unavailable-image">
              {product?.image ? (
                <img src={product.image} alt={product.name || "Produk"} />
              ) : (
                <Utensils size={48} />
              )}
              <span className="unavailable-overlay">
                <ShoppingBag size={24} />
              </span>
            </div>
            <span className="unavailable-status">STOK HABIS</span>
          </div>

          <div className="unavailable-message">
            <h1>Menu Sedang Tidak Tersedia</h1>
            <p>
              Mohon maaf, menu yang kamu pilih saat ini belum dapat dipesan.
              Silakan pilih menu lainnya yang tersedia.
            </p>
          </div>

          {product && (
            <section className="unavailable-product-card">
              <div className="unavailable-product-icon">
                <Utensils size={18} />
              </div>
              <div className="unavailable-product-info">
                <span>MENU YANG DIPILIH</span>
                <strong>{product.name || "Menu pilihan"}</strong>
                {product.price != null && (
                  <small>
                    Rp {Number(product.price).toLocaleString("id-ID")}
                  </small>
                )}
              </div>
              <span className="unavailable-product-badge">Habis</span>
            </section>
          )}

          <div className="unavailable-notice">
            <Clock3 size={18} />
            <div>
              <strong>Informasi ketersediaan menu</strong>
              <p>
                Stok menu dapat berubah sesuai ketersediaan bahan dan
                operasional YA SALAM.
              </p>
            </div>
          </div>

          <button
            className="unavailable-primary"
            onClick={onBrowseMenu}
          >
            Lihat Menu Lainnya
            <ArrowRight size={18} />
          </button>

          <button
            className="unavailable-secondary"
            onClick={onBack}
          >
            Kembali
          </button>

          <p className="unavailable-footer">
            <Store size={13} />
            Terima kasih atas pengertiannya.
          </p>
        </section>
      </div>
    </main>
  );
}
