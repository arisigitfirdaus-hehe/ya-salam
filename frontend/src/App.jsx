import HomePage from "./pages/customer/HomePage";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const tableNumber = params.get("table");

  return (
    <HomePage
      tableNumber={tableNumber}
      cartCount={0}
      onAddToCart={(item) => console.log("Tambah:", item)}
      onOpenCart={() => console.log("Buka keranjang")}
      onOpenProduct={(item) => console.log("Detail:", item)}
    />
  );
}
