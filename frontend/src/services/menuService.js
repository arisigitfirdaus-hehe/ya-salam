import api, { STORAGE_BASE_URL } from "./api.js";

export const DEFAULT_MENU_IMAGE =
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700";

const CATEGORY_FALLBACK_IMAGES = {
  "Bakso & Mie":
    "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700",
  "Sate, Sop & Soto":
    "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=700",
  "Nasi & Lauk":
    "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700",
  Jajanan:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700",
  Minuman:
    "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700",
  "Petis & Asinan":
    "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700",
};

export function getFallbackMenuImage(categoryName) {
  return CATEGORY_FALLBACK_IMAGES[categoryName] ?? DEFAULT_MENU_IMAGE;
}

export function resolveMenuImage(foto, categoryName) {
  if (foto) {
    if (/^(https?:)?\/\//i.test(foto) || foto.startsWith("data:")) {
      return foto;
    }

    return `${STORAGE_BASE_URL}/${String(foto).replace(/^\/+/, "")}`;
  }

  return getFallbackMenuImage(categoryName);
}

function normalizeHarga(value) {
  const harga = Number(value);
  return Number.isFinite(harga) ? harga : 0;
}

function mapVarian(varian) {
  if (!Array.isArray(varian)) {
    return [];
  }

  return varian.map((item) => ({
    id: item.id,
    label: item.label,
    harga: normalizeHarga(item.harga),
  }));
}

function mapMenu(menu, kategori) {
  const varian = mapVarian(menu.varian);
  const hargaList = varian.map((item) => item.harga);
  const price = hargaList.length > 0 ? Math.min(...hargaList) : 0;

  return {
    id: menu.id,
    name: menu.nama ?? "",
    category: kategori.nama ?? "",
    categoryId: kategori.id,
    price,
    priceMin: price,
    priceMax: hargaList.length > 0 ? Math.max(...hargaList) : price,
    image: resolveMenuImage(menu.foto, kategori.nama ?? ""),
    description: menu.deskripsi ?? "",
    stok: Number(menu.stok ?? 0),
    satuan: menu.satuan ?? "",
    isAktif: Boolean(menu.is_aktif),
    isFavorit: Boolean(menu.is_favorit),
    varian,
  };
}

export function mapMenuCatalogResponse(responseData) {
  const kategoriList = Array.isArray(responseData?.data)
    ? responseData.data
    : Array.isArray(responseData)
      ? responseData
      : [];

  const categories = [];
  const menus = [];

  kategoriList.forEach((kategori) => {
    categories.push({
      id: kategori.id,
      name: kategori.nama ?? "",
      ikon: kategori.ikon ?? null,
    });

    const menuList = Array.isArray(kategori.menus) ? kategori.menus : [];

    menuList.forEach((menu) => {
      menus.push(mapMenu(menu, kategori));
    });
  });

  return { categories, menus };
}

export async function getMenuCatalog() {
  const response = await api.get("/menus");
  return mapMenuCatalogResponse(response.data);
}

export async function getMenus() {
  const { menus } = await getMenuCatalog();
  return menus;
}

export async function getCategories() {
  const { categories } = await getMenuCatalog();
  return categories;
}

export default {
  getMenuCatalog,
  getMenus,
  getCategories,
  mapMenuCatalogResponse,
};
