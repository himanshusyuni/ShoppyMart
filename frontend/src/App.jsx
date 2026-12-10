import { useEffect, useMemo, useState } from "react";
import AuthPage from "./pages/AuthPage";
import ShopPage from "./pages/ShopPage";
import RoutePage from "./pages/RoutePage";
import { TEST_CART, currentSession, fetchCatalog, loadCart, saveCart, signOut } from "./lib/api";

// Views are plain #names (#shop, #route) so the app works on any static host without server rewrites.
const viewFromHash = () => (location.hash.replace("#", "") === "route" ? "route" : "shop");

export default function App() {
  const [session, setSession] = useState(currentSession);
  const [view, setView] = useState(viewFromHash);
  const [catalog, setCatalog] = useState([]);
  const [catalogError, setCatalogError] = useState("");
  const [cart, setCart] = useState({}); // { productId: qty }

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!session) return;
    const saved = loadCart(session);
    setCart(saved);
    fetchCatalog()
      .then((items) => {
        setCatalog(items);
        if (session.test && !Object.keys(saved).length) {
          const starter = {};
          for (const p of items) if (TEST_CART[p.name]) starter[p.id] = TEST_CART[p.name];
          setCart(starter);
          saveCart(session, starter);
        }
        setCatalogError("");
      })
      .catch(() => setCatalogError("We couldn't reach the store's catalog. Check your connection and try again."));
  }, [session]);

  const go = (name) => {
    location.hash = name;
    setView(name);
    window.scrollTo({ top: 0 });
  };

  const setQty = (id, qty) =>
    setCart((c) => {
      const next = { ...c };
      if (qty > 0) next[id] = qty;
      else delete next[id];
      saveCart(session, next);
      return next;
    });
  const clearCart = () => {
    setCart({});
    saveCart(session, {});
  };

  const lines = useMemo(
    () => catalog.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] })),
    [catalog, cart]
  );

  if (!session) return <AuthPage onSignedIn={setSession} />;

  const handleSignOut = () => {
    signOut();
    setSession(null);
    history.replaceState(null, "", location.pathname);
  };

  const shared = { session, onSignOut: handleSignOut, lines, setQty };
  if (view === "route" && lines.length)
    return <RoutePage {...shared} onBack={() => go("shop")} onFinish={() => { clearCart(); go("shop"); }} />;
  return (
    <ShopPage
      {...shared}
      catalog={catalog}
      catalogError={catalogError}
      cart={cart}
      clearCart={clearCart}
      onPlan={() => go("route")}
    />
  );
}
