import HomePage from "./pages/customer/HomePage";
import { useCart } from "./hooks/useCart";
import { useStoreStatus } from "./hooks/useStoreStatus";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const tableNumber = params.get("table");
  const isStoreOpen = useStoreStatus();
  const { addItem, totalItems } = useCart();

  const handleAddToCart = (menu) => {
    if (!isStoreOpen) {
      return;
    }

    addItem(menu);
  };

  return (
    <HomePage
      tableNumber={tableNumber}
      cartCount={totalItems}
      onAddToCart={handleAddToCart}
      onOpenCart={() => console.log("Buka keranjang")}
      onOpenProduct={(item) => console.log("Detail:", item)}
    />
  );
}
