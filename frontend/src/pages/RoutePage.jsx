import { useEffect, useMemo, useState } from "react";
import { LuArrowLeft, LuCheck, LuClock, LuFootprints, LuMapPin, LuRotateCcw } from "react-icons/lu";
import StoreMap from "../components/StoreMap";
import { AppBar, ProductIcon, rupees } from "../components/ui";
import { AISLES, planRoute } from "../lib/storeMap";
import { DISCOUNT } from "./ShopPage";

export default function RoutePage({ session, onSignOut, lines, onBack, onFinish }) {
  const route = useMemo(() => planRoute(lines), [lines]);
  const [current, setCurrent] = useState(0);
  const atCheckout = current >= route.stops.length;
  const stop = route.stops[current];
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0) * (1 - DISCOUNT);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input,textarea")) return;
      if (e.key === "ArrowRight") setCurrent((c) => Math.min(route.stops.length, c + 1));
      if (e.key === "ArrowLeft") setCurrent((c) => Math.max(0, c - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [route.stops.length]);

  return (
    <div className="min-h-screen pb-10">
      <AppBar session={session} onSignOut={onSignOut}>
        <button className="btn-ghost" onClick={onBack}>
          <LuArrowLeft aria-hidden="true" /> Edit list
        </button>
      </AppBar>

      <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h1 className="text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold">
            {route.stops.length} stops, about {route.minutes} minutes
          </h1>
          <div className="flex flex-wrap gap-2 text-[15px] font-semibold">
            <span className="tag bg-paper px-3 py-2"><LuFootprints aria-hidden="true" /> {route.meters} m walk</span>
            <span className="tag bg-paper px-3 py-2"><LuClock aria-hidden="true" /> ~{route.minutes} min</span>
            <span className="tag bg-paper px-3 py-2 tabular-nums">{rupees(total)} to pay</span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="self-start rounded-2xl border border-line bg-paper p-3 sm:p-4">
            <StoreMap route={route} current={current} />
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 px-1 text-[13px] text-muted">
              <span className="flex items-center gap-1.5"><i className="inline-block h-1.5 w-5 rounded bg-tomato" /> Walk this way</span>
              <span className="flex items-center gap-1.5"><i className="inline-block h-1.5 w-5 rounded bg-leaf/50" /> Already walked</span>
              <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded-full border-2 border-deep bg-lemon" /> You</span>
            </div>
          </div>

          <aside className="flex flex-col gap-4">
            {/* the one thing to do now */}
            <div className="rounded-2xl bg-deep p-5 text-white" aria-live="polite">
              {atCheckout ? (
                <>
                  <p className="text-sm font-semibold text-lemon">All {route.stops.length} stops done</p>
                  <h2 className="mt-1 text-[28px] font-bold">Head to the checkout</h2>
                  <p className="mt-2 text-white/75">Follow the red line to the counters by the entrance. Total after discount: {rupees(total)}.</p>
                  <button className="btn-lemon mt-5 w-full" onClick={onFinish}>
                    <LuCheck aria-hidden="true" /> I've paid — clear my list
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-lemon">
                    Stop {current + 1} of {route.stops.length} · Aisle {stop.aisle}, {AISLES[stop.aisle - 1].name}
                  </p>
                  <h2 className="mt-1 text-[28px] font-bold">
                    Pick {stop.items.length === 1 ? stop.items[0].name : `${stop.items.length} items`}
                  </h2>
                  <ul className="mt-3 space-y-1.5">
                    {stop.items.map((it) => (
                      <li key={it.id} className="flex justify-between gap-3 text-white/90">
                        <span>{it.name} <span className="text-white/60">· {it.unit}</span></span>
                        <span className="whitespace-nowrap font-semibold">× {it.qty}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="btn-lemon mt-5 w-full" onClick={() => setCurrent(current + 1)}>
                    <LuCheck aria-hidden="true" /> Got it — next stop
                  </button>
                </>
              )}
            </div>

            <ol className="rounded-2xl border border-line">
              {route.stops.map((s, i) => (
                <li key={s.block} className="border-b border-line last:border-0">
                  <button className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-paper ${i === current ? "bg-paper" : ""}`} onClick={() => setCurrent(i)}>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${
                        i < current ? "bg-leaf text-white" : i === current ? "bg-tomato text-white" : "border-2 border-tomato text-tomato"
                      }`}
                    >
                      {i < current ? <LuCheck /> : i + 1}
                    </span>
                    <span className="flex-1">
                      <span className={`block font-semibold leading-tight ${i < current ? "text-muted line-through" : ""}`}>
                        {s.items.map((it) => it.name).join(", ")}
                      </span>
                      <span className="text-sm text-muted">Aisle {s.aisle} · {AISLES[s.aisle - 1].short}</span>
                    </span>
                    <ProductIcon block={s.block} size={14} />
                  </button>
                </li>
              ))}
              <li className={`flex items-center gap-3 px-4 py-3 ${atCheckout ? "bg-paper" : ""}`}>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-lemon text-deep"><LuMapPin aria-hidden="true" /></span>
                <span className="flex-1 font-semibold">Checkout &amp; exit</span>
              </li>
            </ol>

            {current > 0 && (
              <button className="btn-ghost" onClick={() => setCurrent(0)}>
                <LuRotateCcw aria-hidden="true" /> Start the route again
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
