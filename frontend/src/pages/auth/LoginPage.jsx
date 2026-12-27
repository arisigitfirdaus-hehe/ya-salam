import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ReceiptText,
  Settings,
  User,
} from "lucide-react";
import "./LoginPage.css";
import YaSalamMark from "../../components/brand/YaSalamMark";
import { FoodCartArt, WaveContours } from "./LoginArt";
import { loginStaff } from "../../services/authService";
import { saveAuth, STAFF_ROLES } from "../../utils/auth";

const ROLE_BADGES = [
  { label: "Kasir", icon: ReceiptText },
  { label: "Dapur", icon: ChefHat },
  { label: "Admin", icon: Settings },
];

export default function LoginPage({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Login Staf — YA SALAM";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setInfo("");
    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier || !password) {
      setError("Username/email dan kata sandi wajib diisi.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const result = await loginStaff({
        login: trimmedIdentifier,
        password,
        remember,
      });

      const token = result?.token;
      const user = result?.user;
      const role = String(result?.role || user?.role || "").toLowerCase();

      if (!token || !user || !STAFF_ROLES.includes(role)) {
        setError("Respons server tidak valid. Silakan coba lagi.");
        return;
      }

      const authData = {
        token,
        role,
        user: { ...user, role },
        expires_at: result?.expires_at ?? null,
      };

      saveAuth(authData, remember);
      onLoginSuccess?.(authData);
    } catch (err) {
      const response = err?.response;

      if (!response) {
        setError(
          "Tidak dapat terhubung ke server. Pastikan backend Laravel berjalan di http://localhost:8000."
        );
      } else if (response.status === 422) {
        const fieldErrors = response.data?.errors;
        const firstError = fieldErrors
          ? Object.values(fieldErrors).flat().find(Boolean)
          : null;
        setError(firstError || "Data login belum lengkap atau tidak valid.");
      } else if (response.status === 429) {
        setError("Terlalu banyak percobaan login. Silakan coba lagi nanti.");
      } else {
        setError(
          response.data?.message || "Username/email atau kata sandi salah."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = () => {
    setError("");
    setInfo(
      "Untuk mengatur ulang kata sandi, silakan hubungi Admin YA SALAM."
    );
  };

  const handleChangeIdentifier = (event) => {
    setIdentifier(event.target.value);
    if (error) setError("");
    if (info) setInfo("");
  };

  const handleChangePassword = (event) => {
    setPassword(event.target.value);
    if (error) setError("");
    if (info) setInfo("");
  };

  return (
    <div className="ys-login">
      <section className="ys-login-brand-panel">
        <div className="ys-login-decor" aria-hidden="true">
          <WaveContours className="ys-login-waves ys-login-waves-top" />
          <WaveContours className="ys-login-waves ys-login-waves-bottom" />
          <span className="ys-login-square" />
          <FoodCartArt className="ys-login-cart" />
        </div>

        <header className="ys-login-brand-head">
          <YaSalamMark size={46} className="ys-login-brand-mark" />
          <div className="ys-login-brand-text">
            <strong>YA SALAM</strong>
            <span>Angkringan &amp; Prasmanan</span>
          </div>
        </header>

        <div className="ys-login-brand-copy">
          <h1>
            Portal Staf &amp;
            <br />
            Operasional
          </h1>
          <p>
            Akses terpadu untuk Kasir, Dapur, dan Admin guna mengelola pesanan
            secara cepat dan rapi.
          </p>
          <div className="ys-login-role-badges">
            {ROLE_BADGES.map((badge) => {
              const Icon = badge.icon;
              return (
                <span className="ys-login-role-badge" key={badge.label}>
                  <Icon size={15} strokeWidth={2.1} aria-hidden="true" />
                  {badge.label}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ys-login-form-panel">
        <div className="ys-login-card">
          <div className="ys-login-card-logo">
            <YaSalamMark size={27} className="ys-login-card-mark" />
            <span>YA SALAM</span>
          </div>

          <h2 className="ys-login-card-title">Masuk ke Akun Staf</h2>
          <p className="ys-login-subtitle">
            Silakan masukkan email atau username dan kata sandi Anda.
          </p>

          <form className="ys-login-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="ys-login-alert ys-login-alert-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {info && !error && (
              <div className="ys-login-alert ys-login-alert-info" role="status">
                <span>{info}</span>
              </div>
            )}

            <div className="ys-login-field">
              <label htmlFor="ys-login-identifier">Username / Email</label>
              <div className="ys-login-input-wrap">
                <User
                  size={17}
                  strokeWidth={1.9}
                  className="ys-login-input-icon"
                  aria-hidden="true"
                />
                <input
                  id="ys-login-identifier"
                  name="login"
                  type="text"
                  value={identifier}
                  onChange={handleChangeIdentifier}
                  placeholder="Masukkan username atau email..."
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck="false"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="ys-login-field">
              <label htmlFor="ys-login-password">Kata Sandi</label>
              <div className="ys-login-input-wrap ys-login-password-wrap">
                <LockKeyhole
                  size={17}
                  strokeWidth={1.9}
                  className="ys-login-input-icon"
                  aria-hidden="true"
                />
                <input
                  id="ys-login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handleChangePassword}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="ys-login-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Eye size={18} strokeWidth={1.8} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="ys-login-meta">
              <label className="ys-login-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  disabled={submitting}
                />
                <span>Ingat saya</span>
              </label>
              <button
                type="button"
                className="ys-login-forgot"
                onClick={handleForgot}
              >
                Lupa kata sandi?
              </button>
            </div>

            <button
              type="submit"
              className="ys-login-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="ys-login-spinner"
                    aria-hidden="true"
                  />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk
                  <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="ys-login-note">
            Khusus petugas resmi YA SALAM. Pelanggan dapat memesan langsung
            melalui menu utama.
          </p>

          <a className="ys-login-back" href="#beranda">
            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
            Kembali ke Beranda Pelanggan
          </a>
        </div>
      </section>
    </div>
  );
}
