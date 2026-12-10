import { useMemo, useState } from "react";
import { LuMinus, LuNavigation, LuPlus, LuSearch, LuShoppingCart, LuTrash2, LuX } from "react-icons/lu";
import StoreMap from "../components/StoreMap";
import { AppBar, ProductIcon, rupees } from "../components/ui";
import { AISLES, aisleOf } from "../lib/storeMap";

export const DISCOUNT = 0.05;

export function Stepper({ qty, onChange, name }) {
  return (
    <div className="flex items-center rounded-xl bg-leaf text-white">
      <button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-black/10" onClick={() => onChange(qty - 1)} aria-label={`One less ${name}`}>
        <LuMinus />
      </button>
      <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
      <button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-black/10" onClick={() => onChange(qty + 1)} aria-label={`One more ${name}`}>
        <LuPlus />
      </button>
    </div>
  );
}

function ProductCard({ p, qty, setQty }) {
  const aisle = aisleOf(p.block);
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-bg p-4 transition hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <ProductIcon block={p.block} />
        <span className="tag bg-lemon text-deep">Aisle {aisle}</span>
      </div>
      <div className="flex-1">
        <h3 className="font-sans text-[17px] font-semibold leading-snug">{p.name}</h3>
        <p className="text-sm text-muted">{p.unit}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-xl font-semibold tabular-nums">{rupees(p.price)}</span>
        {qty ? (
          <Stepper qty={qty} name={p.name} onChange={(q) => setQty(p.id, q)} />
        ) : (
          <button className="btn-ghost border-leaf/40 text-leaf hover:bg-leaf hover:text-white" onClick={() => setQty(p.id, 1)}>
            <LuPlus aria-hidden="true" /> Add
          </button>
        )}
      </div>
    </article>
  );
}

function CartPanel({ lines, setQty, clearCart, onPlan }) {
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const aisles = [...new Set(lines.map((l) => aisleOf(l.block)))].sort((a, b) => a - b);
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-paper">
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <h2 className="text-2xl font-bold">Your cart</h2>
        {lines.length > 0 && (
          <button className="flex min-h-[44px] items-center gap-1 text-sm font-semibold text-muted hover:text-tomato" onClick={clearCart}>
            <LuTrash2 aria-hidden="true" /> Clear
          </button>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="px-5 pb-6 text-muted">
          <p>Nothing here yet. Add a few items and we'll plan the quickest way round the store.</p>
          <div className="mt-4 opacity-80">
            <StoreMap />
          </div>
        </div>
      ) : (
        <>
          <div className="px-5">
            <StoreMap highlightAisles={aisles} />
            <p className="mt-1 text-sm text-muted">
              {count} item{count > 1 ? "s" : ""} across aisle{aisles.length > 1 ? "s" : ""} {aisles.join(", ")}
            </p>
          </div>
          <ul className="mt-3 max-h-[min(260px,28vh)] divide-y divide-line overflow-y-auto px-5">
            {lines.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2.5">
                <ProductIcon block={l.block} size={16} />
                <div className="flex-1">
                  <p className="truncate font-semibold leading-tight">{l.name}</p>
                  <p className="text-sm text-muted tabular-nums">
                    {l.qty} × {rupees(l.price)}
                  </p>
                </div>
                <div className="flex items-center">
                  <button className="grid h-11 w-9 place-items-center text-muted hover:text-ink" aria-label={`One less ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>
                    <LuMinus />
                  </button>
                  <button className="grid h-11 w-9 place-items-center text-muted hover:text-ink" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>
                    <LuPlus />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <dl className="mx-5 mt-2 space-y-1 border-t border-line pt-3 text-[15px]">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{rupees(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Member discount (5%)</dt><dd className="tabular-nums text-leaf">−{rupees(subtotal * DISCOUNT)}</dd></div>
            <div className="flex justify-between pt-1 font-display text-xl font-semibold"><dt>Total</dt><dd className="tabular-nums">{rupees(subtotal * (1 - DISCOUNT))}</dd></div>
          </dl>
          <div className="p-5">
            <button className="btn-lemon w-full text-base" onClick={onPlan}>
              <LuNavigation aria-hidden="true" /> Plan my route
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ShopPage({ session, onSignOut, catalog, catalogError, cart, lines, setQty, clearCart, onPlan }) {
  const [query, setQuery] = useState("");
  const [aisle, setAisle] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((p) => (!aisle || aisleOf(p.block) === aisle) && (!q || p.name.toLowerCase().includes(q)));
  }, [catalog, query, aisle]);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0) * (1 - DISCOUNT);
  const panel = <CartPanel lines={lines} setQty={setQty} clearCart={clearCart} onPlan={onPlan} />;

  return (
    <div className="min-h-screen pb-24 lg:pb-10">
      <AppBar session={session} onSignOut={onSignOut}>
        <button className="btn-ghost relative lg:hidden" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`}>
          <LuShoppingCart aria-hidden="true" />
          {count > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-tomato px-1 text-xs font-bold text-white">{count}</span>}
        </button>
      </AppBar>

      <section className="bg-leaf text-white">
        <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-10">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] font-bold">What's on your list today?</h1>
          <p className="mt-2 max-w-[60ch] text-white/80">Add what you need, then tap Plan my route for the shortest walk through the store.</p>
          <label className="relative mt-6 block max-w-[560px]">
            <span className="sr-only">Search products</span>
            <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="search" className="field h-12 border-transparent pl-10 pr-10 shadow-card" placeholder="Search milk, rice, chips…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-muted" onClick={() => setQuery("")} aria-label="Clear search">
                <LuX />
              </button>
            )}
          </label>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <main>
          <nav className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Aisles">
            {[{ no: 0, short: "All aisles" }, ...AISLES].map((a) => (
              <button
                key={a.no}
                onClick={() => setAisle(a.no)}
                aria-pressed={aisle === a.no}
                className={`min-h-[44px] flex-none whitespace-nowrap rounded-full border px-4 text-[15px] font-semibold transition ${aisle === a.no ? "border-deep bg-deep text-white" : "border-line text-ink hover:bg-paper"}`}
              >
                {a.no ? <span className="mr-1.5 text-muted">{a.no}</span> : null}
                {a.no ? a.name : a.short}
              </button>
            ))}
          </nav>

          {catalogError && <p className="rounded-xl bg-tomato/10 p-4 font-semibold text-tomato">{catalogError}</p>}
          {!catalogError && catalog.length === 0 && <p className="text-muted">Loading the shelves…</p>}
          {catalog.length > 0 && shown.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
              No products match “{query}”{aisle ? ` in aisle ${aisle}` : ""}.
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] sm:gap-4">
            {shown.map((p) => (
              <ProductCard key={p.id} p={p} qty={cart[p.id]} setQty={setQty} />
            ))}
          </div>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-20">{panel}</div>
        </aside>
      </div>

      {/* phone: summary bar + cart sheet */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 p-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-[640px] items-center gap-3">
            <button className="flex-1 text-left" onClick={() => setCartOpen(true)}>
              <span className="block text-sm text-muted">{count} item{count > 1 ? "s" : ""}</span>
              <span className="font-display text-lg font-semibold tabular-nums">{rupees(total)}</span>
            </button>
            <button className="btn-lemon" onClick={onPlan}>
              <LuNavigation aria-hidden="true" /> Plan my route
            </button>
          </div>
        </div>
      )}
      {cartOpen && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/40 lg:hidden" onClick={() => setCartOpen(false)}>
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-bg p-3" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Cart">
            <div className="flex justify-end">
              <button className="grid h-11 w-11 place-items-center" onClick={() => setCartOpen(false)} aria-label="Close cart">
                <LuX size={22} />
              </button>
            </div>
            {panel}
          </div>
        </div>
      )}
    </div>
  );
}
