import "./HomePage.css";
import { useEffect, useMemo, useState } from "react";
import {
  Search, ShoppingBag, Heart, Bell, Menu, SlidersHorizontal,
  Clock, MapPin, Plus, Soup, Coffee, Sandwich, Flame,
  Sparkles, Utensils, X, Home, ClipboardList,
  ArrowRight
} from "lucide-react";
import { getMenuCatalog } from "../../services/menuService";
import { useStoreStatus } from "../../hooks/useStoreStatus";
import { STORE_HOURS_LABEL } from "../../utils/storeHours";

const CATEGORY_ICONS = {
  bowl: Soup,
  grill: Flame,
  rice: Sandwich,
  snack: Sparkles,
  coffee: Coffee,
  pickle: Utensils
};

const resolveCategoryIcon = ikon => CATEGORY_ICONS[ikon] ?? Utensils;

const money = value =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);

export default function HomePage({
  tableNumber,
  cartCount = 0,
  onAddToCart,
  onOpenCart,
  onOpenHistory,
  onOpenProduct
}) {
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("Semua Menu");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Favorit");
  const [mobileMenu, setMobileMenu] = useState(false);
  const isStoreOpen = useStoreStatus();

  useEffect(() => {
    let isActive = true;

    const loadCatalog = async () => {
      try {
        const catalog = await getMenuCatalog();
        if (!isActive) return;

        setMenus(catalog.menus);
        setCategories(
          catalog.categories.map(item => ({
            ...item,
            icon: resolveCategoryIcon(item.ikon)
          }))
        );
      } catch {
        if (!isActive) return;
        setError("Gagal memuat menu. Pastikan server backend sedang berjalan.");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadCatalog();

    return () => {
      isActive = false;
    };
  }, []);

  const filteredMenus = useMemo(() => {
    return menus.filter(item => {
      const matchCategory =
        category === "Semua Menu" || item.category === category;
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase());
      const matchTab =
        activeTab === "Favorit"
          ? item.isFavorit
          : activeTab === "Rekomendasi"
            ? Number(item.stock) > 0
            : true;
      return matchCategory && matchSearch && matchTab;
    });
  }, [menus, category, search, activeTab]);

  return (
    <div className="ys-home">
      <header className="ys-header">
        <div className="ys-header-inner">
          <button
            className="ys-icon-button ys-mobile-menu"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Buka menu"
          >
            <Menu />
          </button>

          <a href="#beranda" className="ys-brand">
            <div className="ys-logo"><Soup size={25} /></div>
            <div>
              <strong>YA SALAM</strong>
              <span>Angkringan & Prasmanan</span>
            </div>
          </a>

          <nav className="ys-navigation">
            <a className="active" href="#beranda">Beranda</a>
            <a href="#menu">Menu</a>
            <button onClick={() => setActiveTab("Favorit")}>Favorit</button>
          </nav>

          <div className="ys-header-actions">
            <button
              className="ys-icon-button"
              onClick={() => setActiveTab("Favorit")}
              aria-label="Favorit"
            ><Heart /></button>
            <button className="ys-icon-button" aria-label="Notifikasi">
              <Bell />
            </button>
            <button
              className="ys-cart-button"
              onClick={onOpenCart}
              aria-label={cartCount > 0 ? `Keranjang, ${cartCount} item` : "Keranjang"}
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && <b>{cartCount}</b>}
            </button>
          </div>
        </div>
      </header>

      {mobileMenu && (
        <div className="ys-mobile-menu-panel">
          <a href="#beranda" onClick={() => setMobileMenu(false)}>Beranda</a>
          <a href="#menu" onClick={() => setMobileMenu(false)}>Menu</a>
          <button onClick={() => {
            setActiveTab("Favorit");
            setMobileMenu(false);
          }}>Menu Favorit</button>
        </div>
      )}

      <main className="ys-content" id="beranda">
        <section className="ys-welcome">
          <div className="ys-welcome-copy">
            <span className="ys-eyebrow">HALO, SAHABAT YA SALAM!</span>
            <h1>Mau makan apa<br />hari ini?</h1>
            <p>Nikmati berbagai pilihan makanan dan minuman favoritmu.</p>
          </div>

          <div className="ys-welcome-image">
            <img
              src="https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700"
              alt="Baso YA SALAM"
            />
          </div>
        </section>

        <div className="ys-store-status">
          <div className={`ys-status-left${isStoreOpen ? "" : " closed"}`}>
            <span className="ys-status-dot" />
            <strong>{isStoreOpen ? "Buka Sekarang" : "Tutup"}</strong>
            <span className="ys-status-divider">|</span>
            <Clock size={16} />
            <span>{STORE_HOURS_LABEL}</span>
          </div>
          <div className="ys-table-info">
            <MapPin size={16} />
            <span>{tableNumber ? `Meja ${tableNumber}` : "Pilih meja / Bawa pulang"}</span>
          </div>
        </div>

        {!isStoreOpen && (
          <div className="ys-closed-notice" role="status">
            Toko sedang tutup
          </div>
        )}

        <section className="ys-menu-section" id="menu">
          <div className="ys-search-row">
            <div className="ys-search">
              <Search size={19} />
              <input
                value={search}
                onChange={event => {
                  const value = event.target.value;
                  setSearch(value);
                  if (value.trim() && activeTab === "Favorit") {
                    setActiveTab("Semua Menu");
                  }
                }}
                placeholder="Cari menu di YA SALAM..."
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Hapus pencarian">
                  <X size={17} />
                </button>
              )}
            </div>
            <button
              className="ys-filter"
              onClick={() => {
                setCategory("Semua Menu");
                setActiveTab("Semua Menu");
                setSearch("");
              }}
              aria-label="Reset filter"
            ><SlidersHorizontal size={19} /></button>
            <button className="ys-order-shortcut" onClick={onOpenCart}>
              <ShoppingBag size={17} />
              <span>Pesanan</span>
              {cartCount > 0 && <b>{cartCount}</b>}
            </button>
          </div>

          <div className="ys-section-heading">
            <h2><Utensils size={19} /> Kategori Menu</h2>
            <button onClick={() => {
              setCategory("Semua Menu");
              setActiveTab("Semua Menu");
            }}>Lihat Semua <ArrowRight size={15} /></button>
          </div>

          <div className="ys-category-list">
            {categories.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  className={category === item.name ? "selected" : ""}
                  onClick={() => {
                    setCategory(item.name);
                    setActiveTab("Semua Menu");
                  }}
                >
                  <span className="ys-category-icon"><Icon size={25} /></span>
                  <strong>{item.name}</strong>
                </button>
              );
            })}
          </div>

          <div className="ys-menu-tabs">
            {[
              { name: "Favorit", icon: Heart },
              { name: "Rekomendasi", icon: Sparkles },
              { name: "Semua Menu", icon: Utensils }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.name}
                  className={activeTab === tab.name ? "selected" : ""}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setCategory("Semua Menu");
                  }}
                >
                  <Icon size={17} />
                  {tab.name}
                </button>
              );
            })}
          </div>

          <div className="ys-product-heading">
            <div>
              <span className="ys-eyebrow">
                {activeTab === "Favorit" ? "MENU PILIHANMU" : "MENU YA SALAM"}
              </span>
              <h2>{activeTab === "Favorit" ? "Menu Favorit" : activeTab}</h2>
            </div>
            <span className="ys-menu-count">
              {loading ? "Memuat menu..." : `${filteredMenus.length} menu tersedia`}
            </span>
          </div>

          {loading ? (
            <div className="ys-empty-menu">
              <Search size={30} />
              <h3>Memuat menu...</h3>
              <p>Sedang mengambil menu dari server.</p>
            </div>
          ) : error ? (
            <div className="ys-empty-menu">
              <Search size={30} />
              <h3>Menu gagal dimuat</h3>
              <p>{error}</p>
            </div>
          ) : filteredMenus.length > 0 ? (
            <div className="ys-product-grid">
              {filteredMenus.map(item => {
                const isOutOfStock =
                  item.available === false ||
                  (item.stock !== null &&
                    item.stock !== undefined &&
                    Number(item.stock) <= 0);

                return (
                  <article
                    className={`ys-product-card${isOutOfStock ? " is-unavailable" : ""}`}
                    key={item.id}
                  >
                    <div
                      className="ys-product-image"
                      onClick={() => onOpenProduct?.(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={event => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onOpenProduct?.(item);
                        }
                      }}
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name} loading="lazy" />
                      ) : (
                        <div className="ys-placeholder">-</div>
                      )}

                      {isOutOfStock && (
                        <span className="ys-stock-badge">STOK HABIS</span>
                      )}

                      {item.isFavorit && (
                        <span className="ys-product-tag">Favorit</span>
                      )}

                      <span
                        className={`ys-favorite ys-favorite-static${item.isFavorit ? " liked" : ""}`}
                        onClick={event => event.stopPropagation()}
                        title={item.isFavorit ? "Menu favorit pilihan toko" : "Bukan menu favorit"}
                        aria-label={item.isFavorit ? "Menu favorit" : "Bukan menu favorit"}
                        role="img"
                      >
                        <Heart
                          size={17}
                          fill={item.isFavorit ? "currentColor" : "none"}
                        />
                      </span>
                    </div>

                    <div
                      className="ys-product-info"
                      onClick={() => onOpenProduct?.(item)}
                    >
                      <span>{item.category}</span>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>

                      <div className="ys-product-bottom">
                        <strong>{money(item.price)}</strong>
                        <button
                          type="button"
                          onClick={event => {
                            event.stopPropagation();
                            if (isStoreOpen && !isOutOfStock) {
                              onAddToCart?.(item);
                            }
                          }}
                          disabled={!isStoreOpen || isOutOfStock}
                          title={
                            !isStoreOpen
                              ? "Toko sedang tutup"
                              : isOutOfStock
                                ? "Stok menu habis"
                                : `Tambah ${item.name}`
                          }
                          aria-label={
                            !isStoreOpen
                              ? "Toko sedang tutup"
                              : isOutOfStock
                                ? `${item.name} stok habis`
                                : `Tambah ${item.name}`
                          }
                        >
                          <Plus size={19} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="ys-empty-menu">
              <Search size={30} />
              <h3>Menu tidak ditemukan</h3>
              <p>Coba kata pencarian atau kategori lainnya.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="ys-footer">
        <strong>YA SALAM</strong>
        <span>Angkringan & Prasmanan</span>
        <p>© 2026 YA SALAM</p>
      </footer>

      <nav className="ys-bottom-nav">
        <a className="active" href="#beranda"><Home size={20} /><span>Beranda</span></a>
        <a href="#menu"><Utensils size={20} /><span>Menu</span></a>
        <button onClick={onOpenCart}>
          <span className="ys-bottom-icon">
            <ShoppingBag size={20} />
            {cartCount > 0 && <b>{cartCount}</b>}
          </span>
          <span>Keranjang</span>
        </button>
        <button onClick={onOpenHistory}><ClipboardList size={20} /><span>Pesanan</span></button>
      </nav>
    </div>
  );
}






