// Écran factice : charge le vrai app.js de l'interface sous Node, avec un moteur simulé. Un seul chargement par processus.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url";
const R = new URL("../../../app/renderer/", import.meta.url);
export const dors = (ms) => new Promise((r) => setTimeout(r, ms));
export async function ecran({ ls = {}, moteur, chat = {}, conv = {} }) {
  // les minuteurs de l'interface ne retiennent pas la fin du test
  for (const n of ["setTimeout", "setInterval"]) { const f = globalThis[n]; globalThis[n] = (g, ms, ...a) => { const t = f(g, ms, ...a); if (n === "setInterval") t.unref(); return t; }; }
  const store = new Map(Object.entries(ls)), els = new Map(), appels = [], colles = [], ev = {}, erreurs = [];
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const rien = () => {}, mk = (nom) => { const s = new Set(), L = {}; return { nom, hidden: false, value: "", innerHTML: "", textContent: "", dataset: {}, files: [], children: [], style: { setProperty: rien }, isConnected: true, scrollTop: 0, scrollHeight: 0,
    classList: { add: (x) => s.add(x), remove: (x) => s.delete(x), toggle: (x, b) => ((b ?? !s.has(x)) ? s.add(x) : s.delete(x)), contains: (x) => s.has(x) },
    addEventListener: (t, f) => (L[t] ||= []).push(f), joue: (t) => (L[t] || []).forEach((f) => f({ target: {} })), querySelector: (q) => el(`${nom} ${q}`), querySelectorAll: () => [], closest: () => null, contains: () => false, appendChild: (x) => x, getAttribute: () => null,
    ...Object.fromEntries("removeEventListener append before after prepend remove insertAdjacentHTML insertAdjacentElement setAttribute removeAttribute focus blur click scrollIntoView scrollTo scrollBy replaceChildren pause".split(" ").map((k) => [k, rien])),
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 }), getContext: () => new Proxy({}, { get: () => () => ({ data: [] }), set: () => true }), play: async () => {}, animate: () => ({}) }; };
  const el = (q) => { if (!els.has(q)) els.set(q, mk(q)); return els.get(q); };
  globalThis.document = Object.assign(mk("document"), { querySelector: el, querySelectorAll: () => [], getElementById: (i) => el(`#${i}`), createElement: (t) => mk(`new:${t}`), createElementNS: (n, t) => mk(`new:${t}`), body: mk("body"), documentElement: mk("html"), activeElement: null, fonts: { ready: Promise.resolve() } });
  const pont = (p) => new Proxy(function () {}, { get: (t, k) => (k === "then" ? undefined : /^on/.test(String(k)) ? (f) => (ev[`${p}.${String(k)}`] ||= []).push(f) : pont(`${p}.${String(k)}`)), apply: async () => null });
  const plus = (o, p) => new Proxy(o, { get: (t, k) => (k in t ? t[k] : pont(p)[k]) });
  globalThis.window = globalThis;
  globalThis.bigitools = plus({ call: (m, a) => { appels.push([m, a]); return Promise.resolve().then(() => moteur(m, a)); }, conv, settings: plus({ get: async () => ({ modeAutoV1: true, mode: "auto" }) }, "settings"), clipGame: async (c) => { colles.push(c); return true; }, chat: plus(chat, "chat") }, "G");
  Object.defineProperty(globalThis, "navigator", { value: { platform: "Win32", mediaDevices: {}, clipboard: {} }, configurable: true });
  const Obs = class { observe() {} disconnect() {} unobserve() {} };
  Object.assign(globalThis, { innerWidth: 1200, innerHeight: 800, requestAnimationFrame: (f) => setTimeout(() => f(performance.now()), 1), cancelAnimationFrame: clearTimeout, addEventListener: rien, removeEventListener: rien, matchMedia: () => ({ matches: false, addEventListener: rien }),
    getComputedStyle: () => ({ getPropertyValue: () => "" }), ResizeObserver: Obs, IntersectionObserver: Obs, MutationObserver: Obs, Image: class { decode() { return Promise.resolve(); } }, Audio: class { async play() {} }, Worker: class { postMessage() {} terminate() {} }, location: { hash: "", search: "", href: "" }, CSS: { escape: String } });
  process.on("unhandledRejection", (e) => erreurs.push(String(e?.stack || e))); process.on("uncaughtException", (e) => erreurs.push(String(e?.stack || e)));
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), "bt-ecran-")), copie = path.join(dossier, "app.mjs");
  fs.writeFileSync(copie, `${fs.readFileSync(new URL("app.js", R), "utf8").replace(/from "\.\//g, `from "${R.href}`)}\nexport const joue = (s) => eval(s);`);
  try { const { joue } = await import(pathToFileURL(copie)); await dors(250); return { joue, store, el, appels, colles, erreurs, dit: (n, d) => (ev[n] || []).forEach((f) => f(d)) }; }
  finally { fs.rmSync(dossier, { recursive: true, force: true }); }
}
