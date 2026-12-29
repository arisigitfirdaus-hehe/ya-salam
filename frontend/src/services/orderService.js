import api from "./api";

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const mapPaymentStatus = (statusBayar) => {
  if (statusBayar === "lunas") return "paid";
  if (statusBayar === "ditolak") return "failed";
  return "pending";
};

const mapOrderStatus = (statusPesanan) => {
  const map = {
    baru: "confirmed",
    diproses: "preparing",
    siap: "ready",
    selesai: "completed",
  };
  return map[statusPesanan] ?? "preparing";
};

export function buildOrderPayload(order) {
  const sourceItems = Array.isArray(order?.items) ? order.items : [];
  const payment = order?.payment === "cash" || order?.payment === "tunai" ? "tunai" : "qris";
  const orderType = order?.orderType === "takeaway" || order?.orderType === "Take Away"
    ? "Take Away"
    : "Makan di Tempat";

  return {
    nama_pemesan: String(order?.customerName || "").trim(),
    tipe_pesanan: orderType,
    keterangan_lokasi: orderType === "Take Away" || !order?.tableNumber
      ? null
      : String(order.tableNumber),
    catatan_umum: String(order?.note || "").trim() || null,
    metode_bayar: payment,
    total: toNumber(order?.total, 0),
    items: sourceItems.map((item) => ({
      menu_id: toNumber(item?.menu_id ?? item?.menuId ?? item?.id, 0),
      nama_menu: item?.name ?? item?.nama_menu ?? "",
      varian_label: item?.variant ?? item?.varian_label ?? null,
      qty: Math.max(1, Math.round(toNumber(item?.quantity ?? item?.qty, 1))),
      price: toNumber(item?.price ?? item?.harga, 0),
      catatan_item: item?.note ?? item?.catatan_item ?? "",
    })),
  };
}

export function normalizeOrderResponse(rawData, sourceOrder) {
  const raw = rawData && typeof rawData === "object" ? rawData : {};
  const sourceItems = Array.isArray(sourceOrder?.items) ? sourceOrder.items : [];
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const itemSource = rawItems.length > 0 ? rawItems : sourceItems;

  const items = itemSource.map((item, index) => {
    const source = rawItems.length > 0 ? sourceItems[index] ?? {} : item ?? {};
    const rawItem = rawItems.length > 0 ? item ?? {} : {};
    const name = rawItem.nama_menu ?? source.name ?? item?.name ?? "";
    const variant = rawItem.varian_label ?? source.variant ?? item?.variant ?? "Original";
    const price = toNumber(rawItem.harga ?? source.price ?? item?.price, 0);
    const quantity = Math.max(1, toNumber(rawItem.qty ?? source.quantity ?? item?.quantity, 1));

    return {
      ...source,
      id: source.id ?? item?.id ?? `${toNumber(rawItem.menu_id ?? source.menu_id ?? item?.menu_id, 0)}-${index}`,
      menu_id: toNumber(rawItem.menu_id ?? source.menu_id ?? item?.menu_id, 0),
      name,
      variant,
      toppings: Array.isArray(source.toppings) ? source.toppings : [],
      price,
      quantity,
      note: rawItem.catatan_item ?? source.note ?? "",
      image: source.image ?? "",
    };
  });

  const orderCode = raw.kode_pesanan ?? raw.kodePesanan ?? raw.code ?? "";
  const rawPayment = raw.metode_bayar ?? raw.payment;
  const payment = rawPayment === "tunai" || rawPayment === "cash"
    ? "cash"
    : (sourceOrder?.payment ?? "qris");

  return {
    id: raw.id ?? null,
    orderCode,
    customerName: raw.nama_pemesan ?? sourceOrder?.customerName ?? "",
    phone: sourceOrder?.phone ?? "",
    note: raw.catatan_umum ?? sourceOrder?.note ?? "",
    orderType: raw.tipe_pesanan === "Take Away"
      ? "takeaway"
      : (sourceOrder?.orderType ?? "dine-in"),
    tableNumber: raw.keterangan_lokasi ?? sourceOrder?.tableNumber ?? null,
    payment,
    items,
    subtotal: toNumber(sourceOrder?.subtotal, 0),
    serviceFee: toNumber(sourceOrder?.serviceFee, 0),
    total: toNumber(raw.total_harga ?? raw.total ?? sourceOrder?.total, 0),
    paymentStatus: mapPaymentStatus(raw.status_bayar ?? sourceOrder?.paymentStatus),
    orderStatus: mapOrderStatus(raw.status_pesanan ?? "baru"),
    createdAt: raw.created_at ?? new Date().toISOString(),
    statusBayar: raw.status_bayar ?? "menunggu",
    statusPesanan: raw.status_pesanan ?? "baru",
  };
}

export async function getOrderByCode(kode, sourceOrder) {
  if (!kode) return null;

  try {
    const response = await api.get(`/orders/${encodeURIComponent(kode)}`);
    const raw = response?.data?.data ?? response?.data ?? {};
    return normalizeOrderResponse(raw, sourceOrder);
  } catch (error) {
    const data = error?.response?.data;
    throw new Error(
      data?.message || error?.message || "Gagal mengambil status pesanan.",
      { cause: error }
    );
  }
}

export async function payOrder(kode, sourceOrder) {
  if (!kode) throw new Error("Kode pesanan tidak tersedia.");

  try {
    const response = await api.post(`/orders/${encodeURIComponent(kode)}/pay`);
    const raw = response?.data?.data ?? response?.data ?? {};
    return normalizeOrderResponse(raw, sourceOrder);
  } catch (error) {
    const data = error?.response?.data;
    throw new Error(
      data?.message || error?.message || "Gagal memproses pembayaran.",
      { cause: error }
    );
  }
}

export async function createOrder(order) {
  try {
    const response = await api.post("/orders", buildOrderPayload(order));
    const raw = response?.data?.data ?? response?.data ?? {};
    return normalizeOrderResponse(raw, order);
  } catch (error) {
    const data = error?.response?.data;
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    throw new Error(
      validationMessage || data?.message || error?.message || "Gagal membuat pesanan.",
      { cause: error }
    );
  }
}

export default { createOrder, getOrderByCode, payOrder, buildOrderPayload, normalizeOrderResponse };
