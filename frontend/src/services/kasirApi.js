import { getStoredAuth } from "../utils/auth.js";

export const USE_DUMMY = false;
const BASE = (import.meta.env?.VITE_API_URL || "http://localhost:8000/api").replace(/\/$/, "");
const STORAGE_BASE = (import.meta.env?.VITE_STORAGE_URL || "http://localhost:8000/storage").replace(/\/$/, "");

// Gunakan pembaca sesi Login: yasalam_staff_auth di localStorage/sessionStorage.
function getToken() {
  return getStoredAuth()?.token || null;
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();
  const isForm = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method,
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { "Content-Type": "application/json" }),
    },
    body: body && (isForm ? body : JSON.stringify(body)),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = Object.values(data.errors || {}).flat()[0] || data.message;
    throw new Error(message || `Server menolak permintaan (${res.status}). Coba lagi.`);
  }
  return res.status === 204 ? null : res.json();
}

const call = (path, opt) => (USE_DUMMY ? Promise.resolve(null) : request(path, opt));

const asArray = (d) => Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
const asObject = (d) => d && typeof d === "object" && !Array.isArray(d) ? d : {};

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

function resolveMenuImage(foto) {
  if (!foto) return null;
  if (/^(https?:)?\/\//i.test(foto) || String(foto).startsWith("data:")) {
    return foto;
  }
  return `${STORAGE_BASE}/${String(foto).replace(/^\/+/, "")}`;
}

// Normalisasi satu menu dari struktur backend: { data: [kategori { menus: [...] } ] }
export function normalizeMenuItem(menu, kategori) {
  if (!menu || typeof menu !== "object") {
    return null;
  }

  const rawVarian = Array.isArray(menu.varian) ? menu.varian : [];
  const varian = rawVarian
    .filter((v) => v && typeof v === "object")
    .map((v) => ({ ...v, harga: toNumber(v.harga) }));
  const hargaList = varian.map((v) => v.harga);
  const fallbackPrice = toNumber(menu.harga ?? menu.price);
  const price = hargaList.length > 0 ? Math.min(...hargaList) : fallbackPrice;
  const stock = Math.max(0, Math.round(toNumber(menu.stok ?? menu.stock)));
  const category = kategori?.nama ?? menu.category ?? "";

  return {
    id: menu.id,
    name: menu.nama ?? menu.name ?? "",
    category,
    categoryId: kategori?.id ?? menu.kategori_id ?? menu.categoryId ?? null,
    price: toNumber(price),
    priceMin: toNumber(price),
    priceMax: hargaList.length > 0 ? Math.max(...hargaList) : toNumber(price),
    image: resolveMenuImage(menu.foto ?? menu.image),
    description: menu.deskripsi ?? menu.description ?? "",
    stock,
    satuan: menu.satuan ?? "",
    isAktif: Boolean(menu.is_aktif ?? menu.isAktif),
    isFavorit: Boolean(menu.is_favorit ?? menu.isFavorit),
    varian,
    icon: menu.icon || "🍽️",
  };
}

// Ekstrak array menu datar dari respons { data: [kategori, ...] } (tiap kategori punya .menus).
export function flattenMenus(responseData) {
  const kategoriList = Array.isArray(responseData?.data)
    ? responseData.data
    : Array.isArray(responseData)
      ? responseData
      : [];

  const menus = [];
  kategoriList.forEach((kategori) => {
    if (!kategori || typeof kategori !== "object") {
      return;
    }
    const menuList = Array.isArray(kategori.menus) ? kategori.menus : [];
    menuList.forEach((menu) => {
      const mapped = normalizeMenuItem(menu, kategori);
      if (mapped) {
        menus.push(mapped);
      }
    });
  });
  return menus;
}

export function normalizeMenuList(data) {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];
  if (list.some((item) => item && Array.isArray(item.menus))) {
    return flattenMenus({ data: list });
  }
  return list
    .map((item) => normalizeMenuItem(item, item?.kategori))
    .filter(Boolean);
}

export const api = {
  getStats: () => call("/kasir/stats").then(asObject),          // {pending, today, cash, qris}
  getOrders: () => call("/kasir/orders").then(asArray),        // [{code, name, type, method, total, status, proof}]
  getOrder: (code) => call(`/kasir/orders/${encodeURIComponent(code)}`).then((res) => asObject(res?.data ?? res)),
  getMenu: () => call("/menus").then(flattenMenus),            // [{id, name, category, price, stock, image, icon, ...}]
  getTransactions: () => call("/kasir/transactions").then(asArray), // [{id, at, total, method, proof}]
  updateOrder: (code, payload) => call(`/kasir/orders/${encodeURIComponent(code)}`, { method: "PATCH", body: payload }).then((res) => asObject(res?.data ?? res)),
  // status: "lunas" | "ditolak"
  setStatus: (code, status) => call(`/kasir/orders/${encodeURIComponent(code)}/status`, { method: "PATCH", body: { status } }),
  setStock: (id, stock) => call(`/menu/${id}/stock`, { method: "PATCH", body: { stock } }),
  // Laravel: $request->file('proof'), json_decode($request->items)
  createTransaction: ({ items, method, paid, proof }) => {
    const f = new FormData();
    f.append("items", JSON.stringify(items.map(({ id, qty, note }) => ({ menu_id: id, qty, note }))));
    f.append("method", method);
    f.append("paid", paid);
    if (proof) f.append("proof", proof, "bukti-qris.jpg");
    return call("/kasir/transactions", { method: "POST", body: f });
  },
};

const m = (id, name, cat, price, icon, stock) => ({ id, name, category: cat, price, icon, stock, image: "" });
export const dummyMenu = [
  m(1, "Nasi Kucing Teri", "Nasi & Lauk", 4000, "🍚", 40),
  m(2, "Nasi Bakar Ayam", "Nasi & Lauk", 8000, "🍙", 25),
  m(3, "Sate Usus", "Nasi & Lauk", 3000, "🍢", 60),
  m(4, "Ayam Goreng", "Nasi & Lauk", 12000, "🍗", 18),
  m(5, "Paket Prasmanan", "Prasmanan", 18000, "🍱", 30),
  m(6, "Sayur Lodeh", "Prasmanan", 6000, "🥘", 20),
  m(7, "Es Teh Manis", "Minuman", 4000, "🧋", 80),
  m(8, "Wedang Jahe", "Minuman", 6000, "🍵", 35),
  m(9, "Kopi Hitam", "Minuman", 5000, "☕", 50),
  m(10, "Tempe Mendoan", "Cemilan", 2500, "🍘", 45),
  m(11, "Pisang Goreng", "Cemilan", 3000, "🍌", 0),
];

const o = (n, name, type, method, total, status) => ({ code: `YS-000${n}`, name, type, method, total, status });
const DINE = "Makan di Tempat", TAKE = "Bawa Pulang";
export const dummyOrders = [
  o(256, "Sabila Bunga", DINE, "QRIS", 50000, "verifikasi"),
  o(255, "Budi Santoso", TAKE, "Tunai", 35000, "bayar"),
  o(254, "Andi Wijaya", DINE, "QRIS", 72000, "lunas"),
  o(253, "Rina Amalia", TAKE, "QRIS", 18000, "verifikasi"),
  o(252, "Hendra Saputra", DINE, "Tunai", 45000, "lunas"),
  ...["Dewi", "Fajar", "Gita", "Yusuf", "Intan", "Joko", "Kartika", "Lukman", "Maya", "Nanda"]
    .map((name, i) => o(251 - i, name, i % 2 ? TAKE : DINE, "QRIS", 20000 + i * 3000, "verifikasi")),
];

const ago = (days, hours) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString();
export const dummyTrx = [
  [0, 0.2, 72000, "QRIS"], [0, 0.5, 45000, "Tunai"], [0, 1, 28000, "Tunai"],
  [1, 2, 63000, "QRIS"], [8, 1, 120000, "Tunai"], [45, 3, 54000, "QRIS"],
].map(([d, h, total, method], i) => ({ id: i + 1, at: ago(d, h), total, method, proof: null }));
