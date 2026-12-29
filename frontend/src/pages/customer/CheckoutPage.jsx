import "./CheckoutPage.css";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ShoppingBag, Store, Utensils, ShoppingBag as Takeaway,
  UserRound, Phone, Pencil, ClipboardList, Wallet, QrCode,
  Banknote, ArrowRight, CheckCircle2
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);

export default function CheckoutPage({
  items = [],
  tableNumber,
  onBack,
  onCreateOrder
}) {
  const [orderType, setOrderType] = useState("dine-in");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState("qris");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const subtotal = useMemo(
    () => items.reduce(
      (sum, item) => sum + Number(item?.price || 0) * Number(item?.quantity || 0),
      0
    ),
    [items]
  );

  const serviceFee = items.length > 0 ? 2000 : 0;
  const total = subtotal + serviceFee;
  const totalItems = items.reduce(
    (sum, item) => sum + Number(item?.quantity || 0),
    0
  );

  const handleSubmit = async () => {
    if (busy || submitted) return;

    if (!name.trim()) {
      setError("Nama pemesan wajib diisi.");
      return;
    }

    if (!phone.trim()) {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      setError("Keranjang kamu masih kosong.");
      return;
    }

    const order = {
      customerName: name.trim(),
      phone: phone.trim(),
      note: note.trim(),
      orderType,
      tableNumber: orderType === "dine-in" ? tableNumber : null,
      payment,
      items,
      subtotal,
      serviceFee,
      total
    };

    setBusy(true);
    setError("");
    try {
      await onCreateOrder?.(order);
      setSubmitted(true);
    } catch (err) {
      setError(err?.message || "Gagal membuat pesanan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ys-checkout-page">
      <header className="ys-checkout-header">
        <button className="ys-checkout-back" onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={22} />
        </button>

        <div className="ys-checkout-brand">
          <Store size={29} />
          <div>
            <strong>YA SALAM</strong>
            <span>ANGKRINGAN & KULINER</span>
          </div>
        </div>

        <div className="ys-checkout-cart-count">
          <ShoppingBag size={23} />
          <b>{totalItems}</b>
        </div>
      </header>

      <main className="ys-checkout-main">
        <section className="ys-checkout-title">
          <div>
            <h1>Checkout</h1>
            <p>Lengkapi data dan pilih metode pembayaran untuk menyelesaikan pesananmu.</p>
          </div>
          <div className="ys-checkout-title-art" aria-hidden="true">
            <Store size={76} />
          </div>
        </section>

        <section className="ys-checkout-section">
          <h2><Utensils size={22} /> Jenis Pesanan</h2>

          <div className="ys-checkout-order-types">
            <button
              type="button"
              className={orderType === "dine-in" ? "selected" : ""}
              onClick={() => setOrderType("dine-in")}
            >
              <Utensils size={30} />
              <span>Makan di Tempat</span>
              {orderType === "dine-in" && <CheckCircle2 className="ys-check-selected" size={20} />}
            </button>

            <button
              type="button"
              className={orderType === "takeaway" ? "selected" : ""}
              onClick={() => setOrderType("takeaway")}
            >
              <Takeaway size={30} />
              <span>Bawa Pulang</span>
              {orderType === "takeaway" && <CheckCircle2 className="ys-check-selected" size={20} />}
            </button>
          </div>

          {orderType === "dine-in" && (
            <div className="ys-checkout-table">
              <Utensils size={30} />
              <div>
                <span>Nomor Meja</span>
                <strong>{tableNumber ? `Meja ${tableNumber}` : "Belum terdeteksi"}</strong>
              </div>
            </div>
          )}

          {orderType === "dine-in" && !tableNumber && (
            <p className="ys-checkout-hint">
              Nomor meja belum terdeteksi. Silakan masuk melalui QR meja.
            </p>
          )}
        </section>

        <section className="ys-checkout-section">
          <h2><UserRound size={22} /> Data Pemesan</h2>

          <label className="ys-checkout-input">
            <UserRound size={20} />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama pemesan"
              autoComplete="name"
            />
          </label>

          <label className="ys-checkout-input">
            <Phone size={20} />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nomor WhatsApp"
              type="tel"
              autoComplete="tel"
            />
          </label>

          <label className="ys-checkout-note-label">
            <span><Pencil size={19} /> Catatan <small>(Opsional)</small></span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: tidak pedas, tanpa bawang, dll."
              rows={2}
            />
          </label>
        </section>

        <section className="ys-checkout-section">
          <h2><ClipboardList size={22} /> Ringkasan Pesanan <span className="ys-checkout-item-count">{totalItems} Item</span></h2>

          <div className="ys-checkout-items">
            {items.map((item) => (
              <div className="ys-checkout-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="ys-checkout-item-info">
                  <strong>{item.name}</strong>
                  <span>{item.variant || "Original"}</span>
                  {item.toppings?.length > 0 && (
                    <small>{item.toppings.join(", ")}</small>
                  )}
                </div>
                <span className="ys-checkout-item-qty">x{item.quantity}</span>
                <strong className="ys-checkout-item-price">
                  {rupiah(item.price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>

          <div className="ys-checkout-cost-row">
            <span>Subtotal</span>
            <strong>{rupiah(subtotal)}</strong>
          </div>
          <div className="ys-checkout-cost-row">
            <span>Biaya Layanan</span>
            <strong>{rupiah(serviceFee)}</strong>
          </div>
          <div className="ys-checkout-grand-total">
            <strong>Total Pembayaran</strong>
            <b>{rupiah(total)}</b>
          </div>
        </section>

        <section className="ys-checkout-section">
          <h2><Wallet size={22} /> Metode Pembayaran</h2>

          <div className="ys-checkout-payments">
            <button
              type="button"
              className={payment === "qris" ? "selected" : ""}
              onClick={() => setPayment("qris")}
            >
              <QrCode size={33} />
              <span><strong>QRIS / DANA</strong><small>Bayar mandiri via DANA atau scan QRIS</small></span>
              <i>{payment === "qris" && <CheckCircle2 size={20} />}</i>
            </button>

            <button
              type="button"
              className={payment === "cash" ? "selected" : ""}
              onClick={() => setPayment("cash")}
            >
              <Banknote size={33} />
              <span><strong>Tunai</strong><small>Bayar di Kasir</small></span>
              <i>{payment === "cash" && <CheckCircle2 size={20} />}</i>
            </button>
          </div>
        </section>

        {error && <p className="ys-checkout-error">{error}</p>}

        {submitted && (
          <div className="ys-checkout-success">
            <CheckCircle2 size={20} />
            Data pesanan berhasil disiapkan. Tahap pembayaran akan dilanjutkan berikutnya.
          </div>
        )}

        <button
          className="ys-checkout-submit"
          onClick={handleSubmit}
          disabled={busy || submitted}
        >
          <ClipboardList size={23} />
          {busy ? "Memproses Pesanan…" : submitted ? "Pesanan Dibuat" : "Buat Pesanan"}
          <ArrowRight size={24} />
        </button>
      </main>
    </div>
  );
}
