import "./HomePage.css";
import { useMemo, useState } from "react";
import {
  Search, ShoppingBag, Heart, Bell, Menu, SlidersHorizontal,
  Clock, MapPin, Plus, Soup, Coffee, Sandwich, Flame,
  Sparkles, Utensils, X, Home, ClipboardList, UserRound,
  ArrowRight
} from "lucide-react";

const menus = [
  { id: 1, name: "Baso YA SALAM", category: "Kuah & Mie", price: 10000, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700", description: "Baso pilihan dengan kuah gurih khas YA SALAM.", stock: 0, available: false },
  { id: 2, name: "Mie Ayam", category: "Kuah & Mie", price: 10000, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700", description: "Mie lembut dengan topping ayam pilihan." },
  { id: 3, name: "Mie Kocok", category: "Kuah & Mie", price: 12000, image: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=700", description: "Mie dengan kuah hangat yang nikmat." },
  { id: 4, name: "Sate Pilihan", category: "Snack", price: 15000, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=700", description: "Sajian sate dengan bumbu khas." },
  { id: 5, name: "Nasi Uduk", category: "Sarapan & Nasi", price: 10000, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700", description: "Nasi gurih dengan pelengkap pilihan." },
  { id: 6, name: "Es Teh", category: "Minuman", price: 4000, image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700", description: "Teh segar untuk menemani santapan." },

  { id: 7, name: "Baso Urat", category: "Kuah & Mie", price: 13000, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700", description: "Baso urat kenyal dengan kuah gurih." },
  { id: 8, name: "Mie Bakso", category: "Kuah & Mie", price: 14000, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700", description: "Perpaduan mie dan bakso favorit." },
  { id: 9, name: "Nasi Goreng", category: "Sarapan & Nasi", price: 15000, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700", description: "Nasi goreng dengan bumbu spesial." },
  { id: 10, name: "Ayam Goreng", category: "Prasmanan", price: 16000, image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=700", description: "Ayam goreng gurih dan renyah." },
  { id: 11, name: "Telur Balado", category: "Prasmanan", price: 7000, image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=700", description: "Telur dengan sambal balado nikmat." },
  { id: 12, name: "Tempe Goreng", category: "Prasmanan", price: 3000, image: "https://images.unsplash.com/photo-1625938145744-e3805153993c?w=700", description: "Tempe goreng hangat dan renyah." },
  { id: 13, name: "Pangsit Goreng", category: "Snack", price: 10000, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700", description: "Pangsit renyah teman bersantai." },
  { id: 14, name: "Sosis Bakar", category: "Snack", price: 8000, image: "https://images.unsplash.com/photo-1558030006-450675393462?w=700", description: "Sosis bakar dengan saus pilihan." },
  { id: 15, name: "Kentang Goreng", category: "Snack", price: 10000, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700", description: "Kentang goreng renyah dan gurih." },
  { id: 16, name: "Es Jeruk", category: "Minuman", price: 5000, image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=700", description: "Minuman jeruk segar." },
  { id: 17, name: "Kopi Susu", category: "Minuman", price: 8000, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700", description: "Kopi susu dengan rasa creamy." },
  { id: 18, name: "Air Mineral", category: "Minuman", price: 4000, image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=700", description: "Air mineral dingin." }
];

const categories = [
  { name: "Kuah & Mie", icon: Soup },
  { name: "S3 & MBG", icon: Coffee },
  { name: "Sarapan & Nasi", icon: Sandwich },
  { name: "Prasmanan", icon: Flame }
];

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
  const [category, setCategory] = useState("Semua Menu");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([1, 2]);
  const [activeTab, setActiveTab] = useState("Favorit");
  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredMenus = useMemo(() => {
    return menus.filter(item => {
      const matchCategory =
        category === "Semua Menu" || item.category === category;
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase());
      const matchTab =
        activeTab !== "Favorit" || favorites.includes(item.id);
      return matchCategory && matchSearch && matchTab;
    });
  }, [category, search, activeTab, favorites]);

  const toggleFavorite = id => {
    setFavorites(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  };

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
            <button className="ys-cart-button" onClick={onOpenCart}>
              <ShoppingBag size={18} />
              <span>Keranjang</span>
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
            <span className="ys-image-decoration">♡</span>
          </div>
        </section>

        <div className="ys-store-status">
          <div className="ys-status-left">
            <span className="ys-status-dot" />
            <strong>Buka Sekarang</strong>
            <span className="ys-status-divider">|</span>
            <Clock size={16} />
            <span>08.00 – 22.00</span>
          </div>
          <div className="ys-table-info">
            <MapPin size={16} />
            <span>{tableNumber ? `Meja ${tableNumber}` : "Pilih meja / Bawa pulang"}</span>
          </div>
        </div>

        <section className="ys-menu-section" id="menu">
          <div className="ys-search-row">
            <div className="ys-search">
              <Search size={19} />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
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
            <span className="ys-menu-count">{filteredMenus.length} menu tersedia</span>
          </div>

          {filteredMenus.length > 0 ? (
            <div className="ys-product-grid">
              {filteredMenus.map((item, index) => (
                <article className={`ys-product-card ${item.available === false || Number(item.stock) === 0 ? "is-unavailable" : ""}`} key={item.id} onClick={() => onOpenProduct?.(item)}>
                  <div
                    className="ys-product-image"
                    onClick={() => onOpenProduct?.(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={event => { if (event.key === "Enter") onOpenProduct?.(item); }}
                  >
                    <img src={item.image} alt={item.name} loading="lazy" />
                    {(item.available === false || Number(item.stock) === 0) && <span className="ys-stock-badge">STOK HABIS</span>}
                    {index === 0 && <span className="ys-product-tag">Favorit</span>}
                  </div>
                  <div className="ys-product-info" onClick={() => onOpenProduct?.(item)}>
                    <span>{item.category}</span>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <div className="ys-product-bottom">
                      <strong>{money(item.price)}</strong>
                      <button
                        onClick={event => { event.stopPropagation(); if (item.available !== false && Number(item.stock) !== 0) onAddToCart?.(item); }}
                        disabled={item.available === false || Number(item.stock) === 0}
                        aria-label={`Tambah ${item.name}`}
                      ><Plus size={19} /></button>
                    </div>
                  </div>
                </article>
              ))}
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






