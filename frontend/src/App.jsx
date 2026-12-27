import { useCallback, useEffect, useMemo, useState } from "react";
import HomePage from "./pages/customer/HomePage";
import ProductDetailPage from "./pages/customer/ProductDetailPage";
import LoginPage from "./pages/auth/LoginPage";
import StaffDashboardPage from "./pages/staff/StaffDashboardPage";
import { useCart } from "./hooks/useCart";
import { useStoreStatus } from "./hooks/useStoreStatus";
import {
  clearAuth,
  getRoleHome,
  getStoredAuth,
  STAFF_ROLES,
} from "./utils/auth";

function readRoute() {
  const rawHash = window.location.hash.replace(/^#\/?/, "");
  const segment = rawHash.split(/[/?]/)[0].toLowerCase();

  if (segment === "login") return { name: "login" };
  if (STAFF_ROLES.includes(segment)) return { name: "staff", role: segment };

  return { name: "home" };
}

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [route, setRoute] = useState(readRoute);
  const [auth, setAuth] = useState(getStoredAuth);
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const tableNumber = params.get("table");
  const isStoreOpen = useStoreStatus();
  const { addItem, totalItems } = useCart();

  const handleAddToCart = (menu) => {
    if (!isStoreOpen) {
      return;
    }

    addItem(menu);
  };

  const redirect = useCallback((hash) => {
    if (window.location.hash !== hash) {
      window.location.replace(hash);
    }
    setRoute(readRoute());
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(readRoute());
      setSelectedProduct(null);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (route.name !== "staff") return;

    if (!auth) {
      window.location.replace("#login");
      return;
    }

    if (auth.role !== route.role) {
      const roleHome = getRoleHome(auth.role);
      window.location.replace(roleHome || "#login");
      return;
    }
  }, [route, auth]);

  const handleLoginSuccess = useCallback(
    (authData) => {
      const roleHome = getRoleHome(authData.role) || "#login";
      setAuth(authData);
      redirect(roleHome);
    },
    [redirect]
  );

  const handleLogout = useCallback(() => {
    clearAuth();
    setAuth(null);
    redirect("#login");
  }, [redirect]);

  if (route.name === "login") {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (route.name === "staff") {
    if (!auth || auth.role !== route.role) {
      return null;
    }

    return <StaffDashboardPage auth={auth} onLogout={handleLogout} />;
  }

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
      cartCount={totalItems}
      onAddToCart={handleAddToCart}
      onOpenCart={() => console.log("Buka keranjang")}
      onOpenProduct={(item) => setSelectedProduct(item)}
    />
  );
}
