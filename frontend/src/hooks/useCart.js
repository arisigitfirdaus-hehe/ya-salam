import { useMemo, useState } from "react";

function getDefaultVariant(menu) {
  const variants = Array.isArray(menu?.varian) ? menu.varian : [];

  if (variants.length === 0) {
    return null;
  }

  return variants.reduce((lowest, variant) =>
    variant.harga < lowest.harga ? variant : lowest
  );
}

function buildItemKey(menuId, variant) {
  return `${menuId}:${variant?.id ?? variant?.label ?? "default"}`;
}

function withUpdatedQuantity(item, qty) {
  return {
    ...item,
    qty,
    subtotal: item.harga * qty,
  };
}

export function useCart() {
  const [items, setItems] = useState([]);

  const addItem = (menu) => {
    if (!menu) {
      return;
    }

    const variant = getDefaultVariant(menu);
    const harga = Number(variant?.harga ?? menu.price ?? 0);
    const key = buildItemKey(menu.id, variant);

    setItems((current) => {
      const existing = current.find((item) => item.key === key);

      if (existing) {
        return current.map((item) =>
          item.key === key ? withUpdatedQuantity(item, item.qty + 1) : item
        );
      }

      return [
        ...current,
        {
          key,
          menu_id: menu.id,
          nama_menu: menu.name,
          varian_label: variant?.label ?? null,
          harga,
          qty: 1,
          subtotal: harga,
          catatan_item: "",
          image: menu.image,
          category: menu.category,
        },
      ];
    });
  };

  const increaseQty = (key) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key ? withUpdatedQuantity(item, item.qty + 1) : item
      )
    );
  };

  const decreaseQty = (key) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key && item.qty > 1
          ? withUpdatedQuantity(item, item.qty - 1)
          : item
      )
    );
  };

  const removeItem = (key) => {
    setItems((current) => current.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(
    () => items.reduce((total, item) => total + item.qty, 0),
    [items]
  );

  const totalHarga = useMemo(
    () => items.reduce((total, item) => total + item.subtotal, 0),
    [items]
  );

  return {
    items,
    addItem,
    increaseQty,
    decreaseQty,
    removeItem,
    clearCart,
    totalItems,
    totalHarga,
  };
}

export default useCart;
