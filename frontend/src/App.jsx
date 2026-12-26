import { useState } from "react";
import HomePage from "./pages/customer/HomePage";
import ProductDetailPage from "./pages/customer/ProductDetailPage";

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const params = new URLSearchParams(window.location.search);
  const tableNumber = params.get("table");

  if (selectedProduct) {
    return (
      <ProductDetailPage
        product={selectedProduct}
        cartCount={0}
        onBack={() => setSelectedProduct(null)}
        onAddToCart={(item) => {
          console.log("Produk ditambahkan:", item);
          alert("Produk berhasil ditambahkan!");
        }}
        onOpenCart={() => alert("Keranjang belanja")}
      />
    );
  }

  return (
    <HomePage
      tableNumber={tableNumber}
      cartCount={0}
      onAddToCart={(item) => console.log("Tambah:", item)}
      onOpenCart={() => alert("Keranjang belanja")}
      onOpenProduct={(item) => setSelectedProduct(item)}
    />
  );
}
