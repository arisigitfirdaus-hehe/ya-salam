import "./QrisPaymentPage.css";
import { useEffect, useState } from "react";
import {
  ArrowLeft, Store, Wallet, QrCode, Clock3, ArrowRight,
  ShieldCheck, Copy, Check, CheckCircle2, AlertCircle
} from "lucide-react";
import OrderQrCode from "../../components/common/OrderQrCode";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value || 0);

const DANA_ACCOUNT = {
  name: "YA SALAM",
  number: "0812-3456-7890",
  raw: "081234567890"
};

export default function QrisPaymentPage({ order, onBack, onPay }) {
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [remaining, setRemaining] = useState(15 * 60);

  const orderCode = order?.orderCode || "-";
  const total = order?.total || 0;
  const paymentStatus = order?.paymentStatus || "pending";
  const isPaid = paymentStatus === "paid";
  const isFailed = paymentStatus === "failed";
  const statusText = isPaid
    ? "Pembayaran Berhasil"
    : isFailed
      ? "Pembayaran Ditolak"
      : "Menunggu Pembayaran";
  const timeLabel = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  const qrPayload = [
    "YA SALAM - MODE UJI QRIS",
    `Kode: ${orderCode}`,
    `Total: Rp ${Number(total || 0).toLocaleString("id-ID")}`,
    `DANA: ${DANA_ACCOUNT.raw}`
  ].join("\n");

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const copyDanaNumber = async () => {
    try {
      await navigator.clipboard.writeText(DANA_ACCOUNT.raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="ys-qris-page">
      <header className="ys-qris-header">
        <button onClick={onBack} aria-label="Kembali">
          <ArrowLeft size={21} />
        </button>

        <div className="ys-qris-brand">
          <Store size={27} />
          <div>
            <strong>YA SALAM</strong>
            <span>ANGKRINGAN &amp; KULINER</span>
          </div>
        </div>

        <div className="ys-qris-header-space" />
      </header>

      <main className="ys-qris-content">
        <div className="ys-qris-illustration">
          <div className="ys-qris-illustration-icon">
            <QrCode size={36} />
          </div>
          <Wallet size={40} />
        </div>

        <h1>Pembayaran QRIS</h1>
        <p className="ys-qris-subtitle">
          Bayar mandiri lewat DANA atau pindai QRIS di bawah ini.
        </p>

        <section className="ys-qris-order-card">
          <div className="ys-qris-order-code">
            <span>Kode Pesanan</span>
            <strong>{orderCode}</strong>
          </div>
          <div className="ys-qris-total">
            <span>Total Pembayaran</span>
            <strong>{rupiah(total)}</strong>
          </div>
        </section>

        <section className="ys-qris-warning">
          <div className="ys-qris-warning-title">
            <Wallet size={21} />
            <strong>Bayar dari aplikasi DANA kamu</strong>
          </div>
          <p>
            Pindai QR di bawah atau kirim saldo DANA ke nomor{" "}
            <b>{DANA_ACCOUNT.number}</b> a.n. <b>{DANA_ACCOUNT.name}</b>.
            Masukkan nominal persis sesuai total pembayaran.
          </p>
        </section>

        <section className="ys-qris-code-card">
          <div className="ys-qris-logo">
            <span className="ys-qris-logo-qris">QRIS</span>
            <span className="ys-qris-logo-sep">·</span>
            <span className="ys-qris-logo-dana">DANA</span>
          </div>

          <div className="ys-qris-qr-frame">
            <OrderQrCode value={qrPayload} className="ys-qris-svg" />
          </div>

          <div className="ys-qris-dana-row">
            <div>
              <span>Nomor DANA</span>
              <strong>{DANA_ACCOUNT.number}</strong>
              <small>a.n. {DANA_ACCOUNT.name}</small>
            </div>
            <button
              type="button"
              className="ys-qris-copy"
              onClick={copyDanaNumber}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>

          <p className="ys-qris-demo-note">
            Mode uji: QR valid dan bisa dipindai (berisi kode pesanan, total,
            dan nomor DANA dummy), bukan QR pembayaran DANA asli. Tombol "Saya
            Sudah Bayar" mensimulasikan konfirmasi pembayaran otomatis.
          </p>
        </section>

        <section className="ys-qris-instructions">
          <h2>Cara Pembayaran:</h2>
          <ol>
            <li>Buka aplikasi DANA atau e-wallet yang mendukung QRIS.</li>
            <li>Pindai QR di atas atau kirim ke nomor DANA {DANA_ACCOUNT.number}.</li>
            <li>Masukkan nominal sesuai total pembayaran.</li>
            <li>Setelah membayar, tekan "Saya Sudah Bayar" agar pesanan dikirim ke kasir.</li>
          </ol>
        </section>

        <div className="ys-qris-timer">
          <Clock3 size={20} />
          <div>
            <span>Batas waktu pembayaran</span>
            <strong>{timeLabel}</strong>
          </div>
        </div>

        <div className="ys-qris-status">
          {isPaid
            ? <CheckCircle2 size={21} />
            : isFailed
              ? <AlertCircle size={21} />
              : <Clock3 size={21} />}
          <div>
            <span>Status Pembayaran</span>
            <strong>{statusText}</strong>
          </div>
        </div>

        {error && (
          <div className="ys-qris-error" role="alert">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        <button
          className="ys-qris-check-button"
          disabled={paying || isPaid}
          onClick={async () => {
            setPaying(true);
            setError("");
            try {
              await onPay?.();
            } catch (paymentError) {
              setError(paymentError?.message || "Gagal memproses pembayaran.");
            } finally {
              setPaying(false);
            }
          }}
        >
          {isPaid
            ? "Pembayaran Berhasil"
            : paying
              ? "Memproses Pembayaran..."
              : "Saya Sudah Bayar"}
          <ArrowRight size={21} />
        </button>

        <div className="ys-qris-security">
          <ShieldCheck size={16} />
          Status pembayaran akan diverifikasi oleh kasir YA SALAM.
        </div>
      </main>
    </div>
  );
}
