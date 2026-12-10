// Data layer.
// With VITE_API_URL set (e.g. https://your-backend.vercel.app) accounts and the catalog
// come from the Express backend. Without it the app runs fully in the browser:
// the built-in catalog plus accounts kept in localStorage — handy for demos and static hosting.
import axios from "axios";
import CATALOG from "./catalog.json";

const API = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const isDemo = !API;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working in memory */
  }
};

async function hash(text) {
  if (!globalThis.crypto?.subtle) return text;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const fail = (message) => {
  throw new Error(message);
};

export function validateSignup({ firstName, username, password }) {
  if (!firstName.trim()) return "Please enter your first name.";
  if (!/^\S+@\S+\.\S+$/.test(username.trim())) return "Please enter a valid email.";
  if (password.length < 6) return "Password needs at least 6 characters.";
  return "";
}

export async function signUp(form) {
  const problem = validateSignup(form);
  if (problem) fail(problem);
  const username = form.username.trim().toLowerCase();
  if (!isDemo) {
    const { data } = await axios.post(`${API}/api/user/signup`, { ...form, username });
    if (data.check === -1) fail("An account with this email already exists.");
    if (data.check !== 1) fail("Those details don't look right. Please check and try again.");
    return signIn({ username, password: form.password });
  }
  const users = read("sm_users", {});
  if (users[username]) fail("An account with this email already exists.");
  users[username] = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), pass: await hash(form.password) };
  write("sm_users", users);
  return signIn({ username, password: form.password });
}

export async function signIn({ username, password }) {
  username = username.trim().toLowerCase();
  if (!username || !password) fail("Enter your email and password.");
  if (!isDemo) {
    const { data } = await axios.post(`${API}/api/user/signin`, { username, password });
    if (data.check !== 1) fail("That email and password don't match.");
    const session = { username, firstName: data.firstName || username.split("@")[0], token: data.token };
    write("sm_session", session);
    return session;
  }
  const user = read("sm_users", {})[username];
  if (!user || user.pass !== (await hash(password))) fail("That email and password don't match.");
  const session = { username, firstName: user.firstName };
  write("sm_session", session);
  return session;
}

export function guestSession() {
  const session = { username: "guest", firstName: "Guest", guest: true };
  write("sm_session", session);
  return session;
}

// One-click test account: no email or password. Its cart starts with TEST_CART
// (matched by product name, so it works with the backend catalog too).
export const TEST_CART = { "Toned milk": 2, "Brown bread": 1, "Basmati rice": 1, "Potato chips": 3, "Orange juice": 1, Bananas: 1 };
export function testUserSession() {
  const session = { username: "test-user", firstName: "Test User", test: true };
  write("sm_session", session);
  return session;
}

export const currentSession =() => read("sm_session", null);
export function signOut() {
  try {
    localStorage.removeItem("sm_session");
  } catch {
    /* ignore */
  }
}

export async function fetchCatalog() {
  if (isDemo) return CATALOG;
  const { data } = await axios.get(`${API}/api/item/bulk`);
  return data.map((i) => ({ id: i._id, name: i.name, unit: i.unit || "", price: i.price, block: i.blockNo }));
}

// The cart lives with the shopper, per account.
export const loadCart = (session) => read(`sm_cart_${session.username}`, {});
export const saveCart = (session, cart) => write(`sm_cart_${session.username}`, cart);
