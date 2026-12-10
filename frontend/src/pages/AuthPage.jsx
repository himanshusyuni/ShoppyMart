import { useMemo, useState } from "react";
import StoreMap from "../components/StoreMap";
import { Logo } from "../components/ui";
import { LuUserCheck } from "react-icons/lu";
import { guestSession, isDemo, signIn, signUp, testUserSession } from "../lib/api";
import { planRoute } from "../lib/storeMap";

// A sample list for the welcome picture: milk, bread, rice, chips, juice.
const SAMPLE = [7, 9, 13, 17, 21].map((block, i) => ({ id: "s" + i, block, qty: 1 }));

export default function AuthPage({ onSignedIn }) {
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ firstName: "", lastName: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sample = useMemo(() => planRoute(SAMPLE), []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      onSignedIn(mode === "signin" ? await signIn(form) : await signUp(form));
    } catch (err) {
      setError(err.response ? "The server didn't respond. Please try again in a moment." : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg lg:flex-row">
      <section className="relative flex flex-col justify-between gap-8 overflow-hidden bg-[#0a3a26] px-5 pb-8 pt-6 text-white sm:px-10 lg:w-[58%] lg:py-10">
        <Logo light />
        <div>
          <h1 className="max-w-[16ch] text-[clamp(2rem,4.4vw,3.25rem)] font-bold">
            Walk the store once. Pick up everything.
          </h1>
          <p className="mt-4 max-w-[52ch] text-[17px] text-white/80">
            Build your list, and ShoppyMart plans the shortest walk through the aisles — stop by stop, from the entrance to the checkout.
          </p>
        </div>
        <div className="rounded-2xl bg-white/[.06] p-3 ring-1 ring-white/10 [--bg:10_58_38] [--paper:18_74_50] [--ink:236_244_238] [--muted:180_210_194] [--deep:6_30_20]">
          <StoreMap route={sample} current={2} />
          <p className="px-2 pt-2 text-sm text-white/70">
            Example route: 5 items, {sample.meters} m, about {sample.minutes} minutes.
          </p>
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <form onSubmit={submit} className="w-full max-w-[400px]" noValidate>
          <div className="mb-7 grid grid-cols-2 rounded-xl bg-paper p-1" role="tablist">
            {[
              ["signin", "Sign in"],
              ["signup", "Create account"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => {
                  setMode(key);
                  setError("");
                }}
                className={`min-h-[44px] rounded-lg text-[15px] font-semibold transition ${mode === key ? "bg-bg text-ink shadow-card" : "text-muted"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 className="text-[32px] font-bold">{mode === "signin" ? "Welcome back" : "Start shopping smarter"}</h2>
          <p className="mb-6 mt-2 text-muted">
            {mode === "signin" ? "Sign in to pick up your list where you left it." : "It takes ten seconds. Your cart is saved to your account."}
          </p>

          {mode === "signup" && (
            <div className="mb-4 grid grid-cols-2 gap-3">
              <label>
                <span className="label">First name</span>
                <input id="firstName" className="field" autoComplete="given-name" value={form.firstName} onChange={set("firstName")} />
              </label>
              <label>
                <span className="label">Last name</span>
                <input id="lastName" className="field" autoComplete="family-name" value={form.lastName} onChange={set("lastName")} />
              </label>
            </div>
          )}
          <label className="mb-4 block">
            <span className="label">Email</span>
            <input id="email" type="email" className="field" autoComplete="email" placeholder="you@example.com" value={form.username} onChange={set("username")} />
          </label>
          <label className="mb-2 block">
            <span className="label">Password</span>
            <input
              id="password"
              type="password"
              className="field"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={mode === "signup" ? "At least 6 characters" : ""}
              value={form.password}
              onChange={set("password")}
            />
          </label>

          <p role="alert" className="min-h-[24px] text-sm font-semibold text-tomato">
            {error}
          </p>

          <button type="submit" className="btn-primary mt-2 w-full text-base" disabled={busy}>
            {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
          <div className="my-5 flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-3">
            <button type="button" className="btn-lemon w-full text-base" onClick={() => onSignedIn(testUserSession())}>
              <LuUserCheck aria-hidden="true" /> Log in as test user
            </button>
            <button type="button" className="btn-ghost w-full" onClick={() => onSignedIn(guestSession())}>
              Continue as guest
            </button>
          </div>
          <p className="mt-2 text-[13px] text-muted">The test user starts with a few items in the cart, ready to plan a route.</p>
          {isDemo && (
            <p className="mt-6 text-[13px] text-muted">
              Demo mode: accounts and carts are saved in this browser only.
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
