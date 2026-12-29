import "./ProductDetailPage.css";
import { useMemo, useState } from "react";
import {
  ArrowLeft, Heart, Home, Utensils, ShoppingCart,
  ClipboardList, Layers3, Pencil,
  Minus, Plus, Check, Soup, Star
} from "lucide-react";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);

const mapVariants = (product) => {
  if (!Array.isArray(product?.varian)) return [];

  return product.varian
    .filter(item => item && typeof item === "object")
    .map(item => {
      const price = Number(item.harga ?? item.price);
      return {
        id: item.id ?? item.label ?? item.nama,
        name: String(item.label ?? item.nama ?? "Porsi"),
        price: Number.isFinite(price) ? Math.max(0, price) : 0
      };
    });
};

export default function ProductDetailPage({
  product,
  onBack,
  onAddToCart,
  cartCount = 0,
  onOpenCart,
  onOpenHistory
}) {
  const currentProduct = product || {
    id: 1,
    name: "Baso Ya Salam",
    category: "Bakso & Mie",
    price: 10000,
    image: null,
    description: "Baso homemade dengan kuah kaldu gurih, daging pilihan, dan tekstur kenyal khas YA SALAM.",
    varian: [
      { id: "kecil", label: "Kecil", harga: 10000 },
      { id: "besar", label: "Besar", harga: 15000 }
    ]
  };

  const options = {
    variants: mapVariants(currentProduct),
    extras: Array.isArray(currentProduct.extras) ? currentProduct.extras : []
  };
  const variantOptions = options.variants;
  const [variant, setVariant] = useState(variantOptions[0]?.name || "");
  const [extras, setExtras] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [favorite, setFavorite] = useState(false);

  const basePrice =
    variantOptions.find(item => item.name === variant)?.price ??
    Number(currentProduct.price || 0);
  const rating = Number(currentProduct.rating || 0);
  const reviewCount = Number(currentProduct.reviewCount || 0);

  const extraPrice = useMemo(
    () => extras.reduce((total, item) => total + item.price, 0),
    [extras]
  );

  const total = (basePrice + extraPrice) * quantity;

  const toggleExtra = (item) => {
    setExtras(current =>
      current.some(extra => extra.name === item.name)
        ? current.filter(extra => extra.name !== item.name)
        : [...current, item]
    );
  };

  const handleAddToCart = () => {
    onAddToCart?.({
      ...currentProduct,
      selectedVariant: variant,
      selectedExtras: extras,
      note,
      quantity,
      unitPrice: basePrice + extraPrice,
      totalPrice: total
    });
  };

  return (
    <div className="ys-detail">
      <header className="ys-detail-header">
        <button className="ys-detail-back" onClick={onBack}>
          <ArrowLeft size={23} />
        </button>

        <div className="ys-detail-brand">
          <Soup size={30} />
          <strong>YA SALAM</strong>
          <span>Angkringan & Prasmanan</span>
        </div>

        <button
          className={`ys-detail-favorite ${favorite ? "liked" : ""}`}
          onClick={() => setFavorite(!favorite)}
        >
          <Heart fill={favorite ? "currentColor" : "none"} size={24} />
        </button>
      </header>

      <nav className="ys-detail-bottom-nav">
        <button onClick={onBack}>
          <Home size={21} />
          <span>Beranda</span>
        </button>
        <button className="active">
          <Utensils size={21} />
          <span>Menu</span>
        </button>
        <button onClick={onOpenCart}>
          <span className="ys-detail-nav-icon">
            <ShoppingCart size={21} />
            {cartCount > 0 && <b>{cartCount}</b>}
          </span>
          <span>Keranjang</span>
        </button>
        <button onClick={onOpenHistory}><ClipboardList size={21} />
          <span>Pesanan</span>
        </button>
      </nav>

      <main className="ys-detail-main">
        <div className="ys-detail-photo">
          {currentProduct.image ? (
            <img src={currentProduct.image} alt={currentProduct.name} />
          ) : (
            <div className="ys-detail-photo-empty">
              <Soup size={84} strokeWidth={1.4} />
            </div>
          )}
          <span className="ys-photo-label">Menu Favorit YA SALAM</span>
        </div>

        <div className="ys-detail-content">
          <section className="ys-detail-information">
            <div className="ys-detail-description">
              <span className="ys-detail-badge">
                <Star size={14} fill="currentColor" /> Menu Favorit
              </span>
              <h1>{currentProduct.name}</h1>
              {Number.isFinite(rating) && rating > 0 && (
                <div className="ys-detail-rating">
                  <Star size={17} fill="currentColor" />
                  <strong>{rating.toFixed(1)}</strong>
                  {Number.isFinite(reviewCount) && reviewCount > 0 && (
                    <span>({reviewCount} Ulasan)</span>
                  )}
                </div>
              )}
              <p>{currentProduct.description}</p>
            </div>

            <div className="ys-detail-start-price">
              <Soup size={31} />
              <span>Mulai dari</span>
              <strong>{formatRupiah(currentProduct.price)}</strong>
            </div>
          </section>

          {variantOptions.length > 0 && (
            <section className="ys-option-section">
              <h2><Soup size={22} /> Pilih Ukuran</h2>
              <div className="ys-variant-grid">
                {variantOptions.map(item => (
                  <button
                    key={item.name}
                    className={`ys-variant-card ${variant === item.name ? "selected" : ""}`}
                    onClick={() => setVariant(item.name)}
                  >
                    <Soup size={31} />
                    <span>
                      <strong>{item.name}</strong>
                      <small>{formatRupiah(item.price)}</small>
                    </span>
                    {variant === item.name && <Check size={19} />}
                  </button>
                ))}
              </div>
            </section>
          )}

          {options.extras.length > 0 && (
            <section className="ys-option-section">
              <h2><Layers3 size={22} /> Tambah Topping <small>(Opsional)</small></h2>
              <div className="ys-extra-grid">
                {options.extras.map(item => {
                  const selected = extras.some(extra => extra.name === item.name);
                  return (
                    <button
                      key={item.name}
                      className={`ys-extra-card ${selected ? "selected" : ""}`}
                      onClick={() => toggleExtra(item)}
                    >
                      <span className="ys-extra-check">
                        {selected && <Check size={15} />}
                      </span>
                      <span className="ys-extra-image">{item.image}</span>
                      <strong>{item.name}</strong>
                      <small>+{formatRupiah(item.price)}</small>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="ys-option-section ys-note-section">
            <h2><Pencil size={21} /> Catatan Pesanan <small>(Opsional)</small></h2>
            <textarea
              value={note}
              onChange={event => setNote(event.target.value)}
              placeholder="Contoh: kuah sedikit pedas, tanpa daun bawang, dll."
              maxLength={250}
            />
          </section>

          <section className="ys-detail-summary">
            <div className="ys-quantity">
              <strong>Jumlah</strong>
              <div>
                <button
                  onClick={() => setQuantity(value => Math.max(1, value - 1))}
                  aria-label="Kurangi jumlah"
                ><Minus size={19} /></button>
                <b>{quantity}</b>
                <button
                  onClick={() => setQuantity(value => value + 1)}
                  aria-label="Tambah jumlah"
                ><Plus size={19} /></button>
              </div>
            </div>

            <div className="ys-total-price">
              <span>Total Harga</span>
              <strong>{formatRupiah(total)}</strong>
            </div>
          </section>
        </div>

        <div className="ys-detail-bottom">
          <button onClick={handleAddToCart}>
            <ShoppingCart size={25} />
            <span>Tambah ke Keranjang</span>
            <ArrowLeft className="ys-add-arrow" size={22} />
          </button>
        </div>
      </main>
    </div>
  );
}




