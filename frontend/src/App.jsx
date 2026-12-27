﻿import OrderCompletedPage from "./pages/customer/OrderCompletedPage";
import OrderOnTheWayPage from "./pages/customer/OrderOnTheWayPage";
import PaymentExpiredPage from "./pages/customer/PaymentExpiredPage";
import PaymentFailedPage from "./pages/customer/PaymentFailedPage";
import OrderNotFoundPage from "./pages/customer/OrderNotFoundPage";
// import { useState } from "react";
import HomePage from "./pages/customer/HomePage";
import ProductDetailPage from "./pages/customer/ProductDetailPage";
import ProductUnavailablePage from "./pages/customer/ProductUnavailablePage";
import CartPage from "./pages/customer/CartPage";
import EmptyCartPage from "./pages/customer/EmptyCartPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import QrisPaymentPage from "./pages/customer/QrisPaymentPage";
import CashPaymentPage from "./pages/customer/CashPaymentPage";
import PaymentStatusPage from "./pages/customer/PaymentStatusPage";
import OrderConfirmationPage from "./pages/customer/OrderConfirmationPage";
import TrackOrderPage from "./pages/customer/TrackOrderPage";
import OrderHistoryPage from "./pages/customer/OrderHistoryPage";
import OrderDetailPage from "./pages/customer/OrderDetailPage";
import StoreClosedPage from "./pages/customer/StoreClosedPage";
import { useCallback, useEffect, useMemo, useState } from "react";
// import HomePage from "./pages/customer/HomePage";
// import ProductDetailPage from "./pages/customer/ProductDetailPage";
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
  const [page, setPage] = useState(new URLSearchParams(window.location.search).get("completed") === "1" ? "order-completed" : new URLSearchParams(window.location.search).get("delivered") === "1" ? "order-delivered" : new URLSearchParams(window.location.search).get("delivery") === "1" ? "order-on-the-way" : new URLSearchParams(window.location.search).get("paymentexpired") === "1" ? "payment-expired" : new URLSearchParams(window.location.search).get("paymentfailed") === "1" ? "payment-failed" : new URLSearchParams(window.location.search).get("notfound") === "1" ? "order-not-found" : new URLSearchParams(window.location.search).get("closed") === "1" ? "store-closed" : "home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [orderData, setOrderData] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);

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

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity, 0
  );

  const addToCart = (product) => {
    if (product.available === false || Number(product.stock) === 0) {
      return;
    }
    const variant = product.selectedVariant || product.variant || "Original";
    const toppings = (product.selectedExtras || product.toppings || [])
      .map(item => typeof item === "string" ? item : item.name);
    const price = Number(product.unitPrice ?? product.price ?? 0);
    const quantity = Number(product.quantity || 1);
    const id = [product.id ?? product.name, variant, ...toppings].join("-");

    setCartItems(current => {
      const existing = current.find(item => item.id === id);

      if (existing) {
        return current.map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...current, {
        id,
        name: product.name,
        variant,
        toppings,
        price,
        quantity,
        image: product.image,
        note: product.note || ""
      }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCartItems(current => current.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + amount) }
        : item
    ));
  };

  const removeItem = (id) => {
    setCartItems(current => current.filter(item => item.id !== id));
  };

  const createOrder = (order) => {
    const orderCode = `YS-${Date.now().toString().slice(-6)}`;

    const completeOrder = {
      ...order,
      orderCode,
      paymentStatus: "pending",
      orderStatus: "preparing",
      createdAt: new Date().toISOString()
    };

    setOrderData(completeOrder);
    setOrderHistory(current => [completeOrder, ...current]);
    setPage(order.payment === "qris" ? "qris" : "cash");
  };

  if (page === "store-closed") {
    return (
      <StoreClosedPage
        onBack={() => setPage("home")}
        onBrowseMenu={() => setPage("home")}
        openingTime="08.00"
      />
    );
  }

  if (page === "order-not-found") {
    return (
      <OrderNotFoundPage
        onBack={() => setPage("home")}
        onRetry={() => setPage("history")}
      />
    );
  }

  if (page === "payment-failed") {
    return (
      <PaymentFailedPage
        onRetry={() => setPage("qris")}
        onBack={() => setPage("home")}
        onContact={() => setPage("cash")}
      />
    );
  }
  
  if (page === "payment-expired") {
    return (
      <PaymentExpiredPage
        onRetry={() => setPage("qris")}
        onBack={() => setPage("home")}
      />
    );
  }

  if (page === "order-on-the-way") {
    return (
      <OrderOnTheWayPage
        tableNumber={tableNumber}
        orderCode={orderData?.code || "YS-20261227-001"}
        onViewOrder={() => setPage("track")}
        onBack={() => setPage("home")}
      />
    );
  }

  if (page === "order-completed") {
    return (
      <OrderCompletedPage
        tableNumber={tableNumber}
        orderCode={orderData?.code || "YS-20261227-001"}
        onViewOrder={() => setPage("track")}
        onBack={() => setPage("home")}
      />
    );
  }
if (page === "history") {
    return (
      <OrderHistoryPage
        orders={orderHistory}
        onBack={() => setPage("track")}
        onOpenOrder={(order) => {
          setOrderData(order);
          setPage("order-detail");
        }}
        onTrackOrder={(order) => {
          setOrderData(order);
          setPage("track");
        }}
      />
    );
  }

  if (page === "order-detail") {
    return (
      <OrderDetailPage
        order={orderData}
        onBack={() => setPage("history")}
        onTrackOrder={() => setPage("track")}
      />
    );
  }

  if (page === "track") {
    return (
      <TrackOrderPage
        order={orderData}
        onBack={() => setPage("confirmation")}
        onHome={() => setPage("home")}
        onHistory={() => setPage("history")}
      />
    );
  }

  if (page === "confirmation") {
    return (
      <OrderConfirmationPage
        order={orderData}
        onBack={() => setPage("status")}
        onHome={() => setPage("home")}
        onTrackOrder={() => setPage("track")}
      />
    );
  }

  if (page === "status") {
    return (
      <PaymentStatusPage
        order={orderData}
        onBack={() => setPage(orderData?.payment === "cash" ? "cash" : "qris")}
        onContinue={() => setPage("confirmation")}
      />
    );
  }

  if (page === "qris") {
    return (
      <QrisPaymentPage
        order={orderData}
        onBack={() => setPage("checkout")}
        onCheckStatus={() => setPage("status")}
      />
    );
  }

  if (page === "cash") {
    return (
      <CashPaymentPage
        order={orderData}
        onBack={() => setPage("checkout")}
        onViewOrder={() => setPage("status")}
      />
    );
  }

  if (page === "checkout") {
    return (
      <CheckoutPage
        items={cartItems}
        tableNumber={tableNumber}
        onBack={() => setPage("cart")}
        onCreateOrder={createOrder}
      />
    );
  }

  if (page === "cart") {
    if (cartItems.length === 0) {
      return (
        <EmptyCartPage
          onBack={() => setPage("home")}
          onBrowseMenu={() => setPage("home")}
        />
      );
    }

    return (
      <CartPage
        items={cartItems}
        onChangeQuantity={changeQuantity}
        onRemoveItem={removeItem}
        onBack={() => setPage(selectedProduct ? "detail" : "home")}
        onCheckout={() => setPage("checkout")}
      />
    );
  }

  if (page === "unavailable") {
    return (
      <ProductUnavailablePage
        product={selectedProduct}
        onBack={() => setPage("home")}
        onBrowseMenu={() => setPage("home")}
      />
    );
  }
  if (page === "detail" && selectedProduct) {
    return (
      <ProductDetailPage
        product={selectedProduct}
        cartCount={cartCount}
        onBack={() => setPage("home")}
        onAddToCart={addToCart}
        onOpenCart={() => setPage("cart")}
        onOpenHistory={() => setPage("history")}
      />
    );
  }

  return (
    <HomePage
      tableNumber={tableNumber}
      cartCount={cartCount}
      onAddToCart={addToCart}
      onOpenCart={() => setPage("cart")}
      onOpenHistory={() => setPage("history")}
      onOpenProduct={item => {
        setSelectedProduct(item);
        setPage(item.available === false || Number(item.stock) === 0 ? "unavailable" : "detail");
      }}
    />
  );
}















