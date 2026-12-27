import "./CartPage.css";
import { useMemo } from "react";
import {
  ArrowLeft, ShoppingBag, Trash2, Plus, Minus,
  ShoppingCart, Wallet, ConciergeBell,
  ArrowRight, Store, Info
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);

export default function CartPage({
  items = [],
  onBack,
  onCheckout,
  onChangeQuantity,
  onRemoveItem
}) {
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const serviceFee = items.length > 0 ? 2000 : 0;
  const discount = 0;
  const total = subtotal + serviceFee;

  const handleCheckout = () => {
    onCheckout?.({ items, subtotal, serviceFee, discount, total });
  };

  return (
    <div className="ys-cart-page">
      <header className="ys-cart-header">
        <button className="ys-cart-back" onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={22} />
        </button>

        <div className="ys-cart-brand">
          <div className="ys-cart-brand-icon">
            <Store size={25} />
          </div>
          <div>
            <strong>YA SALAM</strong>
            <span>Angkringan & Prasmanan</span>
          </div>
        </div>

        <div className="ys-cart-header-icon">
          <ShoppingBag size={23} />
          <b>{totalItems}</b>
        </div>
      </header>

      <main className="ys-cart-main">
        <section className="ys-cart-hero">
          <div>
            <span className="ys-cart-eyebrow">PESANAN KAMU</span>
            <h1>Keranjang Saya</h1>
            <p>Periksa kembali menu pilihanmu sebelum melanjutkan pembayaran.</p>
          </div>
          <div className="ys-cart-hero-decoration" aria-hidden="true">
            <ShoppingBag size={58} />
          </div>
        </section>

        {items.length === 0 ? (
          <section className="ys-cart-empty">
            <div className="ys-cart-empty-icon">
              <ShoppingBag size={48} />
            </div>
            <h2>Keranjang masih kosong</h2>
            <p>Yuk, pilih menu favoritmu dari YA SALAM.</p>
            <button onClick={onBack}>
              Jelajahi Menu <ArrowRight size={18} />
            </button>
          </section>
        ) : (
          <div className="ys-cart-layout">
            <section className="ys-cart-left">
              <div className="ys-cart-section-heading">
                <div>
                  <h2>Menu Pilihan</h2>
                  <p>{items.length} jenis menu dalam keranjang</p>
                </div>
                <span>{totalItems} item</span>
              </div>

              <div className="ys-cart-items">
                {items.map((item) => {
                  const toppings = item.toppings || [];

                  return (
                    <article className="ys-cart-item" key={item.id}>
                      <div className="ys-cart-item-image">
                        <img src={item.image} alt={item.name} />
                      </div>

                      <div className="ys-cart-item-info">
                        <h3>{item.name}</h3>
                        <span className="ys-cart-variant">
                          <Store size={14} />
                          {item.variant || "Original"}
                        </span>

                        {toppings.length > 0 && (
                          <div className="ys-cart-toppings">
                            {toppings.map((topping, index) => (
                              <span key={`${topping}-${index}`}>
                                + {topping}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.note && (
                          <p className="ys-cart-note">
                            Catatan: {item.note}
                          </p>
                        )}

                        <strong className="ys-cart-item-price">
                          {rupiah(item.price)}
                        </strong>
                      </div>

                      <div className="ys-cart-item-actions">
                        <button
                          className="ys-cart-delete"
                          onClick={() => onRemoveItem?.(item.id)}
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 size={18} />
                        </button>

                        <div className="ys-cart-quantity">
                          <button
                            onClick={() => onChangeQuantity?.(item.id, -1)}
                            aria-label="Kurangi jumlah"
                          >
                            <Minus size={15} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => onChangeQuantity?.(item.id, 1)}
                            aria-label="Tambah jumlah"
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        <strong className="ys-cart-line-total">
                          {rupiah(item.price * item.quantity)}
                        </strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className="ys-cart-right">
              <section className="ys-cart-summary">
                <h2>Ringkasan Pesanan</h2>

                <div className="ys-cart-summary-row">
                  <span>Subtotal ({totalItems} item)</span>
                  <strong>{rupiah(subtotal)}</strong>
                </div>

                <div className="ys-cart-summary-row">
                  <span>
                    Biaya Layanan
                    <Info size={14} />
                  </span>
                  <strong>{rupiah(serviceFee)}</strong>
                </div>

                <div className="ys-cart-summary-total">
                  <div>
                    <span>Total Pembayaran</span>
                    <strong>{rupiah(total)}</strong>
                  </div>
                  <Wallet size={27} />
                </div>

                <button
                  className="ys-cart-checkout"
                  onClick={handleCheckout}
                >
                  <ShoppingCart size={20} />
                  Lanjut ke Checkout
                  <ArrowRight size={20} />
                </button>

                <p className="ys-cart-secure">
                  <ShoppingBag size={15} />
                  Pesananmu siap untuk diproses.
                </p>
              </section>

              <div className="ys-cart-help">
                <ConciergeBell size={20} />
                <p>
                  Pastikan menu dan jumlah pesanan sudah sesuai sebelum checkout.
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
