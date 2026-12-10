import { LuApple, LuCookie, LuCroissant, LuCupSoda, LuLogOut, LuMilk, LuSprayCan, LuWheat } from "react-icons/lu";
import { aisleOf } from "../lib/storeMap";

export const AISLE_ICONS = [LuApple, LuMilk, LuCroissant, LuWheat, LuCookie, LuCupSoda, LuSprayCan];
// One tile colour per aisle, like the coloured shelf strips in a store.
export const AISLE_TINTS = ["#e7f4dc", "#e6f0fb", "#fbeedc", "#f5ecd7", "#fde3dc", "#e2f4f1", "#efe6f7"];
export const AISLE_INKS = ["#2f7a2a", "#2b62a8", "#a6621b", "#87681c", "#b8432a", "#1f7f72", "#6a4596"];

export const rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export function ProductIcon({ block, size = 22 }) {
  const a = aisleOf(block) - 1;
  const Icon = AISLE_ICONS[a];
  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl"
      style={{ background: AISLE_TINTS[a], color: AISLE_INKS[a], width: size * 2, height: size * 2 }}
      aria-hidden="true"
    >
      <Icon size={size} />
    </span>
  );
}

export function Logo({ light = false }) {
  return (
    <span className={`flex items-center gap-2 font-display text-xl font-bold ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? "#ffd23f" : "rgb(var(--leaf))"} />
        <path d="M7 10h3l2.4 10.5h10.2L25 13H12" fill="none" stroke={light ? "#0a3a26" : "#ffd23f"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="13.5" cy="24.5" r="1.8" fill={light ? "#0a3a26" : "#fff"} />
        <circle cx="21.5" cy="24.5" r="1.8" fill={light ? "#0a3a26" : "#fff"} />
      </svg>
      ShoppyMart
    </span>
  );
}

export function AppBar({ session, onSignOut, children }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          {children}
          <span className="hidden text-sm text-muted sm:inline">Hi, {session.firstName}</span>
          <button className="btn-ghost px-3" onClick={onSignOut} title="Sign out">
            <LuLogOut aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
