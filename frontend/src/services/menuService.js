import api, { STORAGE_BASE_URL } from "./api.js";
import { getMenuImage } from "../utils/menuImage.js";

export function resolveMenuImage(foto) {
  if (!foto) return null;

  if (/^(https?:)?\/\//i.test(foto) || foto.startsWith("data:")) {
    return foto;
  }

  return `${STORAGE_BASE_URL}/${String(foto).replace(/^\/+/, "")}`;
}

function normalizeHarga(value) {
  const harga = Number(value);
  return Number.isFinite(harga) ? Math.max(0, harga) : 0;
}

function normalizeStock(value) {
  return Math.round(normalizeHarga(value));
}

function mapVarian(varian) {
  if (!Array.isArray(varian)) {
    return [];
  }

  return varian.filter((item) => item && typeof item === "object").map((item) => ({
    id: item.id,
    label: item.label ?? "",
    harga: normalizeHarga(item.harga),
  }));
}

function mapMenu(menu, kategori) {
  if (!menu || typeof menu !== "object") {
    return null;
  }

  const varian = mapVarian(menu.varian);
  const hargaList = varian.map((item) => item.harga);
  const fallbackPrice = normalizeHarga(menu.harga ?? menu.price);
  const price = hargaList.length > 0 ? Math.min(...hargaList) : fallbackPrice;
  const name = menu.nama ?? menu.name ?? "";
  const category = kategori?.nama ?? menu.category ?? "";

  return {
    id: menu.id,
    name,
    category,
    categoryId: kategori?.id ?? menu.kategori_id ?? null,
    price,
    priceMin: price,
    priceMax: hargaList.length > 0 ? Math.max(...hargaList) : price,
    image: getMenuImage(category, name),
    description: menu.deskripsi ?? menu.description ?? "",
    stock: normalizeStock(menu.stok ?? menu.stock),
    satuan: menu.satuan ?? "",
    isAktif: Boolean(menu.is_aktif ?? menu.isAktif),
    isFavorit: Boolean(menu.is_favorit ?? menu.isFavorit),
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
    if (!kategori || typeof kategori !== "object") {
      return;
    }

    categories.push({
      id: kategori.id,
      name: kategori.nama ?? "",
      ikon: kategori.ikon ?? null,
    });

    const menuList = Array.isArray(kategori.menus) ? kategori.menus : [];

    menuList.forEach((menu) => {
      const mapped = mapMenu(menu, kategori);
      if (mapped) {
        menus.push(mapped);
      }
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
