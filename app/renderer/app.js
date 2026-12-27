// BigiTools : interface
import { Marked } from "./vendor/marked.esm.js";
import { nameMask, maskPage, pathMask } from "./masque.js";
import { liveDecodeV, liveDecode, liveFind, liveReadAt, LIVE_CLASS, liveHash, ringRead, ringFind, ringSearch, ringLayout } from "./livecodec.js";
import { habille, THEMES } from "./habillage.js";

const COLLER = /Mac/.test(navigator.platform) ? "Cmd+V" : "Ctrl+V";
const G = window.bigitools;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Bulle d'aide « ? » : l'explication reste hors de l'interface, visible au survol ou au clic (une bulle flottante, jamais coupée).
const qtip = (text) => `<span class="qtip" tabindex="0" role="button" aria-label="Aide" data-tip="${esc(text)}">?</span>`;
{
  const pop = document.createElement("div");
  pop.className = "qtip-pop";
  pop.hidden = true;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(pop));
  let cur = null;
  const show = (el) => {
    cur = el; pop.textContent = el.dataset.tip; pop.hidden = false;
    const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
    pop.style.top = `${r.bottom + h + 12 > innerHeight ? r.top - h - 6 : r.bottom + 6}px`;
  };
  const hide = () => { cur = null; pop.hidden = true; };
  document.addEventListener("mouseover", (e) => { const t = e.target.closest?.(".qtip"); if (t) show(t); else if (cur && !e.target.closest?.(".qtip-pop")) hide(); });
  document.addEventListener("click", (e) => { const t = e.target.closest?.(".qtip"); if (t) { e.preventDefault(); e.stopPropagation(); cur === t && !pop.hidden ? hide() : show(t); } else hide(); }, true);
  document.addEventListener("focusin", (e) => { if (e.target.classList?.contains("qtip")) show(e.target); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
}
// dernières erreurs (pour « Signaler un bug ») : appels au moteur en échec, erreurs de l'interface
const BUG_ERRS = [];
const bugErr = (t) => { BUG_ERRS.push(`${new Date().toLocaleTimeString("fr-FR")} ${String(t).slice(0, 300)}`); if (BUG_ERRS.length > 30) BUG_ERRS.shift(); };
window.addEventListener("error", (e) => bugErr(`interface : ${e.message} (${String(e.filename || "").split("/").pop()}:${e.lineno})`));
window.addEventListener("unhandledrejection", (e) => bugErr(`interface : ${e.reason?.message || e.reason}`));
const call = (m, p) => G.call(m, p).catch((e0) => { const e = new Error(String(e0?.message || e0).replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, "")); bugErr(`moteur ${m} : ${e?.message || e}`); throw e; });

const state = { chars: [], key: null, char: null, raw: null, status: null, view: "chat" };
window.__state = state; // diagnostic (tests)

// ================================================================= utilitaires WoW
const CLASS_COLORS = { MAGE: "--c-mage", WARRIOR: "--c-warrior", PALADIN: "--c-paladin", HUNTER: "--c-hunter", ROGUE: "--c-rogue",
  PRIEST: "--c-priest", SHAMAN: "--c-shaman", WARLOCK: "--c-warlock", DRUID: "--c-druid" };
const classColor = (file) => `var(${CLASS_COLORS[file] || "--text"})`;
const classIcon = (file) => `wowicon://large/classicon_${String(file || "mage").toLowerCase()}`;
const icon = (name, size = "large") => `wowicon://${size}/${name || "inv_misc_questionmark"}`;

function moneyHTML(c) {
  if (c === null || c === undefined) return "—";
  c = Math.round(c);
  const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100;
  let out = "";
  if (g) out += `${g.toLocaleString("fr-FR")}<i class="g"></i>`;
  if (s || g) out += `${s}<i class="s"></i>`;
  out += `${cu}<i class="c"></i>`;
  return `<span class="money">${out}</span>`;
}
function ago(iso) {
  if (!iso || !(new Date(iso).getTime() > 0)) return "jamais";
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return "à l'instant";
  if (d < 3600) return `il y a ${Math.floor(d / 60)} min`;
  if (d < 86400) return `il y a ${Math.floor(d / 3600)} h`;
  return `il y a ${Math.floor(d / 86400)} j`;
}
function parseLink(link) {
  const m = /\|H(item|spell|quest):(-?\d+)[^|]*\|h\[([^\]]*)\]/.exec(link || "");
  if (!m) return null;
  const q = /\|cnIQ(\d)/.exec(link);
  return { kind: m[1], id: Number(m[2]), name: m[3], quality: q ? Number(q[1]) : null };
}
function questColor(qLevel, pLevel) {
  if (!qLevel || !pLevel) return "#ffd100";
  const d = qLevel - pLevel;
  if (d >= 5) return "#ff1a1a";
  if (d >= 3) return "#ff9a5c";
  if (d >= -2) return "#ffe066";
  const gray = pLevel <= 5 ? 5 : pLevel <= 39 ? Math.floor(pLevel / 10) + 5 : pLevel <= 59 ? Math.floor(pLevel / 5) + 1 : 9;
  return pLevel - qLevel > gray ? "#98a0a6" : "#7fd97f";
}
const REP = ["", "Détesté", "Hostile", "Inamical", "Neutre", "Amical", "Honoré", "Révéré", "Exalté"];
const REP_COLORS = ["", "#cc2222", "#ff0000", "#ee6622", "#e6d200", "#00b000", "#00c87a", "#00d2b4", "#00e1ff"];

// ================================================================= icônes et infobulles (Wowhead Forever)
const ttCache = new Map();
function getTooltip(kind, id) {
  const k = `${kind}:${id}`;
  if (!ttCache.has(k)) {
    if (ttCache.size > 1500) ttCache.delete(ttCache.keys().next().value);
    ttCache.set(k, call("tooltip", { kind, id }).catch(() => { setTimeout(() => ttCache.delete(k), 5000); return null; })); // échec : nouvel essai plus tard
  }
  return ttCache.get(k);
}
// Remplit les <img data-icon="item:123"> avec la vraie icône
function hydrateIcons(root = document) {
  for (const img of $$("img[data-icon]", root)) {
    const [kind, id] = img.dataset.icon.split(":");
    img.removeAttribute("data-icon");
    getTooltip(kind, Number(id)).then((t) => { if (t?.icon) img.src = icon(t.icon); });
  }
}

// Nettoie le HTML des infobulles Wowhead (pas de script, pas d'attribut on*, pas de lien javascript:)
function cleanHTML(html) {
  const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html");
  doc.querySelectorAll("script,iframe,object,embed,style,link,meta,form").forEach((n) => n.remove());
  doc.querySelectorAll("*").forEach((n) => {
    for (const a of [...n.attributes]) {
      if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name);
    }
  });
  return doc.body.firstChild.innerHTML;
}

const tipEl = $("#tooltip");
let tipFor = null;
// ---- mode tactile : écran tactile, iPad en second écran d'un Mac (Sidecar), stylet. Réglages : Automatique / Activé / Désactivé.
// Au toucher, l'infobulle s'ouvre et reste épinglée avec ses actions ; appui long = clic droit ; cibles plus grandes ; carte au doigt.
const TOUCH = { on: false, pin: null, lastLong: 0 };
function applyTouch(pref) {
  TOUCH.on = pref === "on" || ((pref || "auto") === "auto" && matchMedia("(any-pointer: coarse)").matches);
  document.body.classList.toggle("touch", TOUCH.on);
  if (!TOUCH.on) unpinTip();
}
G.settings.get().then((s) => { applyTouch(s.touch); habille({ choix: s.theme || "jeu" }); }).catch(() => applyTouch("auto"));
// thème choisi dans BigiUI, relu à chaque enregistrement du jeu
const themeDuJeu = () => call("themeDuJeu", { key: state.key }).then((t) => habille({ jeu: t || "givre" })).catch(() => {});
function unpinTip() { if (!TOUCH.pin) return; TOUCH.pin = null; tipFor = null; tipEl.classList.remove("show", "pinned"); }
// position près de l'élément touché (pas de curseur à suivre)
function placeTipAt(el) {
  const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let x = r.right + 58, y = r.top;
  if (x + w > innerWidth - 8) x = r.left - w - 10;
  if (x < 58) { x = Math.max(58, Math.min(innerWidth - w - 8, r.left)); y = r.bottom + 8; }
  if (y + h > innerHeight - 8) y = Math.max(8, (r.top - h - 8 > 8 ? r.top - h - 8 : innerHeight - h - 8));
  tipEl.style.left = x + "px"; tipEl.style.top = Math.max(8, y) + "px";
}
function pinTip(el, html) {
  TOUCH.pin = el;
  tipEl.classList.add("pinned");
  if (html != null) { tipFor = el; tipEl.innerHTML = html; tipEl.classList.add("show"); placeTipAt(el); return; }
  fillTip(el, null);
}
document.addEventListener("mouseover", (e) => {
  if (TOUCH.on || TOUCH.pin) return;
  const el = e.target.closest("[data-tt]");
  if (el) fillTip(el, e);
});
// e : événement souris (infobulle qui suit le curseur), ou null (épinglée près de l'élément, avec ses actions)
async function fillTip(el, e) {
  const [kind, id] = el.dataset.tt.split(":");
  const place = () => (e ? placeTip(e) : placeTipAt(el));
  tipFor = el;
  tipEl.innerHTML = `<span class="muted">Chargement…</span>`;
  place();
  tipEl.classList.add("show");
  const t = await getTooltip(kind, Number(id));
  if (tipFor !== el) return;
  const web = WOWHEAD_KINDS.has(kind) && /^\d+$/.test(id);
  tipEl.innerHTML = (t ? `${t.icon ? `<img class="tt-icon" src="${icon(t.icon)}">` : ""}${cleanHTML(t.html)}` : `<span class="muted">Pas d'infobulle disponible.</span>`) +
    (kind === "item" ? `<div class="tt-price" id="tt-price"></div>` : "") +
    (e ? (WOWHEAD_KINDS.has(kind) ? `<div class="tt-hint">Clic : ouvrir sur Wowhead${kind === "item" ? " · clic droit : comment l'obtenir" : ""}</div>` : "")
       : `<div class="tt-acts">${kind === "item" ? `<button class="btn small" data-tip-act="obtain">Comment l'obtenir</button>` : ""}${web ? `<button class="btn small ghost" data-tip-act="web">Wowhead</button>` : ""}<button class="btn small ghost" data-tip-act="close">Fermer</button></div>`);
  place();
  if (kind === "item") {
    const m = await itemMarketCached(Number(id));
    const box = $("#tt-price");
    if (tipFor !== el || !box) return;
    box.innerHTML = marketLines(m);
    if (!box.innerHTML) box.remove();
    place();
  }
}
// actions de l'infobulle épinglée
tipEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tip-act]"), el = TOUCH.pin;
  if (!b || !el) return;
  e.stopPropagation();
  const [kind, id] = (el.dataset.tt || "").split(":");
  unpinTip();
  if (b.dataset.tipAct === "obtain") openObtain(Number(id));
  else if (b.dataset.tipAct === "web") G.openExternal(`https://www.wowhead.com/forever/fr/${kind}=${id}`);
});
// toucher ailleurs ferme l'infobulle épinglée
document.addEventListener("pointerdown", (e) => {
  if (TOUCH.pin && !tipEl.contains(e.target) && !TOUCH.pin.contains(e.target)) unpinTip();
}, true);
// appui long (doigt, stylet, ou souris en mode tactile) = clic droit : « Comment l'obtenir » sur un objet, sinon le texte d'aide de l'élément
let longP = null;
document.addEventListener("pointerdown", (e) => {
  clearTimeout(longP?.t); longP = null;
  if (e.button !== 0 || (!TOUCH.on && e.pointerType === "mouse") || e.target.closest("#map-stage")) return;
  const el = e.target.closest('[data-tt^="item:"], [title]');
  if (!el) return;
  longP = { x: e.clientX, y: e.clientY, el, t: setTimeout(() => {
    if (Date.now() - TOUCH.lastLong < 1500) return; // le clic droit natif de l'appui long est déjà passé
    TOUCH.lastLong = Date.now(); longP.fired = true;
    if (el.matches('[data-tt^="item:"]')) { unpinTip(); openObtain(Number(el.dataset.tt.split(":")[1])); }
    else if (el.title) pinTip(el, esc(el.title));
  }, 550) };
}, true);
document.addEventListener("pointermove", (e) => { if (longP && Math.hypot(e.clientX - longP.x, e.clientY - longP.y) > 10) { clearTimeout(longP.t); longP = null; } }, true);
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => { if (longP && !longP.fired) { clearTimeout(longP.t); longP = null; } }, true);
// le clic qui termine un appui long ne déclenche rien d'autre
document.addEventListener("click", (e) => { if (longP?.fired) { e.preventDefault(); e.stopPropagation(); longP = null; } }, true);
// prix et possessions d'un objet, pour les infobulles (cache d'une minute)
const MARKET = new Map();
async function itemMarketCached(id) {
  const k = `${state.key}:${id}`, c = MARKET.get(k);
  if (c && Date.now() - c.t < 60000) return c.v;
  const v = await call("itemMarket", { id, key: state.key }).catch(() => null);
  if (v) { if (MARKET.size > 2000) MARKET.clear(); MARKET.set(k, { t: Date.now(), v }); }
  return v;
}
function marketLines(m) {
  if (!m) return "";
  const out = [];
  if (m.ah && !m.bound) out.push(`<span class="k">HV</span> ${moneyShort(m.ah.value)} <span class="k">· ${esc(m.ah.source)} ${esc(ago(m.ah.at))}</span>`);
  if (m.tsm?.min && !m.bound && m.tsm.min < (m.ah?.value || 0) * 0.85) out.push(`<span class="k">Moins cher en vente</span> ${moneyShort(m.tsm.min)} <span class="k">(${pl(m.tsm.auctions, "enchère")})</span>`);
  if (m.region?.soldPerDay != null && !m.bound) out.push(`<span class="k">Ventes</span> ${perDayTxt(m.region.soldPerDay)} par jour<span class="k">${m.region.saleRate != null ? ` · ${Math.round(m.region.saleRate * 100)} % des enchères partent` : ""} (région)</span>`);
  if (m.vendorSell) out.push(`<span class="k">PNJ</span> ${moneyShort(m.vendorSell)}`);
  if (m.held?.length) {
    const tot = m.held.reduce((s, h) => s + h.count, 0);
    out.push(`<span class="k">Inventaire</span> ${tot} <span class="k">· ${m.held.map((h) => `${esc(charLabel(h.char))} ${h.count} (${esc(h.where)})`).join(", ")}</span>`);
  }
  return out.join("<br>");
}
// Clic sur un objet, un PNJ, une quête, un sort ou un objet au sol (chat, sacs, équipement…) : sa page Wowhead Forever
const WOWHEAD_KINDS = new Set(["item", "npc", "quest", "spell", "object"]);
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-tt]");
  if (!el) return;
  const [kind, id] = el.dataset.tt.split(":");
  if (TOUCH.on) { // au toucher : l'infobulle s'ouvre, épinglée, avec Wowhead et « Comment l'obtenir » (toucher encore = fermer)
    e.preventDefault();
    if (TOUCH.pin === el) unpinTip(); else pinTip(el);
    return;
  }
  if (!WOWHEAD_KINDS.has(kind) || !/^\d+$/.test(id)) return;
  e.preventDefault();
  G.openExternal(`https://www.wowhead.com/forever/fr/${kind}=${id}`);
});
document.addEventListener("mousemove", (e) => { if (tipFor && !TOUCH.pin) placeTip(e); });
document.addEventListener("mouseout", (e) => {
  if (TOUCH.pin) return;
  const el = e.target.closest("[data-tt]");
  if (el && !el.contains(e.relatedTarget)) { tipFor = null; tipEl.classList.remove("show"); }
});
function placeTip(e) {
  const pad = 18, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  let x = e.clientX + pad + 50, y = e.clientY + pad;
  if (x + w > innerWidth - 8) x = e.clientX - w - pad;
  if (y + h > innerHeight - 8) y = innerHeight - h - 8;
  tipEl.style.left = x + "px";
  tipEl.style.top = Math.max(8, y) + "px";
}

function slotHTML({ id, link, count, quality, empty, dura, title, lie } = {}) {
  const p = link ? parseLink(link) : null;
  const itemId = id ?? p?.id;
  const q = quality ?? p?.quality;
  if (!itemId) return `<div class="slot empty" style="background-image:url('${empty || "btasset://a/ui/empty-slot.png"}')" ${title ? `title="${esc(title)}"` : ""}></div>`;
  return `<div class="slot q${q ?? 1}" data-tt="item:${itemId}"${lie ? ' data-lie="1"' : ""}><img class="icon" src="${icon()}" data-icon="item:${itemId}">${count > 1 ? `<span class="count">${count}</span>` : ""}${dura ? `<span class="dura">${dura}</span>` : ""}</div>`;
}

// ================================================================= fenêtre et navigation
$$("[data-w]").forEach((b) => b.addEventListener("click", () => G.win(b.dataset.w)));
$("#w-top").addEventListener("click", async () => { const on = await G.win("top"); $("#w-top").classList.toggle("on", !!on); });

// écran en échec : message et bouton, jamais un chargement sans fin
function failBox(box, e, retry) {
  if (!box) return;
  box.innerHTML = `<div class="empty-note">${esc(e?.message || e || "Lecture impossible.")}<div style="margin-top:10px"><button class="btn small">Réessayer</button></div></div>`;
  box.querySelector("button").addEventListener("click", retry);
}
const RUNS = {};
const run = (k) => { const n = (RUNS[k] = (RUNS[k] || 0) + 1); return () => RUNS[k] === n; }; // vrai tant qu'aucun appel plus récent n'est parti
const pl = (n, one, many = one + "s") => `${typeof n === "number" ? n.toLocaleString("fr-FR") : n} ${n > 1 ? many : one}`;
// clavier : lignes et en-têtes cliquables atteints par Tab, activés par Entrée ou Espace
const KEYS = 'role="button" tabindex="0"';
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('[role="button"][tabindex="0"]:not(button):not(.qtip)')) { e.preventDefault(); e.target.click(); }
});
// fenêtres : Échap ferme celle du dessus, le focus revient où il était
let dlgFrom = null;
for (const d of $$(".bug-dlg")) new MutationObserver(() => {
  if (!d.hidden) { dlgFrom = document.activeElement; if (!d.contains(dlgFrom)) d.querySelector("textarea, input, button")?.focus(); }
  else if (dlgFrom?.isConnected) { dlgFrom.focus(); dlgFrom = null; }
}).observe(d, { attributeFilter: ["hidden"] });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const d = $$(".bug-dlg:not([hidden])").pop();
  if (d) { e.stopImmediatePropagation(); d.hidden = true; }
}, true);

const VIEW_BOX = { guide: "#gd-pick", addons: "#addon-installed", whispers: "#mp-log", settings: "#settings-body", inventory: "#inv-body", ah: "#ah-body", access: "#acc-grid" };
function show(view) {
  state.view = view;
  habille({ page: view });
  char3dLeave(view !== "character");
  if (view === "chat" && chatMapOpen) mapMount("chat"); // la carte du chat reprend sa place
  if (view === "guide" && GUIDE.page === "run") mapMount("guide");
  $$("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
  const draw = ({ guide: renderGuideTab, addons: loadAddons, character: () => { renderCharacter(); applyCharMode(); }, quests: renderQuests, access: renderAccess, map: renderMap, inventory: renderInventory, ah: renderAH, whispers: () => renderWhispers().then(loadWhispers), settings: renderSettings })[view];
  return Promise.resolve().then(draw).catch((e) => { bugErr(`page ${view} : ${e?.message || e}`); if (state.view === view) failBox(view === "guide" && $("#gd-pick").hidden ? $("#gd-home") : $(VIEW_BOX[view]), e, () => show(view)); });
}
$$("#tabs button").forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));

// ================================================================= données du perso
async function loadChars(opt) {
  try { state.chars = await call("characters"); }
  catch (e) { if (!state.chars?.length) { state.chars = []; renderSidebar(); } throw e; }
  if (!state.key || !state.chars.find((c) => c.key === state.key)) state.key = state.chars[0]?.key ?? null;
  await loadChar(opt);
}
let loadSeq = 0; // une réponse arrivée après un autre choix de personnage est ignorée
// live = mise à jour en direct : la page affichée n'est redessinée que si elle en dépend, jamais pendant une saisie, sans perdre le défilement
const LIVE_VIEWS = new Set(["character", "quests", "inventory", "access"]), RELOAD_VIEWS = new Set([...LIVE_VIEWS, "guide", "ah", "whispers"]);
// autre personnage : ce qui était calculé pour le précédent ne doit ni s'afficher ni servir
let persoSuivi = null;
function persoChange() { GUIDE.data = GUIDE.frameKey = null; guideChain = null; QD.data = null; qgRender();
  // trajet, fiche et quête choisis sur la carte pour l'autre personnage
  MAPV.focus = MAPV.gameTarget = MAPV.pin = MAPV.poiSel = null;
  if (chatMapOpen) closeChatMap(); else MAPV.plan = null;
  // fiche d'objet et donjon ouverts : la fiche se ferme, le donjon se relit pour le nouveau personnage
  obtainTok++; $("#obtain").hidden = true;
  if (DMODE.nameEn) openDungeonMode(DMODE.nameEn, DMODE.auto);
}
async function loadChar({ live = false, views = LIVE_VIEWS } = {}) {
  const tok = ++loadSeq, key = state.key;
  if (key !== persoSuivi) { persoSuivi = key; persoChange(); }
  if (!key) { state.char = state.raw = state.rawKey = null; renderSidebar(); return; }
  let r;
  try { r = await Promise.all([call("character", { key }), call("rawCharacter", { key })]); }
  catch (e) { if (tok === loadSeq && !live) toast(`Personnage non chargé : ${esc(e.message)}`); return; }
  if (tok !== loadSeq) return;
  if (LIVE.inv && LIVE.invKey !== key) { liveInvReset(); LIVE.invKey = key; }
  [state.char, state.raw] = r; state.rawKey = key;
  if (state.raw?.bank) { delete state.raw.bank["-1"]; if (!Object.keys(state.raw.bank).length) state.raw.bank = null; } // trousseau enregistré comme banque (addon jusqu'à 0.16)
  MAPV.rev = (MAPV.rev || 0) + 1; // quêtes et métiers ont pu changer : repères relus à l'affichage, les anciens restent dessinés jusque-là
  guideRefresh(); // guide de donjon : le /reload confirme les étapes
  if (GUIDE.on) qgRefresh(true);
  if (MAPV.drawnZone && !DMAP.key && state.view === "map") showDrawnZone(zoneById(MAPV.drawnZone)); // carte dessinée : ses repères viennent d'être vidés
  renderSidebar();
  if (!live || !$("#goal-box .goal-pick")) renderGoal(); // choix d'un objectif en cours : un objet ramassé ne referme pas le formulaire
  setBackground();
  themeDuJeu();
  if (state.view === "chat") { if ($("#resume")) fillResume(); return; } // accueil du Conseiller : résumé du perso choisi
  if (!live) return show(state.view);
  const box = $(`.view[data-view="${state.view}"]`), busy = document.activeElement;
  if (!views.has(state.view) || (box?.contains(busy) && /^(INPUT|TEXTAREA|SELECT)$/.test(busy.tagName))) { if (state.view === "map") mapRedraw(); return; }
  const tops = box ? [box, ...$$("*", box)].filter((e) => e.scrollTop > 0).map((e) => [e, e.id, e.scrollTop]) : [];
  await show(state.view);
  for (const [e, id, top] of tops) { const t = e.isConnected ? e : id && document.getElementById(id); if (t) t.scrollTop = top; }
}

// décor de la page et couleur : habillage.js
function setBackground() { habille({ classe: state.raw?.classFile || "" }); }

function renderSidebar() {
  const c = state.char, r = state.raw;
  if (!c) {
    $("#char-card").innerHTML = noChar();
    return;
  }
  const xp = r.xp || {};
  const pct = xp.max ? Math.min(100, (xp.cur / xp.max) * 100) : 0;
  const rested = xp.max && xp.rested ? Math.min(100 - pct, (xp.rested / xp.max) * 100) : 0;
  $("#char-card").innerHTML = `
    <div class="char-head">
      <div class="char-name" style="color:${classColor(r.classFile)}">${esc(r.name)}</div>
      <div class="char-niv" title="Niveau">${r.level ?? "?"}</div>
      <div class="char-sub">${esc(r.race)} ${esc(r.class)} · ${esc(r.realm)}</div>
      ${r.guild ? `<div class="char-guild">&lt;${esc(r.guild.name)}&gt;</div>` : ""}
    </div>
    ${r.level < 60 ? `<div class="xpbar" title="Expérience">
      <div class="fill" style="width:${pct}%"></div><div class="rested" style="left:${pct}%;width:${rested}%"></div><div class="ticks"></div>
      <div class="txt">${(xp.cur ?? 0).toLocaleString("fr-FR")} / ${(xp.max ?? 0).toLocaleString("fr-FR")} (${pct.toFixed(1).replace(".", ",")} %)${xp.rested ? ` · repos ${xp.rested.toLocaleString("fr-FR")}` : ""}</div>
    </div>` : ""}
    <div class="char-meta">
      <div class="row"><span>Or</span><span>${moneyHTML(r.money)}</span></div>
      <div class="row"><span>Zone</span><span>${esc(r.position?.subzone || "")}${r.position?.subzone ? ", " : ""}${esc(r.position?.zone || "?")}</span></div>
      <div class="row"><span>Pierre de foyer</span><span>${esc(r.bind || "?")}</span></div>
      <div class="row"><span>Données</span><span>${ago(c.updated)}</span></div>
    </div>`;
  const alts = state.chars;
  $("#alts").hidden = alts.length < 2;
  // liste défilante (le titre reste en place) : il peut y avoir beaucoup de persos
  $("#alts").innerHTML = `<div class="label">Personnages <span class="muted">${alts.length}</span></div><div class="alt-list">` + alts.map((a) => `
    <div class="alt ${a.key === state.key ? "active" : ""}" ${KEYS} data-key="${esc(a.key)}">
      <img src="${classIcon(classFileOf(a.class))}"><span style="color:${classColor(classFileOf(a.class))}">${esc(a.name)}</span>
      <span class="muted small">${esc(a.realm)}</span><span class="lv">${a.level ?? ""}</span></div>`).join("") + `</div>`;
  $("#alts .alt.active")?.scrollIntoView({ block: "nearest" });
  $$("#alts .alt").forEach((el) => el.addEventListener("click", () => { state.key = el.dataset.key; $$("#alts .alt").forEach((x) => x.classList.toggle("active", x === el)); loadChar(); }));
}
const CLASS_FR = { Mage: "MAGE", Guerrier: "WARRIOR", Guerrière: "WARRIOR", Paladin: "PALADIN", Chasseur: "HUNTER", Chasseresse: "HUNTER",
  Voleur: "ROGUE", Voleuse: "ROGUE", Prêtre: "PRIEST", Prêtresse: "PRIEST", Chaman: "SHAMAN", Chamane: "SHAMAN", Démoniste: "WARLOCK", Druide: "DRUID", Druidesse: "DRUID" };
const classFileOf = (name) => CLASS_FR[name] || "MAGE";

// ================================================================= barre d'état
// relevé le plus récent réellement importé, tous comptes confondus ; echec : un fichier au moins n'a pas pu l'être
function releveLu(s) {
  const de = (n) => (s.files || []).filter((f) => f.file === n), l = de("BigiTools.lua").length ? de("BigiTools.lua") : de("Grimoire.lua");
  return { at: l.map((f) => f.lu || (f.echec ? null : f.modified)).filter(Boolean).sort().pop() || null, echec: l.find((f) => f.echec)?.echec || null };
}
const causeImport = (e) => (/disk is full|ENOSPC/i.test(e) ? "Disque plein : libérer de la place." : `Relevé non importé (${e}).`);
async function refreshStatus() {
  try {
    state.status = await call("status");
    const s = state.status;
    const g = releveLu(s), fresh = g.at && !g.echec && Date.now() - new Date(g.at).getTime() < 6 * 3600e3;
    $("#st-data").innerHTML = `<span class="dot ${fresh ? "" : "warn"}"></span>Données du jeu : <b>${g.echec ? "import en échec" : g.at ? ago(g.at) : "aucune"}</b>`;
    $("#st-data").title = g.echec ? `${causeImport(g.echec)} Dernier relevé lu : ${g.at ? ago(g.at) : "aucun"}.` : "";
    const m = s.markets?.[0], tsm = (await call("tsmStatus").catch(() => null))?.realms?.find((r) => r.at);
    $("#st-ah").innerHTML = tsm ? `Prix TSM : <b>${ago(tsm.at)}</b>` : m ? `Prix de l'HV : <b>${esc(frDay(m.lastScan))}</b>` : "Prix de l'HV : aucun";
    $("#st-game").innerHTML = s.gameDbBuilt ? `Base du jeu : <b>${new Date(s.gameDbBuilt).toLocaleDateString("fr-FR")}</b>` : "";
  } catch (e) { if (/Base du jeu absente/.test(e.message)) $("#st-data").innerHTML = `<span class="dot warn"></span>Base du jeu à construire`; } // sinon : moteur en redémarrage
}
// flèche en jeu : suit-elle le guide affiché ? Le jeu ne lit un nouveau guide (Plan.lua) qu'au /reload.
// Réponse exacte par la liaison en direct (guide réellement chargé), sinon d'après le dernier /reload connu du moteur.
const PLAN_SEEN = new Map();
function planArrowHTML(d) {
  const p = PLAN_SEEN.get(state.key) || d?.plan, live = LIVE.state && Date.now() - LIVE.at < 15000, id = LIVE.pages?.[8];
  if (!d?.guideId || d.finished) return "";
  if (live && LIVE.who && LIVE.who !== state.key) {
    const c = state.chars.find((c) => c.key === state.key);
    return `<div class="gd-arrow wait">Flèche en jeu : visible une fois connecté avec ${c ? esc([c.name, c.realm].filter(Boolean).join(" · ")) : "ce personnage"}.</div>`;
  }
  if (!p?.ids?.includes(d.guideId)) return `<div class="gd-arrow wait">Flèche en jeu : préparation du guide…</div>`;
  const exact = live && id && Date.now() - id.at < 60000;
  if (exact && liveHash(d.guideId) === id.plan) return `<div class="gd-arrow">✓ La flèche en jeu suit ce guide.</div>`;
  if (exact && p.ids.some((x) => liveHash(x) === id.plan)) return `<div class="gd-arrow wait">Flèche en jeu : elle suit déjà un autre guide de la suite, pas celui affiché ici.</div>`;
  if (live && !exact && Date.now() - LIVE.since < 8000) return `<div class="gd-arrow wait">Flèche en jeu : vérification…</div>`;
  if (!live && !p.reload) return `<div class="gd-arrow wait">Flèche en jeu : vérifiée dès que le jeu est ouvert.</div>`;
  // jeu lu en direct sans page 8 : l'addon chargé date d'avant sa mise à jour, seul un /reload règle les deux
  return `<div class="gd-arrow todo"><b>Taper /reload en jeu</b><span>${exact || p.reload ? "La flèche ne suit pas encore ce guide." : "Nécessaire pour mettre la flèche à jour."}</span></div>`;
}
// moteur arrêté (redémarrages en échec) : visible jusqu'à son retour, avec l'erreur en infobulle
function engineState(down) {
  let el = $("#st-engine");
  if (!down) { el?.remove(); return; }
  if (!el) {
    el = document.createElement("span"); el.id = "st-engine";
    $("#st-live").before(el);
    toast(`<b>Moteur arrêté</b><div class="muted small">Redémarrage automatique en cours. Les données affichées ne sont plus mises à jour.</div>`);
  }
  el.innerHTML = `<span class="dot off"></span>Moteur arrêté, nouvel essai…`;
  el.title = down.error || "";
}
G.onService(async (m) => {
  if (m.event === "down") engineState(m.data || {});
  if (m.event === "ready") engineState(null);
  if (m.event === "importRate") refreshStatus();
  if (m.event === "plan" && m.data) { PLAN_SEEN.set(m.data.key, m.data); qgRender(); }
  if (m.event === "updated" || m.event === "ready") {
    call("liveGeo").then((g) => { if (g && g.t !== LIVE.geo?.t) { LIVE.geo = g; LIVE.hintGeo = g.cols ? { cols: g.cols } : null; } }).catch(() => {});
    AHV.cache = {}; // sacs, banque et courrier ont pu changer
    ACC.v++; ACC.data = null; // accès à recalculer avec les nouvelles données
    bugNames().catch(() => {}); // pseudos à masquer, prêts même si le moteur tombe en panne ensuite
    await loadChars({ live: true, views: RELOAD_VIEWS }).catch(() => {});
    refreshStatus();
  }
});

// ================================================================= conseiller (chat)
const md = new Marked({
  gfm: true, breaks: true,
  renderer: {
    html({ text }) { return esc(text); },
    link(token) {
      const label = this.parser.parseInline(token.tokens);
      const m = /^wow:(item|npc|quest|spell|object)\/(\d+)/.exec(token.href || "");
      if (m) {
        const [, kind, id] = m;
        const ic = kind === "item" || kind === "spell" ? `<img src="${icon()}" data-icon="${kind}:${id}">` : "";
        return `<span class="wowlink ${kind === "item" ? "itemlink" : ""}" data-tt="${kind}:${id}" data-kind="${kind}" data-id="${id}">${ic}${label}</span>`;
      }
      // lieu : wow:map/<zone>/<x>/<y> -> un clic montre l'endroit sur la carte du chat
      const mp = /^wow:map\/([^\/]+)\/([\d.]+)\/([\d.]+)/.exec(token.href || "");
      if (mp) {
        let zone = mp[1];
        try { zone = decodeURIComponent(zone); } catch { /* « % » isolé dans la réponse : gardé tel quel */ }
        return `<span class="maplink" data-zone="${esc(zone.replace(/_/g, " "))}" data-x="${mp[2]}" data-y="${mp[3]}">${label}</span>`;
      }
      if (/^https:\/\//.test(token.href)) return `<a href="${esc(token.href)}" data-ext="1">${label}</a>`;
      return label;
    },
  },
});
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-ext]");
  if (a) { e.preventDefault(); G.openExternal(a.getAttribute("href")); }
});
// Colore les liens d'objets selon leur qualité
async function colorItemLinks(root) {
  for (const el of $$(".wowlink.itemlink:not([data-q])", root)) {
    el.dataset.q = "1";
    getTooltip("item", Number(el.dataset.id)).then((t) => { if (t && t.quality !== undefined) el.classList.add(`q${t.quality}`); });
  }
}

const TOOLS = {
  guide_etat: ["Lecture du guide", "inv_misc_book_11"], guide_ajuster: ["Réajustement du guide", "inv_misc_book_11"], guides_liste: ["Comparaison des guides", "inv_misc_book_11"],
  persos: ["Liste des personnages", "achievement_character_human_male"], perso: ["Lecture du personnage", "spell_holy_mindvision"],
  historique_perso: ["Historique", "inv_misc_pocketwatch_01"], journal_activite: ["Journal d'activité", "inv_misc_pocketwatch_02"],
  ou_est_objet: ["Recherche dans les sacs", "inv_misc_bag_10"], chercher: ["Recherche dans la base", "inv_misc_spyglass_02"],
  fiche_quete: ["Fiche de quête", "inv_misc_note_01"], fiche_pnj: ["Fiche PNJ", "inv_misc_head_human_01"],
  fiche_objet: ["Fiche objet", "inv_misc_gem_01"], fiche_objet_au_sol: ["Fiche objet au sol", "inv_box_01"],
  vols: ["Trajets aériens", "ability_mount_wyvern_01"], wowhead: ["Wowhead", "inv_misc_book_11"],
  hv_marches: ["Marchés HV", "inv_misc_coin_01"], prix: ["Vérification des prix", "inv_misc_coin_02"],
  bonnes_affaires: ["Bonnes affaires", "inv_misc_coin_03"], mp: ["Messages privés", "inv_letter_15"], mp_contacts: ["Contacts", "inv_letter_15"],
  sql: ["Archives", "inv_misc_gear_01"],
  addons_installes: ["Addons installés", "trade_engineering"], addons_verifier_maj: ["Vérification des mises à jour", "inv_misc_pocketwatch_01"],
  addons_anciens: ["Anciens addons", "inv_misc_bag_08"], addons_top: ["Addons populaires", "inv_misc_book_11"], addon_fiche: ["Fiche CurseForge", "inv_misc_note_01"],
  addon_installer: ["Installation de l'addon", "inv_misc_enggizmos_01"], addon_mettre_a_jour: ["Mise à jour", "inv_misc_enggizmos_01"],
  addons_tout_mettre_a_jour: ["Mise à jour globale", "inv_misc_enggizmos_01"], carte: ["Carte", "inv_misc_map_01"], savoir: ["Fiches Forever", "inv_misc_book_09"],
  plan_metier: ["Plan de métier", "trade_engineering"], recolte: ["Zones de récolte", "trade_mining"], trouver: ["Recherche du plus proche", "inv_misc_spyglass_02"], addon_desinstaller: ["Désinstallation de l'addon", "inv_misc_bag_10"], WebSearch: ["Recherche web", "inv_misc_map_01"], WebFetch: ["Lecture d'une page web", "inv_misc_map02"],
};
const toolInfo = (name) => TOOLS[String(name).replace(/^mcp__bigitools__/, "")] || [String(name), "inv_misc_questionmark"];

let conv = { current: null, list: [], addons: null };
let streaming = null; // { msg, ch, model, pendingBreak }

// Deux « canaux » de discussion : le Conseiller et la console Addons (session Claude séparée)
const CH = {
  main: { box: "#messages", input: "#prompt", get conv() { return currentConv(); } },
  addons: { box: "#addon-log", input: "#addon-prompt",
    get conv() { return (conv.addons ||= { id: "addons", title: "Addons", sessionId: null, created: Date.now(), messages: [] }); } },
  // bulle IA de l'onglet Guide : sa propre conversation, qui connaît le guide et l'étape affichée
  guide: { box: "#gd-msgs", input: "#gd-prompt",
    // une conversation par perso et par guide (changer de guide ne mélange pas les échanges)
    get conv() { const k = guideConvKey(); conv.guides ||= {}; return (conv.guides[k] ||= { id: "guide", title: "Guide", sessionId: null, created: Date.now(), messages: [] }); } },
};

function newConversation(title = "Nouvelle conversation", jeu) {
  const c = { id: crypto.randomUUID(), title, ...(jeu ? { jeu: true } : {}), sessionId: null, created: Date.now(), messages: [] };
  conv.list.unshift(c);
  conv.current = c.id;
  saveConv();
  renderMessages();
  prewarm();
  return c;
}

// ---- mode Rapide / Approfondi (mémorisé dans les réglages)
let chatMode = "auto";
function setMode(m) {
  chatMode = ["auto", "rapide", "approfondi"].includes(m) ? m : "auto";
  $$("#mode button").forEach((b) => b.classList.toggle("on", b.dataset.mode === chatMode));
}
$$("#mode button").forEach((b) => b.addEventListener("click", () => { setMode(b.dataset.mode); G.settings.set({ mode: chatMode }); prewarm(); }));

// Claude est préparé pendant que la question se tape : la réponse part sans temps de démarrage, et rien ne tourne (200 Mo) si on
// ne lui demande rien
let warmAt = 0;
function prewarm() {
  if (streaming) return;
  warmAt = Date.now();
  G.chat.prewarm({ ch: "main", sessionId: currentConv()?.sessionId || null, mode: chatMode });
}

// ---- conversation longue : chaque réponse relit tout l'historique
const LONG_CTX = 60000;
function updateLongConv() {
  const c = currentConv();
  const box = $("#long-conv");
  if (!box) return;
  if (!c?.ctx || c.ctx < LONG_CTX) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<span>Conversation longue : réponses ralenties ${qtip(`${Math.round(c.ctx / 1000)} k tokens relus à chaque message. Une nouvelle conversation rétablit la vitesse.`)}</span><span class="grow"></span><button class="btn small" id="long-new">Nouvelle conversation</button>`;
  $("#long-new").addEventListener("click", () => { if (streaming) return toast("Réponse en cours."); newConversation(); });
}
const currentConv = () => conv.list.find((c) => c.id === conv.current);
function guideConvKey() { try { return GUIDE.convKey || "_"; } catch { return "_"; } }
// 60 conversations gardées, et à part les 40 dernières ouvertes depuis le jeu (une par question) : elles ne chassent pas les autres
const convGardees = () => { let a = 0, b = 0; return conv.list.filter((c) => (c.jeu ? ++b <= 40 : ++a <= 60)); };
const saveConv = () => G.conv.save({ current: conv.current, list: convGardees(), addons: conv.addons ? { ...conv.addons, messages: conv.addons.messages.slice(-60) } : null,
  guides: Object.fromEntries(Object.entries(conv.guides || {}).filter(([, v]) => v.messages.length).slice(-15).map(([k, v]) => [k, { ...v, messages: v.messages.slice(-60) }])) });

function msgHTML(m, i) {
  if (m.role === "user") {
    const pic = (n, alt) => `<a class="shot" href="#" data-screen="${esc(n)}"><img src="screen://s/${encodeURIComponent(n)}" alt="${alt}"></a>`;
    const shot = (m.screen ? pic(m.screen, "Screen du jeu") : "") +
      (m.screens?.length ? `<div class="shots">${m.screens.map((n) => pic(n, "Image collée")).join("")}</div>` : "");
    return `<div class="msg user"><div class="body"><div class="who">Joueur<span class="t">${new Date(m.t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div><div class="bubble">${shot}${esc(m.text)}</div></div></div>`;
  }
  const tools = (m.tools || []).map((t, k) => {
    const [label, ic] = toolInfo(t.name);
    const live = m.streaming && k === m.tools.length - 1 && !m.textAfterTool;
    return `<span class="toolchip ${live ? "live" : ""}" title="${esc(t.detail || "")}"><img src="${icon(ic)}">${esc(label)}${t.detail ? ` : ${esc(t.detail)}` : ""}</span>`;
  }).join("");
  return `<div class="msg bot${m.instant ? " instant" : ""}" data-i="${i}"><img class="avatar" src="wowicon://large/inv_misc_book_09"><div class="body">
    <div class="who">BigiTools<span class="t">${new Date(m.t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div>
    ${tools ? `<div class="tools">${tools}</div>` : ""}
    <div class="bubble">${m.text ? md.parse(m.text) : ""}${m.streaming ? '<span class="cursor"></span>' : ""}</div>
    ${m.error ? `<div class="meta" style="color:#ff6b6b">${esc(m.error)}</div>` : ""}
    ${m.meta ? `<div class="meta">${esc(m.meta)}</div>` : ""}</div></div>`;
}

const EMPTY = {
  main: () => `<div class="empty-chat">
      <img class="big" src="wowicon://large/inv_misc_book_09">
      <h1>Poser une question ${qtip("Accès au personnage (quêtes, équipement, talents, sacs, banque, réputations, métiers), à la base du jeu Forever, à l'historique des prix de l'HV et aux messages privés.")}</h1>
      <div class="suggests">${["Prochaine étape ?", "Quêtes à rendre maintenant ?", "Bonnes affaires à l'HV en ce moment ?",
        "Améliorations d'équipement disponibles à l'HV ?", "Où farmer de l'étoffe de tisse-mage ?", "Or total sur tous les personnages ?"]
        .map((x) => `<button>${esc(x)}</button>`).join("")}</div>
      <div class="resume" id="resume"></div></div>`,
  guide: () => `<div class="empty-note" style="padding:8px 4px">Assistant du guide ${qtip("Connaît l'étape affichée. Explique une étape, prend en compte une quête déjà faite ou réajuste le guide.")}
      <div class="suggests" style="margin-top:10px">${["Expliquer cette étape", "Emplacement exact ?", "Quête déjà faite", "Pourquoi ce guide ?"].map((x) => `<button>${esc(x)}</button>`).join("")}</div></div>`,
  addons: () => `<div class="empty-note" style="padding:10px 6px">Gestion des addons ${qtip("Recherche, installation, mise à jour et désinstallation d'addons. Sauvegarde avant chaque changement.")}
      <div class="suggests" style="margin-top:12px">${["Mettre à jour tous les addons", "Addon pour repérer les rares", "Addon pour monter les métiers",
        "Addons en double ?"].map((x) => `<button>${esc(x)}</button>`).join("")}</div></div>`,
};

function renderMessages(chKey = "main") {
  const ch = CH[chKey];
  const c = ch.conv;
  const box = $(ch.box);
  if (!box) return;
  if (!c || !c.messages.length) {
    box.innerHTML = EMPTY[chKey]();
    $$(".suggests button", box).forEach((b) => b.addEventListener("click", () => sendPrompt(b.textContent, chKey)));
    if (chKey === "main") { fillResume(); updateLongConv(); }
    return;
  }
  box.innerHTML = c.messages.map(msgHTML).join("");
  hydrateIcons(box);
  colorItemLinks(box);
  box.scrollTop = box.scrollHeight;
  if (chKey === "main") updateLongConv();
}

let raf = null;
function renderStreaming() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = null;
    if (!streaming) return;
    const ch = CH[streaming.ch];
    const c = ch.conv;
    const box = $(ch.box);
    if (!c || !box) return;
    const i = c.messages.indexOf(streaming.msg);
    const el = $(`.msg[data-i="${i}"]`, box);
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    if (el) el.outerHTML = msgHTML(streaming.msg, i).replace('"msg bot', '"msg bot suite'); else renderMessages(streaming.ch);
    hydrateIcons(box);
    colorItemLinks(box);
    if (atBottom) box.scrollTop = box.scrollHeight;
  });
}

// qui : personnage en jeu d'où vient la question (false : pas encore enregistré) ; absent : le personnage affiché
async function sendPrompt(text, chKey = "main", { screen, label, instant, mode, qui, saisie } = {}) {
  text = String(text || "").trim();
  if (streaming) return;
  // Images collées ou glissées : jointes au message tapé (pas aux screens du bouton ni aux suggestions)
  const pend = saisie ? attached[chKey] : null;
  if (pend?.some((p) => !p.name)) return; // une image est encore en cours d'enregistrement
  const screens = pend?.length ? pend.map((p) => p.name) : null;
  if (!text && !screens) return;
  const shown = text; // ce que le joueur a tapé, affiché tel quel dans sa bulle
  if (screens) {
    if (!text) text = screens.length > 1 ? "Regarde ces images et aide-moi." : "Regarde cette image et aide-moi.";
    text = `[${screens.length > 1 ? `${screens.length} images collées` : "Image collée"} par le joueur dans la conversation (capture d'écran du jeu, d'un site ou d'autre chose, sans bande BigiTools) : appuie-toi dessus.]\n\n${text}`;
  }
  const question = shown || "Que montre cette image ?"; // texte brut du joueur, pour le tri Auto (sans dossier ni contexte)
  if (chKey === "main" && !currentConv()) newConversation();
  const ch = CH[chKey];
  const c = ch.conv;
  if (!c.messages.length && chKey === "main" && c.title === "Nouvelle conversation") c.title = (label || shown || "Image collée").slice(0, 70);
  const rang = conv.list.indexOf(c); // la dernière utilisée en tête : au-delà de soixante, ce sont les plus anciennes qui partent
  if (rang > 0) { conv.list.splice(rang, 1); conv.list.unshift(c); }
  c.messages.push({ role: "user", text: label || shown, t: Date.now(), ...(screen ? { screen } : {}), ...(screens ? { screens } : {}) });
  if (screens) { dropPics(attached[chKey]); attached[chKey] = []; renderAttach(chKey); }
  if (instant) c.messages.push({ role: "bot", text: instant, tools: [], t: Date.now(), instant: true });
  const bot = { role: "bot", text: "", tools: [], t: Date.now(), streaming: true };
  c.messages.push(bot);
  streaming = { msg: bot, ch: chKey };
  if (!screen && $(ch.input).value.trim() === shown) { $(ch.input).value = ""; autoGrow(); } // un brouillon en cours reste là quand la question vient d'ailleurs
  setBusy(true);
  saveConv(); // la question est gardée même si l'app se ferme avant la réponse
  renderMessages(chKey);
  const perso = qui === undefined ? state.key : qui || null; // le même jusqu'au bout, même si un autre est affiché entre-temps
  const failed = (msg) => { if (streaming?.msg !== bot) return; bot.streaming = false; bot.error = msg; streaming = null; setBusy(false); saveConv(); renderMessages(chKey); jeuSansReponse(chKey); };
  try {
  const r = perso === state.rawKey ? state.raw : perso ? await call("rawCharacter", { key: perso }).catch(() => null) : null;
  let context = qui === false ? "la question vient d'un personnage que BigiTools n'a pas encore enregistré (il le sera au prochain /reload) : ne jamais répondre avec les données d'un autre personnage"
    : r ? `${perso === state.key ? "perso affiché" : "perso en jeu, qui pose la question"} = ${perso} (${r.race} ${r.class} niveau ${r.level}, ${r.position?.subzone || ""} ${r.position?.zone || ""})` : "";
  // état lu en direct sur l'écran du jeu (liaison Live.lua) : plus frais que le dernier /reload
  const lv = qui === undefined ? liveState() : quiJoue() === qui || (!qui && !quiJoue()) ? LIVE.state : null;
  if (lv && Date.now() - LIVE.at < 10000) {
    await mapEnsure().catch(() => {}); // noms des zones
    const zn = zoneById(lv.mapID)?.name || `carte ${lv.mapID}`;
    context += `. EN DIRECT (il y a ${Math.round((Date.now() - LIVE.at) / 1000)} s) : ${zn} ${lv.x == null ? "(position inconnue)" : `${lv.x.toFixed(1)}, ${lv.y.toFixed(1)}`}, niveau ${lv.level}`
      + (lv.hp != null ? `, vie ${lv.hp} %` : "") + (lv.mp != null ? `, mana ${lv.mp} %` : "") + (lv.combat ? ", EN COMBAT" : "") + (lv.dead ? ", MORT" : "")
      + (lv.taxi ? ", en vol" : lv.mounted ? ", à monture" : "") + (lv.quest ? `, quête suivie #${lv.quest}${lv.questDone ? " (terminée)" : ""}` : "") + liveDetails();
  }
  // objectif actif du perso : le Conseiller oriente sa réponse vers sa prochaine étape
  if (chKey === "main" && perso) {
    const g = await call("goalStatus", { key: perso }).catch(() => null);
    if (g && !g.done) context += `. OBJECTIF ACTIF du joueur : ${g.label}${g.progress ? ` (${g.progress})` : ""}${g.next ? `, prochaine étape : ${g.next.text}` : ""}`;
  }
  if (chKey === "addons") context = `console de gestion des addons de l'app. ${context}`;
  if (chKey === "guide") {
    context = `bulle « Assistant du guide » de l'onglet Guide. ${context}`;
    const d = GUIDE.data;
    if (d && !d.error && !d.none && !d.finished && Array.isArray(d.lines)) text = `[Guide en cours : « ${d.guide} » (${d.src === "polestar" ? "Polestar" : "RestedXP"}), étape ${d.shopping ? "achats" : etapeDe(d)} ; affiché : ${d.lines.map((l) => l.text + (l.progress ? ` ${l.progress.have}/${l.progress.need}` : "")).join(" | ")}${d.also?.length ? ` ; en chemin : ${d.also.map((l) => l.text).join(" | ")}` : ""}${d.why ? ` ; pourquoi : ${d.why}` : ""}${d.notes?.length ? ` ; notes du guide : ${d.notes.join(" / ")}` : ""}]\n\n${text}`;
    else text = `[Aucun guide en cours dans l'onglet Guide]\n\n${text}`;
  }
  // Nouvelle session : l'app joint le dossier du perso (évite à Claude d'aller le chercher)
  const avecDossier = async (t) => {
    const dossier = (chKey === "main" || chKey === "guide") && perso ? await call("brief", { key: perso }).catch(() => "") : "";
    return dossier ? `[Dossier BigiTools : données de l'addon au dernier /reload]\n${dossier}\n[Fin du dossier]\n\n${t}` : t;
  };
  const brut = text;
  if (!c.sessionId) text = await avecDossier(text);
  if (streaming?.msg !== bot) return; // arrêté pendant la préparation
  const envoi = { ch: chKey, prompt: text, sessionId: c.sessionId, context, screen, screens, mode: mode || chatMode, question, charKey: perso };
  streaming.renvoie = async () => { // conversation effacée par Claude Code : une seule reprise, dans une neuve
    streaming.renvoie = null; c.sessionId = null;
    const prompt = await avecDossier(brut);
    if (streaming?.msg !== bot) return;
    toast("Conversation expirée chez Claude : reprise à partir de cette question.");
    const r2 = await G.chat.send({ ...envoi, prompt, sessionId: null }).catch((e) => ({ error: e.message }));
    if (r2?.error) failed(r2.error);
  };
  const res = await G.chat.send(envoi);
  if (res?.error) failed(res.error);
  } catch (e) { bugErr(`envoi du message : ${e?.message || e}`); failed(`Message non envoyé : ${e?.message || e}`); }
}
// Arrêt : le processus prévient en se fermant ; s'il n'y en avait aucun, l'interface est libérée ici
async function stopChat() {
  const cur = streaming;
  const n = await G.chat.stop().catch(() => 0);
  if (n || !cur || streaming !== cur) return;
  cur.stopped = true;
  cur.msg.streaming = false; streaming = null; setBusy(false); saveConv(); renderMessages(cur.ch); jeuSansReponse(cur.ch);
}

function setBusy(b) {
  $("#send").hidden = b;
  $("#stop").hidden = !b;
  $("#addon-send").hidden = b;
  $("#gd-send").hidden = b;
  $("#gd-ia-stop").hidden = !b;
  $("#addon-stop").hidden = !b;
  $("#st-claude").innerHTML = b ? `<span class="dot"></span>Réponse en cours…` : "";
}

G.chat.onPerdue(({ ch: perdu }) => {
  if (streaming?.ch !== perdu) return;
  if (streaming.renvoie) return void streaming.renvoie();
  const { msg, ch } = streaming; msg.streaming = false; msg.error = "Conversation introuvable chez Claude : en ouvrir une nouvelle."; streaming = null; setBusy(false); saveConv(); renderMessages(ch); jeuSansReponse(ch);
});
G.chat.onSession(({ sessionId, model }) => {
  if (!streaming) return;
  if (sessionId) CH[streaming.ch].conv.sessionId = sessionId;
  streaming.model = model;
});
G.chat.onRoute(({ mode, by }) => {
  if (!streaming) return;
  streaming.route = `Auto → ${mode === "approfondi" ? "Approfondi" : "Rapide"} (${by})`;
  $("#st-claude").innerHTML = `<span class="dot"></span>Réponse en cours… <span class="muted small">${esc(streaming.route)}</span>`;
});
G.chat.onTurn(() => { if (streaming?.msg.text && !streaming.msg.text.endsWith("\n\n")) streaming.pendingBreak = true; });
G.chat.onDelta(({ text }) => {
  if (!streaming) return;
  if (streaming.pendingBreak) { streaming.msg.text += "\n\n"; streaming.pendingBreak = false; }
  streaming.msg.text += text;
  if (streaming.msg.tools.length) streaming.msg.textAfterTool = true;
  renderStreaming();
});
G.chat.onTool(({ name, input, phase }) => {
  if (!streaming) return;
  // l'agent montre quelque chose sur la carte : on l'ouvre à côté du chat
  if (phase === "input" && input && /(^|__)carte$/.test(name)) openChatMap({ quete: input.quete, lieu: input.lieu, itineraire: input.itineraire });
  if (phase === "input" && input && /(^|__)trouver$/.test(name) && input.quoi) chatFind(input);
  // installer ou retirer un addon : jamais sans un clic du joueur (le Conseiller ne fait que demander)
  if (phase === "input" && input && /(^|__)addon_installer$/.test(name) && input.ref) addonConfirm("install", input, streaming.ch);
  if (phase === "input" && input && /(^|__)addon_desinstaller$/.test(name) && input.cle) addonConfirm("uninstall", input, streaming.ch);
  if (phase === "input" && input && /(^|__)addon_mettre_a_jour$/.test(name) && input.cle) addonConfirm("update", input, streaming.ch);
  if (phase === "input" && /(^|__)addons_tout_mettre_a_jour$/.test(name)) addonConfirm("updateAll", input || {}, streaming.ch);
  if (phase === "input" && input && /(^|__)recolte$/.test(name) && !/d[ée]pe/i.test(input.metier || "")) openChatMap({ noeuds: { metier: input.metier, noeud: input.noeud, zone: input.zone } });
  const tools = streaming.msg.tools;
  if (phase === "start") { tools.push({ name }); streaming.msg.textAfterTool = false; }
  else if (phase === "input" && input) {
    const t = [...tools].reverse().find((x) => x.name === name && !x.detail) || tools[tools.length - 1];
    if (t) t.detail = describeInput(input);
  }
  renderStreaming();
});
function describeInput(i) {
  if (i.quoi) return String(i.quoi).slice(0, 60);
  if (i.lieu && typeof i.lieu === "object") return String(i.lieu.nom || `${i.lieu.zone} ${i.lieu.x}, ${i.lieu.y}`).slice(0, 60);
  if (i.quete && !i.objet) return `quête #${i.quete}`;
  const v = i.objet ?? i.texte ?? i.lieu ?? i.contact ?? i.perso ?? i.query ?? i.ref ?? i.cle ?? i.url ?? (i.id ? `#${i.id}` : null) ?? i.section ?? "";
  return String(v).slice(0, 60);
}
G.chat.onDone(({ result, sessionId, cost, durationMs, isError, erreur, contextTokens }) => {
  if (!streaming) return;
  if (sessionId) CH[streaming.ch].conv.sessionId = sessionId;
  if (contextTokens) CH[streaming.ch].conv.ctx = contextTokens;
  const m = streaming.msg;
  if (!m.text && result) m.text = result;
  if (isError) m.error = `Claude a signalé une erreur.${erreur ? ` ${erreur}` : ""}`;
  if (isError && /^(Not logged in|Invalid API key)|Please run \/login/i.test(m.text || erreur || "")) { m.text = ""; m.error = "Claude Code n'est pas connecté. Ouvrir un terminal, saisir « claude », se connecter, puis réessayer."; }
  m.meta = `${(durationMs / 1000).toFixed(1)} s${streaming.route ? ` · ${streaming.route}` : ""}${streaming.model ? ` · ${streaming.model}` : ""}${contextTokens ? ` · contexte ${Math.round(contextTokens / 1000)} k` : ""}${cost ? ` · équivalent API ${cost.toFixed(3)} $ (inclus dans l'abonnement)` : ""}`;
  if (IA && streaming.ch === "main" && (IA.gps || m.text)) { if (!IA.gps) clipGame(`/bt dit ${shortAnswer(m.text)}`).then((ok) => { if (ok) playReady(); else toast("<b>Réponse non copiée pour le jeu</b><div class=\"muted small\">Presse-papiers occupé par un autre programme. La réponse reste lisible ici.</div>"); }); IA = null; } // question du jeu : réponse sans lieu -> résumé collable en jeu
});
G.chat.onExit(({ code, stderr }) => {
  const chKey = streaming?.ch || "main";
  const c = CH[chKey].conv;
  if (streaming) {
    const m = streaming.msg;
    m.streaming = false;
    if (code && !m.text) m.error = `Claude s'est arrêté (code ${code}). ${stderr || ""}`.trim();
    streaming = null;
    jeuSansReponse(chKey);
  }
  setBusy(false);
  if (c) { c.updated = Date.now(); saveConv(); }
  renderMessages(chKey);
  if (chKey === "guide" || chKey === "main") qgRefresh(true);
  if (chKey === "addons" && addonResetPending !== null) { const n = addonResetPending; addonResetPending = null; resetAddonConsole(n); }
  // Claude a pu installer ou retirer des addons : on rafraîchit
  if (chKey === "addons" || /addon/i.test(c?.messages?.at(-1)?.tools?.map((t) => t.name).join(" ") || "")) loadAddons();
  setTimeout(nextScreen, 300);
});

// ================================================================= screens envoyés depuis le jeu (bouton BigiTools)
const screenQueue = [];
// question du jeu restée sans réponse (échec, arrêt) : le jeu le sait, la réponse suivante n'est pas pour lui, la file continue
function jeuSansReponse(ch) {
  if (IA && ch === "main") { if (!IA.gps) clipGame("/bt dit Pas de réponse cette fois : voir l'application BigiTools."); IA = null; }
  setTimeout(nextScreen, 300);
}
const SCREEN_PROMPT = "Je t'envoie un screen pris en jeu avec le bouton BigiTools. La bande en bas de l'image (agrandie en 2e image) commence par ma question " +
  "(ligne « Question : »), puis donne ma position, mon orientation, ma quête suivie et ma cible, en direct. Réponds d'abord à ma question en t'appuyant sur ce que je vois. " +
  "Si je n'ai pas posé de question, aide-moi d'après le screen : où je suis, où aller et quoi faire ensuite, ou explique ce qu'il montre (objet, mob, fenêtre, erreur).";
let tgaDit = false;
G.onScreenPlein?.(() => toast("Capture non enregistrée : disque plein ou dossier protégé."));
G.onScreenFormat?.(() => { if (tgaDit) return; tgaDit = true; toast("Capture au format TGA : illisible par l'app. Choisir JPG dans les options du jeu."); });
G.onScreen((s) => { screenQueue.push({ ...s, qui: quiJoue() }); nextScreen(); });
let screenBusy = false;
// une question tapée dans l'app est partie pendant la préparation : celle du jeu attend son tour
const occupe = (s) => { if (streaming) { screenQueue.unshift(s); IA = null; } return !!streaming; };
// personnage qui a posé la question ou pris la capture, noté à ce moment-là ; pas encore annoncé : attendu quelques secondes
async function quiDemande(s) {
  for (let i = 0; s.qui === null && i < 32; i++) { await new Promise((r) => setTimeout(r, 250)); const q = quiJoue(); if (q === undefined) break; s.qui = q; }
  return s.qui === null ? false : s.qui;
}
async function nextScreen() {
  if (streaming || screenBusy || !screenQueue.length) return;
  screenBusy = true;
  try {
    const s = screenQueue.shift();
    IA = { gps: false }; clipGame("/bt attente"); playSound("recv"); // un Ctrl+V trop tôt ne colle pas un vieux texte dans le chat
    if (state.view !== "chat") show("chat");
    const heure = new Date(s.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const qui = await quiDemande(s), fiche = qui === undefined ? state.key : qui || null; // jeu non lu : personnage affiché
    if (s.kind === "question") {
      // question tapée en jeu (/bt) : pas d'image ; la position en direct sert à la carte instantanée
      const L = LIVE.state && Date.now() - LIVE.at < 15000 && (!qui || quiJoue() === qui) ? LIVE.state : null; // un autre joue depuis : pas sa position
      let instant = null, zone = null;
      if (L?.mapID) {
        const facts = { mapID: L.mapID, x: L.x == null ? null : Math.round(L.x * 10) / 10, y: L.y == null ? null : Math.round(L.y * 10) / 10, facing: L.facing != null ? Math.round((L.facing / (2 * Math.PI)) * 8) % 8 : null, level: L.level, questID: L.quest || null, questComplete: !!L.questDone };
        zone = await call("zoneName", { mapID: L.mapID }).catch(() => null);
        instant = (await call("screenFacts", { facts, key: fiche }).catch(() => null))?.text || null;
      }
      if (occupe(s)) return;
      newConversation(`En jeu${zone ? ` : ${zone}` : ""} (${heure})`, true);
      const prompt = `Question posée en jeu (commande /bt, sans screen) : ${s.text}${instant ? `\n\n[Faits calculés par l'app d'après la position en direct, déjà affichés au joueur]\n${instant}` : ""}`;
      await sendPrompt(prompt, "main", { label: `En jeu : ${s.text}`, instant, mode: chatMode, qui });
      return;
    }
    // Données lues dans le code-barres de la bande : carte instantanée calculée sans IA
    let instant = null, zone = null;
    if (s.facts?.mapID) {
      zone = await call("zoneName", { mapID: s.facts.mapID }).catch(() => null);
      const f = await call("screenFacts", { facts: s.facts, key: fiche }).catch(() => null);
      instant = f?.text || null;
    }
    // Chaque screen ouvre une conversation neuve : contexte court, donc réponse rapide. Les questions de suite s'y enchaînent.
    if (occupe(s)) return;
    newConversation(`Screen${zone ? ` : ${zone}` : ""} (${heure})`, true);
    let prompt = instant ? `${SCREEN_PROMPT}\n\n[Faits calculés par l'app, déjà affichés au joueur]\n${instant}` : SCREEN_PROMPT;
    const lvl = s.facts?.level, dbLvl = qui === undefined ? state.raw?.level : state.chars?.find((c) => c.key === qui)?.level;
    if (lvl && dbLvl && lvl !== dbLvl) prompt += `\n\n[Niveau en direct sur la bande : ${lvl}. Le dossier dit ${dbLvl} car il date du dernier /reload : le bon est ${lvl}.]`;
    await sendPrompt(prompt, "main", { screen: s.name, label: `Screen du jeu (${heure})`, instant, mode: "rapide", qui });
  } finally { screenBusy = false; }
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a.shot");
  if (!a) return;
  e.preventDefault();
  const v = document.createElement("div");
  v.className = "shot-view";
  v.innerHTML = `<img src="screen://s/${encodeURIComponent(a.dataset.screen)}">`;
  v.addEventListener("click", () => v.remove());
  document.body.appendChild(v);
});

// ================================================================= images collées (Ctrl+V) ou glissées dans une conversation
// Chaque image est convertie en JPEG ici (accepte PNG, WebP, GIF, BMP…), réduite à 2560 px, puis rangée par l'app
// à côté des screens du bouton. Elle part avec le prochain message du canal.
const attached = { main: [], addons: [] }; // canal -> [{ id, name?, url }]
const MAX_PICS = 6;
function renderAttach(chKey, err) {
  const box = $(`${CH[chKey].input}-attach`);
  if (!box) return;
  const list = attached[chKey];
  box.hidden = !list.length && !err;
  box.innerHTML = list.map((p) => `<div class="pic ${p.name ? "" : "loading"}" style="background-image:url('${p.url}')" title="Image jointe au prochain message">
    <button data-id="${p.id}" title="Retirer">×</button></div>`).join("") + (err ? `<span class="err">${esc(err)}</span>` : "");
  $$("button", box).forEach((b) => b.addEventListener("click", () => {
    dropPics(attached[chKey].filter((p) => p.id === b.dataset.id));
    attached[chKey] = attached[chKey].filter((p) => p.id !== b.dataset.id);
    renderAttach(chKey);
  }));
}
async function toJPEG(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
  const cv = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
  const g = cv.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height); // fond des images transparentes
  g.drawImage(bmp, 0, 0, cv.width, cv.height);
  bmp.close();
  return new Uint8Array(await (await cv.convertToBlob({ type: "image/jpeg", quality: 0.9 })).arrayBuffer());
}
const dropPics = (l) => l.forEach((p) => URL.revokeObjectURL(p.url)); // aperçu retiré : l'image collée est libérée de la mémoire
async function addImages(chKey, files) {
  files = [...files].filter((f) => f.type.startsWith("image/"));
  if (!files.length) return false;
  const room = MAX_PICS - attached[chKey].length;
  if (room <= 0) { renderAttach(chKey, `${MAX_PICS} images maximum par message.`); return true; }
  for (const f of files.slice(0, room)) {
    const p = { id: crypto.randomUUID(), url: URL.createObjectURL(f) };
    attached[chKey].push(p);
    renderAttach(chKey);
    try {
      const r = await G.saveImage(await toJPEG(f));
      if (r?.error) throw new Error(r.error);
      p.name = r.name;
      renderAttach(chKey);
    } catch (e) {
      dropPics([p]);
      attached[chKey] = attached[chKey].filter((x) => x !== p);
      renderAttach(chKey, `Image refusée : ${e.message || e}`);
    }
  }
  if (files.length > room) renderAttach(chKey, `${MAX_PICS} images maximum par message.`);
  $(CH[chKey].input).focus();
  return true;
}
for (const chKey of Object.keys(CH)) {
  const input = $(CH[chKey].input);
  const composer = input?.closest(".composer");
  if (!input || !composer) continue;
  input.addEventListener("paste", (e) => {
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    if (!e.clipboardData.getData("text/plain")) e.preventDefault(); // image seule : rien à coller dans le texte
    addImages(chKey, files);
  });
  composer.addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); composer.classList.add("dragging"); } });
  composer.addEventListener("dragleave", (e) => { if (!composer.contains(e.relatedTarget)) composer.classList.remove("dragging"); });
  composer.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); composer.classList.remove("dragging"); addImages(chKey, e.dataTransfer.files); });
}
// Un fichier lâché ailleurs dans la fenêtre ne doit pas remplacer l'app par l'image
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => {
  e.preventDefault();
  // Lâché sur la vue Conseiller hors de la zone de saisie : on l'accepte quand même
  if (e.dataTransfer?.files?.length && state.view === "chat") addImages("main", e.dataTransfer.files);
});

const autoGrow = () => { for (const sel of ["#prompt", "#addon-prompt", "#gd-prompt"]) { const t = $(sel); if (!t) continue; t.style.height = "auto"; t.style.height = Math.min(180, t.scrollHeight) + "px"; } };
$("#prompt").addEventListener("input", autoGrow);
$("#prompt").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendPrompt($("#prompt").value, "main", { saisie: true }); } });
$("#send").addEventListener("click", () => sendPrompt($("#prompt").value, "main", { saisie: true }));
$("#stop").addEventListener("click", stopChat);
$("#conv-new").addEventListener("click", () => { if (streaming) return toast("Réponse en cours."); newConversation(); });
$("#conv-history").addEventListener("click", (e) => {
  e.stopPropagation();
  const box = $("#conv-list");
  box.classList.toggle("open");
  box.innerHTML = conv.list.length ? conv.list.map((c) => `<div class="conv-item" ${KEYS} data-id="${c.id}">${esc(c.title)}<div class="d">${new Date(c.updated || c.created).toLocaleString("fr-FR")} · ${c.messages.length} messages</div></div>`).join("")
    : `<div class="empty-note">Aucune conversation.</div>`;
  $$(".conv-item", box).forEach((el) => el.addEventListener("click", () => {
    if (streaming) return toast("Réponse en cours.");
    conv.current = el.dataset.id; saveConv(); renderMessages(); box.classList.remove("open"); prewarm();
  }));
});
document.addEventListener("click", (e) => { if (!e.target.closest("#conv-list")) $("#conv-list").classList.remove("open"); });

// Depuis les autres panneaux : « demander à BigiTools »
function ask(text) { if (streaming) return toast("Réponse en cours."); show("chat"); sendPrompt(text); }

// ================================================================= personnage
const PAPERDOLL_LEFT = [[1, "head"], [2, "neck"], [3, "shoulder"], [15, "back"], [5, "chest"], [4, "shirt"], [19, "tabard"], [9, "wrists"]];
const PAPERDOLL_RIGHT = [[10, "hands"], [6, "waist"], [7, "legs"], [8, "feet"], [11, "finger"], [12, "rfinger"], [13, "trinket"], [14, "trinket"]];
const PAPERDOLL_BOTTOM = [[16, "mainhand"], [17, "offhand"], [18, "ranged"]];

function renderCharacter() {
  const c = state.char, r = state.raw;
  const body = $("#character-body");
  $("#char-empty").hidden = !!c;
  if (!c) $("#char-empty").outerHTML = noChar().replace("<div", '<div id="char-empty"');
  $("#char-grid").hidden = !c;
  if (!c) { $("#char-rest").innerHTML = ""; return; }
  $("#char-fresh").textContent = `Équipement enregistré ${ago(c.lastSeenBySection?.equipment)}`;
  const eq = r.equipment || {};
  const dura = r.durability || {};
  const line = ([slot, tex], right) => {
    const link = eq[slot];
    const p = link ? parseLink(link) : null;
    const d = dura[slot];
    const low = d && d[1] ? d[0] / d[1] < 0.25 : false;
    const s = slotHTML({ link, empty: `btasset://a/ui/slot-${tex}.png`, dura: low ? `${d[0]}/${d[1]}` : null });
    const name = p ? `<div class="nm q${p.quality ?? 1}">${esc(p.name)}</div>` : `<div class="nm muted">—</div>`;
    const info = (c.equipment || []).find((e) => e.slot === slot);
    const il = info?.ilvl ? `<div class="il">niv. d'objet ${info.ilvl}</div>` : "";
    return `<div class="slotline">${s}<div style="min-width:0">${name}${il}</div></div>`;
  };
  const t = c.talents;
  const reps = r.reputations || [];
  const repHeaders = [...new Set(reps.map((x) => x.header || "Autres"))];
  // Métiers d'après les compétences actuelles (la liste de recettes enregistrée peut dater d'un ancien métier)
  const PROF_NAMES = ["Alchimie", "Forge", "Enchantement", "Ingénierie", "Travail du cuir", "Couture", "Cuisine", "Secourisme", "Minage"];
  const profMap = new Map();
  for (const s of r.skills || []) if (PROF_NAMES.includes(s.name) && (!profMap.has(s.name) || profMap.get(s.name).rank < s.rank)) profMap.set(s.name, s);
  const profs = [...profMap.values()];
  const skills = (r.skills || []).filter((s, i, all) => s.max > 1 && !profMap.has(s.name) && all.findIndex((x) => x.name === s.name) === i);
  // Grille fixe : seules les zones autour de la vue 3D sont réécrites (la vue 3D garde son état)
  $("#char-left").innerHTML = PAPERDOLL_LEFT.map((s) => line(s)).join("");
  $("#char-right").innerHTML = PAPERDOLL_RIGHT.map((s) => line(s, true)).join("");
  $("#char-bottom").innerHTML = PAPERDOLL_BOTTOM.map((s) => line(s)).join("");
  $("#char-title").innerHTML = `<img class="crest" src="${classIcon(r.classFile)}">
    <div><h2 style="color:${classColor(r.classFile)}">${esc(r.name)}</h2>
    <div class="muted">Niveau ${r.level ?? "?"} · ${esc(r.race || "")} ${esc(r.class || "")}</div></div>`;
  $("#char-rest").innerHTML = `
    <div class="frame panel char-stats">
      <div class="statbox">
        <span>Or</span><span>${moneyHTML(r.money)}</span>
        <span>Expérience</span><span>${r.xp?.max ? `${Math.round((r.xp.cur / r.xp.max) * 100)} %` : "—"}</span>
        <span>Repos</span><span>${r.xp?.rested ? r.xp.rested.toLocaleString("fr-FR") + " xp" : "aucun"}</span>
        <span>Pierre de foyer</span><span>${esc(r.bind || "?")}</span>
        <span>Position</span><span>${esc(r.position?.zone || "?")} ${r.position?.x ? `(${r.position.x}, ${r.position.y})` : ""}</span>
        <span>Quêtes terminées</span><span>${(r.completedQuests || []).length.toLocaleString("fr-FR")}</span>
        ${statRows(r.stats)}
      </div>
      <button class="btn" id="ask-gear">Analyser l'équipement</button>
    </div>
    <div class="cols2" style="margin-top:18px">
      <div class="frame panel">
        <h3>Talents</h3><hr class="gold">
        ${t ? (t.trees || []).map((tr) => `<div class="talent-tree"><div class="tt"><span>${esc(tr.name)}</span><span>${tr.points}</span></div>
          <div class="tl">${tr.talents.length ? tr.talents.map(esc).join(" · ") : '<span class="muted">—</span>'}</div></div>`).join("")
          + (t.pointsFree ? `<div class="gold">${pl(t.pointsFree, "point")} à dépenser</div>` : "") : `<div class="muted">Non enregistrés.</div>`}
        <h3 style="margin-top:16px">Métiers</h3><hr class="gold">
        ${profs.length ? profs.map((p) => `<div class="prof-row">${bar(p.name, p.rank, p.max, "#2f6bd6", (r.professions?.[p.name]?.recipes || []).length ? `${r.professions[p.name].recipes.length} recettes connues` : "")}${p.rank < p.max ? `<button class="btn small ghost" data-plan="${esc(p.name)}" title="Le chemin le moins cher jusqu'à ${p.max}">Plan de montée</button>` : ""}</div>`).join("") : `<div class="muted small">Aucun métier.</div>`}
        <h3 style="margin-top:16px">Compétences</h3><hr class="gold">
        ${skills.map((s) => bar(s.name, s.rank, s.max, "#6b4f17")).join("") || '<div class="muted">—</div>'}
      </div>
      <div class="frame panel">
        <h3>Réputations</h3><hr class="gold">
        ${repHeaders.map((h) => `<div class="rep-h">${esc(h)}</div>` + reps.filter((x) => (x.header || "Autres") === h).map((x) => {
          const span = (x.max ?? 0) - (x.min ?? 0);
          const v = (x.value ?? 0) - (x.min ?? 0);
          const pct = span > 0 ? Math.max(0, Math.min(100, (v / span) * 100)) : 100;
          return `<div class="rep"><span>${esc(x.name)}</span><div class="bar"><div class="f" style="width:${pct}%;background:${REP_COLORS[x.reaction] || "#888"}"></div>
            <div class="t">${REP[x.reaction] || ""}${span > 0 ? ` ${v.toLocaleString("fr-FR")}/${span.toLocaleString("fr-FR")}` : ""}</div></div></div>`;
        }).join("")).join("")}
      </div>
    </div>`;
  hydrateIcons(body);
  char3dShow(state.key, r);
  $$("[data-plan]", body).forEach((b) => b.addEventListener("click", () => showSkillPlan(b.dataset.plan)));
  $("#ask-gear").addEventListener("click", () => ask("Analyse mon équipement actuel : quelles pièces sont les plus faibles pour mon niveau, et quels upgrades réalistes je peux viser (quêtes, donjons, HV avec prix) ?"));
}
// ================================================================= plan de montée d'un métier
// Étapes (de tel niveau à tel niveau : N × recette), d'où vient chaque recette, liste de courses, coût total.
async function showSkillPlan(prof) {
  const ov = document.createElement("div");
  ov.className = "plan-overlay";
  ov.innerHTML = `<div class="frame plan-box"><div class="plan-head"><h2>${esc(prof)}</h2><span class="grow"></span><button class="btn small ghost" data-close>Fermer</button></div>
    <div class="plan-body"><div class="muted"><span class="spinner"></span>Calcul du chemin le moins cher…</div></div></div>`;
  document.body.appendChild(ov);
  const echap = (e) => { if (e.key === "Escape") close(); }, close = () => { ov.remove(); document.removeEventListener("keydown", echap); };
  document.addEventListener("keydown", echap);
  ov.addEventListener("click", (e) => { if (e.target === ov || e.target.closest("[data-close]")) close(); });
  const p = await call("skillPlan", { key: state.key, prof }).catch((e) => ({ error: e.message || String(e) }));
  const body = $(".plan-body", ov);
  if (!p || p.error) { body.innerHTML = `<div class="error-text">${esc(p?.error || "Calcul impossible.")}</div>`; return; }
  if (!p.steps.length) { body.innerHTML = `<div>${esc(p.note || "Rien à monter.")}</div>`; return; }
  const item = (id, name) => `<span class="wowlink itemlink" data-tt="item:${id}" data-kind="item" data-id="${id}"><img src="${icon()}" data-icon="item:${id}">${esc(name)}</span>`;
  const dot = (c) => `<span class="pc" style="background:${c}"></span>`;
  body.innerHTML = `
    <div class="plan-sum"><div><div class="big">${p.from} → ${p.to}</div><div class="muted small">niveau actuel → maximum du rang</div></div>
      <div><div class="big">${moneyHTML(p.totalCopper)}</div><div class="muted small">coût estimé des composants${p.ah ? ` · HV ${esc(p.ah)}` : ""}</div></div></div>
    <h3>Étapes</h3>
    <div class="plan-steps">${p.steps.map((s) => s.recipe ? `<div class="ps">
        <div class="lv">${s.from} → ${s.to}</div>
        <div class="what"><b>${s.crafts} ×</b> ${s.recipe.item ? item(s.recipe.item, s.recipe.name) : `<span class="wowlink" data-tt="spell:${s.recipe.spell}" data-kind="spell" data-id="${s.recipe.spell}">${esc(s.recipe.name)}</span>`}
          <div class="muted small">${dot("#ff9a5c")}${s.recipe.colors[0]} ${dot("#ffe066")}${s.recipe.colors[1]} ${dot("#7fd97f")}${s.recipe.colors[2]} ${dot("#98a0a6")}${s.recipe.colors[3]}
            · ${esc(s.costEach)} l'une${s.recipe.known === false ? ` · <span class="gold">à apprendre : ${esc(s.recipe.source?.text || "")}</span>` : s.recipe.known ? " · connue" : s.recipe.source ? ` · ${esc(s.recipe.source.text)}` : ""}
            ${s.recipe.source?.type === "objet" ? ` · ${item(s.recipe.source.item.id, s.recipe.source.item.name)}` : ""}</div></div>
      </div>` : `<div class="ps"><div class="lv">${s.from} → ${s.to}</div><div class="what error-text">${esc(s.note)}</div></div>`).join("")}</div>
    <h3>Liste de courses</h3>
    <div class="plan-shop">${p.shopping.map((x) => `<div class="sh"><span class="n">${x.n} ×</span>${item(x.id, x.name)}
      <span class="muted small">${x.from}${x.unit ? ` · ${esc(x.unit)} l'unité` : ""}</span><span class="t">${x.total ? esc(x.total) : "?"}</span></div>`).join("")}</div>
    <div class="plan-notes">${p.notes.map((n) => `<div>• ${esc(n)}</div>`).join("")}</div>
    <div style="margin-top:14px"><button class="btn" data-ask>Analyser ce plan</button></div>`;
  hydrateIcons(body);
  colorItemLinks(body);
  $("[data-ask]", body).addEventListener("click", () => { close(); ask(`Regarde mon plan pour monter ${prof} de ${p.from} à ${p.to} (outil plan_metier) : est-ce le bon chemin, où acheter ou farmer les composants, et où apprendre les recettes ?`); });
}

// ================================================================= perso en 3D (wow.export dans un <webview>)
// wow.export lit les fichiers du jeu installé et dessine le perso avec son équipement. Il démarre à la première
// ouverture de l'onglet (≈ 40 s, plus la première fois : téléchargement de sa liste de fichiers), puis reste chargé.
// On n'affiche que sa vue 3D ; son panneau d'apparence (visage, coiffure…) s'ouvre avec le bouton « Apparence ».
const RACE_IDS = { Human: 1, Orc: 2, Dwarf: 3, NightElf: 4, Scourge: 5, Tauren: 6, Gnome: 7, Troll: 8, Goblin: 9, BloodElf: 10, Draenei: 11,
  Worgen: 22, Pandaren: 24, Nightborne: 27, HighmountainTauren: 28, VoidElf: 29, LightforgedDraenei: 30, ZandalariTroll: 31, KulTiran: 32,
  DarkIronDwarf: 34, Vulpera: 35, MagharOrc: 36, Mechagnome: 37 };
// Emplacement d'inventaire du jeu -> emplacement wow.export (épaule droite = 30, pas de case « à distance »)
const WEX_SLOTS = [1, 3, 4, 5, 6, 7, 8, 9, 10, 15, 16, 17, 19];
const C3D = { wv: null, info: null, phase: "idle", want: null, shown: null, looking: false, looks: {}, snaps: {} }; // looks : apparence choisie par perso (réglages)
const WEX_CSS = `
  html, body, #container, #content, #module-container, #tab-characters, .character-viewer-content, .preview-background { background: transparent !important; }
  #logo-background, #header, #footer, #toast, .preview-dropdown-overlay, .character-import-buttons, .right-panel, .character-export-container { display: none !important; }
  #content, #module-container, #tab-characters, .character-viewer-content, .char-preview, .preview-background, .ui-model-viewer {
    position: fixed !important; inset: 0 !important; width: auto !important; height: auto !important; margin: 0 !important; }
  .ui-model-viewer canvas { width: 100% !important; height: 100% !important; }
  #container { transform: none !important; width: auto !important; height: auto !important; }
  html:not(.bt-look) .left-panel { display: none !important; }
  .left-panel { top: 10px !important; bottom: 10px !important; left: 10px !important; height: auto !important; }
  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-thumb { background: #4d3c19; }`;

// Cadrage : la caméra de wow.export est réglée pour sa grande fenêtre, et la boîte englobante du modèle est bien
// trop large. On mesure la hauteur du corps sur sa géométrie posée (y vers le haut ; à défaut les sommets bruts)
// et on cadre le perso en pied, de face (face vers +z), quelle que soit sa race.
const WEX_FIT = `(() => {
  const ctx = require('./js/core').view.chrModelViewerContext;
  const ctl = ctx?.controls, cam = ctl?.camera, r = ctx?.getActiveRenderer?.();
  const v = r?.getBakedGeometry?.()?.vertices || r?.m2?.vertices;
  if (!cam || !v?.length) return 0;
  let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < v.length; i += 3) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
  const h = Math.min(Math.max(hi - lo, 0.5), 8);
  const cy = (lo + hi) / 2;
  const d = (h * 0.56) / Math.tan((cam.fov || 70) * Math.PI / 360);
  cam.position[0] = 0; cam.position[1] = cy + h * 0.06; cam.position[2] = d;
  cam.lookAt(0, cy, 0);
  ctl.target[0] = 0; ctl.target[1] = cy; ctl.target[2] = 0;
  ctl.update?.();
  return h; })()`;

function char3dStatus(text, error) {
  queueMicrotask(char3dUI);
  const s = $("#char3d-status");
  s.hidden = !text;
  s.classList.toggle("error", !!error);
  s.innerHTML = text ? (error ? "" : `<span class="spinner"></span>`) + esc(text) : "";
}
// Exécute du code dans wow.export ; on attend qu'une condition devienne vraie (wow.export se charge par étapes)
const wexJS = (code) => C3D.wv.executeJavaScript(code);
async function wexUntil(cond, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try { if (await wexJS(cond)) return true; } catch { /* page pas encore prête */ }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function char3dStart() {
  if (C3D.phase !== "idle") return;
  C3D.phase = "starting";
  C3D.info = await G.char3d.info().catch((e) => ({ error: e.message }));
  if (C3D.info.error) { C3D.phase = "error"; char3dStatus(`Vue 3D indisponible : ${C3D.info.error}`, true); return; }
  char3dStatus("Ouverture des fichiers du jeu…");
  const wv = document.createElement("webview");
  wv.className = "char3d-view";
  wv.setAttribute("src", C3D.info.src);
  C3D.wv = wv;
  $("#char3d").prepend(wv);
  let attempts = 0;
  wv.addEventListener("dom-ready", async () => {
    if (C3D.wv !== wv) return;
    wv.insertCSS(WEX_CSS);
    try {
      if (!await wexUntil(`!!document.querySelector('#module-container')?.firstElementChild?.__vueParentComponent`, 30000)) throw new Error("wow.export n'a pas démarré");
      await wexJS(`document.querySelector('#module-container').firstElementChild.__vueParentComponent.proxy
        .open_local_install(${JSON.stringify(C3D.info.installPath)}, ${JSON.stringify(C3D.info.product)}); 1`);
      // L'ouverture reste parfois bloquée (vu une fois en test) : on recharge la vue une fois avant d'abandonner
      if (!await wexUntil(`require('./js/core').view.installType > 0`, attempts ? 180000 : 75000)) {
        if (!attempts++ && C3D.wv === wv) { char3dStatus("Ouverture des fichiers du jeu… (2e essai)"); wv.reload(); return; }
        throw new Error("fichiers du jeu illisibles");
      }
      char3dStatus("Chargement des personnages…");
      await wexJS(`require('./js/modules').tab_characters.setActive(); 1`);
      if (!await wexUntil(`(() => { const v = require('./js/core').view; return !v.isLoading && v.chrCustRaces?.length > 0; })()`, 180000))
        throw new Error("onglet personnages de wow.export bloqué");
      C3D.phase = "ready";
      char3dApply();
    } catch (e) {
      if (C3D.wv !== wv) return;
      C3D.phase = "error";
      char3dStatus(`Vue 3D indisponible : ${e.message}.`, true);
    }
  });
  wv.addEventListener("render-process-gone", () => {
    if (C3D.wv !== wv) return;
    char3dRelease();
    char3dStatus("Vue 3D arrêtée. Rouvrir l'onglet Personnage pour la relancer.", true);
  });
}

// wow.export garde ≈ 3 Go en mémoire (tables du jeu). Une minute après avoir quitté l'onglet, on garde une image
// du perso et on ferme la vue. Au retour, l'image s'affiche tout de suite pendant le rechargement (≈ 15 s).
let char3dTimer = null;
function char3dLeave(leaving) {
  clearTimeout(char3dTimer);
  if (leaving && C3D.wv) char3dTimer = setTimeout(char3dRelease, 60000);
}
function char3dRelease() {
  const wv = C3D.wv;
  if (!wv) return;
  C3D.wv = null;
  wv.remove();
  Object.assign(C3D, { phase: "idle", shown: null, looking: false });
  $("#char3d").classList.remove("looking");
  $("#char3d-look").textContent = "Apparence";
  char3dStatus("");
  char3dSnap(C3D.want?.key);
}
// La 3D ne se charge que sur demande (bouton « Afficher en 3D ») : ≈ 3 Go de mémoire tant qu'elle est ouverte
function char3dUI() {
  const idle = C3D.phase === "idle" || C3D.phase === "error";
  const open = $("#char3d-open");
  open.hidden = !idle || !C3D.want?.race;
  open.textContent = C3D.phase === "error" ? "Réessayer" : "Afficher en 3D";
  $("#char3d-tools").hidden = C3D.phase !== "ready";
}
$("#char3d-open").addEventListener("click", () => {
  if (C3D.phase === "error") char3dRelease();
  if (C3D.wv) { C3D.wv.remove(); C3D.wv = null; }
  C3D.phase = "idle";
  char3dStart();
});
$("#char3d-close").addEventListener("click", () => char3dRelease());

// Image du perso (fond transparent), prise dans wow.export juste après l'affichage : elle sert d'attente au retour
async function char3dCapture(key) {
  await new Promise((r) => setTimeout(r, 700));
  const url = await wexJS(`(async () => {
    const c = require('./js/core').view.chrModelViewerContext?.gl_context?.canvas;
    if (!c) return null;
    const frame = () => new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 150); }); // pas d'image si la fenêtre est cachée
    await frame(); await frame();
    const k = document.createElement('canvas'); k.width = c.width; k.height = c.height;
    k.getContext('2d').drawImage(c, 0, 0);
    return k.toDataURL('image/png'); })()`).catch(() => null);
  if (url && url.length > 2000) C3D.snaps[key] = url;
}
function char3dSnap(key) {
  const snap = C3D.phase !== "ready" && key ? C3D.snaps[key] : null;
  $("#char3d").style.backgroundImage = snap ? `url("${snap}")` : "";
  $("#char3d").classList.toggle("snap", !!snap);
}

function char3dShow(key, r) {
  const eq = r.equipment || {};
  const items = {};
  for (const s of WEX_SLOTS) {
    const id = eq[s] ? parseLink(eq[s])?.id : null;
    if (id) items[s] = id;
  }
  if (items[3]) items[30] = items[3];
  // Panneau « Apparence » ouvert : les retouches vont au personnage qui les a reçues ; son nouvel équipement attend la fin.
  const meme = C3D.want?.key === key;
  if (C3D.looking && !meme) C3D.range = char3dLook(false);
  C3D.want = { key, race: RACE_IDS[r.raceFile] ?? null, gender: r.sex === 3 ? 1 : 0, items, choices: C3D.looks[key] || [] };
  char3dSnap(key);
  if (!C3D.want.race) { char3dStatus(`Race non prise en charge par la vue 3D : ${r.race || "?"}.`, true); return; }
  if (C3D.phase === "ready" && !(C3D.looking && meme)) char3dApply();
  char3dUI();
}

// Envoie le perso voulu à wow.export : race et sexe (modèle), apparence enregistrée, équipement
async function char3dApply() {
  if (C3D.range) { const r = C3D.range; await r.catch(() => {}); if (C3D.range === r) C3D.range = null; }
  const w = C3D.want;
  if (!w || C3D.phase !== "ready") return;
  const sig = JSON.stringify(w);
  if (sig === C3D.shown) return;
  C3D.shown = sig;
  char3dStatus("Habillage du personnage…");
  try {
    await wexJS(`(() => {
      const v = require('./js/core').view, DBC = require('./js/db/caches/DBCharacterCustomization');
      const w = ${sig};
      const model = DBC.get_chr_model_id(w.race, w.gender);
      v.chrEquippedItemSkins = {};
      v.chrEquippedItems = w.items;
      if (v.chrCustModelSelection[0]?.id !== model) {
        v.chrImportChoices.splice(0, v.chrImportChoices.length, ...w.choices);
        v.chrImportChrModelID = model; v.chrImportTargetModelID = model;
        v.chrCustRaceSelection = [v.chrCustRaces.find((r) => r.id === w.race)];
      } else if (w.choices.length) {
        v.chrCustActiveChoices.splice(0, v.chrCustActiveChoices.length, ...w.choices);
      }
      return 1; })()`);
    await new Promise((r) => setTimeout(r, 600));
    await wexUntil(`!require('./js/core').view.chrModelLoading`, 60000);
    await new Promise((r) => setTimeout(r, 400));
    await wexJS(WEX_FIT).catch(() => {});
    char3dStatus("");
    char3dSnap(null);
    char3dCapture(w.key);
  } catch (e) {
    char3dStatus(`Affichage du personnage impossible : ${e.message}`, true);
  }
}

// Apparence : ouvre le panneau de wow.export (visage, coiffure, couleurs…), puis enregistre les choix pour ce perso
async function char3dLook(open = !C3D.looking) {
  if (C3D.phase !== "ready") return;
  const w = C3D.want;
  C3D.looking = open;
  $("#char3d-look").textContent = open ? "Enregistrer l'apparence" : "Apparence";
  $("#char3d").classList.toggle("looking", open);
  await wexJS(`document.documentElement.classList.toggle('bt-look', ${open}); 1`);
  setTimeout(() => wexJS(WEX_FIT).catch(() => {}), 350); // la vue change de taille : on recadre
  if (open || !w) return;
  const choices = await wexJS(`JSON.parse(JSON.stringify(require('./js/core').view.chrCustActiveChoices))`).catch(() => null);
  if (!choices) return;
  C3D.looks = { ...C3D.looks, [w.key]: choices };
  await G.settings.set({ char3d: C3D.looks });
  if (C3D.want?.key !== w.key) return;
  C3D.want.choices = choices;
  char3dApply(); // l'équipement changé pendant la retouche
}
$("#char3d-look").addEventListener("click", () => char3dLook());

function statRows(st) {
  if (!st) return "";
  const pct = (v) => (typeof v === "number" ? `${v.toFixed(2).replace(".", ",")} %` : "—");
  const best = (o) => Object.entries(o || {}).filter(([, v]) => typeof v === "number").sort((a, b) => b[1] - a[1])[0];
  const sp = best(st.spellPower), sc = best(st.spellCrit);
  const attrs = Object.entries(st.attributes || {}).map(([k, v]) => `<span>${esc(k)}</span><span>${v ?? "—"}</span>`).join("");
  const res = Object.entries(st.resistances || {}).filter(([, v]) => v).map(([k, v]) => `${esc(k)} ${v}`).join(" · ");
  return `<span>Vie / ${{ MANA: "Mana", RAGE: "Rage", ENERGY: "Énergie" }[st.powerType] || "Ressource"}</span><span>${st.health ?? "—"} / ${st.power ?? "—"}</span>${attrs}
    <span>Armure</span><span>${st.armor ?? "—"}</span>
    ${sp && sp[1] > 0 ? `<span>Puissance des sorts</span><span>${sp[1]} (${esc(sp[0])})</span>` : ""}
    ${sc ? `<span>Critique des sorts</span><span>${pct(sc[1])}</span>` : ""}
    <span>Critique physique</span><span>${pct(st.crit)}</span>
    ${st.spellHit ? `<span>Toucher des sorts</span><span>+${String(st.spellHit).replace(".", ",")} %</span>` : ""}
    ${res ? `<span>Résistances</span><span>${res}</span>` : ""}`;
}
function bar(name, v, max, color, extra) {
  const pct = max ? Math.min(100, (v / max) * 100) : 0;
  return `<div class="rep"><span>${esc(name)}${extra ? ` <span class="muted small">${esc(extra)}</span>` : ""}</span><div class="bar"><div class="f" style="width:${pct}%;background:${color}"></div><div class="t">${v ?? 0} / ${max ?? "?"}</div></div></div>`;
}

// ================================================================= quêtes
let selQuest = null;
function renderQuests() {
  if (QD.mode !== "log") setQMode(QD.mode); // vue Donjons gardée d'une fois sur l'autre
  const r = state.raw, c = state.char;
  const quests = r?.quests || [];
  $("#quest-count").textContent = pl(quests.length, "quête");
  const zones = [...new Set(quests.map((q) => q.header || "Divers"))];
  if (!selQuest || !quests.some((q) => q.id === selQuest)) selQuest = quests[0]?.id ?? null; // jamais de page vide à droite
  // Zones repliées dans le journal en jeu : l'addon ne voit pas leurs quêtes. Une ligne, la liste en infobulle.
  const folded = r?.questsCollapsedHeaders || [];
  $("#qlist").innerHTML = (folded.length ? `<div class="qfolded" title="${esc(folded.join(", "))}">
      <b>${folded.length} zone${folded.length > 1 ? "s" : ""} repliée${folded.length > 1 ? "s" : ""} en jeu</b> : quêtes non lues ${qtip("Déplier ces zones dans le journal en jeu, puis /reload.")}</div>` : "")
    + zones.map((z) => {
      const list = quests.filter((q) => (q.header || "Divers") === z);
      return `<div class="qzone"><span>${esc(z)}</span><span class="n">${list.length}</span></div>` + list.map((q) => {
        const col = questColor(q.level, r.level);
        return `<div class="qitem ${selQuest === q.id ? "active" : ""}" ${KEYS} data-id="${q.id}">
          <span class="lv" style="color:${col}">${q.level ?? "?"}</span>
          <span class="tt" style="color:${col}">${esc(q.title)}</span>
          ${q.complete ? '<span class="tag ok">Terminée</span>' : q.failed ? '<span class="tag ko">Échouée</span>' : ""}
        </div>`;
      }).join("");
    }).join("") || `<div class="empty-note">Journal vide.</div>`;
  $$("#qlist .qitem").forEach((el) => el.addEventListener("click", () => { selQuest = Number(el.dataset.id); renderQuests(); }));
  const sel = quests.find((q) => q.id === selQuest);
  if (sel) renderQuestDetail(sel, (c.quests || []).find((q) => q.id === selQuest));
  else $("#qdetail").innerHTML = state.raw ? "" : noChar();
}
async function renderQuestDetail(q, enriched) {
  const box = $("#qdetail");
  const lvColor = questColor(q.level, state.raw?.level);
  // PNJ : nom cliquable (infobulle + Wowhead), lieu et coordonnées
  const npc = (n) => n?.name ? `<div class="qnpc"><span class="wowlink" data-tt="npc:${n.id}" data-kind="npc" data-id="${n.id}">${esc(n.name)}</span>${n.title ? ` <span class="sub">&lt;${esc(n.title)}&gt;</span>` : ""}
    ${n.where ? `<div class="where">${esc(n.where.zone)}${n.where.coords?.[0] ? ` · ${esc(n.where.coords[0])}` : ""}</div>` : ""}</div>` : "";
  const givers = (enriched?.giver || []).filter((n) => n?.name), enders = (enriched?.turnIn || []).filter((n) => n?.name);
  const same = givers.length && enders.length && givers.map((n) => n.id).join() === enders.map((n) => n.id).join();
  // Objectif « Termites des Maleterres : 0/100 » -> barre de progression
  const objective = (o0) => {
    const o = { ...o0, text: String(o0.text || "").replace(/\s*\|4[^:;]*:[^;]*;/g, "").trim() }; // code de pluriel du jeu (|4un:plusieurs;)
    const m = /(\d+)\s*\/\s*(\d+)\s*$/.exec(o.text || "");
    const pct = m ? Math.min(100, (Number(m[1]) / Math.max(1, Number(m[2]))) * 100) : o.done ? 100 : 0;
    return `<li class="${o.done ? "ok" : ""}"><span class="box">${o.done ? "✔" : ""}</span><div class="ot"><div>${esc(o.text)}</div>
      ${m ? `<div class="qbar"><div style="width:${pct}%"></div></div>` : ""}</div></li>`;
  };
  const next = enriched?.next && enriched.next.id !== q.id ? enriched.next : null;
  // même quête relue en direct : le défilement et ce qui arrive après coup (récompenses, description) restent en place
  const meme = box.dataset.q === String(q.id) && !!$("#q-rew"), haut = meme ? box.scrollTop : 0;
  const rew = meme ? $("#q-rew").innerHTML : "", desc0 = meme ? $("#q-wh")?.innerHTML || "" : "";
  box.dataset.q = q.id;
  box.innerHTML = `
    <div class="qhead">
      <h2>${esc(q.title)}</h2>
      <div class="qmeta">
        <span class="lvl" style="--c:${lvColor}">Niveau ${q.level ?? "?"}</span>
        ${q.group ? `<span class="pill">Groupe de ${q.group}</span>` : ""}
        <span>${esc(q.header || "")}</span>
        ${q.complete ? `<span class="pill ok">Prête à rendre</span>` : q.failed ? `<span class="pill ko">Échouée</span>` : ""}
      </div>
    </div>
    <h4>Objectifs</h4>
    <ul class="qobj">${(q.objectives || []).map(objective).join("") || `<li class="ok"><span class="box">✔</span><div class="ot">Rendre la quête au PNJ.</div></li>`}</ul>
    ${same ? `<h4>Donneur et retour</h4>${givers.map(npc).join("")}`
      : `${givers.length ? `<h4>Donneur</h4>${givers.map(npc).join("")}` : ""}${enders.length ? `<h4>À rendre à</h4>${enders.map(npc).join("")}` : ""}`}
    ${next ? `<h4>Suite</h4><p><span class="wowlink" data-tt="quest:${next.id}" data-kind="quest" data-id="${next.id}">${esc(next.name || `Quête #${next.id}`)}</span>${next.name === q.title ? ` <span class="sub">(partie suivante, #${next.id})</span>` : ""}</p>` : ""}
    <div id="q-rew">${rew}</div>
    <div id="q-wh">${desc0}</div>
    <div class="qactions">
      <button class="btn" id="q-ask">Aide du Conseiller</button>
      <button class="btn ghost" id="q-map">Voir sur la carte</button>
      <span class="wowlink qid" data-tt="quest:${q.id}" data-kind="quest" data-id="${q.id}">Voir sur Wowhead (#${q.id})</span>
    </div>`;
  box.scrollTop = haut;
  $("#q-map").addEventListener("click", () => showQuestOnMap(q));
  // récompenses de la quête et de la fin de sa chaîne : ce qu'on gagne au bout, dès la première étape
  call("questRewards", { id: q.id }).then((r) => {
    const el = $("#q-rew");
    if (!el || !r || selQuest !== q.id) return;
    const items = (list) => list.map((x) => `<span class="qrew" data-tt="item:${x.id}">${slotHTML({ id: x.id, quality: x.quality })}<span class="q${x.quality ?? 1}">${esc(x.name)}</span></span>`).join("");
    el.innerHTML = (r.rewards.length ? `<h4>Récompenses</h4><div class="qrews">${items(r.rewards)}</div>` : "")
      + (r.best && r.best.id !== q.id ? `<h4>Au bout de la chaîne <span class="sub">${r.chain.length} quête${r.chain.length > 1 ? "s" : ""} après celle-ci</span></h4>
        <div class="muted small" style="margin-bottom:6px">${r.chain.map((c) => `<span class="wowlink" data-tt="quest:${c.id}" data-kind="quest" data-id="${c.id}">${esc(c.name)}</span>`).join(" → ")}</div>
        <div class="small" style="margin-bottom:4px">« ${esc(r.best.name)} » donne :</div><div class="qrews">${items(r.best.items)}</div>` : "");
    hydrateIcons(el);
  }).catch(() => {});
  $("#q-ask").addEventListener("click", () => ask(`Comment je termine la quête « ${q.title} » (id ${q.id}) ? Donne-moi les étapes concrètes avec les coordonnées.`));
  const t = await getTooltip("quest", q.id);
  if (t?.text && selQuest === q.id) {
    // Texte de l'infobulle Wowhead : 1re ligne = titre ; on retire la liste « Requirements » (déjà dans les objectifs)
    const desc = t.text.split("\n").slice(1).join(" ").replace(/\$[a-z]+:([^;]+);/gi, "$1")
      .split(/\s*(?:Requirements?|Conditions|Provided items?|Objets fournis)\s*:/i)[0].trim();
    const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const repeats = (q.objectives || []).some((o) => norm(o.text) === norm(desc));
    if (desc && !repeats) $("#q-wh").innerHTML = `<h4>Description</h4><p class="qdesc">${esc(desc.slice(0, 900))}</p>`;
  }
}

// ================================================================= carte
// Carte du monde d'un seul tenant, en relief : la minicarte du jeu en mosaïque (terrain://, préparée par
// engine\terrain.mjs), Kalimdor et les Royaumes de l'Est placés comme sur la carte d'Azeroth du jeu, et on fait
// le tour du monde (à l'est des Royaumes de l'Est, on retombe sur Kalimdor). Zoom à la molette, déplacement à la
// souris, seules les tuiles visibles se chargent.
// Repère « monde » (engine maps.js mapWorld) : 1 unité = 1 bloc de terrain (533 m) ; continent c : monde = ox + k × bloc.
// Une zone = un rectangle de ce repère ; ses coordonnées en % (Questie, addon) s'y placent directement.
// Les îles et instances hors des deux continents gardent leur carte dessinée.
const MAPV = {
  zones: null, world: null, s: 10, cx: 40, cy: 28, zone: null, focus: null, pin: null, next: null, opened: false,
  markers: {}, loading: new Set(), missing: new Map(), ver: 0, anim: null, drawnZone: null,
  layers: { log: true, available: true, flight: true },
};
window.__MAPV = MAPV; // diagnostic (tests)
// carte de donjon affichée à la place du monde (clé Dungeon Journal, étage, détail : étages, boss, passages)
const DMAP = { list: null, key: null, floor: 1, data: null, sel: null };
window.__DMAP = DMAP; // diagnostic (tests)
// ---- la position du joueur en donjon : la minicarte du joueur (capture d'écran) retrouvée dans la minicarte du donjon (fichiers du jeu), en arrière-plan
const DMM = { inst: null, img: null, w: 0, h: 0, ready: false, busy: false, pos: null, score: 0, at: 0, worker: null, lastTry: 0 };
window.__DMM = DMM; // diagnostic (tests)
async function dmmLoad(inst) {
  DMM.inst = inst; DMM.ready = false; DMM.pos = null; DMM.img = null;
  const m = await call("dungeonMinimap", { inst }).catch(() => null);
  if (DMM.inst !== inst || !m) return;
  const im = new Image();
  im.src = m.src;
  await im.decode().catch(() => {});
  const c = document.createElement("canvas"); c.width = m.w; c.height = m.h;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, m.w, m.h);
  if (!DMM.worker) {
    DMM.worker = new Worker(new URL("./mmworker.js", import.meta.url), { type: "module" });
    DMM.worker.onmessage = (e) => {
      const r = e.data;
      if (r.inst !== DMM.inst) return;
      if (r.type === "ready") { DMM.ready = true; if (DMAP.key && LIVE.instDungeon === DMAP.key) showDungeon(DMAP.key, DMAP.floor); }
      if (r.type === "pos") { DMM.busy = false; DMM.score = r.score; if (r.r) { DMM.pos = r.r; DMM.at = Date.now(); } else DMM.pos = null; dmmDraw(); }
    };
  }
  Object.assign(DMM, { img: m.src, w: m.w, h: m.h });
  DMM.worker.postMessage({ type: "init", inst, data: d.data, w: m.w, h: m.h }, [d.data.buffer]);
}
// à chaque image du jeu (2 par seconde au plus) : la minicarte découpée est envoyée à la recherche
function dmmTick(src, fw, fh) {
  if (DMM.busy && Date.now() - DMM.lastTry > 15000) DMM.busy = false; // recherche bloquée : on repart
  const mm = LIVE.geo?.mm, geo = LIVE.geo;
  if (!DMM.ready || DMM.busy || !LIVE.lastInst || LIVE.lastInst !== DMM.inst || Date.now() - DMM.lastTry < 500) return;
  DMM.lastTry = Date.now();
  let x0, y0, w, h;
  if (mm && geo?.screenW) { // emplacement donné par l'addon (après /reload)
    const kx = fw / geo.screenW, ky = fh / geo.screenH;
    x0 = Math.max(0, Math.floor(mm.left * kx)); y0 = Math.max(0, Math.floor((geo.screenH - mm.top) * ky));
    w = Math.min(fw - x0, Math.ceil(mm.w * kx)); h = Math.min(fh - y0, Math.ceil(mm.h * ky));
  } else { // pas encore connu : minicarte du jeu à sa place d'origine (en haut à droite, interface à l'échelle normale)
    const k = fh / 1080;
    w = h = Math.round(194 * k); x0 = Math.round(fw - 225 * k); y0 = Math.round(57 * k);
  }
  if (w < 40 || h < 40) return;
  const c = DMM.canvas ||= document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(src, x0, y0, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h);
  DMM.busy = true;
  DMM.worker.postMessage({ type: "locate", inst: DMM.inst, data: d.data, w, h, cx: w / 2, cy: h / 2, r: Math.min(w, h) / 2 }, [d.data.buffer]);
}
window.__dmmLoad = dmmLoad; window.__dmmTick = dmmTick; // diagnostic (tests)
// vue « Position » : la minicarte du donjon, centrée sur le joueur
function dmmDraw() {
  const v = $("#dmm-view");
  if (!v) return;
  const img = v.querySelector("img"), info = v.querySelector(".dmm-info");
  const vw = v.clientWidth, vh = v.clientHeight;
  if (!DMM.pos || Date.now() - DMM.at > 8000) {
    const z = Math.min(vw / DMM.w, vh / DMM.h);
    img.style.width = DMM.w * z + "px"; img.style.left = (vw - DMM.w * z) / 2 + "px"; img.style.top = (vh - DMM.h * z) / 2 + "px";
    v.classList.remove("found");
    info.textContent = DMM.score > 0 && DMM.score < 0.5 && !LIVE.geo?.mm
      ? "Minicarte introuvable à sa place d'origine. Faire /reload en jeu."
      : "Recherche de la position sur la minicarte…";
    return;
  }
  const z = vw / Math.max(500, DMM.pos.k * 260); // environ deux minicartes de large
  img.style.width = DMM.w * z + "px";
  img.style.left = vw / 2 - DMM.pos.x * z + "px"; img.style.top = vh / 2 - DMM.pos.y * z + "px";
  v.classList.add("found");
  info.textContent = `Position du personnage (fiabilité ${Math.round(DMM.pos.score * 100)} %)`;
}
const TILE = 512, LEVELS = 6;
const OBJ_COLORS = ["#ff5a5a", "#4fc3ff", "#ffd84a", "#b07cff", "#52e07a", "#ff9a3c", "#ff6fd2", "#7ef0e0"];
const questTint = (id) => OBJ_COLORS[Math.abs(id * 2654435761 | 0) % OBJ_COLORS.length];
const zoneById = (id) => MAPV.zones?.find((z) => z.id === Number(id));
// % de la zone -> repère monde
const zonePt = (z, x, y) => [z.g[0] + (x / 100) * (z.g[2] - z.g[0]), z.g[1] + (y / 100) * (z.g[3] - z.g[1])];
// le même point, décalé d'un tour du monde pour être le plus près de la vue
const nearX = (x) => x + Math.round((MAPV.cx - x) / MAPV.world.period) * MAPV.world.period;
const CONT_NAMES = { 0: "Royaumes de l'Est", 1: "Kalimdor" };

async function renderMap(opts = {}) {
  if (!opts.zone && MAPV.next) { opts = MAPV.next; MAPV.next = null; }
  mapMount("tab");
  try { await mapEnsure(); $("#map-err")?.remove(); }
  catch (e) {
    if (!$("#map-err")) $("#map-stage").insertAdjacentHTML("beforeend", `<div class="map-status" id="map-err"></div>`);
    $("#map-err").innerHTML = `${esc(e.message)} <button class="btn small">Réessayer</button>`;
    $("#map-err button").addEventListener("click", () => renderMap(opts));
    return;
  }
  if (state.view !== "map") return;
  if (opts.focus !== undefined) MAPV.focus = opts.focus;
  mapResize();
  const first = !MAPV.opened;
  MAPV.opened = true;
  const zone = zoneById(opts.zone) || (first && zoneById(livePos()?.mapID ?? state.raw?.position?.mapID)) || null;
  if (zone && opts.zone) mapChosen();
  if (zone) flyToZone(zone, first);
  else if (first) { MAPV.s = MAPV.W / (MAPV.world.period * 0.9); MAPV.cx = MAPV.world.period / 2; MAPV.cy = MAPV.world.height / 2; drawMap(); }
  else drawMap();
  mapFocusTerrain();
  loadDungeonList();
  if (!opts.zone && LIVE.lastInst && LIVE.instDungeon && !DMAP.key) showDungeon(LIVE.instDungeon, DMM.img && DMM.inst === LIVE.lastInst ? 0 : 1);
  if (GUIDE.on) qgRefresh(true);
}
// ---- cartes de donjon (plans de Dungeon Journal : le jeu n'en a pas) : étage par étage, boss numérotés
async function loadDungeonList() {
  if (DMAP.list) return;
  const r = await call("dungeonMaps").catch(() => null);
  if (!r) return; // échec : relu à la prochaine ouverture de la carte
  DMAP.list = r.list || [];
  $("#map-dungeon").innerHTML = `<option value="">${DMAP.list.length ? "Donjons…" : "Donjons (téléchargement…)"}</option>`
    + DMAP.list.map((d) => `<option value="${esc(d.key)}">${esc(d.name)}</option>`).join("");
  $("#map-dungeon").title = DMAP.list.length ? "Cartes de donjon" : "Plans téléchargés en arrière-plan peu après le premier lancement";
  if (DMAP.key) $("#map-dungeon").value = DMAP.key;
}
async function showDungeon(key, floor = 1) {
  DMAP.key = key; DMAP.floor = floor;
  $("#map-dungeon").value = key;
  MAPV.drawnZone = "dungeon";
  mapFondVisible(false);
  const box = $("#map-drawn");
  box.hidden = false;
  if (DMAP.data?.key !== key) { DMAP.data = null; DMAP.sel = null; }
  box.innerHTML = `<div class="map-status"><span class="spinner"></span>Préparation de la carte du donjon…</div>`;
  const data = DMAP.data || await call("dungeonMap", { key }).catch((e) => ({ error: e.message }));
  if (DMAP.key !== key) return;
  DMAP.data = data;
  renderMapSide();
  if (data.error) { box.innerHTML = `<div class="empty-note">${esc(data.error)}</div>`; return; }
  if (floor === 0) { // la position du joueur : minicarte du donjon (fichiers du jeu), centrée sur le joueur
    box.innerHTML = `<div class="dmap">${data.floors.length ? `<div class="dmap-floors"><button class="btn small on" data-dfloor="0">Position</button>${data.floors.map((f) => `<button class="btn small ghost" data-dfloor="${f.floor}">${esc(f.label)}</button>`).join("")}</div>` : ""}
      <div class="dmm-view" id="dmm-view"><img src="${DMM.img}"><span class="dmm-me"></span><div class="dmm-info"></div></div></div>`;
    $$("[data-dfloor]", box).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); showDungeon(key, Number(b.dataset.dfloor)); }));
    requestAnimationFrame(dmmDraw);
    return;
  }
  const img = await call("dungeonMapImage", { key, floor }).catch((e) => ({ error: e.message }));
  if (DMAP.key !== key || DMAP.floor !== floor) return;
  if (img.error) { box.innerHTML = `<div class="empty-note">Carte indisponible : ${esc(img.error)}</div>`; return; }
  const here = DMM.img && LIVE.instDungeon === key && LIVE.lastInst === DMM.inst;
  const bosses = data.bosses.filter((b) => b.floor === floor), links = data.links.filter((l) => l.floor === floor);
  box.innerHTML = `<div class="dmap">
    ${data.floors.length > 1 || here ? `<div class="dmap-floors">${here ? `<button class="btn small ${floor === 0 ? "on" : "ghost"}" data-dfloor="0">Position</button>` : ""}${data.floors.map((f) => `<button class="btn small ${f.floor === floor ? "on" : "ghost"}" data-dfloor="${f.floor}">${esc(f.label)}</button>`).join("")}</div>` : ""}
    <div class="drawn-stage dmap-stage" style="aspect-ratio:${img.w}/${img.h};width:min(100%, calc((100vh - 260px) * ${(img.w / img.h).toFixed(3)}))"><img src="${img.src}">
      ${bosses.map((b) => `<b class="dboss${DMAP.sel === b.n ? " sel" : ""}" style="left:${b.x}%;top:${b.y}%" data-boss="${b.n}" ${b.id ? `data-tt="npc:${b.id}"` : `title="${esc(b.name)}"`}>${b.n}</b>`).join("")}
      ${links.map((l) => `<b class="dlink" style="left:${l.x}%;top:${l.y}%" data-dfloor="${l.to}" title="Vers ${esc(data.floors[l.to - 1]?.label || "l'étage " + l.to)}">➜</b>`).join("")}
    </div></div>`;
  $$("[data-dfloor]", box).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); showDungeon(key, Number(b.dataset.dfloor)); }));
  hydrateIcons?.(box);
}
$("#map-dungeon").addEventListener("change", (e) => {
  if (e.target.value) showDungeon(e.target.value);
  else { hideDrawnZone(); mapRedraw(); renderMapSide(); }
});
// La carte (un seul exemplaire) vit soit dans l'onglet Carte, soit à côté du chat : on déplace son cadre, elle garde
// ses tuiles et sa vue.
function mapMount(where) {
  const stage = $("#map-stage"), host = where === "chat" ? $("#cm-stage") : where === "guide" ? $("#gd-map") : $(".mapframe");
  if (stage.parentElement !== host) host.appendChild(stage);
  MAPV.where = where;
  requestAnimationFrame(() => { mapResize(); mapRedraw(); });
}
// un seul chargement à la fois, partagé ; un échec n'est pas gardé (moteur en redémarrage) : le prochain appel recommence
let mapLoading = null;
function mapEnsure() {
  if (MAPV.zones && MAPV.world) return Promise.resolve();
  return (mapLoading ||= mapLoad().finally(() => { mapLoading = null; }));
}
async function mapLoad() {
  poiInit();
  {
    const [zones, world, caves] = await Promise.all([call("mapZones"), call("mapWorld"), call("caves").catch(() => [])]);
    if (!zones?.length || !world) throw new Error("Carte indisponible : base du jeu absente ou en construction.");
    for (const z of zones) {
      const c = world.conts[z.cont];
      z.g = z.rect && c ? [c.ox + c.k * z.rect[0], c.oy + c.k * z.rect[1], c.ox + c.k * z.rect[2], c.oy + c.k * z.rect[3]] : null;
    }
    MAPV.world = world;
    MAPV.zones = zones;
    for (const c of caves) { const t = MAPV.world.conts[c.cont]; c.g = t ? [t.ox + t.k * c.rect[0], t.oy + t.k * c.rect[1], t.ox + t.k * c.rect[2], t.oy + t.k * c.rect[3]] : null; }
    MAPV.caves = caves.filter((c) => c.g);
    // centre de chaque continent (pour son nom en vue large)
    MAPV.contCenter = {};
    for (const c of Object.keys(MAPV.world.conts)) {
      const zs = zones.filter((z) => z.g && String(z.cont) === c && z.type === 3);
      if (zs.length) MAPV.contCenter[c] = [zs.reduce((a, z) => a + (z.g[0] + z.g[2]) / 2, 0) / zs.length, zs.reduce((a, z) => a + (z.g[1] + z.g[3]) / 2, 0) / zs.length];
    }
    $("#map-zone").innerHTML = zones.map((z) => `<option value="${z.id}">${esc(z.name)}</option>`).join("");
  }
}
// Préparation du relief : en tête de file, le continent et l'endroit regardés
function mapFocusTerrain() {
  let best = null;
  for (const [c, t] of Object.entries(MAPV.world.conts)) {
    const lx = (nearX(t.ox + 32 * t.k) - t.ox) / t.k; // pour choisir la bonne copie du continent
    const x = (MAPV.cx - (nearX(t.ox + 32 * t.k) - 32 * t.k)) / t.k, y = (MAPV.cy - t.oy) / t.k;
    const d = Math.max(0, Math.abs(x - 32) - 32) + Math.max(0, Math.abs(y - 32) - 32);
    if (!best || d < best.d) best = { d, cont: Number(c), x, y, lx };
  }
  if (best) G.terrain.focus({ cont: best.cont, x: best.x, y: best.y }).then(mapTerrainStatus).catch(() => {});
}

// ---- vue : position, zoom, animation
function mapResize() {
  const r = $("#map-stage").getBoundingClientRect();
  MAPV.W = r.width; MAPV.H = r.height;
}
// ---- suivi : la carte reste centrée sur le perso (position en direct, sinon celle du dernier /reload) ; glisser la libère
MAPV.follow = localStorage.getItem("bt.mapFollow") === "1";
function mapFollowCenter(animate, zoneOnly) {
  if (DMAP.key) return false;
  const lv = livePos(), pos = lv || state.raw?.position, z = zoneById(pos?.mapID);
  if (!z?.g || pos?.x == null) return false;
  if (MAPV.drawnZone) hideDrawnZone();
  const [ax, ay] = zonePt(z, pos.x, pos.y);
  const change = MAPV.zone !== z.id;
  MAPV.zone = z.id;
  if ($("#map-zone").value !== String(z.id)) $("#map-zone").value = String(z.id);
  if (change) mapZoneChanged();
  if (animate) {
    const fit = Math.min(MAPV.W / (z.g[2] - z.g[0]), MAPV.H / (z.g[3] - z.g[1])) * 0.98;
    flyTo({ cx: nearX(ax), cy: ay, s: Math.max(MAPV.s, fit * 1.6) });
  } else if (!zoneOnly) { MAPV.cx = nearX(ax); MAPV.cy = ay; }
  return true;
}
function setMapFollow(on) {
  MAPV.follow = !!on;
  localStorage.setItem("bt.mapFollow", on ? "1" : "0");
  const b = $("#map-follow");
  b.classList.toggle("on", MAPV.follow);
  b.textContent = MAPV.follow ? "Suivi en direct" : "Suivre le personnage";
  if (MAPV.follow) mapFollowCenter(true);
}
// ---- grottes : carte du jeu posée à sa place (auto = ouverte parce que le joueur y est entré)
const CAVE_IMG = new Map();
function caveName(c) {
  if (c.name) return c.name;
  const cx = (c.g[0] + c.g[2]) / 2, cy = (c.g[1] + c.g[3]) / 2;
  const z = (MAPV.zones || []).find((z) => z.g && z.cont === c.cont && z.type === 3 && cx >= z.g[0] && cx <= z.g[2] && cy >= z.g[1] && cy <= z.g[3]);
  return z ? `Grotte, ${z.name}` : "Grotte";
}
const caveEchec = (id) => MAPV.caveEchec?.id === id && Date.now() < MAPV.caveEchec.fin; // carte introuvable à l'instant : pas rouverte en boucle
async function showCave(id, auto = false) {
  const c = (MAPV.caves || []).find((x) => x.id === id);
  if (!c || (auto && caveEchec(id))) return;
  MAPV.cave = { id, auto };
  const box = $("#map-caves");
  const fit = Math.min(MAPV.W / (c.g[2] - c.g[0]), MAPV.H / (c.g[3] - c.g[1])) * 0.92;
  flyTo({ cx: nearX((c.g[0] + c.g[2]) / 2), cy: (c.g[1] + c.g[3]) / 2, s: fit });
  // autres niveaux de la même grotte (même nom, rectangles qui se chevauchent) : boutons dans le bandeau
  const levels = (MAPV.caves || []).filter((x) => x.name === c.name && x.cont === c.cont && x.g[0] < c.g[2] && x.g[2] > c.g[0] && x.g[1] < c.g[3] && x.g[3] > c.g[1]);
  const label = (loading) => {
    const lab = $("#map-cave-label") || Object.assign(document.createElement("div"), { id: "map-cave-label", className: "map-cave-label" });
    lab.innerHTML = `⛏ ${esc(caveName(c))}${levels.length > 1 ? levels.map((x, i) => ` <button class="btn small ${x.id === id ? "on" : "ghost"}" data-cave-lv="${x.id}">Niveau ${i + 1}</button>`).join("") : ""}`
      + (loading ? ` <span class="muted small"><span class="spinner"></span> chargement de la carte…</span>` : "")
      + ` <button class="btn small ghost" id="map-cave-x" title="Fermer la carte de la grotte">✕</button>`;
    $("#map-stage").appendChild(lab);
    $("#map-cave-x").addEventListener("click", (e) => { e.stopPropagation(); MAPV.caveNon = MAPV.cave?.id ?? null; hideCave(); }); // fermée à la main : ne se rouvre pas tant que le joueur n'en est pas sorti
    $$("[data-cave-lv]", lab).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); showCave(Number(b.dataset.caveLv), auto); }));
  };
  label(!CAVE_IMG.has(id)); // tout de suite, même pendant le téléchargement
  if (!CAVE_IMG.has(id)) CAVE_IMG.set(id, await call("caveImage", { id }).catch(() => null));
  if (MAPV.cave?.id !== id) return;
  const im = CAVE_IMG.get(id);
  if (!im) { CAVE_IMG.delete(id); MAPV.caveEchec = { id, fin: Date.now() + 60000 }; hideCave(); if (!auto) toast("Carte de la grotte indisponible pour le moment."); return; }
  const x = nearX(c.g[0]), w = c.g[2] - c.g[0], h = c.g[3] - c.g[1];
  // image à sa taille puis réduite par la transformation : une image de moins d'un pixel ne serait pas dessinée
  box.innerHTML = `<img class="mcave-img${c.mini ? " mini" : ""}" src="${im.src}" style="transform:translate(${x}px,${c.g[1]}px) scale(${w / im.w},${h / im.h});width:${im.w}px;height:${im.h}px" draggable="false">`;
  label(false);
  mapRedraw();
  qgDraw(); // chemin du guide dans la grotte
}
function hideCave() {
  MAPV.cave = null;
  $("#map-caves").innerHTML = "";
  $("#map-cave-label")?.remove();
  mapRedraw();
  qgDraw();
}
// grotte où le joueur est : position en direct dans son rectangle, et le jeu dit que le joueur est à l'intérieur
// (undefined : signal absent, on n'en sait rien ; null : le joueur n'est dans aucune grotte)
function caveHere() {
  const lv = livePos(), p1 = LIVE.pages?.[1];
  if (!lv || !p1 || Date.now() - p1.at > 15000) return undefined;
  if (!p1.indoors) return null;
  const z = zoneById(lv.mapID);
  if (!z?.g || lv.x == null) return null;
  const [ax, ay] = zonePt(z, lv.x, lv.y);
  const inside = (MAPV.caves || []).filter((c) => c.cont === z.cont && ax >= c.g[0] && ax <= c.g[2] && ay >= c.g[1] && ay <= c.g[3]);
  const ouverte = inside.find((c) => c.id === MAPV.cave?.id); // plusieurs niveaux au même endroit : celui déjà ouvert reste
  if (ouverte) return ouverte;
  inside.sort((a, b) => (a.g[2] - a.g[0]) * (a.g[3] - a.g[1]) - (b.g[2] - b.g[0]) * (b.g[3] - b.g[1])); // la plus petite (plusieurs niveaux)
  return inside[0] || null;
}
function caveAuto() {
  if (state.view !== "map" || !MAPV.caves || DMAP.key) return;
  const c = caveHere(), now = Date.now();
  if (c === undefined) return;
  // près d'une entrée, le jeu passe sans arrêt de « dedans » à « dehors » : il faut un état stable avant d'ouvrir (1 s) ou de fermer (4 s)
  const id = c?.id ?? null;
  if (MAPV.caveVu !== id) { MAPV.caveVu = id; MAPV.caveVuAt = now; }
  const tient = now - MAPV.caveVuAt;
  if (c) {
    if (tient >= 1000 && (!MAPV.cave || MAPV.cave.auto === true) && MAPV.cave?.id !== c.id && MAPV.caveNon !== c.id) showCave(c.id, true); // une grotte choisie par le joueur ou par le guide n'est pas remplacée
  } else if (tient >= 4000) {
    MAPV.caveNon = null;
    if (MAPV.cave?.auto === true) hideCave(); // (une grotte ouverte par le guide reste : c'est lui qui la ferme)
  }
}
window.__showCave = showCave; window.__caveHere = caveHere; // diagnostic (tests)
// panneau de droite et filtres : toujours ceux de la zone affichée
function mapZoneChanged() { renderMapSide(); if (!$("#map-filters").hidden) renderMapFilters(); }
// le joueur choisit lui-même un lieu : le suivi s'arrête, comme en glissant la carte (sinon la vue revient aussitôt sur le personnage)
function mapChosen() {
  if (MAPV.follow && !MAPV.autoFrame) setMapFollow(false);
  MAPV.userAt = Date.now(); MAPV.userStep = GUIDE.data ? `${GUIDE.data.guideId}:${GUIDE.data.step}` : null;
}
function flyToZone(z, instant) {
  MAPV.zone = z.id;
  $("#map-zone").value = String(z.id);
  MAPV.pin = null;
  if (!z.g) { DMAP.key = null; $("#map-dungeon").value = ""; showDrawnZone(z); return; }
  hideDrawnZone();
  mapZoneChanged();
  const fit = Math.min(MAPV.W / (z.g[2] - z.g[0]), MAPV.H / (z.g[3] - z.g[1])) * 0.98;
  flyTo({ cx: nearX((z.g[0] + z.g[2]) / 2), cy: (z.g[1] + z.g[3]) / 2, s: fit }, instant);
}
// Vol de la vue vers un centre et un zoom (instantané à la première ouverture)
function flyTo(target, instant, slow) { // slow : durée imposée, en ms
  cancelAnimationFrame(MAPV.anim); MAPV.anim = null;
  if (!(target.s > 0) || !Number.isFinite(target.cx) || !Number.isFinite(target.cy)) return; // vue invalide : on garde l'actuelle
  if (!(MAPV.s > 0) || !Number.isFinite(MAPV.s) || !Number.isFinite(MAPV.cx) || !Number.isFinite(MAPV.cy)) instant = true; // vue cassée : on saute
  if (instant) { Object.assign(MAPV, target); drawMap(); return; }
  // vol : on dézoome un peu en route si la destination est loin
  const from = { cx: MAPV.cx, cy: MAPV.cy, s: MAPV.s }, t0 = performance.now();
  const far = Math.hypot(target.cx - from.cx, target.cy - from.cy) * Math.min(from.s, target.s) / Math.max(MAPV.W, MAPV.H);
  const dur = slow || (far > 1.5 ? 900 : 420), dip = far > 1.5 ? Math.min(far, 12) : 1;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    MAPV.cx = from.cx + (target.cx - from.cx) * e; MAPV.cy = from.cy + (target.cy - from.cy) * e;
    MAPV.s = Math.exp(Math.log(from.s) + (Math.log(target.s) - Math.log(from.s)) * e - Math.log(dip) * Math.sin(Math.PI * k));
    drawMap();
    if (k < 1) MAPV.anim = requestAnimationFrame(step); else { MAPV.anim = null; drawMap(); mapFocusTerrain(); }
  };
  MAPV.anim = requestAnimationFrame(step);
}
// garde le centre dans le premier tour du monde (sans rien changer à l'écran)
function mapNormalize() { const P = MAPV.world.period; MAPV.cx = ((MAPV.cx % P) + P) % P; }
let mapRaf = 0;
const mapRedraw = () => { if (!mapRaf) mapRaf = requestAnimationFrame(() => { mapRaf = 0; drawMap(); }); };

// ---- fond de carte : les tuiles sont dessinées dans un canevas à la taille de l'écran, tout de suite et d'un seul coup.
// Une tuile pas encore lue est remplacée par la même portion d'une tuile plus large (ou plus fine) déjà lue : jamais de vide.
const FOND = { img: new Map(), rev: 0, key: "", raf: 0, max: 220 };
function mapFondVisible(on) { $("#map-world").hidden = !on; $("#map-fond").hidden = !on; }
const fondRedraw = () => { if (!FOND.raf) FOND.raf = requestAnimationFrame(() => { FOND.raf = 0; if (MAPV.world && !MAPV.drawnZone && MAPV.s > 0) fondDraw(); }); };
function fondLoad(file, t) { // lit (ou relit) une tuile ; l'ancienne image reste affichée jusqu'à l'arrivée de la nouvelle
  const el = new Image();
  t.busy = true;
  el.src = `terrain://c${file}.jpg?v=${MAPV.ver}`;
  el.decode().then(() => { t.el = el; FOND.rev++; fondRedraw(); }, () => { if (!t.el) { FOND.img.delete(file); MAPV.missing.set(file, Date.now()); } })
    .finally(() => { t.busy = false; if (t.again) { t.again = false; fondLoad(file, t); } });
}
function fondTile(file, load) { // image prête, sinon null (et lecture demandée)
  let t = FOND.img.get(file);
  if (t) { FOND.img.delete(file); FOND.img.set(file, t); return t.el; } // la plus récente à la fin
  if (!load) return null;
  const vu = MAPV.missing.get(file);
  if (vu && Date.now() - vu < 60000) return null; // absente : redemandée au bout d'une minute, pas à chaque image
  MAPV.missing.delete(file);
  FOND.img.set(file, t = { el: null });
  fondLoad(file, t);
  return null;
}
function fondDraw() {
  const cv = $("#map-fond"), { W, H, s } = MAPV, P = MAPV.world.period, dpr = window.devicePixelRatio || 1;
  const w = Math.round(W * dpr), h = Math.round(H * dpr), key = `${MAPV.cx}|${MAPV.cy}|${s}|${w}|${h}|${FOND.rev}`;
  if (key === FOND.key || !(w > 0) || !(h > 0)) return;
  FOND.key = key;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.imageSmoothingQuality = "medium";
  const x0 = MAPV.cx - W / 2 / s, y0 = MAPV.cy - H / 2 / s, x1 = x0 + W / s, y1 = y0 + H / s;
  for (const [c, t] of Object.entries(MAPV.world.conts)) {
    const L = Math.max(0, Math.min(LEVELS, Math.round(Math.log2(TILE / (s * t.k)))));
    for (let tour = Math.floor(x0 / P) - 1; tour <= Math.floor(x1 / P) + 1; tour++) {
      const X = t.ox + tour * P, k = t.k * s, bx = (X - x0) * s, by = (t.oy - y0) * s;
      const lx0 = (x0 - X) / t.k, lx1 = (x1 - X) / t.k, ly0 = (y0 - t.oy) / t.k, ly1 = (y1 - t.oy) / t.k;
      if (lx1 < 0 || ly1 < 0 || lx0 > 64 || ly0 > 64) continue;
      const chaque = (lv, f) => {
        const n = 1 << lv;
        for (let tx = Math.max(0, Math.floor(lx0 / n)); tx <= Math.min(63 >> lv, Math.floor(lx1 / n)); tx++)
          for (let ty = Math.max(0, Math.floor(ly0 / n)); ty <= Math.min(63 >> lv, Math.floor(ly1 / n)); ty++) f(tx, ty, `${c}/${lv}/${tx}_${ty}`, n);
      };
      const pose = (el, tx, ty, n) => g.drawImage(el, bx + tx * n * k, by + ty * n * k, n * k, n * k);
      // du plus large au plus fin : le continent entier, puis deux niveaux au-dessus, puis le bon niveau
      for (const lv of new Set([LEVELS, Math.min(LEVELS, L + 2)])) if (lv > L) chaque(lv, (tx, ty, file, n) => { const el = fondTile(file, true); if (el) pose(el, tx, ty, n); });
      const attend = [];
      chaque(L, (tx, ty, file, n) => { const el = fondTile(file, true); if (el) attend.push([el, tx, ty, n]); else attend.push([null, tx, ty, n]); });
      // bon niveau pas encore lu : le niveau voisin déjà en mémoire
      for (const [el, tx, ty, n] of attend) if (!el) {
        const m = 2 * n, sup = L < LEVELS && fondTile(`${c}/${L + 1}/${tx >> 1}_${ty >> 1}`, false);
        if (sup) { const q = sup.naturalWidth / 2, r = sup.naturalHeight / 2; g.drawImage(sup, (tx & 1) * q, (ty & 1) * r, q, r, bx + (tx >> 1) * m * k + (tx & 1) * n * k, by + (ty >> 1) * m * k + (ty & 1) * n * k, n * k, n * k); }
        else if (L > 0) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const e = fondTile(`${c}/${L - 1}/${2 * tx + dx}_${2 * ty + dy}`, false); if (e) pose(e, 2 * tx + dx, 2 * ty + dy, n / 2); }
      }
      for (const [el, tx, ty, n] of attend) if (el) pose(el, tx, ty, n);
    }
  }
  // mémoire bornée : les tuiles vues il y a le plus longtemps partent en premier
  for (const [file, t] of FOND.img) { if (FOND.img.size <= FOND.max) break; if (!t.busy) FOND.img.delete(file); }
}

function drawMap() {
  if (!MAPV.world || MAPV.drawnZone) return;
  const { W, H } = MAPV, P = MAPV.world.period;
  const minS = W / (P * 1.15), maxS = MAPV.cave ? TILE * 8 : TILE * 1.25; // tout le monde visible / au-delà de la résolution du jeu, c'est flou (sauf une grotte ouverte : son image est fine)
  MAPV.s = Math.max(minS, Math.min(maxS, MAPV.s));
  const s = MAPV.s, ox = W / 2 - MAPV.cx * s, oy = H / 2 - MAPV.cy * s;
  $("#map-world").style.setProperty("--ox", ox + "px"); $("#map-world").style.setProperty("--oy", oy + "px");
  $("#map-world").style.setProperty("--s", s);
  const x0 = -ox / s, y0 = -oy / s, x1 = x0 + W / s, y1 = y0 + H / s;
  const copies = [];
  for (let w = Math.floor(x0 / P) - 1; w <= Math.floor(x1 / P) + 1; w++) copies.push(w);
  fondDraw();
  // zones visibles (avec leur décalage d'un tour du monde) : noms en vue large, points de quêtes en vue rapprochée
  const inView = [];
  for (const z of MAPV.zones) {
    if (!z.g) continue;
    for (const w of copies) {
      const sh = w * P;
      if (z.g[2] + sh > x0 && z.g[0] + sh < x1 && z.g[3] > y0 && z.g[1] < y1) inView.push({ z, sh });
    }
  }
  let labels = "";
  if (s < 9) for (const [c, [cx, cy]] of Object.entries(MAPV.contCenter)) for (const w of copies) {
    labels += `<span class="mlabel cont" style="--x:${cx + w * P}px;--y:${cy}px">${esc(CONT_NAMES[c] || "")}</span>`;
  }
  else if (s < 70) for (const { z, sh } of inView) if (z.type === 3 && (z.g[2] - z.g[0]) * s > 130)
    labels += `<span class="mlabel${s < 22 ? " small" : ""}" style="--x:${(z.g[0] + z.g[2]) / 2 + sh}px;--y:${(z.g[1] + z.g[3]) / 2}px">${esc(z.name)}</span>`;
  if (labels !== MAPV.labelsHTML) { MAPV.labelsHTML = labels; $("#map-labels").innerHTML = labels; }
  if (s >= 20) for (const { z } of inView) { loadMarkers(z.id); if (MAPV.cats.size) loadPois(z.id); }
  drawMapPins(inView);
  // Zone du centre de l'écran (panneau de droite, sélecteur). Les rectangles se chevauchent : on prend celle dont le
  // centre est le plus proche, en proportion de sa taille, et on garde la zone actuelle tant que le centre reste dedans.
  // En suivi, la zone est celle du joueur : à la porte d'une ville, le centre tombe dans deux rectangles et la zone basculait sans fin.
  if (s < 20 || MAPV.anim || (MAPV.follow && MAPV.zone && livePos())) return;
  const off = (z) => {
    const mx = nearX((z.g[0] + z.g[2]) / 2);
    return Math.max(Math.abs(MAPV.cx - mx) / ((z.g[2] - z.g[0]) / 2), Math.abs(MAPV.cy - (z.g[1] + z.g[3]) / 2) / ((z.g[3] - z.g[1]) / 2));
  };
  const cur = zoneById(MAPV.zone);
  const keep = cur?.g && off(cur) < 0.75;
  const center = keep ? cur : inView.map((v) => v.z).filter((z) => z.type === 3 && off(z) < 1).sort((a, b) => off(a) - off(b))[0];
  if (center && center.id !== MAPV.zone) { MAPV.zone = center.id; $("#map-zone").value = String(center.id); MAPV.pin = null; mapZoneChanged(); }
}

// la fiche ouverte est retenue par sa place dans la liste : à chaque nouvelle liste, on la retrouve par son identité, ou on la ferme
function pointGarde(quoi, id, avant, apres, cle) {
  const s = MAPV[quoi];
  if (!s || s.z !== id || !avant) return;
  const p = avant[s.i], i = p ? (apres || []).findIndex((n) => cle(n) === cle(p)) : -1;
  MAPV[quoi] = i < 0 ? null : { z: id, i };
}
async function loadMarkers(id) {
  const k = `${state.key}:${id}`;
  if ((MAPV.markers[k] && MAPV.markers[k].rev === MAPV.rev) || MAPV.loading.has(k)) return;
  MAPV.loading.add(k);
  const rev = MAPV.rev, r = await call("mapMarkers", { id, key: state.key }).catch(() => null);
  if (!r) { setTimeout(() => { MAPV.loading.delete(k); if (carteVisible()) mapRedraw(); }, 5000); return; } // nouvel essai plus tard
  MAPV.loading.delete(k);
  pointGarde("pin", id, MAPV.markers[k]?.pins, r.pins, (p) => `${p.kind}:${p.who?.type}:${p.who?.id}:${p.x}:${p.y}`);
  r.rev = rev; MAPV.markers[k] = r; // données changées pendant l'appel : le redessin relit
  mapRedraw();
  if (id === MAPV.zone) renderMapSide();
}
const zoneMarkers = (id) => MAPV.markers[`${state.key}:${id}`];

// ---- points d'intérêt (services, maîtres, marchands, objets, récolte, rares) : moteur pois.js, filtres gardés entre sessions
Object.assign(MAPV, { pois: {}, poiLoading: new Set(), catDefs: [], cats: new Set(), search: null, poiSel: null });
const QUEST_LAYERS = [["log", "Quêtes du journal", "inv_misc_book_09"], ["available", "Quêtes disponibles", "inv_misc_note_01"], ["flight", "Maîtres de vol", "ability_mount_wyvern_01"]];
const catDef = (k) => MAPV.catDefs.find((c) => c.key === k);
const poiIcon = (p, cat) => cat === "class" ? classIcon(state.raw?.classFile) : icon((cat === "prof" && p.icon) || catDef(cat)?.icon, "medium");
function mapPrefsSave() { localStorage.setItem("bt.map", JSON.stringify({ cats: [...MAPV.cats], layers: MAPV.layers })); }
async function poiInit() {
  if (MAPV.catDefs.length) return;
  const defs = await call("mapCats", {}).catch(() => []);
  if (MAPV.catDefs.length || !defs.length) return;
  MAPV.catDefs = defs;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem("bt.map") || "null"); } catch {}
  MAPV.cats = new Set(saved?.cats || MAPV.catDefs.filter((c) => c.on).map((c) => c.key));
  if (saved?.layers) Object.assign(MAPV.layers, saved.layers);
  renderMapFilters();
}
async function loadPois(id) {
  const k = `${state.key}:${id}`;
  if ((MAPV.pois[k] && MAPV.pois[k].rev === MAPV.rev) || MAPV.poiLoading.has(k)) return;
  MAPV.poiLoading.add(k);
  const rev = MAPV.rev, r = await call("mapPois", { id, key: state.key }).catch(() => null);
  if (!r) { setTimeout(() => { MAPV.poiLoading.delete(k); if (carteVisible()) mapRedraw(); }, 5000); return; }
  MAPV.poiLoading.delete(k);
  pointGarde("poiSel", id, MAPV.pois[k]?.pois, r.pois, (p) => `${p.type}:${p.id}:${p.x}:${p.y}`);
  r.rev = rev; MAPV.pois[k] = r;
  mapRedraw();
  if (id === MAPV.zone) { renderMapSide(); renderMapFilters(); }
}
const zonePois = (id) => MAPV.pois[`${state.key}:${id}`];
const poiCat = (p) => p.cats.find((c) => MAPV.cats.has(c));

// Menu « Afficher » : cases par groupe, avec le nombre de points dans la zone au centre
function renderMapFilters() {
  const box = $("#map-filters");
  const zp = zonePois(MAPV.zone)?.pois || [];
  const count = (k) => { const ids = new Set(); for (const p of zp) if (p.cats.includes(k)) ids.add(p.cats.includes("ore") || p.cats.includes("herb") || p.cats.includes("fire") ? `${p.id}:${p.x}:${p.y}` : p.id); return ids.size; };
  const row = (attr, on, ic, label, n) => `<label class="mf-row"><input type="checkbox" ${attr} ${on ? "checked" : ""}><img src="${ic}"><span>${esc(label)}</span>${n ? `<span class="mf-n">${n}</span>` : ""}</label>`;
  const groups = [...new Set(MAPV.catDefs.map((c) => c.group))];
  box.innerHTML = `<div class="mf-g"><div class="mf-h">Quêtes et vols</div>${QUEST_LAYERS.map(([k, l, ic]) => row(`data-layer="${k}"`, MAPV.layers[k], icon(ic, "medium"), l)).join("")}</div>`
    + groups.map((g) => `<div class="mf-g"><div class="mf-h">${esc(g)} <button class="mf-all" data-g="${esc(g)}">tout</button></div>${MAPV.catDefs.filter((c) => c.group === g)
      .map((c) => row(`data-cat="${c.key}"`, MAPV.cats.has(c.key), c.icon === "class" ? classIcon(state.raw?.classFile) : icon(c.icon, "medium"), c.label, count(c.key))).join("")}</div>`).join("")
    + `<div class="mf-foot"><button class="btn small ghost" id="mf-def">Par défaut</button><button class="btn small ghost" id="mf-none">Tout masquer</button></div>`;
  $("#map-show-n").textContent = `(${MAPV.cats.size + QUEST_LAYERS.filter(([k]) => MAPV.layers[k]).length})`;
  const changed = () => { mapPrefsSave(); mapRedraw(); renderMapFilters(); renderMapSide(); };
  $$("[data-layer]", box).forEach((c) => c.addEventListener("change", () => { MAPV.layers[c.dataset.layer] = c.checked; changed(); }));
  $$("[data-cat]", box).forEach((c) => c.addEventListener("change", () => { MAPV.cats[c.checked ? "add" : "delete"](c.dataset.cat); changed(); }));
  $$(".mf-all", box).forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    const keys = MAPV.catDefs.filter((c) => c.group === b.dataset.g).map((c) => c.key);
    const all = keys.every((k) => MAPV.cats.has(k));
    for (const k of keys) MAPV.cats[all ? "delete" : "add"](k);
    changed();
  }));
  $("#mf-def").addEventListener("click", () => { MAPV.cats = new Set(MAPV.catDefs.filter((c) => c.on).map((c) => c.key)); Object.assign(MAPV.layers, { log: true, available: true, flight: true }); changed(); });
  $("#mf-none").addEventListener("click", () => { MAPV.cats.clear(); Object.assign(MAPV.layers, { log: false, available: false, flight: false }); changed(); });
}
$("#map-show-btn").addEventListener("click", (e) => { e.stopPropagation(); poiInit(); $("#map-filters").hidden = !$("#map-filters").hidden; });
// un bouton du menu se redessine au clic : il n'est alors plus dans la page, le menu reste ouvert
document.addEventListener("click", (e) => { if (e.target.isConnected && !e.target.closest(".map-show")) $("#map-filters").hidden = true; });

// Points d'intérêt d'une zone, dans le calque monde
function poiHTML(z, at) {
  const d = zonePois(z.id);
  if (!d || !MAPV.cats.size) return "";
  let html = "";
  d.pois.forEach((p, i) => {
    const cat = poiCat(p);
    if (!cat) return;
    const sel = MAPV.poiSel && MAPV.poiSel.z === z.id && MAPV.poiSel.i === i ? " sel" : "";
    if (cat === "ore" || cat === "herb") html += `<i class="mpoi-n ${cat}${sel}" style="${at(p.x, p.y)};--c:${p.color || "#9be07b"}" data-z="${z.id}" data-p="${i}"></i>`;
    else html += `<b class="mpoi c-${cat}${sel}" style="${at(p.x, p.y)};--ic:url('${poiIcon(p, cat)}')" data-z="${z.id}" data-p="${i}"></b>`;
  });
  return html;
}

// ---- recherche : un nom de PNJ, de monstre ou d'objet -> toutes ses positions, toutes zones
let searchTimer = 0, searchSeq = 0;
async function mapSearch(q) {
  q = q.trim();
  const seq = ++searchSeq;
  if (q.length < 2) { MAPV.search = null; mapRedraw(); renderMapSide(); if (MAPV.drawnZone && !DMAP.key) showDrawnZone(zoneById(MAPV.drawnZone)); return; }
  const res = await call("mapSearch", { q, key: state.key }).catch(() => ({ results: [] }));
  if (seq !== searchSeq) return;
  const byZone = new Map();
  res.results.forEach((r, ri) => { for (const z of r.zones) { if (!byZone.has(z.uimap)) byZone.set(z.uimap, []); for (const [x, y] of z.pts) byZone.get(z.uimap).push({ x, y, r: ri }); } });
  MAPV.search = { q, results: res.results, byZone, sel: null };
  MAPV.poiSel = null; MAPV.pin = null;
  mapRedraw(); renderMapSide();
  if (MAPV.drawnZone && !DMAP.key) showDrawnZone(zoneById(MAPV.drawnZone));
}
$("#map-q").addEventListener("input", (e) => { clearTimeout(searchTimer); searchTimer = setTimeout(() => mapSearch(e.target.value), 250); });
$("#map-q").addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.target.value = ""; mapSearch(""); }
  if (e.key === "Enter") { clearTimeout(searchTimer); mapSearch(e.target.value).then(() => { if (MAPV.search?.results.length) searchPick(0); }); }
});
const hitsShown = (uimap) => (MAPV.search?.byZone.get(uimap) || []).filter((h) => MAPV.search.sel == null || h.r === MAPV.search.sel);
function searchHTML(z, at) {
  return hitsShown(z.id).map((h) => `<i class="mhit${MAPV.search.sel === h.r ? " sel" : ""}" style="${at(h.x, h.y)}" data-z="${z.id}" data-r="${h.r}" data-x="${h.x}" data-y="${h.y}"></i>`).join("");
}
// Choisir un résultat : la zone où le joueur est si il y apparaît, sinon celle où il y en a le plus ; cadrage sur ses points
function searchPick(ri, uimap) {
  const r = MAPV.search?.results[ri];
  if (!r) return;
  MAPV.search.sel = ri;
  const here = livePos()?.mapID ?? state.raw?.position?.mapID;
  const zr = r.zones.find((z) => z.uimap === Number(uimap)) || r.zones.find((z) => z.uimap === here) || r.zones[0];
  const z = zoneById(zr.uimap);
  renderMapSide();
  if (!z) return;
  mapChosen();
  if (!z.g) { flyToZone(z); return; }
  hideDrawnZone();
  fitZonePoints(z, zr.pts);
}
// Le point le plus proche du joueur, toutes zones du même continent confondues ; aucun sur ce continent : le premier de la zone la plus fournie
function searchNearest(r) {
  const pos = livePos() || state.raw?.position, mz = zoneById(pos?.mapID);
  let best = null, bd = Infinity;
  if (pos?.x != null) for (const zr of r.zones) {
    const z = zoneById(zr.uimap), meme = zr.uimap === pos.mapID;
    if (!meme && !(mz?.g && z?.g && z.cont === mz.cont)) continue;
    const at = z?.g ? (x, y) => zonePt(z, x, y) : (x, y) => [x / 1e6, y / 1e6]; // zone sans place sur la carte du monde : le joueur y est, elle passe d'abord
    const [ax, ay] = meme ? at(pos.x, pos.y) : zonePt(mz, pos.x, pos.y);
    for (const [x, y] of zr.pts) { const [px, py] = at(x, y), d = Math.hypot(px - ax, py - ay); if (d < bd) { bd = d; best = { zr, x, y }; } }
  }
  return best || { zr: r.zones[0], x: r.zones[0].pts[0][0], y: r.zones[0].pts[0][1] };
}
function fitZonePoints(z, pts) {
  const g = pts.map(([x, y]) => zonePt(z, x, y));
  const xs = g.map((p) => p[0]), ys = g.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const s = Math.min(MAPV.W / (w * 1.4 + 0.8), MAPV.H / (h * 1.4 + 0.8), TILE * 0.6);
  flyTo({ cx: nearX((Math.max(...xs) + Math.min(...xs)) / 2), cy: (Math.max(...ys) + Math.min(...ys)) / 2, s: Math.max(s, 22) });
}

// ---- trajet vers un point depuis l'onglet Carte (même moteur que la carte du Conseiller)
async function mapRouteTo(lieu, game) {
  const lv = livePos();
  const req = { lieu, ...(lv ? { depuis: { uimap: lv.mapID, x: lv.x, y: lv.y } } : {}) };
  const k0 = state.key, tour = MAPV.demande = (MAPV.demande || 0) + 1;
  const plan = await call("mapPlan", { key: k0, req }).catch((e) => ({ error: e.message || String(e) }));
  if (state.key !== k0 || MAPV.demande !== tour) return; // autre personnage, ou autre trajet demandé entre-temps
  if (!plan || plan.error) return toast(`Trajet impossible${plan?.error ? ` : ${esc(plan.error)}` : "."}`);
  MAPV.plan = plan; MAPV.focus = null;
  MAPV.gameTarget = game || null;
  if (game) gameSend(game);
  if (chatMapOpen) renderChatLegend();
  mapRedraw(); renderMapSide();
}

// ---- points : dans le calque monde, contre-mis à l'échelle en CSS pour garder leur taille à l'écran
// Un point déjà à l'écran garde son élément : recréé, son icône clignoterait à chaque pas du personnage.
function posePins(box, html) {
  const neuf = document.createElement("template"), la = new Map();
  if (!neuf.content) { box.innerHTML = html; return; }
  neuf.innerHTML = html;
  for (const el of box.children) { const l = la.get(el.pinCle); if (l) l.push(el); else la.set(el.pinCle, [el]); }
  for (const el of [...neuf.content.children]) {
    const cle = el.outerHTML, l = la.get(cle);
    if (l?.length) l.pop(); else { el.pinCle = cle; box.appendChild(el); }
  }
  for (const l of la.values()) for (const el of l) el.remove();
}
function drawMapPins(inView) {
  // carte du chat avec un plan : seulement le plan et les maîtres de vol (le reste encombre)
  const L = MAPV.plan && MAPV.where === "chat" ? { log: false, available: false, flight: true } : MAPV.layers;
  let html = "";
  // grottes et mines : un repère au centre quand la grotte fait au moins 30 px à l'écran ; clic = sa carte
  const vw = MAPV.W / MAPV.s / 2, vh = MAPV.H / MAPV.s / 2;
  const shown = [];
  for (const c of MAPV.caves || []) {
    if ((c.g[2] - c.g[0]) * MAPV.s < 30 || MAPV.cave) continue;
    // niveaux d'une même grotte (même nom, rectangles qui se chevauchent) : un seul repère
    if (shown.some((o) => o.name === c.name && o.g[0] < c.g[2] && o.g[2] > c.g[0] && o.g[1] < c.g[3] && o.g[3] > c.g[1])) continue;
    shown.push(c);
    const mx = nearX((c.g[0] + c.g[2]) / 2), my = (c.g[1] + c.g[3]) / 2;
    if (Math.abs(mx - MAPV.cx) > vw || Math.abs(my - MAPV.cy) > vh) continue; // hors de l'écran
    html += `<span class="mcave" style="--x:${nearX((c.g[0] + c.g[2]) / 2)}px;--y:${(c.g[1] + c.g[3]) / 2}px" data-cave="${c.id}" title="${esc(caveName(c))} : voir la carte de la grotte">⛏</span>`;
  }
  if (MAPV.s >= 20) for (const { z, sh } of inView) {
    const d = zoneMarkers(z.id);
    if (!d) continue;
    const at = (x, y) => { const [ax, ay] = zonePt(z, x, y); return `--x:${ax + sh}px;--y:${ay}px`; };
    if (!(MAPV.plan && MAPV.where === "chat")) html += poiHTML(z, at);
    if (L.log) for (const o of d.objectives) {
      const dim = MAPV.focus && MAPV.focus !== o.quest.id, hot = MAPV.focus === o.quest.id;
      for (const sp of o.spots) html += `<i class="mdot ${dim ? "dim" : ""} ${hot ? "hot" : ""}" style="${at(sp.x, sp.y)};--c:${questTint(o.quest.id)}" data-z="${z.id}" data-q="${o.quest.id}" data-label="${esc(sp.label)}"></i>`;
    }
    d.pins.forEach((p, i) => {
      if ((p.kind === "available" && !L.available) || (p.kind === "flight" && !L.flight) || (p.kind.startsWith("turnin") && !L.log)) return;
      const hot = MAPV.focus && p.quests.some((q) => q.id === MAPV.focus);
      const sel = MAPV.pin && MAPV.pin.z === z.id && MAPV.pin.i === i;
      html += `<b class="mpin ${p.kind} ${hot ? "hot" : ""} ${sel ? "sel" : ""}" style="${at(p.x, p.y)}" data-z="${z.id}" data-i="${i}">${p.kind === "available" ? "!" : p.kind === "flight" ? "" : "?"}</b>`;
    });
  }
  // résultats de la recherche : à tous les zooms
  if (MAPV.search) for (const { z, sh } of inView) {
    if (!MAPV.search.byZone.has(z.id)) continue;
    html += searchHTML(z, (x, y) => { const [ax, ay] = zonePt(z, x, y); return `--x:${ax + sh}px;--y:${ay}px`; });
  }
  // (le joueur et le groupe : calque à part, #map-live, qui glisse en douceur : voir LIVEDOT)
  html += drawPlan([0]); // plan de la carte du chat (étapes de quête, trajet)
  if (html !== MAPV.pinsHTML) { MAPV.pinsHTML = html; posePins($("#map-pins"), html); } // seulement si ça change (glisser = 60 images/s)
  if (!LIVEDOT.me && !LIVEDOT.grp.size) liveTargets(); else liveDotsRender();
}

// ---- carte à côté du chat : ouverte par l'agent (outil « carte ») ou par un lieu cliqué dans une réponse
// MAPV.plan (moteur travel.js mapPlan) : étapes de la quête (1 prendre, zones à faire, 3 rendre) et trajet le plus rapide.
const T_YD = 533.33333;
const worldToG = (p) => {
  const c = p && MAPV.world.conts[p.cont];
  return c ? [c.ox + c.k * (32 - p.wy / T_YD), c.oy + c.k * (32 - p.wx / T_YD)] : null;
};
let chatMapOpen = false;
// la carte (un seul exemplaire) est-elle à l'écran ? Sinon rien n'est redessiné
const WIN = { min: false, focus: true }; // état de la fenêtre, envoyé par le processus principal
const carteVisible = () => !WIN.min && (state.view === "map" || (state.view === "chat" && chatMapOpen) || (state.view === "guide" && GUIDE.page === "run"));
G.onWinState((s) => {
  const back = WIN.min && !s.min;
  Object.assign(WIN, s);
  document.body.classList.toggle("en-veille", WIN.min || !WIN.focus);
  if (back && carteVisible()) { mapResize(); mapRedraw(); liveTargets(); if (GUIDE.on) qgRefresh(true); }
});
async function openChatMap(req, game) {
  try { await mapEnsure(); } catch (e) { toast(esc(e.message)); return; }
  const lv0 = livePos(); // trajet depuis la position en direct si la liaison voit le jeu
  if (lv0 && !req.depuis) req = { ...req, depuis: { uimap: lv0.mapID, x: lv0.x, y: lv0.y } };
  const k0 = state.key, tour = MAPV.demande = (MAPV.demande || 0) + 1;
  const plan = await call("mapPlan", { key: k0, req }).catch((e) => ({ error: e.message || String(e) }));
  if (state.key !== k0 || MAPV.demande !== tour) return;
  if (!plan || plan.error) return toast(`Carte impossible${plan?.error ? ` : ${esc(plan.error)}` : "."}`);
  const wasOpen = chatMapOpen;
  chatMapOpen = true;
  $("#chat-map").hidden = false;
  if (state.view === "chat") mapMount("chat");
  hideDrawnZone();
  MAPV.plan = plan;
  MAPV.focus = plan.quest?.id ?? null;
  MAPV.gameTarget = game || null;
  MAPV.pin = null;
  $("#cm-title").textContent = plan.quest ? plan.quest.title : plan.gather ? `${plan.gather.prof} : ${plan.gather.zone || "?"}` : plan.target?.label || "Carte";
  renderChatLegend();
  gameSend(gameTargetOf(plan)); // GPS dans le presse-papiers (même app en arrière-plan) : en jeu, Entrée, Ctrl+V, Entrée
  await new Promise((r) => requestAnimationFrame(r));
  mapResize();
  // cadrage : la destination et les étapes, plus la position du joueur si elle est dans le coin
  const pts = [plan.target, ...plan.points.filter((p) => p.kind !== "faire" && p.kind !== "noeud").slice(0, 8), ...plan.points.filter((p) => p.kind === "faire").slice(0, 40), ...plan.points.filter((p) => p.kind === "noeud")]
    .filter(Boolean).map(worldToG).filter(Boolean);
  // et la fin du trajet (vol, trajet à monture) sur le même continent que la destination
  for (const st of plan.route?.steps || []) for (const q of [st.from, st.to]) if (plan.target && q.cont === plan.target.cont && Math.hypot(q.wx - plan.target.wx, q.wy - plan.target.wy) < 9000) { const g = worldToG(q); if (g) pts.push(g); }
  if (!pts.length) { drawMap(); return; }
  const ref = pts[0][0], wrap = (x) => x + Math.round((ref - x) / MAPV.world.period) * MAPV.world.period;
  const meG = worldToG(plan.me);
  if (meG && Math.hypot(wrap(meG[0]) - ref, meG[1] - pts[0][1]) < 25) pts.push(meG);
  const xs = pts.map((p) => wrap(p[0])), ys = pts.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const s = Math.min(MAPV.W / (w * 1.3 + 1.5), MAPV.H / (h * 1.3 + 1.5), TILE * 0.5);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  MAPV.opened = true;
  flyTo({ cx: nearX(cx), cy: (Math.max(...ys) + Math.min(...ys)) / 2, s }, !wasOpen);
}
function closeChatMap() {
  chatMapOpen = false;
  MAPV.plan = null;
  $("#chat-map").hidden = true;
  mapMount("tab");
}
$("#cm-close").addEventListener("click", closeChatMap);
$("#cm-big").addEventListener("click", () => show("map"));

function renderChatLegend() { $("#cm-legend").innerHTML = MAPV.plan ? planLegendHTML(MAPV.plan) : ""; }
function planLegendHTML(p) {
  const place = (x) => `${esc(x.label || "")} <span class="muted">${esc(x.zone || "")} ${x.x ?? ""}, ${x.y ?? ""}</span>`;
  const uniq = (list) => [...new Map(list.map((x) => [`${x.label}|${x.zone}`, x])).values()];
  let html = "";
  if (p.quest) {
    const by = (k) => uniq(p.points.filter((x) => x.kind === k));
    html += `<div class="lg-q">[${p.quest.level ?? "?"}] ${esc(p.quest.title)} · <span class="muted">${esc(p.quest.status)}</span></div>`;
    const row = (n, color, label, list) => list.length ? `<div class="lg-row"><span class="lg-n" style="background:${color}">${n}</span><div><b>${label}</b> : ${list.slice(0, 3).map(place).join(" · ")}</div></div>` : "";
    html += row(1, "#ffd100", "Prendre", by("prendre")) + row(2, "#ff7a3c", "Faire", by("faire")) + row(3, "#6cff6c", "Rendre", by("rendre"));
  } else if (p.gather) {
    const g = p.gather;
    html += `<div class="lg-q">${esc(g.prof)} ${g.skill} · ${esc(g.zone || "")}</div>`;
    const colors = new Map(p.points.map((x) => [x.label, x.color]));
    html += (g.chosen || []).map((n) => `<div class="lg-row"><span class="lg-n" style="background:${colors.get(n) || "#888"}"></span><div>${esc(n)} <span class="muted">${p.points.filter((x) => x.label === n).length} sur la carte</span></div></div>`).join("");
    if (g.zones?.length > 1) html += `<div class="muted small" style="margin-top:4px">Autres zones : ${g.zones.slice(1, 5).map((z) => `${esc(z.zone)} (${z.noeuds})`).join(" · ")}</div>`;
  } else if (p.target) html += `<div class="lg-row"><span class="lg-n" style="background:#39d0ff">★</span><div>${place(p.target)}</div></div>`;
  if (p.route?.steps) {
    html += `<div class="lg-q" style="margin-top:8px">Trajet le plus rapide : ${esc(p.route.totalText)}</div>`;
    const ICON = { sol: "🐾", vol: "🦅", zeppelin: "🎈", dirigeable: "🎈", tram: "🚋", bateau: "⛵", foyer: "🏠", portail: "✨", "téléportation": "✨" };
    html += p.route.steps.map((st) => `<div class="lg-row"><span>${ICON[st.mode] || "•"}</span><div>${esc(st.text)}</div><span class="lg-t">${st.secs < 90 ? st.secs + " s" : Math.round(st.secs / 60) + " min"}</span></div>`).join("");
  } else if (p.route?.error) html += `<div class="lg-warn">${esc(p.route.error)}</div>`;
  else if (!p.me) html += `<div class="lg-warn">Position inconnue. Faire /reload en jeu.</div>`;
  // détours utiles sur le chemin (quête à rendre, quête qui rapporte à l'arrivée, courrier qui expire)
  if (p.detours?.length) html += `<div class="lg-q" style="margin-top:8px">Sur le trajet</div>` + p.detours.map((d) => `<div class="lg-row"><span>${d.kind === "rendre" ? "?" : d.kind === "prendre" ? "!" : "✉"}</span><div>${esc(d.text)}<div class="muted small">${esc(d.why)}</div></div>${d.place?.uimap ? `<button class="btn small ghost" data-gps-x="${d.place.x}" data-gps-y="${d.place.y}" data-gps-m="${d.place.uimap}" data-gps-n="${esc(d.place.name || "")}" data-gps-npc="${d.place.type === "npc" ? d.place.id : 0}">GPS</button>` : ""}</div>`).join("");
  if (gameTargetOf(p)) html += `<button class="btn small ghost lg-game" data-gamecmd title="Copie /bt va… En jeu : Entrée, ${COLLER}, Entrée.">📋 Envoyer au jeu</button>`;
  html += [...new Set(p.warnings || [])].map((w) => `<div class="lg-warn">⚠ ${esc(w)}</div>`).join("");
  return html;
}

// Dessin du plan dans le calque monde : trajet (SVG, trait d'épaisseur fixe à l'écran) et étapes numérotées
function drawPlan(copiesShift) {
  const p = MAPV.plan, svg = $("#map-route");
  if (!p) { if (svg.trace !== "") svg.innerHTML = svg.trace = ""; return ""; }
  let html = "", lines = "";
  const P = MAPV.world.period;
  for (const sh of copiesShift) {
    for (const pt of p.points) {
      const g = worldToG(pt);
      if (!g) continue;
      const x = nearX(g[0]) + sh, y = g[1];
      if (pt.kind === "noeud") { html += `<i class="mnode" style="--x:${x}px;--y:${y}px;--c:${pt.color || "#ffd100"}" title="${esc(pt.label || "")}"></i>`; continue; }
      if (pt.kind === "faire") html += `<i class="mzone-hit" style="--x:${x}px;--y:${y}px" title="${esc(pt.label || "")}"></i>`;
      else html += `<span class="mstep ${pt.kind === "prendre" ? "n1" : pt.kind === "rendre" ? "n3" : "dest"}" style="--x:${x}px;--y:${y}px" title="${esc(pt.label || "")}">${pt.kind === "prendre" ? 1 : pt.kind === "rendre" ? 3 : "★"}</span>`;
    }
    if (p.target && p.quest?.next === "faire") {
      const g = worldToG(p.target);
      if (g) html += `<span class="mstep n2" style="--x:${nearX(g[0]) + sh}px;--y:${g[1]}px" title="Prochaine étape">2</span>`;
    }
    for (const st of p.route?.steps || []) {
      const a = worldToG(st.from), b = worldToG(st.to);
      if (!a || !b) continue;
      const ax = nearX(a[0]) + sh, bx = ax + ((((b[0] - a[0]) % P) + P * 1.5) % P - P / 2);
      // épaisseur et pointillés en unités du monde (/ zoom) : constants à l'écran malgré la mise à l'échelle CSS
      const k = 1 / MAPV.s;
      const st2 = { sol: [3, null], vol: [3, [10, 7]], zeppelin: [3, [3, 6]], dirigeable: [3, [3, 6]], tram: [3, [3, 6]], bateau: [3, [3, 6]], foyer: [2.5, [2, 7]], portail: [2.5, [2, 7]], "téléportation": [2.5, [2, 7]] }[st.mode] || [3, null];
      const cls = { sol: "r-sol", vol: "r-vol", zeppelin: "r-eau", dirigeable: "r-eau", tram: "r-eau", bateau: "r-eau", foyer: "r-tp", portail: "r-tp", "téléportation": "r-tp" }[st.mode] || "r-sol";
      const dash = st2[1] ? `stroke-dasharray:${st2[1].map((v) => v * k).join(" ")};` : "";
      // à pied : le vrai chemin quand le moteur le donne, sinon tout droit
      const tr = st.mode === "sol" && st.pts?.length > 1 ? (st.monde ||= st.pts.map(([x, y]) => blockToWorld(st.from.cont, x, y)).filter(Boolean)) : [];
      const pts = tr.length > 1 ? tr.map(([x, y]) => `${ax + x - a[0]},${y}`).join(" ") : `${ax},${a[1]} ${bx},${b[1]}`;
      lines += `<polyline class="r-halo" points="${pts}" style="stroke-width:${6 * k}"/><polyline class="${cls}" points="${pts}" style="stroke-width:${st2[0] * k};${dash}"/>`;
    }
  }
  if (svg.trace !== lines) svg.innerHTML = svg.trace = lines; // même vue : rien à réécrire
  return html;
}

// ---- îles hors continent (pas de terrain) : carte dessinée de la zone, comme avant
async function showDrawnZone(z) {
  MAPV.drawnZone = z.id;
  mapFondVisible(false);
  const box = $("#map-drawn");
  box.hidden = false;
  box.innerHTML = `<div class="map-status"><span class="spinner"></span>Chargement de la carte…</div>`;
  loadMarkers(z.id);
  const img = await call("mapImage", { id: z.id }).catch(() => null);
  if (MAPV.drawnZone !== z.id) return;
  const vus = zoneMarkers(z.id); // version précédente : relue, cette carte n'est pas redessinée ensuite
  const d = vus && vus.rev === MAPV.rev ? vus : await call("mapMarkers", { id: z.id, key: state.key }).catch(() => null);
  box.innerHTML = img ? `<div class="drawn-stage"><img src="${img}">${(d?.pins || []).map((p, i) => `<b class="mpin ${p.kind}" style="left:${p.x}%;top:${p.y}%" data-z="${z.id}" data-i="${i}">${p.kind === "available" ? "!" : p.kind === "flight" ? "" : "?"}</b>`).join("")}${MAPV.search ? searchHTML(z, (x, y) => `left:${x}%;top:${y}%`) : ""}</div>` : `<div class="map-status">Carte indisponible.</div>`;
  renderMapSide();
}
function hideDrawnZone() { MAPV.drawnZone = null; DMAP.key = null; $("#map-dungeon").value = ""; $("#map-drawn").hidden = true; mapFondVisible(true); }

// ---- panneau de droite : le point choisi, sinon les quêtes de la zone au centre de l'écran
// Infobulle d'un point d'intérêt
function poiTip(p) {
  const cats = p.cats.map((c) => catDef(c)?.label).filter(Boolean);
  return `<b>${esc(p.name)}</b>${p.sub ? ` <span class="muted">&lt;${esc(p.sub)}&gt;</span>` : ""}`
    + (p.label ? `<div>${esc(p.label)}</div>` : "") + (p.lvl && p.cats.includes("rare") ? `<div>Niveau ${esc(p.lvl)}</div>` : "")
    + `<div class="muted">${esc(cats.join(" · "))} · ${p.x.toFixed(1)}, ${p.y.toFixed(1)}</div>`;
}
const npcLink = (type, id, name) => type === "npc" ? `<span class="wowlink" data-tt="npc:${id}" data-kind="npc" data-id="${id}">${esc(name)}</span>`
  : `<span class="wowlink" data-kind="object" data-id="${id}">${esc(name)}</span>`;
// Panneau de droite : fiche d'un point > résultats de recherche > zone (quêtes, puis ce qui est affiché ici)
function renderMapSide() {
  const side = $("#map-side");
  if (DMAP.key && DMAP.data && !DMAP.data.error && !MAPV.search) {
    const d = DMAP.data;
    side.innerHTML = `<h3>${esc(d.name)}</h3>
      <div class="ms-sub">Boss <span class="muted">${d.bosses.length}</span> ${qtip("Plans et repères des boss : Dungeon Journal, par Exehn. Dans les donjons à terrain ouvert, la position est retrouvée sur la minicarte (bouton « Position »).")}</div>
      ${d.floors.map((f) => {
        const bs = d.bosses.filter((b) => b.floor === f.floor);
        return bs.length ? (d.floors.length > 1 ? `<div class="muted small" style="margin:8px 0 2px">${esc(f.label)}</div>` : "")
          + bs.map((b) => `<div class="ms-res${DMAP.sel === b.n ? " on" : ""}" data-bsel="${b.n}"><b class="dboss-n">${b.n}</b> ${b.id ? `<span class="wowlink" data-tt="npc:${b.id}">${esc(b.name)}</span>` : esc(b.name)}</div>`).join("") : "";
      }).join("")}`;
    $$("[data-bsel]", side).forEach((el) => el.addEventListener("click", (e) => {
      if (e.target.closest(".wowlink")) return;
      const b = d.bosses.find((x) => x.n === Number(el.dataset.bsel));
      DMAP.sel = b.n; showDungeon(DMAP.key, b.floor);
    }));
    return;
  }
  const route = MAPV.plan && MAPV.where !== "chat"
    ? `<div class="ms-route"><div class="ms-sub">Trajet <button class="btn small ghost" id="map-route-x" title="Effacer le trajet">×</button></div>${planLegendHTML(MAPV.plan)}</div>` : "";
  const sel = MAPV.poiSel && zonePois(MAPV.poiSel.z)?.pois[MAPV.poiSel.i];
  if (sel) {
    const z = zoneById(MAPV.poiSel.z), cat = poiCat(sel) || sel.cats[0];
    side.innerHTML = `${route}<button class="btn small ghost" id="map-back">← Retour</button>
      <div class="ms-poi"><img src="${poiIcon(sel, cat)}"><div><h3 class="ms-h">${npcLink(sel.type, sel.id, sel.name)}</h3>${sel.sub ? `<div class="muted small">&lt;${esc(sel.sub)}&gt;</div>` : ""}</div></div>
      ${sel.label ? `<div>${esc(sel.label)}</div>` : ""}${sel.lvl && sel.cats.includes("rare") ? `<div>Niveau ${esc(sel.lvl)}</div>` : ""}
      <div class="muted small">${esc(z?.name || "")} · ${sel.x.toFixed(1)}, ${sel.y.toFixed(1)}</div>
      <div class="ms-tags">${sel.cats.map((c) => `<span class="pill">${esc(catDef(c)?.label || c)}</span>`).join("")}</div>
      <button class="btn small" id="map-go">Y aller</button>`;
    $("#map-back").addEventListener("click", () => { MAPV.poiSel = null; mapRedraw(); renderMapSide(); });
    $("#map-go").addEventListener("click", () => mapRouteTo({ zone: MAPV.poiSel.z, x: sel.x, y: sel.y, nom: sel.name },
      { uimap: MAPV.poiSel.z, x: sel.x, y: sel.y, npc: sel.type === "npc" ? sel.id : 0, kind: sel.type === "object" ? "o" : sel.cats.includes("rare") ? "h" : "a", name: sel.name }));
  } else if (MAPV.search) {
    const S = MAPV.search, r = S.sel != null ? S.results[S.sel] : null;
    side.innerHTML = `${route}<div class="ms-zone">« ${esc(S.q)} » <span class="muted small">${S.results.length >= 40 ? "40 résultats ou plus" : pl(S.results.length, "résultat")}</span></div>
      <button class="btn small ghost" id="map-q-clear">Effacer la recherche</button>
      ${S.results.map((x, i) => `<div class="ms-res pick ${S.sel === i ? "on" : ""}" data-r="${i}">
        <div><b>${esc(x.name)}</b>${x.sub ? ` <span class="muted small">&lt;${esc(x.sub)}&gt;</span>` : ""}</div>
        <div class="muted small">${x.lvl ? `Niv. ${esc(x.lvl)}${x.rank ? ` ${x.rank}` : ""} · ` : x.type === "object" ? "Objet · " : ""}${x.zones.slice(0, 4).map((z) => `<span class="ms-zl" data-r="${i}" data-z="${z.uimap}">${esc(z.name)} (${z.pts.length})</span>`).join(", ")}${x.zones.length > 4 ? ` +${x.zones.length - 4}` : ""}</div></div>`).join("")
      || `<div class="muted small">Aucun résultat ${qtip("Recherche sur une partie du nom, en français ou en anglais.")}</div>`}
      ${r ? `<div class="ms-sub">Sélection</div><div>${npcLink(r.type, r.id, r.name)}</div><button class="btn small" id="map-go">Aller au plus proche</button>` : ""}`;
    $("#map-q-clear").addEventListener("click", () => { $("#map-q").value = ""; mapSearch(""); });
    $$(".ms-res", side).forEach((el) => el.addEventListener("click", (e) => { const zl = e.target.closest(".ms-zl"); searchPick(Number(el.dataset.r), zl ? Number(zl.dataset.z) : undefined); }));
    if (r) $("#map-go").addEventListener("click", () => {
      const { zr, x, y } = searchNearest(r);
      mapRouteTo({ zone: zr.uimap, x, y, nom: r.name }, { uimap: zr.uimap, x, y, npc: r.type === "npc" ? r.id : 0, kind: r.type === "object" ? "o" : "h", name: r.name });
    });
  } else {
    renderMapSideBase();
    if (route) side.insertAdjacentHTML("afterbegin", route);
    side.insertAdjacentHTML("beforeend", poiListHTML());
    $$("[data-poi]", side).forEach((el) => el.addEventListener("click", () => {
      const i = Number(el.dataset.poi), p = zonePois(MAPV.zone)?.pois[i], z = zoneById(MAPV.zone);
      MAPV.poiSel = { z: MAPV.zone, i }; MAPV.pin = null;
      if (p && z?.g) { const [ax, ay] = zonePt(z, p.x, p.y); flyTo({ cx: nearX(ax), cy: ay, s: Math.max(MAPV.s, TILE * 0.35) }); }
      mapRedraw(); renderMapSide();
    }));
  }
  $("#map-route-x")?.addEventListener("click", () => { MAPV.plan = null; if (chatMapOpen) renderChatLegend(); mapRedraw(); renderMapSide(); });
}
// « Ici » : ce que les filtres affichent dans la zone, par catégorie (les nœuds et feux sont seulement comptés)
function poiListHTML() {
  const zp = zonePois(MAPV.zone)?.pois || [];
  if (!zp.length || !MAPV.cats.size) return "";
  let html = "";
  for (const c of MAPV.catDefs) {
    if (!MAPV.cats.has(c.key)) continue;
    const list = zp.map((p, i) => ({ p, i })).filter(({ p }) => poiCat(p) === c.key);
    if (!list.length) continue;
    html += `<div class="ms-sub" style="margin-top:14px">${esc(c.label)} <span class="muted">${list.length}</span></div>`;
    if (["ore", "herb", "fire"].includes(c.key)) {
      const by = new Map();
      for (const { p } of list) by.set(p.label || p.name, (by.get(p.label || p.name) || 0) + 1);
      html += [...by].map(([n, k]) => `<div class="ms-q muted small">${esc(n)} · ${k}</div>`).join("");
      continue;
    }
    const seen = new Set();
    html += list.filter(({ p }) => !seen.has(p.id) && seen.add(p.id)).slice(0, 40).map(({ p, i }) => `<div class="ms-q pick" data-poi="${i}"><img class="ms-ic" src="${poiIcon(p, c.key)}">
      <span>${esc(p.name)}${p.label && c.key !== "rare" ? ` <span class="muted small">${esc(p.label)}</span>` : p.sub ? ` <span class="muted small">&lt;${esc(p.sub)}&gt;</span>` : ""}${c.key === "rare" && p.lvl ? ` <span class="muted small">niv. ${esc(p.lvl)}</span>` : ""}</span></div>`).join("");
  }
  return html ? `<div class="ms-zone" style="margin-top:18px">Ici</div>${html}` : "";
}
function renderMapSideBase() {
  const side = $("#map-side"), lvl = state.raw?.level, z = zoneById(MAPV.zone);
  const d = z && zoneMarkers(z.id);
  if (!d) { side.innerHTML = `<div class="muted small">${z ? "Chargement…" : "Aucune zone sélectionnée."}</div>`; return; }
  const qlink = (q) => `<span class="wowlink" data-tt="quest:${q.id}" data-kind="quest" data-id="${q.id}" style="color:${questColor(q.level, lvl)}">[${q.level}] ${esc(q.title)}</span>`;
  const p = MAPV.pin && zoneMarkers(MAPV.pin.z)?.pins[MAPV.pin.i];
  if (p) {
    const pz = zoneById(MAPV.pin.z);
    const what = { available: "Quêtes disponibles", "turnin-done": "À rendre ici", turnin: "Retour de quête, non terminée", flight: "Maître de vol" }[p.kind];
    side.innerHTML = `<button class="btn small ghost" id="map-back">← Toutes les quêtes</button>
      <h3 class="ms-h">${p.who.type === "npc" ? `<span class="wowlink" data-tt="npc:${p.who.id}" data-kind="npc" data-id="${p.who.id}">${esc(p.who.name)}</span>` : esc(p.who.name)}</h3>
      ${p.who.sub ? `<div class="muted small">&lt;${esc(p.who.sub)}&gt;</div>` : ""}
      <div class="muted small">${esc(pz?.name || "")} · ${p.x.toFixed(1)}, ${p.y.toFixed(1)}</div>
      <div class="ms-sub">${what}</div>
      ${p.quests.map((q) => `<div class="ms-q">${qlink(q)}${q.req && q.req > (lvl || 0) ? ` <span class="muted small">(niv. ${q.req} requis)</span>` : ""}
        ${p.kind.startsWith("turnin") ? `<button class="btn small ghost" data-open="${q.id}">Journal</button>` : ""}</div>`).join("")}`;
    $("#map-back").addEventListener("click", () => { MAPV.pin = null; mapRedraw(); renderMapSide(); });
  } else {
    const log = (state.raw?.quests || []).filter((q) => d.objectives.some((o) => o.quest.id === q.id) || d.pins.some((x) => x.kind.startsWith("turnin") && x.quests.some((y) => y.id === q.id)));
    const avail = new Map();
    for (const pin of d.pins.filter((x) => x.kind === "available")) for (const q of pin.quests) if (!avail.has(q.id)) avail.set(q.id, q);
    side.innerHTML = `<div class="ms-zone">${esc(z.name)}</div>
      <div class="ms-sub">Quêtes du journal <span class="muted">${log.length}</span></div>
      ${log.map((q) => `<div class="ms-q pick ${MAPV.focus === q.id ? "on" : ""}" data-focus="${q.id}"><i class="sw" style="background:${questTint(q.id)}"></i>
        <span style="color:${questColor(q.level, lvl)}">[${q.level}] ${esc(q.title)}</span>${q.complete ? ' <span class="tag-ok">à rendre</span>' : ""}</div>`).join("") || `<div class="muted small">Aucune.</div>`}
      <div class="ms-sub" style="margin-top:14px">Disponibles ici <span class="muted">${avail.size}</span></div>
      ${[...avail.values()].sort((a, b) => a.level - b.level).map((q) => `<div class="ms-q">${qlink(q)}</div>`).join("") || `<div class="muted small">Aucune quête disponible à ce niveau.</div>`}`;
    $$("[data-focus]", side).forEach((el) => el.addEventListener("click", () => {
      const id = Number(el.dataset.focus);
      MAPV.focus = MAPV.focus === id ? null : id;
      mapRedraw(); renderMapSide();
    }));
  }
  $$("[data-open]", side).forEach((b) => b.addEventListener("click", () => { selQuest = Number(b.dataset.open); show("quests"); }));
}

// ---- souris : molette = zoom sous le curseur, glisser = déplacer, double-clic = zoom ×2
(() => {
  const stage = $("#map-stage");
  let drag = null, moved = false;
  const toWorld = (e) => {
    const r = stage.getBoundingClientRect();
    return [MAPV.cx + (e.clientX - r.left - MAPV.W / 2) / MAPV.s, MAPV.cy + (e.clientY - r.top - MAPV.H / 2) / MAPV.s, e.clientX - r.left, e.clientY - r.top];
  };
  const zoomAt = (e, k) => {
    if (MAPV.follow) { const r = stage.getBoundingClientRect(); e = { clientX: r.left + MAPV.W / 2, clientY: r.top + MAPV.H / 2 }; }
    const [wx, wy, sx, sy] = toWorld(e);
    MAPV.s *= k;
    MAPV.s = Math.max(MAPV.W / (MAPV.world.period * 1.15), Math.min(MAPV.cave ? TILE * 8 : TILE * 1.25, MAPV.s));
    MAPV.cx = wx - (sx - MAPV.W / 2) / MAPV.s; MAPV.cy = wy - (sy - MAPV.H / 2) / MAPV.s;
    cancelAnimationFrame(MAPV.anim); MAPV.anim = null;
    mapRedraw();
  };
  stage.addEventListener("wheel", (e) => { if (MAPV.drawnZone) return; e.preventDefault(); MAPV.userAt = Date.now(); MAPV.userStep = GUIDE.data ? `${GUIDE.data.guideId}:${GUIDE.data.step}` : null; zoomAt(e, Math.pow(1.0018, -e.deltaY)); }, { passive: false });
  stage.addEventListener("dblclick", (e) => { if (!MAPV.drawnZone && !e.target.closest(".mpin, .mpoi, .mpoi-n, .mhit")) zoomAt(e, 2); });
  // doigts posés sur la carte : un = glisser, deux = pincer (zoom au milieu des doigts)
  const fingers = new Map();
  let pinch = null;
  stage.addEventListener("pointerdown", (e) => {
    if (MAPV.drawnZone) moved = false; // carte dessinée : rien à glisser, le glissé d'avant ne bloque plus les clics
    if (e.button !== 0 || MAPV.drawnZone) return;
    if (e.pointerType !== "mouse") {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; drag = null; moved = true;
        return;
      }
    }
    drag = { x: e.clientX, y: e.clientY, cx: MAPV.cx, cy: MAPV.cy }; moved = false;
    stage.classList.add("dragging");
  });
  window.addEventListener("pointermove", (e) => {
    if (fingers.has(e.pointerId)) {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size === 2) {
        const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        zoomAt({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }, d / pinch.d);
        pinch.d = d;
        return;
      }
    }
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 3) { if (!moved && MAPV.follow && !MAPV.autoFrame) setMapFollow(false); moved = true; MAPV.userAt = Date.now(); MAPV.userStep = GUIDE.data ? `${GUIDE.data.guideId}:${GUIDE.data.step}` : null; }
    MAPV.cx = drag.cx - (e.clientX - drag.x) / MAPV.s; MAPV.cy = drag.cy - (e.clientY - drag.y) / MAPV.s;
    cancelAnimationFrame(MAPV.anim); MAPV.anim = null;
    mapRedraw();
  });
  const lift = (e) => {
    fingers.delete(e.pointerId);
    if (pinch && fingers.size < 2) { pinch = null; mapFocusTerrain(); }
  };
  window.addEventListener("pointercancel", (e) => { lift(e); drag = null; stage.classList.remove("dragging"); });
  window.addEventListener("pointerup", (e) => {
    lift(e);
    if (!drag) return;
    // (le centre peut sortir du premier tour du monde : les copies du monde le gèrent, rien à corriger)
    drag = null; stage.classList.remove("dragging");
    if (moved) mapFocusTerrain();
  });
  // survol et clic sur les points
  const tip = $("#map-tip");
  stage.addEventListener("mousemove", (e) => {
    const t = !drag && e.target.closest(".mpin, .mdot, .mpoi, .mpoi-n, .mhit");
    if (!t) { tip.hidden = true; return; }
    let html;
    const d = zoneMarkers(Number(t.dataset.z));
    if (t.dataset.p != null) {
      const p = zonePois(Number(t.dataset.z))?.pois[Number(t.dataset.p)];
      if (!p) return;
      html = poiTip(p);
    } else if (t.dataset.r != null) {
      const r = MAPV.search?.results[Number(t.dataset.r)];
      if (!r) return;
      html = `<b>${esc(r.name)}</b>${r.sub ? ` <span class="muted">&lt;${esc(r.sub)}&gt;</span>` : ""}${r.lvl ? `<div>Niveau ${esc(r.lvl)}${r.rank ? ` · ${r.rank}` : ""}</div>` : ""}<div class="muted">${Number(t.dataset.x).toFixed(1)}, ${Number(t.dataset.y).toFixed(1)}</div>`;
    } else if (!d) return;
    else if (t.classList.contains("mdot")) {
      const o = d.objectives.find((x) => x.quest.id === Number(t.dataset.q));
      html = `<b>${esc(t.dataset.label)}</b><div class="muted">${esc(o?.quest.title || "")}</div>`;
    } else {
      const p = d.pins[Number(t.dataset.i)];
      html = `<b>${esc(p.who.name)}</b>${p.who.sub ? ` <span class="muted">&lt;${esc(p.who.sub)}&gt;</span>` : ""}`
        + p.quests.map((q) => `<div>${p.kind === "available" ? "!" : "?"} [${q.level}] ${esc(q.title)}</div>`).join("")
        + `<div class="muted">${p.x.toFixed(1)}, ${p.y.toFixed(1)}</div>`;
    }
    tip.innerHTML = html; tip.hidden = false;
    const z = tip.offsetWidth ? tip.getBoundingClientRect().width / tip.offsetWidth : 1; // taille du texte réglée : la page est agrandie
    const w = tip.offsetWidth * z, h = tip.offsetHeight * z;
    tip.style.left = `${Math.max(4, Math.min(e.clientX + 16, innerWidth - w - 8)) / z}px`;
    tip.style.top = `${Math.max(4, e.clientY + 16 + h > innerHeight - 8 ? e.clientY - h - 12 : e.clientY + 16) / z}px`;
  });
  stage.addEventListener("mouseleave", () => { tip.hidden = true; });
  stage.addEventListener("click", (e) => {
    if (moved) return;
    const cave = e.target.closest(".mcave");
    if (cave) { showCave(Number(cave.dataset.cave)); return; }
    const poi = e.target.closest(".mpoi, .mpoi-n"), hit = e.target.closest(".mhit");
    if (poi) { MAPV.poiSel = { z: Number(poi.dataset.z), i: Number(poi.dataset.p) }; MAPV.pin = null; mapRedraw(); renderMapSide(); return; }
    if (hit) { searchPick(Number(hit.dataset.r), Number(hit.dataset.z)); return; }
    const t = e.target.closest(".mpin"), dot = e.target.closest(".mdot");
    if (t) { MAPV.pin = { z: Number(t.dataset.z), i: Number(t.dataset.i) }; MAPV.poiSel = null; mapRedraw(); renderMapSide(); }
    else if (dot) { MAPV.focus = Number(dot.dataset.q); MAPV.pin = null; mapRedraw(); renderMapSide(); }
  });
})();
// carte redimensionnée (fenêtre, panneau, onglet Guide ou Conseiller) : une seule reprise par image affichée
let mapSizeTick = 0;
new ResizeObserver(([en]) => {
  const { width, height } = en.contentRect;
  if (mapSizeTick || !carteVisible() || !width || !height || (Math.abs(width - MAPV.W) < 1 && Math.abs(height - MAPV.H) < 1)) return;
  mapSizeTick = requestAnimationFrame(() => { mapSizeTick = 0; if (carteVisible()) { mapResize(); mapRedraw(); } });
}).observe($("#map-stage"));
$("#map-zone").addEventListener("change", () => { const z = zoneById($("#map-zone").value); if (z) { mapChosen(); flyToZone(z); } });
// ---- plein écran : la carte prend tout l'écran (barre latérale, titre et barre d'état masqués) ; Échap revient
function setMapFull(on) {
  document.body.classList.toggle("map-full", !!on);
  $("#map-full").textContent = on ? "Quitter le plein écran" : "Plein écran";
  $("#map-full").classList.toggle("on", !!on);
  if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  if (!on && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  guideFullSync();
  if (!on && GUIDE.fullFrom === "guide") { GUIDE.fullFrom = null; show("guide"); } // venu de l'onglet Guide : on y revient
  requestAnimationFrame(() => { mapResize(); mapRedraw(); if (on) qgFrame(true); });
}
$("#map-full").addEventListener("click", () => setMapFull(!document.body.classList.contains("map-full")));
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("map-full")) setMapFull(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("map-full") && $("#obtain").hidden) setMapFull(false); });
// panneau de droite masquable (plus de place pour la carte), choix gardé
const sideHidden = () => localStorage.getItem("bt.mapSide") === "0";
function applyMapSide() {
  document.body.classList.toggle("map-noside", sideHidden());
  $("#map-side-btn").classList.toggle("on", !sideHidden());
  requestAnimationFrame(() => { mapResize(); mapRedraw(); });
}
$("#map-side-btn").addEventListener("click", () => { localStorage.setItem("bt.mapSide", sideHidden() ? "1" : "0"); applyMapSide(); });
applyMapSide();
$("#map-follow").addEventListener("click", () => setMapFollow(!MAPV.follow));
$("#map-follow").classList.toggle("on", MAPV.follow);
if (MAPV.follow) $("#map-follow").textContent = "Suivi en direct";
$("#map-here").addEventListener("click", () => { const z = zoneById(livePos()?.mapID ?? state.raw?.position?.mapID); if (z) flyToZone(z); });

// ---- relief en préparation : progression, et rechargement des tuiles qui arrivent à l'écran
function mapTerrainStatus(st) {
  const box = $("#map-progress");
  if (st?.plein) { box.hidden = false; box.textContent = "Relief incomplet : disque plein. Libérer de la place, puis relancer BigiTools."; return; }
  if (!st || st.done || st.ready >= st.total) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<span class="spinner"></span>Préparation du relief : ${st.ready ? `${Math.floor((st.ready / st.total) * 100)} %` : "ouverture des fichiers du jeu…"}`;
}
G.terrain.onTiles(({ tiles, status }) => {
  mapTerrainStatus(status);
  // tuiles arrivées : on les retire des « manquantes » et on recharge celles à l'écran
  const fresh = new Set(tiles);
  for (const f of fresh) MAPV.missing.delete(f);
  MAPV.ver++;
  for (const [file, t] of FOND.img) if (fresh.has(file)) { if (t.busy) t.again = true; else fondLoad(file, t); }
  if (state.view === "map") mapRedraw();
});
G.terrain.onStatus(mapTerrainStatus);

// Depuis le journal : ouvre la carte sur la zone de la quête, objectifs mis en avant
async function showQuestOnMap(q) {
  let zone = await call("questMap", { id: q.id }).catch(() => null);
  if (!zone && q.header) { // quêtes propres à Forever absentes de la base : zone d'après le titre du journal
    await mapEnsure().catch(() => {});
    zone = MAPV.zones?.find((z) => z.name.toLowerCase() === q.header.toLowerCase())?.id ?? null;
  }
  MAPV.next = { zone: zone || MAPV.zone, focus: q.id };
  show("map");
}

// ================================================================= inventaire
let invTab = "bags";
$$("[data-inv]").forEach((b) => b.addEventListener("click", () => { invTab = b.dataset.inv; $$("[data-inv]").forEach((x) => x.classList.toggle("on", x === b)); renderInventory(); }));
const INV_Q = new Map(); // objet -> qualité (rempli par la vue Sacs), pour les cases reçues en direct sans lien
function containerHTML(title, bagLink, data) {
  const items = data?.items ? (Array.isArray(data.items) ? data.items : Object.values(data.items)) : [];
  const bySlot = Object.fromEntries(items.map((it) => [it.slot, it]));
  const cells = [];
  for (let s = 1; s <= (data?.size || items.length); s++) cells.push(bySlot[s] ? slotHTML({ id: bySlot[s].id, link: bySlot[s].link, count: bySlot[s].count, lie: bySlot[s].bound === true, quality: bySlot[s].link ? undefined : INV_Q.get(Number(bySlot[s].id)) }) : slotHTML({}));
  const bp = bagLink ? parseLink(bagLink) : null;
  return `<div class="bag"><div class="bt">${bp ? `<img src="${icon()}" data-icon="item:${bp.id}" style="width:20px;height:20px;border-radius:3px">` : ""}${esc(bp?.name || title)} <span class="muted small">${items.length}/${data?.size ?? "?"}</span></div><div class="grid">${cells.join("")}</div></div>`;
}
// Montant compact : « 26 po 83 pa », « 1 234 po » (les gros totaux sans les pièces de cuivre)
function moneyShort(c) { return c === null || c === undefined ? "—" : `<span class="money">${moneyShortRaw(c)}</span>`; }
// Même montant en texte simple, pour les infobulles natives (title)
function moneyText(c) {
  c = Math.round(c || 0);
  const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100;
  return [g && `${g.toLocaleString("fr-FR")} po`, s && `${s} pa`, (!g && cu) && `${cu} pc`].filter(Boolean).join(" ") || "0 pc";
}
function moneyShortRaw(c) {
  c = Math.round(c);
  const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100;
  if (g >= 100) return `${g.toLocaleString("fr-FR")}<i class="g"></i>`;
  if (g) return `${g}<i class="g"></i>${s ? ` ${s}<i class="s"></i>` : ""}`;
  return s ? `${s}<i class="s"></i>${cu ? ` ${cu}<i class="c"></i>` : ""}` : `${cu}<i class="c"></i>`;
}
// « Prénom-Nom » : le prénom ; le nom quand plusieurs personnages ont le même prénom
const charLabel = (key) => {
  const k = String(key || ""), i = k.indexOf("-"), prenom = k.slice(0, i);
  return i < 0 ? k : (state.chars || []).filter((c) => String(c.key).startsWith(`${prenom}-`)).length > 1 ? k.slice(i + 1) || k : prenom || k;
};
let invView = localStorage.getItem("bt.invView") || "liste";
let invFilter = "tout";
let invSort = { k: "value", dir: -1 };
const VERDICT = { hv: ["Vendre à l'HV", "v-hv"], pnj: ["Vendre au PNJ", "v-pnj"], garder: ["Garder", "v-keep"], "aucune valeur": ["Pas de prix", "v-none"] };
$$("[data-invview]").forEach((b) => b.addEventListener("click", () => { invView = b.dataset.invview; localStorage.setItem("bt.invView", invView); renderInventory(); }));
let tsmInfo = null;
async function priceFreshness() {
  const key = state.key;
  if (!tsmInfo || tsmInfo.key !== key || Date.now() - tsmInfo.t > 60000) tsmInfo = { t: Date.now(), key, v: await call("tsmStatus", { key }).catch(() => null) };
  const r = tsmInfo.v?.realms?.find((x) => !key || x.name === tsmInfo.v.marche);
  return tsmInfo.v?.installed && r?.at ? `prix TSM ${ago(r.at)}` : `${state.status?.markets?.length ? "prix : derniers relevés en jeu" : "aucun prix enregistré"} ${qtip("L'application TSM fournit des prix à jour sans passage à l'HV.")}`;
}
async function renderInventory() {
  const r = state.raw, body = $("#inv-body");
  if (!r) { body.innerHTML = noChar(); return; }
  $$("[data-invview]").forEach((b) => b.classList.toggle("on", b.dataset.invview === invView));
  $("#inv-viewsw").style.display = invTab === "bags" || invTab === "bank" ? "" : "none";
  if (invTab === "all") return renderAccountInv();
  if (!body.firstChild || body.querySelector(".empty-note")) body.innerHTML = `<div class="loading">Calcul des prix…</div>`;
  const tab = invTab, key0 = state.key, tok = renderInventory.tok = (renderInventory.tok || 0) + 1;
  const v = await call("inventoryView", { key: state.key, where: invTab }).catch((e) => ({ error: e.message }));
  if (tok !== renderInventory.tok || tab !== invTab || key0 !== state.key) return;
  if (v.error) { body.innerHTML = `<div class="empty-note">${esc(v.error)}</div>`; return; }
  state.inv = v;
  for (const r of v.rows || []) if (r.quality != null) INV_Q.set(Number(r.id), r.quality);
  const fresh = await priceFreshness();
  const rows = invFilter === "tout" ? v.rows : v.rows.filter((x) => x.verdict === invFilter);
  let main;
  if (invTab === "mail") {
    // délai compté depuis l'ouverture de la boîte en jeu, pas figé au jour du relevé
    const passe = r.ts?.mail ? (Date.now() / 1000 - r.ts.mail) / 86400 : 0;
    const mail = (Array.isArray(r.mail) ? r.mail : []).map((m) => ({ ...m, reste: m.daysLeft == null ? null : m.daysLeft - passe }));
    const delai = (j) => (j == null ? "expire dans ? j" : j <= 0 ? "délai dépassé" : j < 1 ? "expire aujourd'hui" : `expire dans ${Math.floor(j)} j`);
    main = mail.length ? mail.map((m) => `<div class="found"><img src="wowicon://large/inv_letter_15" style="width:32px;height:32px;border-radius:3px">
      <div style="flex:1"><div class="gold">${esc(m.subject)}</div><div class="muted small">De ${esc(m.sender)} · <span class="${(m.reste ?? 99) <= 3 ? "warn" : ""}">${delai(m.reste)}</span>${m.money ? ` · ${moneyHTML(m.money)}` : ""}</div></div>
      <div style="display:flex;gap:6px">${(m.items || []).map((it) => slotHTML({ id: it.id, link: it.link, count: it.count })).join("")}</div></div>`).join("") + (v.rows.length ? invTable(rows) : "")
      : `<div class="empty-note">${r.ts?.mail ? "Boîte aux lettres vide." : "Courrier non enregistré. Ouvrir la boîte aux lettres en jeu."}</div>`;
  } else if (invTab === "bank" && !r.bank) {
    main = `<div class="empty-note">Banque non enregistrée. L'ouvrir une fois en jeu.</div>`;
  } else if (invView === "grille") {
    const src = invTab === "bank" ? r.bank || {} : r.bags || {};
    const title = (k) => (k === "0" ? "Sac à dos" : k === "-2" ? "Trousseau" : k === "5" && invTab === "bags" ? "Sac de composants" : invTab === "bank" ? `Sac de banque ${k}` : `Sac ${k}`);
    main = Object.keys(src).sort((a, b) => a - b).filter((k) => src[k]).map((k) => containerHTML(title(k), src[k]?.bag, src[k])).join("");
  } else main = invTable(rows);
  body.innerHTML = invSummary(v, fresh) + main;
  if (invView === "grille" && invTab !== "mail") {
    const verdict = new Map(v.rows.map((x) => [`${x.id}${x.lie ? " lié" : ""}`, x.verdict])); // même objet lié et non lié : deux conseils
    $$(".bag .slot[data-tt]", body).forEach((el) => {
      const vd = verdict.get(`${el.dataset.tt.split(":")[1]}${el.dataset.lie ? " lié" : ""}`);
      if (vd) { el.classList.add("vm", VERDICT[vd][1]); if (invFilter !== "tout" && vd !== invFilter) el.classList.add("dim"); }
    });
  }
  $$("[data-invf]", body).forEach((b) => b.addEventListener("click", () => { invFilter = invFilter === b.dataset.invf ? "tout" : b.dataset.invf; renderInventory(); }));
  $$("[data-invs]", body).forEach((th) => th.addEventListener("click", () => { const k = th.dataset.invs; invSort = { k, dir: invSort.k === k ? -invSort.dir : k === "name" ? 1 : -1 }; renderInventory(); }));
  hydrateIcons(body);
  colorNames(body);
}
function invSummary(v, fresh) {
  const t = v.totals, n = (vd) => v.rows.filter((r) => r.verdict === vd).length;
  const sp = invTab === "bank" ? v.space.bank : invTab === "bags" ? v.space.bags : null;
  const rec = v.recorded[invTab === "bags" ? "bags" : invTab];
  const on = (f) => (invFilter === f ? "on" : "");
  return `<div class="inv-sum">
    <button class="inv-card ${on("tout")}" data-invf="tout" title="Estimation : prix HV récents et prix PNJ, pas une vente garantie"><span>Valeur estimée</span><b>${moneyShort(t.ah)}</b><i>au mieux · ${moneyShort(t.vendor)} au PNJ</i></button>
    <button class="inv-card v-hv ${on("hv")}" data-invf="hv"><span>À vendre à l'HV</span><b>${moneyShort(t.sellHv)}</b><i>${pl(n("hv"), "objet")} · net de la commission</i></button>
    <button class="inv-card v-pnj ${on("pnj")}" data-invf="pnj"><span>À vendre au PNJ</span><b>${moneyShort(t.sellPnj)}</b><i>${pl(n("pnj"), "objet")}</i></button>
    <button class="inv-card v-keep ${on("garder")}" data-invf="garder"><span>À garder</span><b>${n("garder")}</b><i>quêtes, métiers, accès, consommables</i></button>
    ${sp ? `<div class="inv-card static"><span>Place</span><b>${pl(sp.free, "libre")}</b><i>sur ${sp.size}</i></div>` : ""}
  </div>
  <div class="inv-fresh muted small">${invTab === "bank" ? "Banque enregistrée" : invTab === "mail" ? "Courrier enregistré" : "Sacs enregistrés"} ${ago(rec)} · ${fresh}${invFilter !== "tout" ? ` · filtre : ${VERDICT[invFilter]?.[0] || invFilter}` : ""}</div>`;
}
function invTable(rows) {
  const key = { value: (r) => Math.max(r.ahTotal, r.vendorTotal), name: (r) => r.name, count: (r) => r.count, perday: (r) => r.soldPerDay ?? -1, others: (r) => r.othersTotal };
  const f = key[invSort.k] || key.value;
  const sorted = [...rows].sort((a, b) => { const x = f(a), y = f(b); return (typeof x === "string" ? x.localeCompare(y, "fr") : x - y) * invSort.dir; });
  const th = (k, label, cls = "") => `<th class="${cls} sortable ${invSort.k === k ? "sorted" : ""}" ${KEYS} data-invs="${k}">${label}${invSort.k === k ? (invSort.dir < 0 ? " ▾" : " ▴") : ""}</th>`;
  if (!sorted.length) return `<div class="empty-note">Aucun objet.</div>`;
  return `<table class="inv-t"><thead><tr>${th("name", "Objet")}${th("count", "Qté", "num")}${th("others", "Ailleurs", "num")}<th class="num" title="Valeur de la pile ; prix unitaire au survol">PNJ</th>${th("value", "HV", "num")}${th("perday", "Ventes/j", "num")}<th>Conseil</th></tr></thead><tbody>
    ${sorted.map((r) => `<tr class="${VERDICT[r.verdict]?.[1] || ""}">
      <td><span class="wowlink itemlink inv-name" data-tt="item:${r.id}" data-kind="item" data-id="${r.id}"><img src="${icon()}" data-icon="item:${r.id}"><span class="q${r.quality ?? 1}">${esc(r.name)}</span></span>${r.bound ? ` <span class="tag">lié</span>` : ""}</td>
      <td class="num">${r.count}</td>
      <td class="num" title="${esc(r.others.map((o) => `${charLabel(o.char)} : ${o.count} (${o.where})`).join("\n"))}">${r.othersTotal || ""}</td>
      <td class="num" title="${r.vendor && r.count > 1 ? `${moneyText(r.vendor)} l'unité` : ""}">${r.vendor ? moneyShort(r.count > 1 ? r.vendorTotal : r.vendor) : `<span class="muted">—</span>`}</td>
      <td class="num" title="${r.ah ? esc(`${r.count > 1 ? `${moneyText(r.ah.value)} l'unité · ` : ""}${r.ah.source}, ${ago(r.ah.at)}`) : ""}">${r.ah && !r.bound ? moneyShort(r.count > 1 ? r.ahTotal : r.ah.value) : `<span class="muted">—</span>`}</td>
      <td class="num" title="${r.saleRate != null ? `taux de vente ${Math.round(r.saleRate * 100)} %` : ""}">${r.soldPerDay === 0 ? "0" : perDayTxt(r.soldPerDay)}</td>
      <td class="inv-why" title="${esc(r.why || "")}"><span class="vchip ${VERDICT[r.verdict]?.[1] || ""}">${VERDICT[r.verdict]?.[0] || r.verdict}</span><span class="why">${esc(r.why || "")}</span></td></tr>`).join("")}</tbody></table>`;
}
async function renderAccountInv() {
  const body = $("#inv-body");
  const o = await call("accountOverview").catch((e) => ({ error: e.message }));
  if (o.error) { body.innerHTML = `<div class="empty-note">${esc(o.error)}</div>`; return; }
  const cherche = $("#inv-q")?.value || "", trouve = $("#inv-found")?.innerHTML || ""; // la mise à jour ne vide pas la recherche en cours
  body.innerHTML = `<div class="inv-sum"><div class="inv-card static"><span>Fortune du compte</span><b>${moneyShort(o.total)}</b><i>or + sacs + banque + courrier, au mieux</i></div>
      <div class="inv-card static"><span>Or</span><b>${moneyShort(o.money)}</b><i>sur ${o.chars.length} personnages</i></div></div>
    <table class="inv-t"><thead><tr><th>Personnage</th><th class="num">Niv.</th><th class="num">Or</th><th class="num">Sacs</th><th class="num">Banque</th><th class="num">Place libre</th><th>Données</th></tr></thead><tbody>
    ${o.chars.map((c) => `<tr class="acc-row" data-ck="${esc(c.key)}"><td><span style="color:${classColor(classFileOf(c.cls))}">${esc(charLabel(c.key))}</span></td><td class="num">${c.level}</td>
      <td class="num">${moneyShort(c.money)}</td><td class="num">${moneyShort(c.bags)}${c.mail ? `<div class="muted small">courrier ${moneyShort(c.mail)}</div>` : ""}</td><td class="num">${c.bankSeen ? (c.bank ? moneyShort(c.bank) : `<span class="muted">0</span>`) : `<span class="muted" title="Banque jamais ouverte en jeu">?</span>`}</td>
      <td class="num">${c.space.bags.free}/${c.space.bags.size}${c.space.bank ? ` · ${c.space.bank.free}/${c.space.bank.size}` : ""}</td><td class="muted small">${ago(c.updated)}</td></tr>`).join("")}</tbody></table>
    <h4 class="acc-h">Recherche sur tous les personnages</h4>
    <input class="input" id="inv-q" placeholder="Nom d'objet…" style="width:100%;margin-bottom:12px"><div id="inv-found"></div>`;
  $$("[data-ck]", body).forEach((el) => el.addEventListener("click", async () => { state.key = el.dataset.ck; await loadChar(); invTab = "bags"; $$("[data-inv]").forEach((x) => x.classList.toggle("on", x.dataset.inv === "bags")); renderInventory(); }));
  const go = async () => {
    const q = $("#inv-q")?.value.trim();
    if (q === undefined) return; // onglet quitté entre-temps
    if (q.length < 2) { $("#inv-found").innerHTML = ""; return; }
    const res = await call("findItem", { query: q }).catch((e) => ({ error: e.message }));
    if (res.error || !res.hits) { $("#inv-found").innerHTML = `<div class="empty-note">${esc(res.error || "Recherche impossible.")}</div>`; return; }
    $("#inv-found").innerHTML = `<div class="muted small" style="margin-bottom:8px">${res.total} au total</div>` + res.hits.map((h) => `<div class="found">${slotHTML({ id: h.id, count: h.count })}
        <div style="flex:1"><div>${esc(h.name)}</div><div class="muted small">${esc(charLabel(h.character))} · ${esc(h.place)}</div></div><div class="gold">×${h.count}</div></div>`).join("");
    hydrateIcons($("#inv-found"));
  };
  let tm; $("#inv-q").addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(go, 250); });
  if (cherche) { $("#inv-q").value = cherche; $("#inv-found").innerHTML = trouve; go(); }
}
const note = (ts) => `<div class="muted small" style="margin-top:8px">Enregistré ${ts ? ago(new Date(ts * 1000).toISOString()) : "?"}.</div>`;

// ================================================================= HV
// Cinq vues : fiche d'un objet, bonnes affaires, revente au PNJ, rentabilité de mes recettes, recettes à apprendre.
let acSel = -1, acItems = [], acTour = 0, acPresse = false;
const AHV = { mode: localStorage.getItem("bt.ahMode") || "deals", item: null, cache: {}, sort: { k: "score", dir: -1 }, tok: 0 };
$$("#ah-mode button").forEach((b) => b.addEventListener("click", () => { AHV.mode = b.dataset.ahm; localStorage.setItem("bt.ahMode", AHV.mode); AHV.sort = { k: "score", dir: -1 }; renderAH(); }));
async function renderAH() {
  const tok = ++AHV.tok;
  $$("#ah-mode button").forEach((b) => b.classList.toggle("on", b.dataset.ahm === AHV.mode));
  $("#ah-fresh").innerHTML = await priceFreshness();
  if (tok !== AHV.tok) return;
  const box = $("#ah-body");
  if (AHV.mode === "item") { if (AHV.item) showPrice(AHV.item); else box.innerHTML = `<div class="empty-note">Rechercher un objet ${qtip("Prix TSM (serveur et région), relevés en jeu, prix PNJ, possesseurs, fabrications.")}</div>`; return; }
  const key = `${AHV.mode}:${state.key}`;
  if (!AHV.cache[key] || Date.now() - AHV.cache[key].t > 120000) {
    box.innerHTML = `<div class="loading">Analyse des prix…</div>`;
    const v = AHV.mode === "deals" || AHV.mode === "vendor" ? await call("marketOpps", { key: state.key, kind: AHV.mode }).catch((e) => ({ error: e.message }))
      : AHV.mode === "stock" ? await call("stockToSell").catch((e) => ({ error: e.message }))
      : await call("marketCrafts", { key: state.key, mode: AHV.mode }).catch((e) => ({ error: e.message }));
    if (!v.error) AHV.cache[key] = { t: Date.now(), v };
    if (tok !== AHV.tok) return;
    if (v.error) { box.innerHTML = `<div class="empty-note">${esc(v.error)}</div>`; return; }
  }
  const v = AHV.cache[key].v;
  if (v.error) { box.innerHTML = `<div class="empty-note">${esc(v.error)}</div>`; return; }
  box.innerHTML = AHV.mode === "deals" || AHV.mode === "vendor" ? oppTable(v) : AHV.mode === "stock" ? stockTable(v) : craftTable(v);
  $$("[data-ahs]", box).forEach((th) => th.addEventListener("click", () => { const k = th.dataset.ahs; AHV.sort = { k, dir: AHV.sort.k === k ? -AHV.sort.dir : k === "name" ? 1 : -1 }; renderAH(); }));
  $$("[data-open-item]", box).forEach((el) => el.addEventListener("click", (e) => { if (e.target.closest("[data-tt]") && e.ctrlKey) return; e.stopPropagation(); AHV.mode = "item"; AHV.item = Number(el.dataset.openItem); renderAH(); }));
  hydrateIcons(box);
}
const frDay = (d) => String(d ?? "").replace(/^(\d{4})-(\d\d)-(\d\d)/, "$3/$2/$1"); // 2026-12-21 -> 21/12/2026
const itemCell = (id, name, quality) => `<span class="wowlink itemlink inv-name" data-tt="item:${id}" data-kind="item" data-id="${id}"><img src="${icon()}" data-icon="item:${id}"><span class="q${quality ?? 1}">${esc(name || "#" + id)}</span></span>`;
function sortRows(rows, keys) {
  const f = keys[AHV.sort.k];
  if (!f) return rows;
  return [...rows].sort((a, b) => { const x = f(a), y = f(b); return (typeof x === "string" ? x.localeCompare(y, "fr") : (x ?? -1) - (y ?? -1)) * AHV.sort.dir; });
}
const ahTh = (k, label, cls = "") => `<th class="${cls} sortable ${AHV.sort.k === k ? "sorted" : ""}" ${KEYS} data-ahs="${k}">${label}${AHV.sort.k === k ? (AHV.sort.dir < 0 ? " ▾" : " ▴") : ""}</th>`;
const perDayTxt = (n) => (n == null ? `<span class="muted">—</span>` : n < 1 ? "< 1" : Math.round(n).toLocaleString("fr-FR"));
function oppTable(v) {
  const vendor = v.kind === "vendor";
  const rows = sortRows(v.rows, { name: (r) => r.name, gain: (r) => r.gain, buy: (r) => r.buy, perday: (r) => r.perDay, auctions: (r) => r.auctions });
  const intro = vendor
    ? `${pl(v.count, "objet moins cher", "objets moins chers")} à l'HV que le prix de rachat PNJ ${qtip("Achat à l'HV, revente au marchand. Clic sur une ligne : fiche de l'objet.")}`
    : `${pl(v.count, "objet")} sous leur valeur habituelle ${qtip("Comparaison avec le marché du serveur, l'historique et le prix de vente réel sur la région. Seuls les objets vendus au moins une fois par jour sur la région sont retenus. Clic sur une ligne : fiche de l'objet.")}`;
  if (!rows.length) return `<p class="muted">${intro}</p><div class="empty-note">Rien pour l'instant.</div>`;
  return `<p class="ah-intro muted">${intro} · Prix TSM de ${esc(v.realm)}, ${esc(ago(v.at))}</p>
  <table class="inv-t"><thead><tr>${ahTh("name", "Objet")}${ahTh("buy", "Prix actuel", "num")}<th class="num">${vendor ? "PNJ" : "Valeur"}</th>${ahTh("gain", "Gain / unité", "num")}${ahTh("auctions", "En vente", "num")}${ahTh("perday", "Ventes/j", "num")}<th>Pourquoi</th></tr></thead><tbody>
  ${rows.map((r) => `<tr data-open-item="${r.id}" class="clickable"><td>${itemCell(r.id, r.name, r.quality)}</td><td class="num">${moneyShort(r.buy)}</td><td class="num">${moneyShort(r.value)}</td>
    <td class="num gain">${moneyShort(r.gain)}</td><td class="num">${r.auctions}</td><td class="num">${perDayTxt(r.perDay)}</td>
    <td class="small">${esc(r.why)}${r.risk?.length ? `<div class="warn">⚠ ${r.risk.map(esc).join("<br>⚠ ")}</div>` : ""}</td></tr>`).join("")}</tbody></table>`;
}
function stockTable(v) {
  const rows = sortRows(v.rows, { name: (r) => r.name, total: (r) => r.total, count: (r) => r.count, perday: (r) => r.perDay, score: (r) => r.total });
  if (!rows.length) return `<div class="empty-note">Aucun objet à vendre à l'HV.</div>`;
  return `<div class="inv-sum"><div class="inv-card static"><span>À vendre à l'HV</span><b>${moneyShort(v.total)}</b><i>${pl(rows.length, "objet")}, tous personnages, net de la commission</i></div>
      <div class="inv-card static"><span>Au PNJ en plus</span><b>${moneyShort(v.pnj.total)}</b><i>${pl(v.pnj.count, "objet")}</i></div></div>
    <table class="inv-t"><thead><tr>${ahTh("name", "Objet")}<th>Sur</th>${ahTh("count", "Qté", "num")}<th class="num">Prix conseillé ${qtip("1 pc sous l'enchère la moins chère si elle est proche de la valeur habituelle, sinon la valeur habituelle. Total estimé, vente non garantie.")}</th>${ahTh("total", "Total", "num")}${ahTh("perday", "Ventes/j", "num")}<th class="num">En vente</th><th>Note</th></tr></thead><tbody>
    ${rows.map((r) => `<tr data-open-item="${r.id}" class="clickable"><td>${itemCell(r.id, r.name, r.quality)}</td><td class="small">${r.where.map((w) => `${esc(charLabel(w.char))} ${w.count}`).join(", ")}</td>
      <td class="num">${r.count}</td><td class="num">${moneyShort(r.price)}</td><td class="num gain">${moneyShort(r.total)}</td><td class="num">${perDayTxt(r.perDay)}</td><td class="num">${r.auctions ?? "—"}</td><td class="small muted">${esc(r.note)}</td></tr>`).join("")}</tbody></table>`;
}
function craftTable(v) {
  const learn = v.mode === "learn";
  const rows = sortRows(v.rows, { name: (r) => r.name, margin: (r) => r.margin, pct: (r) => r.marginPct, cost: (r) => r.cost, perday: (r) => r.perDay, stock: (r) => r.fromStock });
  const profs = v.professions.map((p) => `${esc(p.name)} ${p.rank}/${p.max}`).join(" · ");
  const intro = learn ? `Recettes non apprises (${profs}) ${qtip("Classées par marge et par facilité de vente.")}`
    : `Recettes connues (${profs}) ${qtip("Classées par marge : prix de vente du produit, net de la commission, moins le coût des composants au moins cher entre PNJ et HV.")}`;
  const unread = v.unread?.length ? `Recettes non enregistrées : ${v.unread.map(esc).join(", ")}. Ouvrir la fenêtre du métier en jeu, puis /reload.` : "";
  if (!v.professions.length) return `<div class="empty-note">${unread || "Aucun métier de fabrication enregistré."}</div>`;
  if (!rows.length) return `<p class="muted">${intro}</p><div class="empty-note">${unread || "Aucune recette avec des prix connus."}</div>`;
  const colorCls = { orange: "c-orange", jaune: "c-yellow", vert: "c-green", gris: "c-grey", rouge: "c-red" };
  return `<p class="ah-intro muted">${intro}</p>${unread ? `<p class="muted small">${unread}</p>` : ""}
  <table class="inv-t"><thead><tr>${ahTh("name", "Produit")}${ahTh("cost", "Coût", "num")}<th class="num">Vente</th>${ahTh("margin", "Marge", "num")}${ahTh("pct", "%", "num")}${ahTh("perday", "Ventes/j", "num")}${learn ? "<th>Où apprendre</th>" : ahTh("stock", "Avec le stock", "num")}<th>Composants</th></tr></thead><tbody>
  ${rows.map((r) => `<tr data-open-item="${r.item}" class="clickable"><td>${itemCell(r.item, r.name, r.quality)}${r.makes > 1 ? ` <span class="tag">×${r.makes}</span>` : ""}${r.color ? ` <span class="tag ${colorCls[r.color] || ""}" title="Couleur de la recette : chance de gagner un point">${r.color}</span>` : ""}</td>
    <td class="num">${moneyShort(r.cost)}</td><td class="num">${moneyShort(r.revenue)}</td><td class="num ${r.margin > 0 ? "gain" : "loss"}">${moneyShort(Math.abs(r.margin))}${r.margin < 0 ? " perte" : ""}</td>
    <td class="num">${r.marginPct ?? "—"} %</td><td class="num">${perDayTxt(r.perDay)}</td>
    ${learn ? `<td class="small">${r.learnFrom.map((l) => l.trainer ? "maître de métier" : `${esc(l.name)}${l.vendors ? " · marchand" : ""}${l.drops ? ` · butin (${l.drops} monstres)` : ""}${l.ah ? ` · HV ${moneyShort(l.ah)}` : ""}`).join("<br>")}${r.minSkill ? `<div class="muted">dès ${r.minSkill} environ</div>` : ""}</td>`
      : `<td class="num">${r.fromStock ? `<b>${r.fromStock}</b>` : `<span class="muted">0</span>`}</td>`}
    <td class="small">${r.reagents.map((x) => `${x.n}× ${esc(x.name)} <span class="muted">(${x.from}${x.have ? `, ${x.have} en stock` : ""})</span>`).join("<br>")}</td></tr>`).join("")}</tbody></table>`;
}
async function colorNames(root) {
  const els = $$("[data-q-id]", root);
  if (!els.length) return;
  const q = await call("itemQuality", { ids: els.map((e) => Number(e.dataset.qId)) });
  els.forEach((e) => { const v = q[e.dataset.qId]; if (v !== null && v !== undefined) e.classList.add(`q${v}`); });
}
$("#ah-q").addEventListener("input", async () => {
  const q = $("#ah-q").value.trim();
  const box = $("#ah-ac");
  acItems = []; acSel = -1; // Entrée juste après la frappe n'ouvre plus l'objet d'avant
  const tour = ++acTour;
  if (q.length < 2) { box.classList.remove("open"); return; }
  const lus = await call("search", { text: q, kind: "item", limit: 12 }).catch(() => []);
  if (tour !== acTour) return;
  acItems = lus;
  if (!acItems.length) { box.innerHTML = `<div class="muted">Aucun objet.</div>`; box.classList.add("open"); if (acPresse) acPresse = false; return; }
  box.innerHTML = acItems.map((it, i) => `<div data-i="${i}"><img src="${icon()}" data-icon="item:${it.id}" style="width:22px;height:22px;border-radius:3px"><span data-q-id="${it.id}">${esc(it.name)}</span></div>`).join("");
  box.classList.toggle("open", acItems.length > 0);
  hydrateIcons(box);
  colorNames(box);
  $$("div[data-i]", box).forEach((el) => el.addEventListener("mousedown", () => pick(Number(el.dataset.i))));
  if (acPresse) { acPresse = false; pick(0); }
});
$("#ah-q").addEventListener("keydown", (e) => {
  const box = $("#ah-ac");
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    acSel = Math.max(0, Math.min(acItems.length - 1, acSel + (e.key === "ArrowDown" ? 1 : -1)));
    $$("div[data-i]", box).forEach((el, i) => el.classList.toggle("sel", i === acSel));
    e.preventDefault();
  } else if (e.key === "Enter") { if (acItems.length) pick(acSel >= 0 ? acSel : 0); else acPresse = $("#ah-q").value.trim().length >= 2; } // résultats en route : le premier s'ouvrira
  else acPresse = false;
});
$("#ah-q").addEventListener("blur", () => setTimeout(() => $("#ah-ac").classList.remove("open"), 150));
function pick(i) { const it = acItems[i]; if (!it) return; $("#ah-ac").classList.remove("open"); $("#ah-q").value = it.name; AHV.mode = "item"; AHV.item = it.id; renderAH(); }

async function showPrice(id) {
  AHV.item = id;
  const box = $("#ah-body");
  const [c, t] = await Promise.all([call("itemCard", { id, key: state.key }).catch((e) => ({ error: e.message })), getTooltip("item", id)]);
  if (AHV.item !== id || AHV.mode !== "item") return;
  if (c.error) { box.innerHTML = `<div class="empty-note">${esc(c.error)}</div>`; return; }
  const kpi = (label, v, sub = "") => `<div class="kpi"><div class="label">${label}</div><div class="v">${v}</div>${sub ? `<div class="muted small">${sub}</div>` : ""}</div>`;
  const tsm = c.tsm, reg = c.region, hist = c.history;
  const heldTot = c.held.reduce((s, h) => s + h.count, 0);
  box.innerHTML = `<div class="price-head">${slotHTML({ id, quality: c.quality ?? t?.quality })}<div><div class="nm q${c.quality ?? t?.quality ?? 1}">${esc(c.name || t?.name || "#" + id)}</div>
      <div class="muted small">#${id}${c.bound ? " · lié quand ramassé : invendable à l'HV" : ""}</div></div><span style="flex:1"></span>
      <button class="btn small" id="ah-ask">Analyser</button></div>
    ${c.bound ? "" : !tsm && !reg ? `<h4 class="acc-h">Hôtel des ventes ${qtip("L'application TSM ajoute les enchères en cours, le prix de vente réel et le nombre de ventes par jour.")}</h4>
    <div class="kpis">
      ${kpi("Dernier prix relevé", hist?.latest?.copper ? moneyShort(hist.latest.copper) : c.ah ? moneyShort(c.ah.value) : "—", hist?.latest ? esc(frDay(hist.latest.date)) : "jamais relevé")}
      ${kpi("Médiane sur 7 jours", esc(hist?.median7d || "—"))}
      ${kpi("Médiane sur 30 jours", esc(hist?.median30d || "—"), hist?.min30d ? `de ${esc(hist.min30d)} à ${esc(hist.max30d)}` : "")}
      ${kpi("Quantité en vente", hist?.latest?.available != null ? String(hist.latest.available) : "—", "au dernier relevé")}
    </div>` : `<h4 class="acc-h">Serveur ${tsm ? `<span class="muted small">TSM ${esc(tsm.realm)}, ${esc(ago(tsm.at))}</span>` : ""}</h4>
    <div class="kpis">
      ${kpi("Moins cher en vente", tsm?.min ? moneyShort(tsm.min) : "—", tsm ? `${tsm.auctions} enchère${tsm.auctions > 1 ? "s" : ""}` : "pas de donnée TSM")}
      ${kpi("Valeur récente", tsm?.recent ? moneyShort(tsm.recent) : "—", "marché des derniers scans")}
      ${kpi("Valeur de marché", tsm?.market ? moneyShort(tsm.market) : "—", "moyenne pondérée")}
      ${kpi("Historique", tsm?.historical ? moneyShort(tsm.historical) : "—", "sur environ 60 jours")}
    </div>
    <h4 class="acc-h">Région Europe <span class="muted small">${reg ? `TSM, ${esc(ago(reg.at))}` : ""}</span></h4>
    <div class="kpis">
      ${kpi("Prix de vente réel", reg?.sale ? moneyShort(reg.sale) : "—", "prix effectivement obtenu")}
      ${kpi("Ventes par jour", reg?.soldPerDay != null ? perDayTxt(reg.soldPerDay) : "—", `liquidité ${esc(c.liquidity)}`)}
      ${kpi("Taux de vente", reg?.saleRate != null ? `${Math.round(reg.saleRate * 100)} %` : "—", "des enchères partent")}
      ${kpi("Valeur de marché", reg?.market ? moneyShort(reg.market) : "—")}
    </div>`}
    <h4 class="acc-h">Inventaire</h4>
    <div class="kpis">
      ${kpi("Prix PNJ", c.vendorSell ? moneyShort(c.vendorSell) : "—", c.vendorBuy ? `vendu ${moneyShort(c.vendorBuy * (c.vendorLot || 1))}${c.vendorLot > 1 ? ` les ${c.vendorLot}` : ""} par les marchands` : "")}
      ${kpi("Conseil", c.verdict === "aucune valeur" ? "—" : VERDICT[c.verdict]?.[0] || "—", c.keep ? esc(c.keep) : c.lie ? "exemplaires liés, invendables à l'HV" : c.ah ? `${moneyShort(c.net)} net à l'HV` : "")}
      ${kpi("Possédés", String(heldTot), c.held.map((h) => `${esc(charLabel(h.char))} ${h.count} (${esc(h.where)})`).join("<br>"))}
    </div>
    ${hist ? `<h4 class="acc-h">Relevés en jeu <span class="muted small">dernier : ${esc(frDay(hist.latest.date))}</span></h4>${chartSVG(hist.history)}` : ""}
    ${c.madeBy.length || c.usedIn.length ? `<h4 class="acc-h">Métiers</h4><div class="small">
      ${c.madeBy.length ? `<div>Fabriqué par : ${c.madeBy.map((m) => `${esc(m.line || "?")} (dès ${m.min} environ)`).join(", ")}</div>` : ""}
      ${c.usedIn.length ? `<div>Sert à fabriquer : ${c.usedIn.map((u) => `<span class="wowlink" ${u.item ? `data-tt="item:${u.item}" data-kind="item" data-id="${u.item}"` : `data-tt="spell:${u.spell}" data-kind="spell" data-id="${u.spell}"`}>${esc(u.name || "?")}</span> <span class="muted">(${esc(u.line || "?")})</span>`).join(", ")}</div>` : ""}</div>` : ""}`;
  hydrateIcons(box);
  $("#ah-ask")?.addEventListener("click", () => ask(`Analyse le prix de [${c.name}](wow:item/${id}) à l'HV : bon moment pour acheter ou vendre ? Où le farmer et combien ça rapporte ?`));
}
function chartSVG(hist) {
  const pts = (hist || []).filter((h) => h.low > 0);
  if (pts.length < 2) return `<div class="muted small">Pas assez de points pour un graphique (${pts.length}).</div>`;
  const W = 760, H = 230, P = 46;
  const vals = pts.map((p) => p.low), max = Math.max(...vals), min = Math.min(...vals);
  const span = max - min || max || 1;
  const x = (i) => P + (i / (pts.length - 1)) * (W - P - 12);
  const y = (v) => H - 28 - ((v - min) / span) * (H - 50);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.low).toFixed(1)}`).join(" ");
  const area = `${line} L${x(pts.length - 1)},${H - 28} L${x(0)},${H - 28} Z`;
  const fmt = (c) => c >= 10000 ? `${(c / 10000).toFixed(span < 20000 ? 2 : c >= 100000 ? 0 : 1).replace(".", ",")} po` : c >= 100 ? `${(c / 100).toFixed(span < 400 && c % 100 ? 1 : 0).replace(".", ",")} pa` : `${c} pc`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}">
    <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd100" stop-opacity=".35"/><stop offset="1" stop-color="#ffd100" stop-opacity="0"/></linearGradient></defs>
    ${[0, .5, 1].map((f) => `<line x1="${P}" x2="${W - 12}" y1="${y(min + span * f)}" y2="${y(min + span * f)}" stroke="#ffffff" stroke-opacity=".07"/><text x="${P - 6}" y="${y(min + span * f) + 4}" text-anchor="end" fill="#a39a85" font-size="11">${fmt(Math.round(min + span * f))}</text>`).join("")}
    <path d="${area}" fill="url(#ga)"/><path d="${line}" fill="none" stroke="#ffd100" stroke-width="2" style="filter:drop-shadow(0 0 4px rgba(255,209,0,.6))"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.low)}" r="3" fill="#1a1206" stroke="#ffd100"><title>${frDay(p.date)} : ${fmt(p.low)}</title></circle>`).join("")}
    <text x="${P}" y="${H - 8}" fill="#a39a85" font-size="11">${frDay(pts[0].date)}</text><text x="${W - 12}" y="${H - 8}" text-anchor="end" fill="#a39a85" font-size="11">${frDay(pts[pts.length - 1].date)}</text>
  </svg>`;
}

// ================================================================= MP
let mpContact = null;
let mpScope = localStorage.getItem("bt.mpScope") || "char";
$$("#mp-scope button").forEach((b) => b.addEventListener("click", () => { mpScope = b.dataset.mps; localStorage.setItem("bt.mpScope", mpScope); mpContact = null; renderWhispers(); loadWhispers(); }));
async function renderWhispers() {
  $$("#mp-scope button").forEach((b) => b.classList.toggle("on", b.dataset.mps === mpScope));
  const last = run("contacts");
  const res = await call("contacts", { key: mpScope === "char" ? state.key : undefined });
  if (!last()) return;
  const contacts = res.contacts || res;
  if (mpContact && !contacts.some((c) => c.contact === mpContact)) mpContact = null;
  $("#mp-contacts").innerHTML = (mpScope === "char" && state.key ? `<div class="muted small mp-who">MP de <b>${esc(charLabel(state.key))}</b>${res.unassigned ? ` · ${pl(res.unassigned, "message non rattaché", "messages non rattachés")} ${qtip("Visibles dans « Tous les personnages ».")}` : ""}</div>` : "") + (contacts.length ? contacts.map((c) => `<div class="contact ${c.contact === mpContact ? "active" : ""}" ${KEYS} data-c="${esc(c.contact)}"><span class="n">${esc(c.contact)}</span><span class="muted small">${c.messages}</span></div>`).join("")
    : `<div class="empty-note">Aucun MP archivé pour ce personnage.</div>`);
  $$("#mp-contacts .contact").forEach((el) => el.addEventListener("click", () => { mpContact = el.dataset.c; renderWhispers(); loadWhispers(); }));
}
async function loadWhispers() {
  const text = $("#mp-q").value.trim() || undefined, last = run("whispers");
  const list = await call("whispers", { contact: mpContact || undefined, exact: true, text, limit: 500, charKey: mpScope === "char" ? state.key : undefined });
  if (!last()) return;
  let day = "";
  $("#mp-log").innerHTML = list.length ? list.map((w) => {
    const d = new Date(w.at);
    const ds = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const sep = ds !== day ? `<div class="wday">${ds}</div>` : "";
    day = ds;
    const ts = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return sep + `<div class="wline ${w.direction === "reçu" ? "in" : "out"}"><span class="ts">${ts}</span>${mpScope === "all" && w.me ? `<span class="tag">${esc(charLabel(w.me))}</span> ` : ""}<span class="who">${w.direction === "reçu" ? esc(w.contact) : `→ ${esc(w.contact)}`}</span><span class="txt">${esc(w.msg)}</span></div>`;
  }).join("") : `<div class="empty-note">Aucun message.</div>`;
  $("#mp-log").scrollTop = $("#mp-log").scrollHeight;
}
let mpT; $("#mp-q").addEventListener("input", () => { clearTimeout(mpT); mpT = setTimeout(loadWhispers, 250); });

// ================================================================= addons
let addonCheck = null;
// ---- mises à jour de BigiTools (et de l'addon en jeu livré avec)
let updBox = null;
function showAppUpdate(u) {
  if (!u || u.state === "uptodate" || (u.state === "error" && !u.version)) return; // résultat d'une simple vérification : panneau « État de BigiTools »
  if (!updBox) { updBox = document.createElement("div"); updBox.className = "frame toast confirm app-upd"; $("#toasts").appendChild(updBox); }
  const notes = u.notes ? `<details class="small"><summary>Nouveautés</summary><div class="muted" style="white-space:pre-wrap;max-height:180px;overflow:auto">${esc(u.notes.replace(/<[^>]+>/g, ""))}</div></details>` : "";
  updBox.innerHTML = u.state === "available" ? `<b>BigiTools ${esc(u.version)} disponible</b>${notes}<div class="confirm-btns"><button class="btn small" data-ok>Télécharger</button><button class="btn small ghost" data-no>Plus tard</button></div>`
    : u.state === "downloading" ? `<b>Mise à jour ${esc(u.version || "")}</b><div class="muted small">Téléchargement en cours${u.percent != null ? ` : ${u.percent} %` : "…"}</div>`
    : u.state === "ready" ? `<b>BigiTools ${esc(u.version)} prêt à installer</b>${notes}<div class="confirm-btns"><button class="btn small" data-ok>Redémarrer et installer</button><button class="btn small ghost" data-no>À la fermeture</button></div>`
    : `<b>Mise à jour ${esc(u.version || "")}</b><div class="muted small">Échec du téléchargement : nouvel essai dans quelques heures.</div><div class="confirm-btns"><button class="btn small ghost" data-no>OK</button></div>`;
  updBox.querySelector("[data-no]")?.addEventListener("click", () => { updBox.remove(); updBox = null; });
  updBox.querySelector("[data-ok]")?.addEventListener("click", async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    if (u.state === "available") { G.openExternal(u.url); updBox.remove(); updBox = null; }
    else if (u.state === "ready") { if (!(await G.appUpdate.install().catch(() => false))) b.disabled = false; } // refusé (remplacement en cours) : le bouton reste utilisable
  });
}
G.onDisque?.((m) => toast(`<b>Enregistrement impossible</b><div class="muted small">${esc(m)}</div>`));
window.__showAppUpdate = showAppUpdate; // diagnostic (tests)
G.appUpdate?.on(showAppUpdate);
G.appUpdate?.get().then(showAppUpdate).catch(() => {});
// addon en jeu plus ancien que celui livré avec cette version : proposé une fois par lancement
setTimeout(async () => {
  const s = await G.setup.status().catch(() => null);
  if (!s?.wowOk || !(s.addon?.have || s.addon?.coupe) || s.addon.ok) return;
  toast(`<b>Addon BigiTools ${s.addon.have ? `${esc(s.addon.want)} disponible` : "absent du jeu"}</b><div class="muted small">${s.addon.have ? `Version installée : ${esc(s.addon.have)}.` : "Sa mise à jour a été interrompue."} Clic pour installer, puis relancer le jeu.</div>`, async () => {
    const r = await G.setup.installAddon();
    toast(r?.ok ? `<b>Addon ${esc(r.version)} installé</b><div class="muted small">Relancer le jeu s'il est ouvert : /reload ne suffit pas.</div>` : `<b>Échec</b> : ${esc(r?.error || "?")}`);
  });
}, 20000);

function toast(html, onClick) {
  const el = document.createElement("div");
  el.className = "frame toast";
  el.innerHTML = html;
  const close = () => { if (el.parentNode) el.parentNode.removeChild(el); };
  el.addEventListener("click", () => { close(); onClick?.(); });
  $("#toasts").appendChild(el);
  setTimeout(close, 9000);
}
window.__toast = toast; // écran BigiUI (bigiui.js)
function setAddonBadge(r) {
  const n = r?.updates || 0;
  const b = $("#addon-badge");
  b.hidden = !n;
  b.textContent = n;
  $("#addon-checked").textContent = r?.checkedAt ? `Vérifié ${ago(r.checkedAt)}` : "Jamais vérifié";
}
const STATUS = { ok: "À jour", update: "Mise à jour", protected: "Protégé", untracked: "Non suivi", unknown: "Inconnu", error: "Erreur" };

async function loadAddons() {
  const [inst, last] = await Promise.all([call("addonsInstalled"), call("addonsLast")]);
  if (last) addonCheck = last;
  setAddonBadge(addonCheck);
  renderInstalled(inst);
  renderTop();
  renderMessages("addons");
}

function renderInstalled(inst) {
  const byKey = Object.fromEntries((addonCheck?.addons || []).map((a) => [a.key, a]));
  const rows = inst.map((p) => ({ ...p, check: byKey[p.key] }));
  const order = { update: 0, error: 1, unknown: 2, untracked: 3, ok: 4, protected: 5 };
  rows.sort((a, b) => (order[a.check?.status] ?? 3) - (order[b.check?.status] ?? 3) || a.title.localeCompare(b.title));
  $("#addon-installed").innerHTML = `<div class="view-head" style="padding:0 0 4px"><h3>Installés</h3><span class="grow"></span><span class="pill">${pl(inst.length, "addon")} · ${pl(inst.reduce((s, p) => s + p.folders.length, 0), "dossier")}</span></div>`
    + rows.map((p) => {
      const c = p.check;
      const st = c?.status || "unknown";
      const ver = c?.status === "update" ? `${esc(p.version || "?")} → <span class="gold">${esc(c.latest)}</span>` : esc(p.version || "version inconnue");
      return `<div class="arow" data-key="${esc(p.key)}"><div><div class="t">${esc(p.title)}</div>
        <div class="v">${ver}${p.folders.length > 1 ? ` · ${p.folders.length} dossiers` : ""}</div>
        ${c?.note && st !== "ok" ? `<div class="v">${esc(c.note)}</div>` : ""}${c?.warning && st === "update" ? `<div class="w">⚠ ${esc(c.warning)}</div>` : ""}</div>
        <div class="acts"><span class="st ${st}">${STATUS[st]}</span>
          ${st === "update" ? `<button class="btn small" data-act="update">Mettre à jour</button>` : ""}
          ${p.protected ? "" : `<button class="btn ghost small" data-act="remove" title="Déplace les dossiers dans la sauvegarde du jour">Retirer</button>`}</div></div>`;
    }).join("");
  G.bigiui.anciens().then((r) => { // dossier mis de côté à l'installation de BigiUI
    const n = r?.ok ? r.groupes.filter((g) => !g.present || g.desactive).length : 0, p = $("#addon-installed .view-head");
    if (!r?.ok || !r.groupes.length || !p || $("#addon-anciens")) return;
    p.insertAdjacentHTML("beforeend", `<button class="btn small" id="addon-anciens" title="Remettre un addon mis de côté à l'installation de BigiUI">Anciens addons${n ? ` (${n})` : ""}</button>`);
    $("#addon-anciens").addEventListener("click", () => window.__openAnciens());
  }).catch(() => {});
  $$("#addon-installed [data-act]").forEach((b) => b.addEventListener("click", () => addonAction(b)));
}

let addonOccupe = false; // une action en cours : la liste n'est pas redessinée, ses boutons redeviendraient cliquables
async function addonAction(btn) {
  const key = btn.closest(".arow").dataset.key;
  const act = btn.dataset.act;
  if (act === "remove" && btn.dataset.confirm !== "1") {
    btn.dataset.confirm = "1";
    btn.textContent = "Confirmer ?";
    setTimeout(() => { if (btn.isConnected) { btn.dataset.confirm = ""; btn.textContent = "Retirer"; } }, 4000);
    return;
  }
  $$("#addon-installed button").forEach((b) => (b.disabled = true));
  btn.textContent = act === "update" ? "Mise à jour…" : "Retrait…";
  addonOccupe = true;
  try {
    const r = act === "update" ? await call("addonUpdate", { key }) : await call("addonUninstall", { key });
    toast(act === "update" ? `<b>${esc(r.addon)}</b> mis à jour en ${esc(r.version)}. Relancer le jeu s'il est ouvert.` : `<b>${esc(r.addon)}</b> retiré (dossiers dans la sauvegarde du jour).`);
  } catch (e) {
    toast(`Échec : ${esc(e.message)}`);
  }
  addonOccupe = false;
  loadAddons();
}

let topCache = null;
const topDetails = new Map();
async function renderTop() {
  topCache = await call("addonsTop");
  const box = $("#addon-top");
  box.innerHTML = `<div class="view-head" style="padding:0 0 4px"><h3>Addons populaires</h3><span class="grow"></span><span class="pill">CurseForge · téléchargements</span></div>`
    + topCache.map((t) => {
      const d = topDetails.get(t.slug);
      return `<div class="trow" data-slug="${esc(t.slug)}"><span class="rk">${t.rank}</span>
        <img class="th" src="${esc(d?.thumbnail || icon("inv_misc_questionmark"))}" alt="">
        <div><div class="n">${esc(t.name)}<span class="pill">${esc(t.cat)}</span></div><div class="d">${esc(t.desc)}${d?.downloads ? ` · ${(d.downloads / 1e6).toFixed(1).replace(".", ",")} M téléchargements` : ""}</div></div>
        <div>${t.installed ? `<span class="inst">Installé ✓</span>` : `<button class="btn small" data-install="${esc(t.slug)}">Installer</button>`}</div></div>`;
    }).join("");
  $$("#addon-top [data-install]").forEach((b) => b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = "Installation…"; addonOccupe = true;
    try {
      const r = await call("addonInstall", { ref: b.dataset.install });
      toast(`<b>${esc(r.addon)}</b> ${esc(r.version)} installé${r.camelotTocCreated?.length ? " (correctif Forever appliqué)" : ""}. Relancer le jeu s'il est ouvert.`);
    } catch (e) {
      toast(`Installation impossible : ${esc(e.message)}<br><span class="muted">La console Addons peut chercher une autre source.</span>`);
    }
    addonOccupe = false;
    loadAddons();
  }));
  // Vignettes et téléchargements, chargés en arrière-plan
  for (const t of topCache) {
    if (topDetails.has(t.slug)) continue;
    topDetails.set(t.slug, null);
    call("addonTopDetails", { slug: t.slug }).then((d) => {
      topDetails.set(t.slug, d);
      const row = $(`#addon-top .trow[data-slug="${CSS.escape(t.slug)}"]`);
      if (row && d?.thumbnail) row.querySelector("img.th").src = d.thumbnail;
      if (row && d?.downloads) row.querySelector(".d").textContent = `${t.desc} · ${(d.downloads / 1e6).toFixed(1).replace(".", ",")} M téléchargements`;
    }).catch(() => topDetails.delete(t.slug)); // hors connexion : nouvel essai à la prochaine ouverture
  }
}

$("#addon-check").addEventListener("click", async (e) => {
  e.target.disabled = true;
  try { addonCheck = await call("addonsCheck"); } catch (err) { toast(`Vérification impossible : ${esc(err.message)}`); }
  e.target.disabled = false;
  loadAddons();
});
$("#addon-update-all").addEventListener("click", async (e) => {
  e.target.disabled = true; e.target.textContent = "Mise à jour en cours…"; addonOccupe = true;
  try {
    const r = await call("addonUpdateAll");
    const ok = r.updated.filter((x) => x.ok).map((x) => x.addon);
    const ko = r.updated.filter((x) => !x.ok && !x.skipped);
    toast(`${ok.length ? `<b>${pl(ok.length, "addon")}</b> mis à jour : ${esc(ok.join(", "))}.` : "Rien à mettre à jour."}${ko.length ? `<br>Échecs : ${esc(ko.map((x) => `${x.addon} (${x.error})`).join(" ; "))}` : ""}<br>Relancer le jeu s'il est ouvert.`);
  } catch (err) { toast(`Échec : ${esc(err.message)}`); }
  e.target.disabled = false; e.target.textContent = "Tout mettre à jour"; addonOccupe = false;
  loadAddons();
});
async function addFromLink() {
  const inp = $("#addon-link"), btn = $("#addon-link-go");
  const ref = inp.value.trim();
  if (!ref) return;
  btn.disabled = true; btn.textContent = "Installation…"; addonOccupe = true;
  try {
    const r = await call("addonInstall", { ref });
    toast(`<b>${esc(r.addon)}</b> ${esc(r.version)} installé${r.camelotTocCreated?.length ? " (correctif Forever appliqué)" : ""}. Mises à jour suivies. Relancer le jeu s'il est ouvert.`);
    inp.value = "";
  } catch (e) {
    toast(`Installation impossible : ${esc(e.message)}`);
  }
  btn.disabled = false; btn.textContent = "Ajouter"; addonOccupe = false;
  loadAddons();
}
$("#addon-link-go").addEventListener("click", addFromLink);
$("#addon-link").addEventListener("keydown", (e) => { if (e.key === "Enter") addFromLink(); });
$("#addon-prompt").addEventListener("input", autoGrow);
$("#addon-prompt").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendPrompt($("#addon-prompt").value, "addons", { saisie: true }); } });
$("#addon-send").addEventListener("click", () => sendPrompt($("#addon-prompt").value, "addons", { saisie: true }));
$("#addon-stop").addEventListener("click", stopChat);

G.onService((m) => {
  if (m.event === "addons-auto") {
    const ok = m.data.updated.filter((x) => x.ok).map((x) => x.addon);
    const skip = m.data.updated.filter((x) => x.skipped).map((x) => x.addon);
    const ko = m.data.updated.filter((x) => !x.ok && !x.skipped);
    if (ok.length || ko.length || skip.length) toast(`${ok.length ? `Mis à jour automatiquement : <b>${esc(ok.join(", "))}</b>. Relancer le jeu s'il est ouvert.` : ""}`
      + `${skip.length ? `<br>À faire à la main : ${esc(skip.join(", "))}.` : ""}${ko.length ? `<br>Échecs : ${esc(ko.map((x) => `${x.addon} (${x.error})`).join(" ; "))}` : ""}`);
  }
  if (m.event === "addons-progress") $("#addon-checked").textContent = `Vérification ${m.data.i}/${m.data.n}…`;
  if (m.event === "addons") {
    const first = !addonCheck;
    addonCheck = m.data;
    setAddonBadge(addonCheck);
    if (state.view === "addons" && !addonOccupe) loadAddons();
    if (first && addonCheck?.updates) toast(`<b>${pl(addonCheck.updates, "addon")}</b> à mettre à jour. Clic pour ouvrir.`, () => show("addons"));
  }
});

// ================================================================= réglages
async function renderSettings() {
  const s = await G.settings.get();
  const cat = await call("soundCatalog").catch(() => ({ groups: [] }));
  const st = state.status || {};
  const notes = await call("notes").catch(() => []);
  const bisSt = await call("bisStatus").catch(() => ({ on: false, specs: 0 }));
  const KIND = { preference: "Préférence", correction: "Correction", fait: "Fait", objectif: "Objectif" };
  $("#settings-body").innerHTML = `
    <div class="settings-row"><span class="gold">Fiche joueur ${qtip("Informations conservées d'une session à l'autre. Complétée automatiquement à chaque correction ou préférence exprimée. Les entrées fausses peuvent être supprimées.")}</span><div>
      <div id="notes-list">${notes.map((n) => `<div class="small" style="display:flex;gap:6px;align-items:flex-start;margin-top:4px">
        <button class="btn small" data-del-note="${n.id}" title="Supprimer">✕</button>
        <div><span class="gold">${esc(KIND[n.kind] || n.kind)}</span>${n.perso !== "tous" ? ` <span class="muted">(${esc(n.perso)})</span>` : ""} : ${esc(n.text)} <span class="muted">· ${esc(frDay(n.date))}, ${esc(n.source || "")}</span></div></div>`).join("") || `<div class="small muted">Vide.</div>`}</div>
      <div style="display:flex;gap:6px;margin-top:6px"><select class="input" id="note-kind">${Object.entries(KIND).map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
        <input class="input" id="note-text" placeholder="Ajouter une note" style="flex:1">
        <button class="btn small" id="note-add">Ajouter</button></div></div></div>
    <div class="settings-row"><span class="gold">Modèle du mode Approfondi</span><select class="input" id="set-model">
      ${[["", "Par défaut (Opus)"], ["opus", "Opus : le plus fin"], ["sonnet", "Sonnet : plus rapide"], ["haiku", "Haiku : le plus rapide"]]
        .map(([v, l]) => `<option value="${v}" ${s.model === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="settings-row"><span class="gold">Thème ${qtip("Les cinq thèmes de BigiUI. « Comme en jeu » reprend celui du personnage, après un /reload ou une déconnexion.")}</span><div><select class="input" id="set-theme">
      ${THEMES.map(([v, l]) => `<option value="${v}" ${(s.theme || "jeu") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
    <div class="settings-row"><span class="gold">Mode tactile ${qtip("Toucher un objet ouvre son infobulle avec ses actions. Appui long : clic droit. Boutons agrandis, carte manipulable au doigt.")}</span><div><select class="input" id="set-touch">
      ${[["auto", "Automatique (écran tactile détecté)"], ["on", "Activé (iPad en second écran, stylet)"], ["off", "Désactivé"]].map(([v, l]) => `<option value="${v}" ${(s.touch || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
    <div class="settings-row"><span class="gold">Mises à jour d'addons ${qtip("Vérification sans IA au lancement, puis toutes les 6 h. Addons protégés exclus. Sauvegarde avant chaque remplacement. /reload en jeu requis.")}</span><div><label class="small"><input type="checkbox" id="set-auto" ${s.addonsAuto ? "checked" : ""}> Installation automatique</label></div></div>
    <div class="settings-row"><span class="gold">Liaison en direct ${qtip("Position, sacs, quêtes et groupe lus sur l'anneau de points affiché autour de la minicarte par l'addon (ou sur le bloc de pixels, au choix dans son menu), par capture de la fenêtre du jeu. Coupée : données mises à jour au /reload seulement, et aucune capture.")}</span><div><label class="small"><input type="checkbox" id="set-live" ${LIVE.enabled ? "checked" : ""}> Active</label></div></div>
    <div class="settings-row"><span class="gold">Hotfixes officiels ${qtip("À chaque nouveau hotfix de Blizzard, Claude Code résume la note en français dans les fiches du Conseiller. Consomme un peu de l'abonnement Claude.")}</span><div><label class="small"><input type="checkbox" id="set-hotfix" ${s.hotfixAuto !== false ? "checked" : ""}> Intégration automatique</label></div></div>
    <div class="settings-row"><span class="gold">Listes BiS ${qtip("Sources : Method et guides Wowhead. Pas de mise à jour automatique : après un changement de guide, demander au Conseiller de relire les listes.")}</span><div class="small muted">${pl(bisSt.specs, "spé")}${bisSt.newest ? `, relevés ${ago(bisSt.newest)}` : ""}</div></div>
${sndRow(cat, "recv", "Son de question reçue", "Joué à la réception d'une question posée en jeu (/bt ou bouton longue-vue).")}
${sndRow(cat, "done", "Son de réponse prête", `Joué quand le GPS ou la réponse est copié. En jeu : Entrée, ${COLLER}, Entrée.`)}
    <div class="settings-row"><span class="gold">Bouton screen en jeu ${qtip("Icône longue-vue de la minicarte, puis question et Entrée (clic droit : sans question). Dans le chat : /bt suivi de la question, sans screen. Raccourcis dans Touches > AddOns.")}</span><div class="small muted">Longue-vue de la minicarte ou <span class="gold">/bt</span></div></div>
    <div class="settings-row"><span class="gold">Fichiers du jeu surveillés</span><div class="small">${(st.files || []).map((f) => `${esc(f.file)} : modifié ${ago(f.modified)}${f.echec ? `, <b>import en échec</b> : ${esc(causeImport(f.echec))}` : ""}`).join("<br>") || "—"}</div></div>
    <div class="settings-row"><span class="gold">Réimporter ${qtip("Automatique à chaque /reload ou déconnexion.")}</span><div><button class="btn small" id="set-ingest">Relire les fichiers du jeu</button></div></div>
    <div class="settings-row"><span class="gold">Base du jeu ${qtip("Quêtes, PNJ et objets : QuestieDB et tables du client. Plans et butin de donjon : Dungeon Journal, par Exehn. Téléchargés et tenus à jour automatiquement.")}</span><div><button class="btn small" id="set-game">Mettre à jour</button> <span class="muted small" id="set-game-st">Construite le ${st.gameDbBuilt ? new Date(st.gameDbBuilt).toLocaleString("fr-FR") : "?"}</span></div></div>
    <div class="settings-row"><span class="gold">Installation ${qtip("Dossier du jeu, addon, polices, base du jeu, Claude Code.")}</span><div><button class="btn small" id="set-setup">Vérifier l'installation</button></div></div>
    <div class="settings-row" id="set-bigiui-row" hidden><span class="gold">Interface BigiUI ${qtip("Installation, anciens addons, retour à l'ancienne interface.")}</span><div><button class="btn small" id="set-bigiui">Ouvrir</button></div></div>
    <div class="settings-row"><span class="gold">Addon en jeu ${qtip("Banque, courrier et métiers : à ouvrir au moins une fois par personnage pour être enregistrés.")}</span><div class="small muted"><span class="gold">/bigitools</span> : données enregistrées</div></div>`;
  $$("[data-del-note]").forEach((b) => b.addEventListener("click", async () => { try { await call("removeNote", { id: Number(b.dataset.delNote) }); const t = $("#note-text")?.value || "", k = $("#note-kind")?.value; await renderSettings(); if (t) { $("#note-text").value = t; $("#note-kind").value = k; } } catch (err) { toast(`Suppression impossible : ${esc(err.message)}`); } }));
  $("#note-add").addEventListener("click", async () => {
    const text = $("#note-text").value.trim();
    if (!text) return;
    try { await call("addNote", { text, kind: $("#note-kind").value }); renderSettings(); } catch (err) { toast(esc(err.message)); }
  });
  $("#set-model").addEventListener("change", (e) => G.settings.set({ model: e.target.value }));
  $("#set-setup").addEventListener("click", () => openSetup(true));
  $("#set-bigiui").addEventListener("click", () => window.__openBigiui());
  G.bigiui.etat().then((s) => { const r = $("#set-bigiui-row"); if (r) r.hidden = !s?.livre && !s?.installe; }).catch(() => {}); // app construite sans BigiUI : rien à proposer
  sndBind();
  $("#set-auto").addEventListener("change", (e) => G.settings.set({ addonsAuto: e.target.checked }));
  $("#set-live").addEventListener("change", (e) => {
    LIVE.enabled = e.target.checked;
    G.settings.set({ live: LIVE.enabled });
    if (LIVE.enabled) liveStart(); else liveStop(false);
  });
  $("#set-hotfix").addEventListener("change", (e) => { G.settings.set({ hotfixAuto: e.target.checked }); call("engineOptions", { hotfix: e.target.checked }).catch(() => {}); });
  $("#set-theme").addEventListener("change", (e) => { G.settings.set({ theme: e.target.value }); habille({ choix: e.target.value }); });
  $("#set-touch").addEventListener("change", (e) => { G.settings.set({ touch: e.target.value }); applyTouch(e.target.value); });
  $("#set-ingest").addEventListener("click", async (e) => { e.target.disabled = true; try { await call("ingest", { force: true }); await loadChars(); await refreshStatus(); renderSettings(); } catch (err) { toast(`Lecture impossible : ${esc(err.message)}`); } finally { e.target.disabled = false; } });
  $("#set-game").addEventListener("click", async (e) => {
    e.target.disabled = true; $("#set-game-st").textContent = "Téléchargement et construction…";
    try { const r = await call("rebuildGame"); $("#set-game-st").textContent = r?.attente ? "Construite : installée au prochain lancement de BigiTools." : r?.game?.retard ? `Reconstruite avec les données du client ${r.game.retard.de || "?"} : ${retardTxt(r.game.retard)}.` : "À jour."; } catch (err) { $("#set-game-st").textContent = "Échec : " + err.message; }
    e.target.disabled = false; refreshStatus();
  });
}

// ================================================================= démarrage
(async function init() {
  conv = await G.conv.load();
  if (!conv.list) conv = { current: null, list: [] };
  for (const c of [...conv.list, conv.addons, ...Object.values(conv.guides || {})]) for (const m of c?.messages || []) if (m.streaming) { m.streaming = false; m.error ||= "Réponse interrompue : l'application a été fermée."; }
  setInterval(() => { if (streaming) saveConv(); }, 5000); // réponse en cours : gardée au fil de l'eau
  const s0 = await G.settings.get();
  C3D.looks = s0.char3d || {};
  if (!s0.modeAutoV1) { await G.settings.set({ mode: "auto", modeAutoV1: true }); s0.mode = "auto"; } // passage au mode Auto (v0.5)
  setMode(s0.mode || "auto");
  renderMessages();
  $("#prompt").addEventListener("input", () => { if (Date.now() - warmAt > 60000) prewarm(); });
  await loadChars().catch(() => {});
  refreshStatus();
  setInterval(refreshStatus, 60000);
  $("#prompt").focus();
})();

// Lieu cliqué dans une réponse : la carte du chat s'y rend, avec le trajet depuis la position du perso
document.addEventListener("click", (e) => {
  const a = e.target.closest(".maplink");
  if (!a || a.dataset.gpsM) return; // lien GPS (entrée de donjon) : géré plus bas
  openChatMap({ lieu: { zone: a.dataset.zone, x: Number(a.dataset.x), y: Number(a.dataset.y), nom: a.textContent.trim() } });
});

// ================================================================= liaison en direct avec le jeu
// L'addon (Live.lua) dessine en haut à gauche une bande de 3 px : marqueur magenta-cyan-jaune-magenta puis des bits
// noir/blanc. On capture la fenêtre du jeu (4 images/s au plus), on lit cette bande, on obtient position, orientation,
// vie, mana, combat, quête suivie. Tout reste sur le PC : aucune IA, aucun token, aucune action envoyée au jeu.
// Décodage (formats petit v3 et grand v4) : ./livecodec.js
const LIVE = { state: null, at: 0, video: null, canvas: null, timer: null, retry: 0, enabled: true, party: [], partyAt: 0 };
window.__LIVE = LIVE; // diagnostic (tests)
window.__liveDebug = async () => { const f = await LIVE.cap.grabFrame(); const c = document.createElement("canvas"); c.width = f.width; c.height = f.height; c.getContext("2d").drawImage(f, 0, 0); const r = { w: f.width, h: f.height, src: await G.live.source() }; const g = c.getContext("2d"); const cw = Math.min(f.width, 96), ch = Math.min(f.height, 1100); r.v = !!liveDecodeV(g.getImageData(f.width - cw, 0, cw, ch).data, cw, ch); r.hz = !!liveDecode(g.getImageData(0, 0, Math.min(f.width, 1800), 60).data, Math.min(f.width, 1800), 60); r.png = c.toDataURL("image/png"); return r; };

async function liveStart() {
  clearTimeout(LIVE.timer);
  if (!LIVE.enabled) return liveStatus();
  const turn = LIVE.turn = (LIVE.turn || 0) + 1; // coupée ou relancée pendant l'ouverture du flux : cet essai s'arrête
  let stream = null;
  try {
    const src = await G.live.source();
    LIVE.refus = !!src?.refus;
    if (!src || src.refus) throw new Error("jeu non lancé");
    stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { mandatory: { chromeMediaSource: "desktop", chromeMediaSourceId: src.id, maxFrameRate: 10 } } });
    if (LIVE.turn !== turn) return stream.getTracks().forEach((t) => t.stop());
    const v = document.createElement("video"), track = stream.getVideoTracks()[0];
    v.muted = true; v.srcObject = stream;
    LIVE.cap = typeof ImageCapture === "function" ? new ImageCapture(track) : null;
    if (!LIVE.cap) await v.play(); // avec ImageCapture, la vidéo n'est jamais lue : une copie d'image de moins
    LIVE.video = v; LIVE.capFail = 0; LIVE.startAt = Date.now(); LIVE.boost = 0; LIVE.fps = 10;
    LIVE.canvas = document.createElement("canvas");
    track.addEventListener("ended", () => { if (LIVE.video === v) liveStop(true); }); // jeu fermé
    LIVE.geo = await call("liveGeo").catch(() => null); // position et forme choisies dans le menu de l'addon
    if (LIVE.turn !== turn) return stream.getTracks().forEach((t) => t.stop());
    if (LIVE.geo?.cols) LIVE.hintGeo = LIVE.hintRight = { cols: LIVE.geo.cols }; // la forme connue est essayée en premier
    // lecture suivante dès la fin de la précédente (grabFrame attend l'image suivante) ; 100 ms mini sans image tirée du flux
    const loop = async () => {
      if (LIVE.video !== v) return;
      const t0 = performance.now();
      try { await liveTick(); } catch (e) { console.error("[direct]", e); } // une lecture ratée n'arrête pas la liaison
      if (LIVE.video !== v) return; // coupé pendant la lecture : liveStop a déjà prévu la suite
      const wait = liveEvery();
      liveFps(track, wait);
      LIVE.timer = setTimeout(loop, Math.max(0, wait - 5 - (performance.now() - t0)));
    };
    loop();
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (LIVE.turn !== turn) return;
    LIVE.video = null;
    LIVE.timer = setTimeout(liveStart, 15000); // on réessaie : le jeu sera peut-être lancé
  }
  liveStatus();
}
// Cadence de lecture. L'addon émet 5 images par seconde et chaque changement deux fois : 4 lectures par seconde suffisent au repos.
// 10 quand la carte suit le personnage, ou juste après un message ou un envoi de sacs et quêtes ; 1 quand la bande est introuvable.
function liveEvery() {
  const now = Date.now();
  if (now < LIVE.boost) return 100;
  if (now - Math.max(LIVE.at || 0, LIVE.startAt) > 5000) return 1000;
  return carteVisible() ? 100 : 250;
}
function liveFps(track, wait) { // le flux lui-même ralentit : c'est la copie de l'écran qui coûte
  const fps = wait >= 1000 ? 2 : wait >= 250 ? 5 : 10;
  if (fps === LIVE.fps) return;
  LIVE.fps = fps;
  track.applyConstraints({ frameRate: { max: fps } }).catch(() => {});
}
function liveStop(retry) {
  LIVE.turn = (LIVE.turn || 0) + 1;
  clearInterval(LIVE.timer); clearTimeout(LIVE.timer);
  LIVE.video?.srcObject?.getTracks().forEach((t) => t.stop());
  LIVE.video = null;
  if (retry) LIVE.timer = setTimeout(liveStart, 15000);
  liveStatus();
}
let liveSent = 0;
let liveBusy = false;
function liveRate(S) {
  const s = (Date.now() - S.t0) / 1000;
  if (s > 3) { S.rate = { ok: S.ok / s, fail: S.fail / s }; S.ok = 0; S.fail = 0; S.t0 = Date.now(); }
}
// Anneau : lu à la place de la dernière image réussie, sinon à celle notée par l'addon, sinon autour de la minicarte connue,
// sinon cherché dans toute l'image (toutes les 3 secondes au plus). Renvoie l'état lu, ou null.
function liveRing(src, fw, fh, c, g) {
  const cut = (at) => { // découpe autour d'une place, en pixels de la capture
    const m = Math.ceil(ringLayout(Math.round(at.r)).out * at.k) + 10, x0 = Math.max(0, Math.floor(at.cx - m)), y0 = Math.max(0, Math.floor(at.cy - m));
    const w = Math.min(fw - x0, 2 * m + 1), h = Math.min(fh - y0, 2 * m + 1);
    if (w < 60 || h < 60) return null;
    c.width = w; c.height = h;
    g.drawImage(src, x0, y0, w, h, 0, 0, w, h);
    return { d: g.getImageData(0, 0, w, h).data, w, h, x0, y0, near: { ...at, cx: at.cx - x0, cy: at.cy - y0 } };
  };
  const keep = (st, q) => {
    const at = { ...st.ring, cx: st.ring.cx + q.x0, cy: st.ring.cy + q.y0 };
    // la minicarte est au centre de l'anneau : place exacte pour le suivi en donjon, même si elle a bougé depuis le dernier /reload
    if (!LIVE.ringAt || Math.hypot(LIVE.ringAt.cx - at.cx, LIVE.ringAt.cy - at.cy) > 0.5 || LIVE.ringAt.r !== at.r || LIVE.ringAt.geo !== LIVE.geo) {
      const W = fw / at.k, H = fh / at.k, x = at.cx / at.k, y = at.cy / at.k;
      LIVE.geo = { ...(LIVE.geo || {}), screenW: W, screenH: H, mm: { left: x - at.r, top: H - y + at.r, w: 2 * at.r, h: 2 * at.r } };
    }
    LIVE.ringAt = { ...at, geo: LIVE.geo }; LIVE.ringMiss = 0;
    return st;
  };
  const last = LIVE.ringAt;
  if (last) {
    const q = cut(last), st = q && ringRead(q.d, q.w, q.h, q.near, false);
    if (st) return keep(st, q);
    if (++LIVE.ringMiss < 4) return null; // image cachée ou prise pendant un chargement : pas de recherche pour si peu
  }
  const now = Date.now();
  if (now - (LIVE.ringTry || 0) < 1000) return null;
  LIVE.ringTry = now;
  const geo = LIVE.geo, spots = [];
  if (geo?.screenH) {
    const k = fh / geo.screenH;
    if (geo.ring) spots.push({ cx: geo.ring.x * k, cy: (geo.screenH - geo.ring.y) * k, r: geo.ring.r, k });
    if (geo.mm?.w) spots.push({ cx: (geo.mm.left + geo.mm.w / 2) * k, cy: (geo.screenH - geo.mm.top + geo.mm.h / 2) * k, r: Math.round(geo.mm.w / 2), k });
  }
  if (last) spots.unshift(last);
  for (const at of spots) { const q = cut(at), st = q && ringRead(q.d, q.w, q.h, q.near); if (st) return keep(st, q); }
  if (now - (LIVE.at || 0) < 2500 || now - (LIVE.ringScan || 0) < 3000) return null;
  LIVE.ringScan = now;
  c.width = fw; c.height = fh;
  g.drawImage(src, 0, 0);
  for (const p of ringFind(g.getImageData(0, 0, fw, fh).data, fw, fh)) {
    const q = cut({ ...p, k: 1 }), st = q && ringSearch(q.d, q.w, q.h, q.near);
    if (st) return keep(st, q);
    if (Date.now() - now > 1200) break; // jamais plus d'une seconde de calcul d'affilée
  }
  return null;
}
async function liveTick() {
  if (liveBusy) return;
  liveBusy = true;
  let frame = null;
  try {
    // image tirée du flux lui-même (ImageCapture) : ne dépend pas de l'affichage de la fenêtre BigiTools, cachée derrière le jeu
    frame = LIVE.cap ? await LIVE.cap.grabFrame().catch(() => null) : null;
    if (frame) LIVE.capFail = 0;
    else if (LIVE.cap && ++LIVE.capFail === 10) LIVE.video?.play().catch(() => {}); // repli : lecture par la vidéo
    const src = frame || LIVE.video;
    const fw = frame ? frame.width : LIVE.video?.videoWidth, fh = frame ? frame.height : LIVE.video?.videoHeight;
    if (!src || !fw) return;
    const c = LIVE.canvas, g = c.getContext("2d", { willReadFrequently: true });
    // 0) l'anneau autour de la minicarte (format v5) : le plus courant, une petite découpe suffit
    const S = (LIVE.stats ||= { ok: 0, fail: 0, t0: Date.now(), rate: null });
    const an = liveRing(src, fw, fh, c, g);
    if (an) { S.ok++; liveRate(S); if (LIVE.lastInst) dmmTick(src, fw, fh); liveApply(an); return; }
    // 1) là où l'addon a posé la colonne (menu, connu après le /reload) ; 2) bord droit (par défaut) ; 3) ancienne bande en haut à gauche
    let st = null, cw, ch;
    const geo = LIVE.geo;
    if (geo?.screenW && geo?.screenH && geo.left != null && geo.top != null && !(geo.left >= geo.screenW - geo.w - 2 && geo.top >= geo.screenH - 2)) {
      const kx = fw / geo.screenW, ky = fh / geo.screenH;
      const x0 = Math.max(0, Math.floor((geo.left - 24) * kx)), y0 = Math.max(0, Math.floor((geo.screenH - geo.top - 16) * ky));
      cw = Math.min(fw - x0, Math.ceil((geo.w + 48) * kx) + 8); ch = Math.min(fh - y0, Math.ceil((geo.h + 40) * ky) + 8);
      if (cw > 0 && ch > 0) {
        c.width = cw; c.height = ch;
        g.drawImage(src, x0, y0, cw, ch, 0, 0, cw, ch);
        st = liveDecodeV(g.getImageData(0, 0, cw, ch).data, cw, ch, LIVE.hintGeo);
        if (st) LIVE.hintGeo = st.hint;
      }
    }
    if (!st) {
      cw = Math.min(fw, 96); ch = Math.min(fh, 1100);
      c.width = cw; c.height = ch;
      g.drawImage(src, fw - cw, 0, cw, ch, 0, 0, cw, ch);
      st = liveDecodeV(g.getImageData(0, 0, cw, ch).data, cw, ch, LIVE.hintRight);
      if (st) LIVE.hintRight = st.hint;
    }
    // compteur : images lues par seconde (affiché dans la barre d'état)
    if (st) S.ok++; else S.fail++;
    liveRate(S);
    if (!st && Date.now() - (LIVE.at || 0) > 2000 && Date.now() - (LIVE.scanAt || 0) > 2000) {
      LIVE.scanAt = Date.now();
      const k = Math.min(1, 1280 / fw); // image réduite pour chercher vite
      const sw = Math.round(fw * k), sh = Math.round(fh * k);
      c.width = sw; c.height = sh;
      g.drawImage(src, 0, 0, fw, fh, 0, 0, sw, sh);
      for (const p of liveFind(g.getImageData(0, 0, sw, sh).data, sw, sh)) {
        const x0 = Math.max(0, Math.round(p.x / k) - 12), y0 = Math.max(0, Math.round(p.y / k) - 12);
        cw = Math.min(fw - x0, 110); ch = Math.min(fh - y0, 470);
        c.width = cw; c.height = ch;
        g.drawImage(src, x0, y0, cw, ch, 0, 0, cw, ch);
        // lecture express à l'endroit et à la taille mesurés sur le marqueur (pas de tâtonnement : rapide même avec beaucoup de candidats)
        st = liveReadAt(g.getImageData(0, 0, cw, ch).data, cw, ch, Math.round(p.x / k) - x0, Math.round(p.y / k) - y0, p.cell / k);
        if (st) { // trouvé : on lira désormais à cet endroit (en pixels de l'écran)
          const sx = (fw / (LIVE.geo?.screenW || fw)), sy = (fh / (LIVE.geo?.screenH || fh));
          LIVE.geo = { ...(LIVE.geo || {}), screenW: fw / sx, screenH: fh / sy, left: (x0 + 12) / sx, top: (fh - y0 - 12) / sy, w: 64, h: 440, cols: st.hint?.cols, found: true };
          LIVE.hintGeo = null;
          break;
        }
      }
    }
    if (!st) {
      cw = Math.min(fw, 1800); ch = Math.min(fh, 60);
      c.width = cw; c.height = ch;
      g.drawImage(src, 0, 0, cw, ch, 0, 0, cw, ch);
      st = liveDecode(g.getImageData(0, 0, cw, ch).data, cw, ch);
    }
    if (LIVE.lastInst) dmmTick(src, fw, fh);
    if (!st) { liveStatus(); return; }
    liveApply(st);
  } finally { frame?.close?.(); liveBusy = false; }
}
window.__liveApply = (st) => liveApply(st); // diagnostic (tests)
// Personnage connecté en jeu : choisi dans l'app à chaque changement ; un autre choix fait ensuite dans la liste est respecté.
// Addon sans la page 8 : classe et niveau, si un seul personnage enregistré correspond. Sert à l'affichage ; rien n'est écrit sur cette base.
function liveWho(st) {
  let who;
  if (st.version >= 5) LIVE.whoPage = true; // l'anneau n'existe que dans des addons qui annoncent leur personnage : jamais deviné
  if (st.page === 8 && st.pageVals?.who) { LIVE.whoPage = true; LIVE.douteux = !state.chars?.length; who = state.chars?.find((c) => liveHash(c.key) === st.pageVals.who)?.key || null; }
  else if (LIVE.whoPage || !LIVE.state?.classFile || Date.now() - LIVE.since < 10000) return; // les premières secondes, la page 8 peut encore venir
  else {
    const same = (state.chars || []).filter((c) => classFileOf(c.class) === LIVE.state.classFile && LIVE.state.level >= c.level && LIVE.state.level <= c.level + 1);
    who = same.length === 1 ? same[0].key : null;
  }
  if (state.chars?.length) LIVE.sur = who; // personnage reconnu depuis la dernière coupure du signal
  if (!state.chars?.length || who === LIVE.who) return;
  LIVE.who = who;
  liveInvReset(); LIVE.invKey = who || state.key; // sacs et quêtes lus jusque-là : ceux du personnage d'avant
  if (who && who !== state.key) { state.key = who; loadChar().catch(() => {}); }
}
function liveApply(st) {
  const instMap = st.mapID >= 60000 ? st.mapID - 60000 : null;
  if (instMap && instMap !== LIVE.lastInst) {
    LIVE.lastInst = instMap;
    dmmLoad(instMap);
    call("dungeonMapForInstance", { map: instMap }).then((k) => { LIVE.instDungeon = k; if (k && state.view === "map" && DMAP.key !== k) showDungeon(k, DMM.img && DMM.inst === instMap ? 0 : 1); }).catch(() => {});
  } else if (!instMap) LIVE.lastInst = null;
  if (instMap) st = { ...st, mapID: 0, x: 1023, y: 1023 };
  if (typeof dungeonLive === "function") dungeonLive(instMap);
  const moved = !LIVE.state || LIVE.state.mapID !== st.mapID || Math.abs(LIVE.state.x - st.x) + Math.abs(LIVE.state.y - st.y) > 0 || LIVE.state.facing !== st.facing;
  LIVE.state = { ...st, x: st.x < 1023 ? st.x / 10 : null, y: st.y < 1023 ? st.y / 10 : null, facing: st.facing < 63 ? (st.facing / 63) * 2 * Math.PI : null,
    hp: st.hp <= 100 ? st.hp : null, mp: st.mp <= 100 ? st.mp : null, classFile: LIVE_CLASS[st.classID] || null };
  if (Date.now() - LIVE.at > 15000) LIVE.since = Date.now();
  if (Date.now() - LIVE.at > 6000) { LIVE.sur = undefined; LIVE.pages = {}; liveInvReset(); LIVE.invKey = state.key; } // écran de chargement ou de sélection : le personnage a pu changer
  if (Date.now() - LIVE.at > 2000) LIVE.douteux = true; // signal coupé un instant : rien n'est écrit avant la prochaine annonce du personnage
  LIVE.at = Date.now();
  liveWho(st);
  // page de détails reçue : gardée avec son heure (perso 1, quête suivie 2, cible 3)
  LIVE.pages ||= {};
  if (st.version >= 4) {
    const I = LIVE.inv;
    if (I.seqAll !== undefined && st.seq !== I.seqAll && (st.seq - I.seqAll + 256) % 256 > 1) for (const p of Object.values(I.pass)) p.clean = false;
    I.seqAll = st.seq;
  }
  if (st.records || st.page === 4) LIVE.boost = Date.now() + 5000;
  if (st.records) liveRecords(st);
  else if (st.page === 4 && st.pageVals) liveMessage(st.pageVals);
  else if (st.page === 7 && st.pageVals) { // nom d'un membre du groupe
    const v = st.pageVals, bytes = Array.from({ length: Math.min(24, v.nLen) }, (_, k) => v["n" + k]);
    const nom = new TextDecoder("utf-8").decode(new Uint8Array(bytes));
    (LIVE.groupNames ||= {})[v.nSlot] = nom;
    if (nom) (LIVE.groupVus ||= new Set()).add(nom); // tous ceux de la session : masqués dans les rapports de bug
  }
  else if (st.pageVals && Object.keys(st.pageVals).length) LIVE.pages[st.page] = { ...st.pageVals, at: LIVE.at };

  if (moved && MAPV.autoFrame && carteVisible()) qgFrame(); // la carte cadre le trajet du guide
  else if (moved && carteVisible() && MAPV.where !== "chat" && MAPV.follow && !MAPV.anim) mapFollowCenter(false, true);
  if (moved || st.page === 6 || LIVEDOT.me?.q) liveTargets(st);
  if (GUIDE.on && (moved || st.page === 1 || st.records)) qgRefresh(!!st.records);
  if (moved || st.page === 1) caveAuto();
  if (moved && carteVisible()) mapRedraw();
  if (Date.now() - liveSent > 2000) { liveSent = Date.now(); G.live.state({ ...LIVE.state, pageVals: undefined, pages: LIVE.douteux ? { ...LIVE.pages, 8: undefined } : LIVE.pages, identite: !!LIVE.whoPage || Date.now() - LIVE.since < 10000, at: LIVE.at }).catch(() => {}); }
  liveStatus();
}
// Sacs et quêtes en direct (format grand) : enregistrements appliqués à une copie locale, puis envoyés au moteur (toutes les 2 s au plus)
// Les sacs ne partent qu'après un premier envoi complet ; les quêtes disparues ne sont retirées qu'après un envoi complet sans image perdue.
// Sacs : chaque case reçue est envoyée telle quelle (fusion case par case : une case n'est vidée que si l'addon la dit vide).
// Après un envoi complet sans image perdue, les sacs entiers partent en « complets » (remplacent ce que l'app avait).
function liveInvReset() {
  clearTimeout(LIVE.inv?.timer);
  LIVE.inv = { bags: {}, delta: {}, fullBags: false, quests: new Map(), removed: new Set(), pass: {}, questsAll: false, lastSeq: null, dirty: false, timer: null, skills: new Map(), spells: new Set(), turned: new Set(), rendues: new Set() };
}
liveInvReset();
function liveRecords(st) {
  const I = LIVE.inv;
  if (I.lastSeq !== null && st.seq === I.lastSeq) return; // même image lue deux fois
  I.lastSeq = st.seq;
  const d = (bag) => (I.delta[bag] ||= { size: null, slots: {} });
  for (const r of st.records) {
    if (r.type === 1) {
      const b = (I.bags[r.bag] ||= { size: null, slots: {} });
      const v = r.lie === undefined ? [r.item, r.count] : [r.item, r.count, r.lie]; // lié : dit par l'addon à partir de la 1.0.7
      if (r.item) b.slots[r.slot] = v; else delete b.slots[r.slot];
      d(r.bag).slots[r.slot] = r.item ? v : [0, 0];
      I.pass[0]?.seen.add(`${r.bag}:${r.slot}`);
    }
    else if (r.type === 2) { const b = (I.bags[r.bag] ||= { size: null, slots: {} }); b.size = r.size; d(r.bag).size = r.size; for (const k of Object.keys(b.slots)) if (Number(k) > r.size) delete b.slots[k]; }
    else if (r.type === 3) { I.quests.set(r.quest, { id: r.quest, done: r.done, obj: r.obj }); I.removed.delete(r.quest); I.pass[1]?.seen.add(r.quest); }
    else if (r.type === 4) { I.quests.delete(r.quest); I.removed.add(r.quest); }
    else if (r.type === 7 && r.sub === 0) I.skills.set(r.skill, { id: r.skill, rank: r.rank, max: r.max });
    else if (r.type === 7 && r.sub === 1) I.spells.add(r.spell);
    else if (r.type === 7 && r.sub === 2) { (LIVE.party[r.slot] ||= new Map()).set(r.quest, { st: r.st, obj: r.obj }); LIVE.partyAt = Date.now(); }
    else if (r.type === 7 && r.sub === 3 && r.pad === 1) { I.turned.add(r.quest); I.rendues.add(r.quest); I.quests.delete(r.quest); }
    else if (r.type === 7 && r.sub === 3) { LIVE.party[r.slot] = new Map(); LIVE.partyAt = Date.now(); }
    else if (r.type === 5) I.pass[r.what] = { gen: r.gen, seen: new Set(), clean: true };
    else if (r.type === 6) {
      const p = I.pass[r.what];
      if (p && p.gen === r.gen) {
        if (r.what === 0 && p.clean) I.fullBags = true; // sacs connus en entier : ils remplaceront ceux de l'app
        if (r.what === 1 && r.prune && p.clean) { for (const id of [...I.quests.keys()]) if (!p.seen.has(id)) I.quests.delete(id); I.questsAll = true; }
        else if (r.what === 1) I.questsAll = false;
      }
      delete I.pass[r.what];
    }
    I.dirty = true;
  }
  if (I.dirty && !I.timer) I.timer = setTimeout(liveOverlaySend, 2000);
}
async function liveOverlaySend() {
  const I = LIVE.inv, L = LIVE.state;
  I.timer = null;
  if (!I.dirty || !state.key || !L) return;
  const key = state.key;
  if (LIVE.invKey !== key || L.classFile !== state.raw?.classFile) { liveInvReset(); LIVE.invKey = key; return; } // autre personnage en jeu que celui affiché
  // personnage pas encore annoncé (page 8) : on attend. Même classe et même niveau ne prouvent rien ; un addon trop vieux pour l'annoncer passe par le /reload.
  if (!LIVE.whoPage || LIVE.douteux || LIVE.sur === undefined) { I.timer = setTimeout(liveOverlaySend, 2000); return; }
  if (LIVE.sur !== key) { liveInvReset(); LIVE.invKey = key; return; } // la fiche affichée n'est pas celle du personnage en jeu
  I.dirty = false;
  const bags = I.fullBags ? Object.fromEntries(Object.entries(I.bags).map(([b, x]) => [b, { size: x.size, slots: { ...x.slots }, full: true }]))
    : Object.keys(I.delta).length ? I.delta : null;
  // lot sorti avant l'appel : ce qui arrive pendant l'attente part au suivant ; en cas d'échec, le lot est remis
  const lot = { delta: I.delta, full: I.fullBags, removed: [...I.removed], spells: [...I.spells], turned: [...I.turned] };
  I.removed.clear(); I.delta = {}; I.fullBags = false; I.spells.clear(); I.turned.clear();
  const r = await call("liveOverlay", { key, level: L.level, classFile: L.classFile, identite: true,
    bags, quests: [...I.quests.values()], questsAll: I.questsAll, removed: lot.removed, skills: [...I.skills.values()], spells: lot.spells, turned: lot.turned }).catch(() => null);
  if (I !== LIVE.inv) return;
  if (!r) {
    for (const [b, x] of Object.entries(lot.delta)) { const d = (I.delta[b] ||= { size: null, slots: {} }); d.size ??= x.size; d.slots = { ...x.slots, ...d.slots }; }
    I.fullBags ||= lot.full;
    for (const id of lot.removed) if (!I.quests.has(id)) I.removed.add(id);
    lot.spells.forEach((x) => I.spells.add(x)); lot.turned.forEach((x) => I.turned.add(x));
    I.dirty = true;
    I.timer ||= setTimeout(liveOverlaySend, 5000);
    return;
  }
  if (r.changed) await loadChar({ live: true });
}
window.__liveRecords = liveRecords; // diagnostic (tests)

// Question tapée en jeu (/bt) : morceaux rassemblés, puis posée au Conseiller (une seule fois par numéro)
window.__liveMessage = (v) => liveMessage(v); // diagnostic (tests)
function liveMessage(v) {
  const m = LIVE.msg;
  const part = Array.from({ length: 9 }, (_, k) => v[`b${k}`]), deja = m?.parts[v.mPart];
  // Le numéro repart après un /reload : un morceau différent, ou un silence de 30 s, c'est une autre question
  if (!m || m.id !== v.mId || m.total !== v.mTotal || Date.now() - m.at > 30000 || (deja && deja.join() !== part.join())) LIVE.msg = { id: v.mId, total: v.mTotal, parts: {} };
  const cur = LIVE.msg;
  cur.at = Date.now();
  cur.parts[v.mPart] = part;
  if (Object.keys(cur.parts).length < cur.total || cur.faite) return;
  cur.faite = true;
  const bytes = [];
  for (let p = 0; p < cur.total; p++) bytes.push(...(cur.parts[p] || []));
  while (bytes.length && bytes[bytes.length - 1] === 0) bytes.pop();
  const text = new TextDecoder("utf-8").decode(new Uint8Array(bytes)).trim();
  if (text) { screenQueue.push({ kind: "question", text, qui: quiJoue(), at: Date.now() }); nextScreen(); }
}

// ---- suiveur de quêtes : étape du guide d'après l'état réel du perso (moteur guides.js), chemin qui suit les routes
// guide de donjon : rangé un temps sous le nom d'un ancien réglage, qui était effacé à chaque lancement
const vieuxGuide = localStorage.getItem("bt.guide"), vieuxDonjon = /"dungeon"/.test(vieuxGuide || "");
if (vieuxDonjon && !localStorage.getItem("bt.guideDonjon")) localStorage.setItem("bt.guideDonjon", vieuxGuide);
if (vieuxGuide && !vieuxDonjon) localStorage.setItem("bt.guideOn", "1");
localStorage.removeItem("bt.guide");
// guide en marche ou arrêté : un choix par personnage (avant : un seul pour tous, repris tant que le personnage n'a pas le sien)
const guideTous = localStorage.getItem("bt.guideOn") === "1";
let guidePersos = {};
try { guidePersos = JSON.parse(localStorage.getItem("bt.guidePersos")) || {}; } catch { /* réglage illisible : repart à vide */ }
const GUIDE = { data: null, busy: false, at: 0, page: "home", pick: null,
  get on() { return !!state.key && (guidePersos[state.key] ?? guideTous); },
  set on(v) { if (state.key) { guidePersos[state.key] = !!v; localStorage.setItem("bt.guidePersos", JSON.stringify(guidePersos)); } } };
localStorage.removeItem("bt.guide"); // ancien réglage (un seul guide pour tous les persos) : le guide en cours est maintenant gardé PAR PERSO par le moteur
window.__GUIDE = GUIDE; // diagnostic (tests)
window.__qgRender = () => qgRender(); // diagnostic (tests)
// la position du joueur en blocs du continent (repère du moteur)
function qgBlockPos() {
  const lv = livePos(), pos = lv ? { mapID: lv.mapID, x: lv.x, y: lv.y } : state.raw?.position;
  const z = zoneById(pos?.mapID), t = z && MAPV.world?.conts[z.cont];
  if (!z?.g || pos?.x == null || !t) return null;
  const [wx, wy] = zonePt(z, pos.x, pos.y);
  return { cont: z.cont, bx: (wx - t.ox) / t.k, by: (wy - t.oy) / t.k };
}
const blockToWorld = (cont, bx, by) => { const t = MAPV.world?.conts[cont]; return t ? [t.ox + t.k * bx, t.oy + t.k * by] : null; };
// ce que le jeu dit en direct du personnage, pour le guide
function qgLive() {
  const p1 = LIVE.pages?.[1], lv = livePos(), fresh = p1 && Date.now() - p1.at < 30000;
  return lv ? { level: LIVE.state.level, money: fresh ? p1.money : undefined, xpFrac: fresh && p1.xp <= 1000 ? p1.xp / 1000 : undefined, mapID: lv.mapID } : undefined;
}
async function qgRefresh(force) {
  if (GUIDE.busy && force) { GUIDE.pending = true; return; } // une demande en cours : celle-ci repart juste après
  if (!GUIDE.on || GUIDE.busy || !state.key) return;
  if (!force && (Date.now() - GUIDE.at < 1200 || (LIVE.whoPage && LIVE.douteux && livePos()))) return; // personnage à confirmer : la progression attend
  GUIDE.busy = true; GUIDE.at = Date.now();
  try {
    if (!MAPV.world) await mapEnsure().catch(() => {});
    const lv = livePos(), live = qgLive();
    const k0 = state.key;
    const d = await call("guideState", { key: k0, pos: qgBlockPos(), live });
    if (state.key !== k0) { GUIDE.busy = false; return qgRefresh(true); } // perso changé pendant le calcul : réponse périmée
    GUIDE.data = d; GUIDE.rates = 0; GUIDE.dataKey = k0;
    call("guideJournal", { key: k0, d, pos: qgBlockPos(), mapID: lv?.mapID ?? state.raw?.position?.mapID ?? null }).catch(() => {}); // journal local des parties du joueur
    // autre perso ou autre guide : sa propre conversation (pas pendant une réponse en cours, qui reste dans la sienne)
    const ck = `${k0}|${d?.guideId || ""}`;
    if (ck !== GUIDE.convKey && streaming?.ch !== "guide") { GUIDE.convKey = ck; renderMessages("guide"); }
  } catch (e) {
    // Une panne d'un instant (moteur relancé) n'efface ni l'étape ni son chemin : l'erreur s'affiche au troisième échec de suite.
    GUIDE.rates = (GUIDE.rates || 0) + 1;
    if (GUIDE.rates > 2 || !GUIDE.data || GUIDE.dataKey !== state.key) GUIDE.data = { error: e.message };
  }
  GUIDE.busy = false;
  if (GUIDE.data?.none) { GUIDE.on = false; }
  qgRender();
  if (GUIDE.pending) { GUIDE.pending = false; qgRefresh(true); }
}
const qgProg = (p) => (p ? ` <b>${esc(String(p.have))}/${esc(String(p.need))}${p.unit || ""}</b>` : "");
// progression des membres du groupe qui ont BigiTools (messages d'addon au groupe, relayés par la bande) sur la quête de la ligne
function qgParty(l) {
  if (!l?.quest || !LIVE.party?.some(Boolean) || Date.now() - LIVE.partyAt > 10 * 60000) return "";
  const g = LIVE.pages?.[6], n = g && Date.now() - g.at < 60000 ? g.gN : 0; // seulement les membres encore dans le groupe
  if (!n) return "";
  const out = [];
  LIVE.party.forEach((m, slot) => {
    const name = LIVE.groupNames?.[slot];
    if (!m || !name || slot >= n) return;
    const q = m.get(l.quest);
    let t, ok = false;
    if (!q) t = m.size ? "pas prise" : "inconnu"; // aucune quête reçue de ce membre : addon absent, ou pas encore de réponse
    else if (q.st === 3) { t = "rendue"; ok = true; }
    else if (q.st === 2) t = "plus dans son journal";
    else if (l.act === "accept") { t = "prise"; ok = true; }
    else if (q.st === 1) { t = l.act === "turnin" ? "prête à rendre" : "finie"; ok = true; }
    else if (l.act === "turnin") t = "en cours";
    else { const o = q.obj[(l.obj || 1) - 1]; t = o ? `${o[0]}/${o[1]}` : "en cours"; ok = !!o && o[1] > 0 && o[0] >= o[1]; }
    out.push(`<span class="qg-pal${ok ? " ok" : ""}">${esc(name.split(" ")[0])} : ${esc(t)}</span>`);
  });
  return out.length ? `<span class="qg-party">${out.join("")}</span>` : "";
}
// étape : compacte sur la carte, complète dans l'onglet Guide
// farmer ou acheter à l'HV (étapes de composants des guides de métier)
function qgChoiceHTML(d) {
  const c = d.reagentChoice;
  if (!c) return "";
  return `<div class="gd-choice"><span>${esc(c.item)} ${c.have}/${c.need} :</span>${c.auto ? `<span class="muted small" title="Choix par défaut. Le choix effectué est conservé.">(par défaut)</span>` : ""}
    <button class="btn small ${c.current === "farm" ? "on" : "ghost"}" data-rc="farm" title="Guide vers les zones de farm">⚔ Farmer</button>
    <button class="btn small ${c.current === "hv" ? "on" : "ghost"}" data-rc="hv" title="Guide vers l'hôtel des ventes">💰 Acheter à l'HV${c.hv ? ` (${esc(c.hv)})` : ""}</button></div>`;
}
// place de l'étape dans le guide : le même numéro en jeu, à l'écran et pour le Conseiller. Métiers : pas de place, le nombre d'étapes faites
const etapeDe = (d) => (d.step >= 0 ? d.step : d.doneCount) + 1;
function qgStepHTML(d, full) {
  if (d.error) return `<div class="mg-head"><span class="grow">Guide</span><button class="btn small ghost" data-g="close">✕</button></div><div class="muted small">${esc(d.error)}</div>`;
  if (d.finished) return `<div class="mg-head"><span class="grow">${esc(d.guide)}</span>${full ? "" : '<button class="btn small ghost" data-g="close">✕</button>'}</div>
    <div class="mg-line">${esc(d.text)}</div>${full ? '<button class="btn small" data-g="next">Choisir la suite</button>' : ""}`;
  const pct = d.total ? Math.round((d.doneCount / d.total) * 100) : 0;
  return `<div class="mg-head"><span class="grow">${esc(d.guide)}</span><span class="muted small">étape ${etapeDe(d)}</span>
      ${d.target?.x != null ? `<button class="btn small ghost" data-g="gps" title="Copie /bt va… En jeu : Entrée, ${COLLER}, Entrée.">📋 GPS</button>` : ""}
      ${/^ps-professions-/.test(d.guideId || "") ? '<button class="btn small ghost" data-g="plan" title="Objectif, coût et achats de ce métier">Plan</button>' : ""}
      <button class="btn small ghost" data-g="back" title="Étape précédente">↶</button>
      <button class="btn small ghost" data-g="skip" title="Passer cette étape">Passer</button>
      <button class="btn small ghost" data-g="done" title="Marquer l'étape comme faite">Fait</button>
      ${full ? '<button class="btn small ghost" data-g="reset" title="Recommencer ce guide. Les étapes vérifiables par le jeu sont réévaluées.">Recommencer</button>' : '<button class="btn small ghost" data-g="close" title="Fermer le guide">✕</button>'}</div>
    ${full ? planArrowHTML(d) : ""}
    ${full ? `<div class="gd-bar"><i style="width:${pct}%"></i></div>` : ""}
    ${d.switched ? `<div class="gd-switch">Guide suivant : ${esc(d.switched.to)} (après ${esc(d.switched.from)})</div>` : ""}
    ${qgChoiceHTML(d)}
    ${d.lines.map((l) => `<div class="mg-line">▸ ${esc(l.text)}${qgProg(l.progress)}${qgParty(l)}${full && l.note ? `<div class="gd-note">${esc(l.note)}</div>` : ""}</div>`).join("")}
    ${qgMobLegend(d)}
    ${d.also?.length ? `<div class="mg-also">En chemin : ${d.also.map((l) => esc(l.text) + qgProg(l.progress)).join(" · ")}</div>` : ""}
    ${d.why ? `<div class="mg-why">Pourquoi : ${esc(d.why)}</div>` : ""}
    ${full && d.notes?.length ? `<div class="gd-notes">${d.notes.map((n) => `<div>${esc(n)}</div>`).join("")}</div>` : ""}
    ${d.route ? `<div class="mg-route muted small">${d.route.meters} m à pied${d.route.indoor && !d.route.cut ? " ; cible en intérieur : pointillés jusqu'au point exact" : ""}</div>` : ""}
    ${d.travel ? `<div class="gd-travel"><div class="small"><b>Itinéraire</b> ≈ ${esc(d.travel.total)}</div>${d.travel.steps.map((x, k) => `<div class="small">${k + 1}. ${esc(x)}</div>`).join("")}${(d.travel.warnings || []).map((w) => `<div class="muted small">⚠ ${esc(w)}</div>`).join("")}</div>` : ""}
    ${full && d.stale ? `<div class="mg-route small" style="color:#e9b949">⚠ ${esc(d.stale)}</div>` : ""}
    ${full && d.missing ? `<div class="mg-route muted small">ℹ ${esc(d.missing)}</div>` : ""}
    ${full && d.lastWhy ? `<div class="mg-route muted small" title="En cas d'erreur : ↶">✓ Étape précédente validée${d.lastWhy.text ? ` (« ${esc(d.lastWhy.text.slice(0, 60))} »)` : ""} : ${esc(d.lastWhy.why)}</div>` : ""}
    ${d.noWalk ? `<div class="mg-route muted small">Aucun chemin à pied jusqu'à la cible depuis ici.</div>` : ""}
    ${d.elsewhere ? `<div class="mg-route muted small">Cible sur l'autre continent : bateau, zeppelin ou pierre de foyer.</div>` : ""}`;
}
// réglages du guide (par perso) : quêtes de groupe, donjons, raccourcis par la mort
async function qgSettingsHTML() {
  const st = (await call("guideSettings", { key: state.key }).catch(() => null))?.settings || {};
  return `<details class="gd-set"><summary>Réglages du guide</summary>
    <label><input type="checkbox" data-gs="groupQuests" ${st.groupQuests ? "checked" : ""}> Proposer les quêtes de groupe</label>
    <label><input type="checkbox" data-gs="noDeathSkip" ${st.noDeathSkip ? "checked" : ""}> Exclure les raccourcis par la mort</label>
    <label><input type="checkbox" data-gs="dungeons" ${(st.dungeons || []).length ? "checked" : ""}> Inclure les quêtes de donjon du guide</label>
    <label>Composants des métiers : <select data-gsel="reagents"><option value="">demander</option><option value="farm" ${st.reagents === "farm" ? "selected" : ""}>farmer</option><option value="hv" ${st.reagents === "hv" ? "selected" : ""}>acheter à l'HV</option></select></label>
    <label><input type="checkbox" data-gsl="bt.guideGps" ${localStorage.getItem("bt.guideGps") === "1" ? "checked" : ""}> Copier le GPS pour le jeu à chaque nouvelle étape</label></details>`;
}
// action du guide : un échec (progression non écrite sur le disque) est affiché, jamais avalé
async function guideFait(methode, params) {
  const r = await call(methode, { key: state.key, ...params }).catch((e) => ({ ok: false, erreur: e.message }));
  if (r?.ok === false && r.erreur) toast(`<b>Guide</b> : ${esc(r.erreur)}`);
  return r;
}
function qgBindSettings(box) {
  $$("[data-gsel]", box).forEach((c) => c.addEventListener("change", async () => { await guideFait("guideSettings", { settings: { [c.dataset.gsel]: c.value || null } }); qgRefresh(true); }));
  $$("[data-gsl]", box).forEach((c) => c.addEventListener("change", () => localStorage.setItem(c.dataset.gsl, c.checked ? "1" : "0")));
  $$("[data-gs]", box).forEach((c) => c.addEventListener("change", async () => {
    const k = c.dataset.gs;
    const v = k === "dungeons" ? (c.checked ? ["RFC", "WC", "SFK", "BFD", "DM", "RFK", "SM", "GNOMER", "RFD", "ULDA", "ZF", "MARA", "ST", "BRD", "ROL"] : []) : c.checked;
    await guideFait("guideSettings", { settings: { [k]: v } });
    qgRefresh(true);
  }));
}
function qgBind(box) {
  $$("[data-rc]", box).forEach((b) => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    await guideFait("guideSettings", { settings: { reagents: b.dataset.rc } });
    GUIDE.frameKey = GUIDE.setKey = null; qgRefresh(true);
  }));
  $$("[data-g]", box).forEach((b) => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    const g = b.dataset.g, d = GUIDE.data;
    if (g === "close") return qgToggle(false);
    if (g === "next") return guidePage("pick", "pex");
    if (g === "plan") return profPlanOpen(d.guideId);
    if (g === "reset") { // deux clics : le premier demande confirmation (pas de fenêtre)
      if (!d?.guideId) return;
      if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Confirmer ?"; setTimeout(() => { b.dataset.armed = ""; b.textContent = "Recommencer"; }, 4000); return; }
      await guideFait("guideReset", { guide: d.guideId, keepManual: true });
      GUIDE.frameKey = null; return qgRefresh(true);
    }
    if (!d || d.step == null) return;
    if (g === "gps") return gameSend({ uimap: d.target.uimap, x: d.target.x, y: d.target.y, npc: d.target.npc || 0, kind: d.target.npc ? "a" : "o", name: d.target.label });
    if (g === "done") await guideFait("guideMark", { guide: d.guideId, step: d.step });
    if (g === "skip") await guideFait("guideSkip", { guide: d.guideId, step: d.step });
    if (g === "back") await guideFait("guideBack", { pos: qgBlockPos(), live: qgLive() });
    qgRefresh(true);
  }));
}
// réécrit un bloc seulement si son contenu a changé (le guide est recalculé toutes les secondes) ; true = réécrit
function setHTML(el, html) {
  if (el.__html === html && el.firstChild) return false;
  el.__html = html; el.innerHTML = html;
  return true;
}
function qgRender() {
  const box = $("#map-guide"), d = GUIDE.data;
  $("#map-guide-btn").classList.toggle("on", GUIDE.on);
  const full = guideFullSync();
  box.classList.toggle("gb-on", full);
  if (!GUIDE.on || !d || d.none) box.hidden = true;
  else if (full) { if (d.target && MAPV.world) { const gp = guidePathPts(d); GUIDE.caveEntry = !!gp.entry; GUIDE.pathMeters = gp.meters || null; } box.hidden = false; if (setHTML(box, qgBannerHTML(d))) { qgBind(box); gbFaceCheck(box); } }
  else { box.hidden = false; if (setHTML(box, qgStepHTML(d, false))) qgBind(box); }
  const step = $("#gd-step");
  if (step) {
    if (setHTML(step, d && !d.none ? qgStepHTML(d, true) : `<div class="muted">${GUIDE.on ? "Chargement…" : "Aucun guide en cours."}</div>`)) qgBind(step);
    // réglages dans leur propre bloc : ils restent ouverts quand l'étape change
    const sets = $("#gd-settings");
    sets.hidden = !GUIDE.on;
    if (GUIDE.on && state.key && GUIDE.setKey !== state.key) {
      const k = GUIDE.setKey = state.key;
      const ouvert = !!$(".gd-set", sets)?.open;
      qgSettingsHTML().then((h) => { if (GUIDE.setKey === k) { sets.innerHTML = h; $(".gd-set", sets).open = ouvert; qgBindSettings(sets); } });
    }
    $("#gd-sub").textContent = GUIDE.on && d && !d.none && !d.error ? d.guide : "";
  }
  qgDraw();
  if (MAPV.autoFrame) qgFrame();
  // GPS automatique (réglage) : à chaque nouvelle étape, la commande /bt va est copiée pour le jeu
  if (GUIDE.on && d?.target?.x != null && localStorage.getItem("bt.guideGps") === "1") {
    const k = `${d.guideId}:${d.step}:${d.target.x}:${d.target.y}`; // nouvel objectif dans la même étape = nouveau GPS
    if (GUIDE.gpsAt && GUIDE.gpsAt !== k) gameSend({ uimap: d.target.uimap, x: d.target.x, y: d.target.y, npc: d.target.npc || 0, kind: d.target.npc ? "a" : "o", name: d.target.label });
    GUIDE.gpsAt = k;
  }
}
// chemin (ligne bleue de la position du joueur à l'entrée, pointillés jusqu'à la cible si elle est à l'intérieur) et cible
// ---- guide en plein écran (carte) : bandeau d'objectif avec un portrait (péon pour la Horde, paysan pour l'Alliance), assistant à droite,
// carte qui cadre tout le trajet et serre sur les passages délicats (grotte, entrée de bâtiment)
const GB_FACE = {
  H: { npc: 10038, name: "Péon", fx: 150, fy: 50, size: 86, lines: ["Travail, travail !", "Prêt à travailler.", "D'accord.", "Je peux faire ça.", "Encore du boulot ?", "Zog zog."] },
  A: { npc: 11354, name: "Paysan", fx: 147, fy: 40, size: 66, lines: ["Au travail !", "Prêt à travailler.", "Oui, mon seigneur ?", "D'accord.", "Encore du travail ?"] },
};
function guideFullSync() {
  const on = document.body.classList.contains("map-full") && GUIDE.on && state.view === "map";
  document.body.classList.toggle("guide-full", on);
  const ia = $("#gd-ia"), host = $(".mapview"), back = $("#gd-run");
  if (on && ia && host && ia.parentElement !== host) { host.appendChild(ia); renderMessages("guide"); }
  if (!on && ia && back && ia.parentElement !== back) back.appendChild(ia);
  const frame = on || (GUIDE.on && state.view === "guide" && GUIDE.page === "run"); // page du guide : même cadrage qu'en plein écran
  if (frame !== !!MAPV.autoFrame) { MAPV.autoFrame = frame; GUIDE.frameKey = null; }
  return on;
}
// portrait introuvable (hors ligne, ancienne version) : une icône de tête du jeu à la place, jamais un carré vide
function gbFaceCheck(box) {
  const f = box.querySelector(".gb-face");
  if (!f) return;
  const url = /url\(([^)]+)\)/.exec(f.style.backgroundImage)?.[1]?.replace(/["']/g, "");
  if (!url) return;
  const apply = (ok) => { if (!ok) { const al = /11354/.test(url); f.style.backgroundImage = `url(wowicon://large/${al ? "achievement_character_human_male" : "achievement_character_orc_male"})`; f.style.backgroundSize = "cover"; f.style.backgroundPosition = "center"; } };
  if (GUIDE.faceOk != null && GUIDE.faceUrl === url) return apply(GUIDE.faceOk);
  const im = new Image();
  im.onload = () => { GUIDE.faceOk = true; GUIDE.faceUrl = url; };
  im.onerror = () => { GUIDE.faceOk = false; GUIDE.faceUrl = url; apply(false); };
  im.src = url;
}
function qgBannerHTML(d) {
  if (d.error) return `<div class="gb"><div class="gb-body"><div class="gb-line">${esc(d.error)}</div></div></div>`;
  const F = GB_FACE[(state.raw?.faction || state.raw?.race || "").match(/Alliance|Human|Dwarf|Gnome|NightElf/) ? "A" : "H"];
  const key = `${d.guideId}:${d.step}:${(d.lines || []).map((l) => l.text).join("|")}`;
  const fresh = GUIDE.bannerKey !== key;
  if (fresh) { GUIDE.bannerKey = key; GUIDE.quote = F.lines[Math.floor(Math.random() * F.lines.length)]; }
  const k = 96 / F.size, face = `background-image:url(wowmodel://npc/${F.npc});background-size:${Math.round(300 * k)}px;background-position:${Math.round(48 - F.fx * k)}px ${Math.round(48 - F.fy * k)}px`;
  if (d.finished) return `<div class="gb"><div class="gb-face" style="${face}"></div><div class="gb-body"><div class="gb-kicker"><b>${F.name}</b> « Travail terminé ! »</div>
    <div class="gb-line">${esc(d.text)}</div></div><div class="gb-side"><button class="btn small" data-g="next">Choisir la suite</button></div></div>`;
  const pct = d.total ? Math.round((d.doneCount / d.total) * 100) : 0;
  const prog = (p) => (p ? `<span class="gb-prog${p.have >= p.need ? " ok" : ""}">${esc(String(p.have))}/${esc(String(p.need))}${p.unit || ""}</span>` : "");
  const sub = [d.why && `Pourquoi : ${d.why}`, GUIDE.pathMeters ? `${GUIDE.pathMeters} m à pied` : d.route && `${d.route.meters} m à pied`,
    d.travel && `Itinéraire ≈ ${d.travel.total} : ${d.travel.steps.join(" → ")}`, d.noWalk && "Aucun chemin à pied jusqu'à la cible depuis ici.", d.elsewhere && "Cible sur l'autre continent : bateau, zeppelin ou pierre de foyer."].filter(Boolean);
  const extra = [...(d.also?.length ? [`En chemin : ${d.also.map((l) => l.text + (l.progress ? ` ${l.progress.have}/${l.progress.need}` : "")).join(" · ")}`] : []), ...(d.notes || []).slice(0, 2)];
  return `<div class="gb${fresh ? " fresh" : ""}">
    <div class="gb-face${fresh ? " talk" : ""}" style="${face}" title="${esc(F.name)}"></div>
    <div class="gb-body">${planArrowHTML(d)}
      <div class="gb-kicker"><b>${F.name}</b> « ${esc(GUIDE.quote || F.lines[0])} » <span>· ${esc(d.guide)}</span></div>
      <div class="gb-lines">${(d.lines || []).map((l) => `<div class="gb-line"><i></i><span>${esc(l.text)}</span>${prog(l.progress)}${qgParty(l)}</div>`).join("")}</div>${qgMobLegend(d)}
      ${qgChoiceHTML(d)}
      ${sub.length ? `<div class="gb-sub">${sub.map(esc).join(" · ")}</div>` : ""}
      ${extra.length ? `<div class="gb-extra">${extra.map((x) => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
      ${GUIDE.caveEntry ? `<div class="gb-sub">⛏ Cible dans la grotte : entrée indiquée sur la carte.</div>` : ""}
      ${d.stale ? `<div class="gb-warn">⚠ ${esc(d.stale)}</div>` : ""}
    </div>
    <div class="gb-side">
      <div class="gb-btns">${d.target?.x != null ? '<button class="btn small ghost" data-g="gps" title="Copie /bt va … pour la flèche en jeu">📋 GPS</button>' : ""}
        <button class="btn small ghost" data-g="back" title="Étape précédente">↶</button>
        <button class="btn small ghost" data-g="skip" title="Passer cette étape">Passer</button>
        <button class="btn small" data-g="done" title="Marquer l'étape comme faite">Fait ✓</button></div>
      <div class="gb-step">étape ${etapeDe(d)} / ${d.total}</div><div class="gb-bar"><i style="width:${pct}%"></i></div>
    </div></div>`;
}
// cadrage : tout le trajet (le joueur, le chemin, la cible) dans la partie libre de la carte (sous le bandeau) ; près d'une grotte ou d'une
// entrée de bâtiment sur le chemin, cadrage serré sur le joueur et le passage. Carte déplacée à la main, le cadrage est suspendu 25 s.
// bouton « Recadrer » (plein écran du guide) : visible quand le joueur a déplacé la carte ; rend la main au cadrage du guide
function qgRecenterBtn() {
  const box = $("#map-stage"); // cadre fixe de la carte (pas le calque monde, qui bouge et change d'échelle)
  if (!box) return;
  let b = box.querySelector(".mg-recenter");
  const show = !!(MAPV.autoFrame && MAPV.userAt && GUIDE.on);
  if (!show) { b?.remove(); return; }
  if (!b) {
    b = document.createElement("button"); b.className = "btn small mg-recenter"; b.textContent = "↺ Recadrer sur le guide";
    b.title = "Carte déplacée : position conservée jusqu'à l'étape suivante.";
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => { e.stopPropagation(); MAPV.userAt = 0; MAPV.userStep = null; GUIDE.frameKey = null; qgFrame(true); });
    box.appendChild(b);
  }
}
function qgFrame(force) {
  const d = GUIDE.data;
  if (!MAPV.autoFrame || !d?.target || !MAPV.world || MAPV.anim || DMAP.key) return;
  mapResize();
  if (MAPV.W < 200 || MAPV.H < 200) return; // carte en train de changer de place : pas encore sa taille
  // le joueur a bougé ou zoomé la carte : elle reste où le joueur l'a mise jusqu'à l'étape suivante (ou le bouton « Recadrer »)
  const stepKey = `${d.guideId}:${d.step}`;
  if (MAPV.userAt && MAPV.userStep == null) MAPV.userStep = stepKey;
  if (MAPV.userAt && MAPV.userStep !== stepKey) { MAPV.userAt = 0; MAPV.userStep = null; GUIDE.frameKey = null; }
  qgRecenterBtn();
  if (!force && MAPV.userAt) return;
  const cont = d.route?.cont ?? d.target.cont, t = MAPV.world.conts[cont];
  const T = blockToWorld(d.target.cont, d.target.bx, d.target.by);
  if (!T || !t) return;
  const me = LIVEDOT.me ? [LIVEDOT.me.x, LIVEDOT.me.y] : null;
  const pts = (d.route?.points || []).map(([bx, by]) => blockToWorld(cont, bx, by)).filter(Boolean);
  if (me && pts.length) pts[0] = me;
  const near = 0.45 * t.k * (GUIDE.serre ? 1.35 : 1); // ≈ 240 m ; un peu plus pour en sortir, sinon la vue passe sans arrêt de large à serrée au bord de la limite
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let set = [...(me ? [me] : []), ...pts, ...(d.target.cont === cont || !pts.length ? [T] : [])], tight = false;
  if (me && pts.length) {
    const ahead = pts.filter((p) => dist(p, me) < near);
    const cave = (MAPV.caves || []).find((c) => !caveEchec(c.id) && ahead.some((p) => p[0] >= c.g[0] && p[0] <= c.g[2] && p[1] >= c.g[1] && p[1] <= c.g[3]));
    const door = d.route?.indoor && dist(pts[pts.length - 1], me) < near ? pts[pts.length - 1] : null;
    if (cave || door) { tight = true; set = [me, ...ahead, ...(door ? [door, T] : [])]; }
    // le chemin entre dans une grotte connue : sa carte du jeu s'ouvre (intérieur visible, zoom fin), le joueur et toute la grotte cadrés
    if (cave && MAPV.cave?.id !== cave.id && (!MAPV.cave || MAPV.cave.auto === "guide")) showCave(cave.id, "guide"); // jamais par-dessus une grotte que le joueur a ouverte
    if (cave) { const gp = MAPV.cave?.id === cave.id ? guidePathPts(d) : null; set = [me, ...(gp?.entry ? gp.pts : []), [cave.g[0], cave.g[1]], [cave.g[2], cave.g[3]]]; } // le joueur, le chemin jusqu'à l'entrée, toute la grotte
  }
  GUIDE.serre = tight;
  // étape de chasse : toute la zone des mobs dans le cadre (pas seulement le point le plus proche)
  if (!tight) for (const z of d.mobZones || []) if (z.cont === cont) for (const [bx, by] of z.pts) { const w = blockToWorld(z.cont, bx, by); if (w) set.push(w); }
  if (!tight && MAPV.cave?.auto === "guide") hideCave(); // passage fini : retour à la carte normale
  if (!set.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const ref = set[0][0], P = MAPV.world.period;
  for (const [x0r, y] of set) { const x = x0r + Math.round((ref - x0r) / P) * P; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } // même tour du monde que le 1er point
  const banner = $("#map-guide")?.getBoundingClientRect().height || 0;
  const pad = { l: 40, r: 40, t: banner + 40, b: 50 }, minSpan = (tight ? 0.18 : 0.3) * t.k;
  const key = `${d.guideId}:${d.step}:${tight ? "serré" : "large"}`;
  const inView = (() => { const hw = MAPV.W / 2 / MAPV.s, hh = MAPV.H / 2 / MAPV.s, vx0 = MAPV.cx - hw + pad.l / MAPV.s, vx1 = MAPV.cx + hw - pad.r / MAPV.s, vy0 = MAPV.cy - hh + pad.t / MAPV.s, vy1 = MAPV.cy + hh - pad.b / MAPV.s;
    return nearX(x0) >= vx0 && nearX(x1) <= vx1 && y0 >= vy0 && y1 <= vy1; })();
  if (!force && GUIDE.frameKey === key && inView) return;
  const same = GUIDE.frameKey === key;
  GUIDE.frameKey = key;
  const w = Math.max(x1 - x0, minSpan), h = Math.max(y1 - y0, minSpan);
  // recadrage en marche : de l'air autour, sinon le joueur, au ras du cadre, en ressort au pas suivant et la carte saute sans arrêt
  const air = !force && same ? 1.35 : 1;
  const s = Math.min((MAPV.W - pad.l - pad.r) / w, (MAPV.H - pad.t - pad.b) / h, MAPV.cave ? TILE * 8 : TILE * 1.25) / air;
  const cx = (x0 + x1) / 2 - (pad.l - pad.r) / 2 / s, cy = (y0 + y1) / 2 - (pad.t - pad.b) / 2 / s;
  MAPV.frameDbg = { x0, x1, y0, y1, w, h, s, cx, cy, pad, n: set.length, tight, me, first: set[0], last: set[set.length - 1] }; // diagnostic (tests)
  if (!(s > 0) || !Number.isFinite(s) || !Number.isFinite(cx) || !Number.isFinite(cy)) return;
  flyTo({ cx: nearX(cx), cy, s }, false, same && !force ? 1100 : 0);
}
// ---- chemin DANS une grotte : la carte de surface ne voit pas l'intérieur (le chemin passerait par-dessus la colline, à travers
// les murs). On le calcule sur l'image de la carte de la grotte :
//  - sol : clair (grotte dessinée) ou non transparent (minicarte du jeu) ; seul le réseau de couloirs relié à la cible compte ;
//  - entrée : là où le sol rejoint le bord de l'image en traversant le moins de contour sombre (le dessin ferme les murs, pas l'entrée) ;
//  - chemin : au milieu des couloirs (passer près d'un mur coûte cher).
// Dedans : depuis la position du joueur ; dehors : la surface jusqu'à l'entrée (moteur), puis les couloirs.
const CAVE_MASK = new Map();
function heapPush(h, d, i) { h.push([d, i]); let k = h.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (h[p][0] <= h[k][0]) break; [h[p], h[k]] = [h[k], h[p]]; k = p; } }
function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === k) break; [h[m], h[k]] = [h[k], h[m]]; k = m; } } return top; }
function caveMask(c) {
  if (CAVE_MASK.has(c.id)) return CAVE_MASK.get(c.id);
  const im = CAVE_IMG.get(c.id);
  if (!im) return null;
  CAVE_MASK.set(c.id, null);
  const img = new Image();
  img.onload = () => {
    const W = 260, H = Math.max(8, Math.round((W * im.h) / im.w)), N = W * H;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
    const px = g.getImageData(0, 0, W, H).data, L = new Float32Array(N), A = new Uint8Array(N);
    for (let i = 0; i < N; i++) { L[i] = px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114; A[i] = px[i * 4 + 3]; }
    let transp = 0; for (let i = 0; i < N; i++) if (A[i] < 20) transp++;
    const mini = !!c.mini || transp > N * 0.2;
    const sorted = Array.from(L).sort((a, b) => a - b), pct = (q) => sorted[Math.floor(sorted.length * q)];
    const thr = mini ? 45 : pct(0.76), dark = pct(0.3);
    const nb = (mm, i) => { const x = i % W, y = (i - x) / W; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && mm[Y * W + X]) n++; } return n; };
    let m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = A[i] > 40 && L[i] > thr ? 1 : 0;
    if (!mini) {
      const m1 = new Uint8Array(N); for (let i = 0; i < N; i++) m1[i] = m[i] && nb(m, i) >= 4 ? 1 : 0; // bruit du dessin
      const d1 = new Uint8Array(N); for (let i = 0; i < N; i++) d1[i] = m1[i] || nb(m1, i) >= 1 ? 1 : 0; // fermeture : relie les petites coupures
      m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = m1[i] || (d1[i] && nb(d1, i) >= 8) ? 1 : 0;
    }
    // distance au mur (pour rester au milieu des couloirs)
    const wd = new Uint16Array(N).fill(65535), q = [];
    for (let i = 0; i < N; i++) if (!m[i]) { wd[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W; for (const k of [i - 1, i + 1, i - W, i + W]) { if (k < 0 || k >= N || (k === i - 1 && x === 0) || (k === i + 1 && x === W - 1)) continue; if (wd[k] > wd[i] + 1) { wd[k] = wd[i] + 1; q.push(k); } } }
    // coût pour rejoindre le bord de l'image sans traverser le contour sombre (grottes dessinées seulement)
    let D = null;
    if (!mini) {
      D = new Float64Array(N).fill(Infinity); const hp = []; // Float64 : en Float32, l'arrondi fait revisiter les mêmes cases sans fin
      for (let i = 0; i < N; i++) { const x = i % W, y = (i - x) / W; if (x === 0 || y === 0 || x === W - 1 || y === H - 1) { D[i] = L[i] < dark ? 25 : 1; heapPush(hp, D[i], i); } }
      while (hp.length) { const [d0, i] = heapPop(hp); if (d0 > D[i] || m[i]) continue; const x = i % W, y = (i - x) / W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X, nd = d0 + (L[k] < dark ? 25 : 1) * (dx && dy ? 1.414 : 1); if (nd < D[k]) { D[k] = nd; heapPush(hp, nd, k); } } }
    }
    CAVE_MASK.set(c.id, { W, H, m, wd, D });
    qgDraw();
  };
  img.src = im.src;
  return null;
}
const CAVE_PATH = new Map();
function cavePath(c, from, to, inside) {
  const M = caveMask(c);
  if (!M) return null;
  const { W, H, m, wd, D } = M, N = W * H;
  const gx = (x) => ((x - c.g[0]) / (c.g[2] - c.g[0])) * W, gy = (y) => ((y - c.g[1]) / (c.g[3] - c.g[1])) * H;
  const tx = Math.floor(gx(to[0])), ty = Math.floor(gy(to[1])), fx = gx(from[0]), fy = gy(from[1]);
  const key = `${c.id}:${tx},${ty}:${inside ? `${Math.round(fx)},${Math.round(fy)}` : "dehors"}`;
  if (CAVE_PATH.has(key)) return CAVE_PATH.get(key);
  let goal = -1, bd = Infinity;
  for (let i = 0; i < N; i++) if (m[i]) { const x = i % W, y = (i - x) / W, d = (x - tx) ** 2 + (y - ty) ** 2; if (d < bd) { bd = d; goal = i; } }
  if (goal < 0) { CAVE_PATH.set(key, null); return null; }
  // couloirs depuis la cible, au milieu (coût fort près des murs)
  const gd = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), hp = []; // Float64 (voir plus haut)
  gd[goal] = 0; heapPush(hp, 0, goal);
  while (hp.length) { const [d0, i] = heapPop(hp); if (d0 > gd[i]) continue; const x = i % W, y = (i - x) / W;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; if (!m[k]) continue;
      const nd = d0 + (dx && dy ? 1.414 : 1) * (1 + 6 / Math.max(1, wd[k])); if (nd < gd[k]) { gd[k] = nd; prev[k] = i; heapPush(hp, nd, k); } } }
  let start = -1, bs = Infinity;
  for (let i = 0; i < N; i++) { if (gd[i] === Infinity) continue; const x = i % W, y = (i - x) / W;
    const sc = inside || !D ? (x - fx) ** 2 + (y - fy) ** 2 : D[i]; // dedans : là où le joueur est ; dehors : l'entrée (ou, sans dessin, le plus près du joueur)
    if (sc < bs) { bs = sc; start = i; } }
  if (start < 0) { CAVE_PATH.set(key, null); return null; }
  const out = [];
  for (let i = start, n = 0; i >= 0 && n < N; i = prev[i], n++) { const x = i % W, y = (i - x) / W; out.push([c.g[0] + ((x + 0.5) / W) * (c.g[2] - c.g[0]), c.g[1] + ((y + 0.5) / H) * (c.g[3] - c.g[1])]); }
  const smooth = out.filter((_, k) => k % 2 === 0 || k === out.length - 1);
  if (CAVE_PATH.size > 40) CAVE_PATH.clear();
  CAVE_PATH.set(key, smooth);
  return smooth;
}
// trajet de surface jusqu'à l'entrée de la grotte (moteur), gardé tant que le joueur ne bouge pas de ~30 m
const CAVE_WALK = new Map();
function caveWalk(cont, me, E) {
  const t = MAPV.world.conts[cont];
  if (!t) return null;
  const from = [(me[0] - t.ox) / t.k, (me[1] - t.oy) / t.k], to = [(E[0] - t.ox) / t.k, (E[1] - t.oy) / t.k];
  const vers = `${cont}:${to[0].toFixed(3)},${to[1].toFixed(3)}`, key = `${vers}:${Math.round(from[0] * 18)},${Math.round(from[1] * 18)}`;
  if (CAVE_WALK.get(key)) return CAVE_WALK.get(key);
  // en attendant le calcul : le trajet d'avant vers la même entrée, repris au point le plus proche du joueur
  const avant = CAVE_WALK.dernier?.vers === vers ? CAVE_WALK.get(CAVE_WALK.dernier.key) : null;
  const suite = () => { if (!avant?.length) return null; let k = 0, dm = Infinity; avant.forEach((p, i) => { const d = (p[0] - me[0]) ** 2 + (p[1] - me[1]) ** 2; if (d < dm) { dm = d; k = i; } }); return avant.slice(k); };
  if (CAVE_WALK.has(key)) return suite();
  if (CAVE_WALK.size > 30) { const g = CAVE_WALK.dernier && [CAVE_WALK.dernier.key, CAVE_WALK.get(CAVE_WALK.dernier.key)]; CAVE_WALK.clear(); if (g) CAVE_WALK.set(...g); }
  CAVE_WALK.set(key, null);
  const camp = state.raw?.faction ? state.raw.faction === "Horde" : null; // les villes de l'autre camp sont évitées, comme en jeu
  call("walkPath", { cont, from, to, horde: camp }).then((r) => { CAVE_WALK.dernier = { vers, key }; CAVE_WALK.set(key, r?.points?.length ? r.points.map(([bx, by]) => [t.ox + t.k * bx, t.oy + t.k * by]) : []); qgDraw(); qgFrame(true); }).catch(() => CAVE_WALK.set(key, []));
  return suite();
}
// points du chemin affiché (et cadré) : surface, puis l'intérieur de la grotte si la cible y est et que sa carte est ouverte
function guidePathPts(d) {
  const cont = d.route?.cont ?? d.target.cont;
  const T = blockToWorld(d.target.cont, d.target.bx, d.target.by);
  let pts = (d.route?.points || []).map(([bx, by]) => blockToWorld(cont, bx, by)).filter(Boolean);
  if (pts.length && LIVEDOT.me) pts[0] = [LIVEDOT.me.x, LIVEDOT.me.y];
  const c = MAPV.cave && (MAPV.caves || []).find((x) => x.id === MAPV.cave.id);
  const inRect = (p) => c && p && p[0] >= c.g[0] && p[0] <= c.g[2] && p[1] >= c.g[1] && p[1] <= c.g[3];
  if (!c || !T || !inRect(T)) return { pts, T, cave: false };
  const me = pts[0] || (LIVEDOT.me ? [LIVEDOT.me.x, LIVEDOT.me.y] : null);
  if (!me) return { pts, T, cave: false };
  const inside = inRect(me) && !!LIVE.pages?.[1]?.indoors && Date.now() - (LIVE.pages[1].at || 0) < 15000;
  const cp = cavePath(c, me, T, inside);
  // longueur réelle du chemin affiché (1 bloc = 533,33 yards = 487,7 m)
  const len = (arr) => { const k = MAPV.world.conts[c.cont]?.k || 1; let m = 0; for (let i = 1; i < arr.length; i++) m += Math.hypot(arr[i][0] - arr[i - 1][0], arr[i][1] - arr[i - 1][1]); return Math.round((m / k) * 487.7); };
  if (cp?.length && inside) { const p = [me, ...cp, T]; return { pts: p, T, cave: true, meters: len(p) }; }
  if (cp?.length) {
    const walk = caveWalk(c.cont, me, cp[0]); // dehors : la surface jusqu'à l'entrée, puis les couloirs
    if (walk?.length) { const p = [me, ...walk.slice(1), ...cp, T]; return { pts: p, T, cave: true, entry: cp[0], meters: len(p) }; }
  }
  // en attendant (carte de la grotte ou trajet en calcul) : trait plein jusqu'au bord, pointillés vers la cible
  const k = pts.findIndex((p) => inRect(p));
  return { pts: k > 0 ? pts.slice(0, k + 1) : inRect(me) ? [me] : pts, T, cave: true, dash: true };
}
function qgDraw() {
  const box = $("#map-live");
  if (!box) return;
  let svg = box.querySelector(".mg-svg"), tgt = box.querySelector(".mg-target");
  const d = GUIDE.on && GUIDE.data;
  if (!d || !d.target || !MAPV.world) { svg?.remove(); tgt?.remove(); return; }
  if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "mg-svg"); svg.setAttribute("width", "1"); svg.setAttribute("height", "1"); svg.innerHTML = '<g class="mg-mobs"></g><polygon class="mg-loop"/><polyline class="mg-way"/><polyline class="mg-in"/>'; box.prepend(svg); }
  if (!tgt) { tgt = document.createElement("span"); tgt.className = "mg-target"; tgt.title = "Prochaine étape du guide"; box.appendChild(tgt); }
  const gp = guidePathPts(d), T = gp.T;
  if (!T) return;
  tgt.style.setProperty("--x", nearX(T[0]) + "px"); tgt.style.setProperty("--y", T[1] + "px");
  const pts = gp.pts; // surface (+ intérieur de la grotte si sa carte est ouverte), départ = la position du joueur
  const str = (arr) => arr.map(([x, y]) => `${nearX(x).toFixed(5)},${y.toFixed(5)}`).join(" ");
  const k = 1 / MAPV.s, way = svg.querySelector(".mg-way"), inn = svg.querySelector(".mg-in");
  way.setAttribute("points", str(pts)); way.style.strokeWidth = 5 * k;
  const last = pts[pts.length - 1];
  inn.setAttribute("points", last && gp.dash ? str([last, T]) : "");
  GUIDE.caveEntry = !!gp.entry; inn.style.strokeWidth = 4 * k; inn.style.strokeDasharray = `${1 * k} ${9 * k}`;
  // trajet complet (vols, bateaux, monture par les chemins) au-delà de la première marche : jaune = monture, pointillés bleus = vol
  let trip = svg.querySelector(".mg-trip");
  if (!trip) { trip = document.createElementNS("http://www.w3.org/2000/svg", "g"); trip.setAttribute("class", "mg-trip"); svg.insertBefore(trip, svg.firstChild); }
  const legs = d.travel?.legs || [];
  trip.innerHTML = legs.map((l, i) => {
    if ((i === 0 && l.mode === "sol" && pts.length > 1) || l.mode === "foyer" || l.mode === "téléportation") return ""; // 1re marche : déjà tracée ; pierre, sort : pas de trait
    const w = (l.pts?.length > 1 ? l.pts : [l.a, l.b]).map(([bx, by]) => blockToWorld(l.cont, bx, by)).filter(Boolean);
    if (w.length < 2) return "";
    const ground = l.mode === "sol";
    return `<polyline points="${str(w)}" fill="none" stroke="${ground ? "#fbbf24" : "#7dd3fc"}" stroke-width="${(ground ? 4 : 3) * k}" stroke-linecap="round" stroke-linejoin="round"${ground ? "" : ` stroke-dasharray="${8 * k} ${6 * k}"`} opacity="0.9"><title>${esc((d.travel.steps[i] || "").replace(/ \(.*$/, ""))}</title></polyline>`;
  }).join("");
  // boucle de récolte (guides de métier) : la zone à parcourir en rond
  const lp = svg.querySelector(".mg-loop"), lpts = (d.loop?.pts || []).map(([bx, by]) => blockToWorld(d.loop.cont, bx, by)).filter(Boolean);
  lp.setAttribute("points", lpts.length > 2 ? str(lpts) : ""); lp.style.strokeWidth = 3 * k; lp.style.strokeDasharray = `${6 * k} ${5 * k}`;
  // zones de chasse : un disque par point d'apparition (≈ 35 m), une couleur par mob ; refait seulement quand elles changent
  const mg = svg.querySelector(".mg-mobs"), mz = d.mobZones || [];
  const mkey = `${MAPV.world?.period}|${Math.round(MAPV.cx / (MAPV.world?.period || 1))}|` + mz.map((z) => `${z.npc}:${z.pts.length}`).join(",");
  if (mg && mg.dataset.key !== mkey) {
    mg.dataset.key = mkey;
    mg.innerHTML = mz.map((z, i) => {
      const t = MAPV.world?.conts[z.cont];
      if (!t) return "";
      const r = (t.k * 35) / 533.333, c = MOB_COLORS[i % MOB_COLORS.length];
      return `<g fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-opacity="0.55"><title>${esc(z.name)}</title>${z.pts.map(([bx, by]) => { const w = blockToWorld(z.cont, bx, by); return w ? `<circle cx="${nearX(w[0]).toFixed(4)}" cy="${w[1].toFixed(4)}" r="${r.toFixed(4)}"/>` : ""; }).join("")}</g>`;
    }).join("");
  }
  if (mg) mg.querySelectorAll("g").forEach((g) => { g.style.strokeWidth = 1.5 * k; });
}
const MOB_COLORS = ["#f87171", "#fbbf24", "#a78bfa", "#38bdf8", "#f472b6", "#34d399"];
// légende des zones de chasse (sous l'étape) : pastille de la couleur de la zone sur la carte
const qgMobLegend = (d) => (d.mobZones?.length ? `<div class="mg-mobleg">Zones de chasse sur la carte : ${d.mobZones.map((z, i) => `<span><i style="background:${MOB_COLORS[i % MOB_COLORS.length]}"></i>${esc(z.name)}</span>`).join("")}</div>` : "");
// bouton « Guide » de la carte : reprend le guide en cours du perso, sinon ouvre l'onglet Guide pour en choisir un
async function qgToggle(on) {
  if (!on) { GUIDE.on = false; qgRecenterBtn(); qgRender(); if (state.view === "guide") guidePage("home"); return; }
  const k0 = state.key, st = await call("guideState", { key: k0 }).catch(() => null);
  if (k0 !== state.key) return;
  if (!st || st.none) { show("guide"); return; }
  GUIDE.on = true;
  if (!MAPV.follow) setMapFollow(true);
  qgRefresh(true);
}
$("#map-guide-btn").addEventListener("click", () => qgToggle(!GUIDE.on));
setInterval(() => { if (GUIDE.on && !WIN.min && (state.view === "guide" || carteVisible())) qgRefresh(); }, 4000);

// ================================================================= onglet Guide
// gros boutons -> choix (PEX : « où j'en suis » ; métiers : bulles des métiers du perso) -> guide pas à pas
const GD_CATS = [
  { k: "pex", title: "Monter en niveau", ic: "ability_hunter_pathfinding", sub: "Guide le plus rapide pour le niveau actuel" },
  { k: "metier", title: "Métiers", ic: "trade_blacksmithing", sub: "Artisanat (achats, HV) et récolte (routes de nœuds)" },
  { k: "aoe", title: "Farm AoE", ic: "spell_fire_selfdestruct", sub: "Montée en AoE (mage) et spots de farm" },
  { k: "classe", title: "Quêtes de classe", ic: "inv_sword_27", sub: "Sorts, familiers, armes et objets de classe" },
  { k: "reputation", title: "Réputations", ic: "inv_shirt_guildtabard_01", sub: "Factions : objectifs, lieux, quantités" },
  { k: "donjon", title: "Quêtes de donjon", ic: "inv_misc_key_03", sub: "Quêtes à prendre avant chaque donjon" },
  { k: "collection", title: "Montures & collection", ic: "ability_mount_ridinghorse", sub: "Montures, objets rares, jouets" },
  { k: "exploration", title: "Exploration", ic: "inv_misc_spyglass_02", sub: "Découvrir toutes les zones" },
  { k: "evenement", title: "Événements", ic: "inv_holiday_christmas_present_01", sub: "Fêtes saisonnières" },
  { k: "divers", title: "Divers", ic: "inv_misc_questionmark", sub: "Petits objectifs utiles" },
];
// métiers : nom français -> guides Polestar (forever/professions/<nom>, et les combinaisons)
const GD_PROFS = [["Minage", "mining"], ["Herboristerie", "herbalism"], ["Dépeçage", "skinning"], ["Alchimie", "alchemy"], ["Forge", "blacksmithing"], ["Enchantement", "enchanting"],
  ["Ingénierie", "engineering"], ["Travail du cuir", "leatherworking"], ["Couture", "tailoring"], ["Cuisine", "cooking"], ["Secourisme", "first-aid"], ["Pêche", "fishing"], ["Crochetage", "lockpicking"]];
function renderGuideTab() {
  if (GUIDE.on && GUIDE.page !== "pick") guidePage("run");
  else guidePage(GUIDE.page === "pick" ? "pick" : "home", GUIDE.pick);
}
function guidePage(page, arg) {
  GUIDE.page = page;
  $("#gd-home").hidden = page !== "home"; $("#gd-pick").hidden = page !== "pick"; $("#gd-run").hidden = page !== "run";
  $("#gd-back-home").hidden = page === "home"; $("#gd-stop").hidden = page !== "run"; $("#gd-full").hidden = page !== "run";
  if (page === "home") renderGuideHome();
  if (page === "pick") { GUIDE.pick = arg; renderGuidePick(arg); }
  if (page === "run") { GUIDE.setKey = null; mapMount("guide"); renderMessages("guide"); qgRender(); qgRefresh(true); if (!MAPV.follow) setMapFollow(true); }
}
$("#gd-back-home").addEventListener("click", () => guidePage("home"));
$("#gd-full").addEventListener("click", () => { GUIDE.fullFrom = "guide"; show("map"); setMapFull(true); });
$("#gd-stop").addEventListener("click", () => qgToggle(false));
// aucun personnage enregistré : même message partout
const noChar = () => `<div class="empty-note">Aucun personnage enregistré.<br>Se connecter en jeu avec l'addon BigiTools, puis /reload.</div>`;
async function renderGuideHome() {
  const box = $("#gd-home"), r = state.raw;
  box.innerHTML = `<div class="gd-cards">${GD_CATS.map((c) => `<button class="gd-card" data-c="${c.k}"><img src="wowicon://large/${c.ic}" alt=""><b>${esc(c.title)}</b><span>${esc(c.sub)}</span><em id="gd-c-${c.k}"></em></button>`).join("")}</div>
    <div class="frame gd-resume" id="gd-encours" hidden></div>`;
  $$(".gd-card", box).forEach((b) => b.addEventListener("click", () => guidePage("pick", b.dataset.c)));
  if (!state.key) return;
  // guide commencé par ce personnage, même arrêté : le moteur a gardé sa progression
  const k0 = state.key;
  call("guideState", { key: k0 }).then((d) => {
    const e = $("#gd-encours");
    if (!e || state.key !== k0 || !d || d.none || d.finished || d.error) return;
    e.innerHTML = `<span>En cours : <b>${esc(d.guide)}</b></span><button class="btn small" id="gd-resume">Reprendre</button>`; e.hidden = false;
    $("#gd-resume").addEventListener("click", () => { GUIDE.on = true; guidePage("run"); });
  }).catch(() => {});
  // sous-titres en direct : guide conseillé, métiers du perso, nombre de guides par catégorie
  call("guideSuggest", { key: state.key }).then((s) => { const e = $("#gd-c-pex"); if (e && s.best) e.textContent = `Conseillé : ${s.best.title} (niv. ${s.best.minLevel}-${s.best.maxLevel})`; }).catch(() => {});
  const profs = Object.keys(r?.professions || {});
  const e2 = $("#gd-c-metier"); if (e2 && profs.length) e2.textContent = profs.map((p) => `${p} ${r.professions[p].rank ?? ""}`.trim()).join(" · ");
  call("guideList", { key: state.key }).then((list) => { for (const c of GD_CATS) { if (c.k === "pex" || c.k === "metier") continue; const n = list.filter((g) => g.category === c.k).length; const e = $(`#gd-c-${c.k}`); if (e) e.textContent = n ? `${n} guide${n > 1 ? "s" : ""} disponible${n > 1 ? "s" : ""}` : "Aucun guide"; } }).catch(() => {});
}
const gdPace = (g) => (g.stats?.xph ? ` · ≈ ${Math.round(g.stats.xph / 100) * 100} XP/h${g.stats.heures ? `, ~${String(g.stats.heures).replace(".", ",")} h` : ""}${g.lph ? ` (${String(g.lph).replace(".", ",")} niv./h)` : ""}` : "");
const gdRow = (g, extra = "") => `<div class="gd-row"><div class="grow"><b>${esc(g.title)}</b> <span class="muted small">${g.minLevel != null ? `niv. ${g.minLevel}${g.maxLevel && g.maxLevel !== g.minLevel ? `-${g.maxLevel}` : ""}` : ""} · ${g.src === "polestar" ? "Polestar" : g.src === "bigitools" ? "BigiTools" : "RestedXP"}${g.withDungeons ? " · avec donjons" : ""}${gdPace(g)}</span>${extra}</div><button class="btn small" data-start="${esc(g.id)}">Lancer</button></div>`;
// ---- pages de choix (Monter en niveau, Métiers, autres catégories)
const RACE_DE = { Orc: "des orcs", Troll: "des trolls", Tauren: "des taurens", Undead: "des morts-vivants", Scourge: "des morts-vivants", Human: "des humains", Dwarf: "des nains",
  Gnome: "des gnomes", NightElf: "des elfes de la nuit", Skyborne: "des Skyborne" };
const raceDe = (r) => (r ? String(r).split("/").map((x) => RACE_DE[x] || x).join(" et ") : "");
const gdSrc = (g) => (g.withDungeons ? ["Avec donjons", "dj", "RestedXP, en passant par les donjons de la tranche"] : g.src === "polestar" ? ["Polestar", "ps", "Plus de quêtes, plus d'explications"]
  : g.src === "rxp" ? ["RestedXP", "rx", "Parcours le plus rapide en solo"] : ["BigiTools", "bt", ""]);
const gdLvl = (g) => (g.minLevel != null ? (g.maxLevel && g.maxLevel !== g.minLevel ? `${g.minLevel}-${g.maxLevel}` : `${g.minLevel}`) : "");
const gdHrs = (g) => (g.stats?.heures ? `~${String(g.stats.heures).replace(".", ",")} h` : "");
const gdLph = (g) => (g.lph ? `${String(g.lph).replace(".", ",")} niv./h` : "");
// une version d'un guide (RestedXP, Polestar, avec donjons) dans la carte de sa zone
function gdVariant(g, bestId) {
  const [s, k, tip] = gdSrc(g), best = g.id === bestId;
  const meta = [gdHrs(g), gdLph(g), g.done ? `${g.done}/${g.total} faites` : ""].filter(Boolean).join(" · ");
  return `<div class="gv${best ? " best" : ""}" title="${esc(g.total ? `${g.done}/${g.total} quêtes de ce guide déjà rendues` : "")}"><span class="gv-src ${k}" title="${esc(tip)}">${s}</span><span class="gv-lvl">niv. ${gdLvl(g)}</span>
    <span class="gv-meta">${esc(meta)}</span>${best ? `<span class="gv-star" title="Conseillé">★</span>` : ""}<button class="btn small" data-start="${esc(g.id)}">Lancer</button></div>`;
}
// une carte par zone, ses versions dedans (de la plus conseillée à la moins)
function gdZoneCards(items, bestId) {
  const by = new Map();
  for (const g of items) { if (!by.has(g.title)) by.set(g.title, []); by.get(g.title).push(g); }
  return [...by].map(([t, vs0]) => {
    // même source dans la même zone : la version de la race du joueur seulement (Durotar : orc, pas troll)
    const vs = vs0.filter((v) => v.native !== false || !vs0.some((w) => w.native && w.src === v.src && !!w.withDungeons === !!v.withDungeons));
    vs.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const g0 = vs.find((v) => v.native === false) && !vs.some((v) => v.native) ? vs[0] : null; // zone de départ d'une autre race
    const tag = g0 ? `Départ ${raceDe(g0.raceFor)}` : vs.some((v) => v.native && v.minLevel <= 1) ? "Zone de départ" : "";
    return `<div class="gz${vs.some((v) => v.id === bestId) ? " has-best" : ""}" data-q="${esc(`${t} ${vs.map(gdLvl).join(" ")} ${vs.map((v) => gdSrc(v)[0]).join(" ")}`.toLowerCase())}">
      <div class="gz-head"><b>${esc(t)}</b>${tag ? `<span class="gz-tag${g0 ? " far" : ""}">${esc(tag)}</span>` : ""}</div>${vs.map((v) => gdVariant(v, bestId)).join("")}</div>`;
  }).join("");
}
function gdHero(b, s) {
  const [src, k] = gdSrc(b), pct = b.total ? Math.round((b.done / b.total) * 100) : 0;
  const why = [b.native && b.minLevel <= 1 ? "Zone de départ de la race." : "", b.src === "rxp" && !b.withDungeons ? "Parcours le plus rapide en solo." : b.src === "polestar" ? "Plus de quêtes et d'explications." : "",
    b.onLog ? `${pl(b.onLog, "quête")} du guide déjà en cours.` : "", b.done && b.total ? "Reprise à la progression actuelle." : ""].filter(Boolean).join(" ");
  return `<div class="gd-hero"><div class="gh-kicker">Conseillé · niveau ${s.level}${why ? ` ${qtip(why)}` : ""}</div>
    <div class="gh-main"><div class="grow"><div class="gh-title">${esc(b.title)}</div>
      <div class="gh-chips"><span class="gh-chip">niv. ${gdLvl(b)}</span><span class="gv-src ${k}">${src}</span>${gdHrs(b) ? `<span class="gh-chip">${gdHrs(b)}</span>` : ""}${gdLph(b) ? `<span class="gh-chip">${gdLph(b)}</span>` : ""}</div>
      ${b.total ? `<div class="gh-prog"><i style="width:${pct}%"></i></div><div class="gh-progt">${b.done}/${b.total} quêtes déjà rendues${b.onLog ? ` · ${b.onLog} dans le journal` : ""}</div>` : ""}</div>
      <button class="btn gh-go" data-start="${esc(b.id)}">Lancer ce guide</button></div></div>`;
}
// recherche : filtre les cartes de zone (nom, niveaux, source) ; pendant une recherche, tout est fouillé
function gdSearch(box, input) {
  const run = () => {
    const q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    const all = $("#gd-all", box), more = $("#gd-more", box), hero = $(".gd-hero", box);
    if (hero) hero.hidden = !!q; // pendant une recherche : les résultats d'abord
    if (q && all) { all.hidden = false; if (more) more.hidden = true; }
    if (!q && all && !all.dataset.open) { all.hidden = true; if (more) more.hidden = false; }
    let n = 0;
    $$(".gz", box).forEach((z) => { const ok = words.every((w) => z.dataset.q.includes(w) || (/^\d+$/.test(w) && z.dataset.q.split(" ").some((t) => { const m = /^(\d+)-(\d+)$/.exec(t); return m && +w >= +m[1] && +w <= +m[2]; }))); z.hidden = !ok; if (ok) n++; });
    $$(".gd-sec", box).forEach((sec) => { sec.hidden = !$$(".gz", sec).some((z) => !z.hidden); });
    const none = $("#gd-none", box); if (none) none.hidden = n > 0;
  };
  input.addEventListener("input", run);
}
const GD_PROF_IC = { mining: "trade_mining", herbalism: "spell_nature_naturetouchgrow", skinning: "inv_misc_pelt_wolf_01", alchemy: "trade_alchemy", blacksmithing: "trade_blacksmithing",
  enchanting: "trade_engraving", engineering: "trade_engineering", leatherworking: "inv_misc_armorkit_17", tailoring: "trade_tailoring", cooking: "inv_misc_food_15",
  "first-aid": "spell_holy_sealofsacrifice", fishing: "trade_fishing", lockpicking: "inv_misc_key_03" };
async function renderGuidePick(cat) {
  const box = $("#gd-pick");
  const c = GD_CATS.find((x) => x.k === cat);
  const head = (extra = "") => `<div class="gd-top"><h3 class="gd-h"><img src="wowicon://large/${c?.ic}" alt="">${esc(c?.title || "")}</h3>${extra}</div>`;
  // même page relue après un /reload : la recherche, la liste dépliée et la position restent
  const meme = box.dataset.vu === `${state.key}|${cat}`, avant = meme ? { q: $("#gd-q", box)?.value || "", tout: $("#gd-all", box)?.hidden === false, haut: box.scrollTop } : null;
  const rend = () => {
    box.dataset.vu = `${state.key}|${cat}`;
    if (!avant) return;
    if (avant.tout && $("#gd-more", box) && !$("#gd-more", box).hidden) $("#gd-more", box).click();
    const champ = $("#gd-q", box);
    if (avant.q && champ) { champ.value = avant.q; champ.dispatchEvent(new Event("input")); }
    box.scrollTop = avant.haut;
  };
  if (!meme) box.innerHTML = `${head()}<div class="muted">Chargement…</div>`;
  if (!state.key) { box.innerHTML = `${head()}${noChar()}`; return; }
  let html = "";
  if (cat === "pex") {
    const s = await call("guideSuggest", { key: state.key, loose: true });
    const all = (s.all || []).filter((g) => g.id !== s.best?.id || true);
    const mine = all.filter((g) => g.forLevel), rest = all.filter((g) => !g.forLevel);
    html = head(`<div class="gd-search"><input id="gd-q" type="search" placeholder="Zone, niveau ou source…" autocomplete="off"></div>`);
    if (s.best) html += gdHero(s.best, s);
    html += `<div class="gd-sec"><div class="gd-sec-h">Niveau actuel <span>${new Set(mine.map((g) => g.title)).size} zones</span></div><div class="gz-grid">${gdZoneCards(mine, s.best?.id)}</div></div>`;
    html += `<button class="btn gd-more" id="gd-more">Voir les autres guides (${new Set(rest.map((g) => g.title)).size} zones) ▾</button><div id="gd-all" hidden>`;
    const tranche = (g) => Math.min(50, Math.floor((g.minLevel || 1) / 10) * 10);
    for (const t of [0, 10, 20, 30, 40, 50]) {
      const arr = rest.filter((g) => tranche(g) === t).sort((a, b) => (a.minLevel ?? 0) - (b.minLevel ?? 0));
      if (arr.length) html += `<div class="gd-sec"><div class="gd-sec-h">Niveaux ${t || 1} à ${t + 10}</div><div class="gz-grid">${gdZoneCards(arr, null)}</div></div>`;
    }
    html += `</div><div id="gd-none" class="muted" hidden>Aucun guide ne correspond.</div>`;
    box.innerHTML = html;
    $("#gd-more", box).addEventListener("click", () => { const a = $("#gd-all", box); a.hidden = false; a.dataset.open = "1"; $("#gd-more", box).hidden = true; });
    gdSearch(box, $("#gd-q", box));
    gdBindStart(box); hydrateIcons(box);
    rend();
    return;
  }
  if (cat === "metier") {
    const list = await call("guideList", { key: state.key, category: "metier" });
    const skills = state.raw?.skills || [], profs = state.raw?.professions || {};
    const rankOf = (fr) => { const sk = skills.find((x) => x.name === fr); const p = profs[fr]; return sk ? { rank: sk.rank, max: sk.max } : p ? { rank: p.rank ?? null, max: p.max ?? null } : null; };
    const known = GD_PROFS.filter(([fr]) => rankOf(fr));
    const hasProf = (g, en) => { const x = g.id.replace(/^ps-professions-/, ""); return x === en || x.startsWith(`${en}-`) || x.endsWith(`-${en}`) || x.includes(`-${en}-`); }; // « skinning-leatherworking » : les deux
    const guidesOf = (en) => list.filter((g) => hasProf(g, en)).sort((a, b) => (a.id === `ps-professions-${en}` ? -1 : b.id === `ps-professions-${en}` ? 1 : 0));
    const knownEn = new Set(known.map(([, en]) => en));
    const tile = (fr, en) => { const r = rankOf(fr); return `<button class="gp-tile${r ? " mine" : ""}" data-p="${en}"><img src="wowicon://large/${GD_PROF_IC[en] || "inv_misc_questionmark"}" alt=""><b>${esc(fr)}</b><span>${r ? `${r.rank}${r.max ? ` / ${r.max}` : ""}` : "pas appris"}</span></button>`; };
    const guideLine = (g, en) => { const duo = g.id !== `ps-professions-${en}` && g.id.replace(`ps-professions-`, "").split("-").filter((x) => x !== en && x !== "aid" && x !== "first").every((x) => knownEn.has(x));
      return `<div class="gv${duo ? " best" : ""}"><span class="gv-src ps">${g.id === `ps-professions-${en}` ? "Seul" : "Duo"}</span><span class="gv-name">${esc(g.title.replace(/ 1-300$/, ""))}</span><span class="gv-meta">${esc([gdHrs(g), g.stats?.km ? `${String(g.stats.km).replace(".", ",")} km` : ""].filter(Boolean).join(" · "))}</span>${duo ? `<span class="gv-star" title="Les deux métiers du personnage">★</span>` : ""}<button class="btn small" data-start="${esc(g.id)}">Lancer</button></div>`; };
    html = head();
    if (known.length) {
      html += `<div class="gd-sec"><div class="gd-sec-h">Métiers du personnage ${qtip("Le guide reprend au rang actuel.")}</div><div class="gp-mine">${known.map(([fr, en]) => { const r = rankOf(fr), pct = r?.max ? Math.round((r.rank / r.max) * 100) : 0;
        return `<div class="gp-card"><div class="gp-head"><img src="wowicon://large/${GD_PROF_IC[en]}" alt=""><div class="grow"><b>${esc(fr)}</b><div class="gp-bar"><i style="width:${pct}%"></i></div><span class="muted small">${r.rank}${r.max ? ` / ${r.max}` : ""}${r.max && r.rank >= r.max && r.max < 300 ? " · plafond atteint : rang suivant chez le maître" : ""}</span></div></div>
          ${guidesOf(en).map((g) => guideLine(g, en)).join("") || `<div class="muted small">Aucun guide pour ce métier.</div>`}</div>`; }).join("")}</div></div>
        <button class="btn gd-more" id="gd-more">Voir tous les métiers ▾</button>`;
    }
    html += `<div id="gd-all"${known.length ? " hidden" : ""}><div class="gd-sec">${known.length ? `<div class="gd-sec-h">Tous les métiers</div>` : `<div class="gd-sec-h">Aucun métier appris ${qtip("Combinaison conseillée : un métier de récolte (minage, herboristerie, dépeçage) et un métier d'artisanat qui l'utilise.")}</div>`}
      <div class="gp-tiles">${GD_PROFS.map(([fr, en]) => tile(fr, en)).join("")}</div><div id="gd-prof-list"></div></div></div>`;
    box.innerHTML = html;
    $("#gd-more", box)?.addEventListener("click", () => { $("#gd-all", box).hidden = false; $("#gd-more", box).hidden = true; });
    $$(".gp-tile", box).forEach((b) => b.addEventListener("click", () => {
      $$(".gp-tile", box).forEach((x) => x.classList.toggle("on", x === b));
      const gl = guidesOf(b.dataset.p);
      $("#gd-prof-list", box).innerHTML = gl.length ? `<div class="gp-card wide">${gl.map((g) => guideLine(g, b.dataset.p)).join("")}</div>` : `<div class="muted">Aucun guide pour ce métier.</div>`;
      gdBindStart($("#gd-prof-list", box));
    }));
    gdBindStart(box); hydrateIcons(box);
    rend();
    return;
  }
  // autres catégories (classe, réputations, donjons, montures…) : recherche + liste par dossier
  const list = await call("guideList", { key: state.key, category: cat });
  html = head(list.length > 6 ? `<div class="gd-search"><input id="gd-q" type="search" placeholder="Rechercher…" autocomplete="off"></div>` : "");
  const folders = [...new Set(list.map((g) => g.folder || ""))];
  html += list.length ? folders.map((f) => `<div class="gd-sec">${f ? `<div class="gd-sec-h">${esc(f)}</div>` : ""}<div class="gz-grid">${list.filter((g) => (g.folder || "") === f)
      .map((g) => `<div class="gz" data-q="${esc(`${g.title} ${gdLvl(g)} ${f}`.toLowerCase())}"><div class="gz-head"><b>${esc(g.title)}</b></div>${gdVariant(g, null)}</div>`).join("")}</div></div>`).join("")
      + `<div id="gd-none" class="muted" hidden>Aucun guide ne correspond.</div>`
    : cat === "aoe" ? `<div class="muted">Classe non concernée ${qtip("Guides de farm AoE réservés au mage et au paladin.")}</div>`
    : `<div class="muted">Aucun guide dans cette catégorie.</div>`;
  if (cat === "aoe") html += `<div class="frame gd-best small">Spots de farm toutes classes : disponibles via le Conseiller.</div>`;
  box.innerHTML = html;
  if ($("#gd-q", box)) gdSearch(box, $("#gd-q", box));
  gdBindStart(box);
  hydrateIcons(box);
  rend();
}
function gdBindStart(box) {
  $$("[data-start]", box).forEach((b) => b.addEventListener("click", async () => {
    // guide d'artisanat : d'abord le plan (objectif, coût, achats), validé par le joueur
    if (/^ps-professions-/.test(b.dataset.start)) { const ok = await profPlanOpen(b.dataset.start); if (ok !== "plain") return; }
    await guideFait("guideStart", { guide: b.dataset.start });
    // le guide part aussi dans l'addon : flèche et consignes en jeu
    call("guidePlan", { key: state.key }).then((r) => toast(r?.ok ? "Guide envoyé au jeu. Faire <b>/reload</b> si le personnage est connecté."
      : r?.erreur === "addon à mettre à jour" ? "Flèche en jeu : addon BigiTools à mettre à jour (Réglages &gt; Installation)." : "Guide choisi. Flèche en jeu indisponible : addon BigiTools absent du jeu.")).catch(() => {});
    GUIDE.on = true; GUIDE.data = null;
    guidePage("run");
  }));
}
// assistant du guide (canal « guide »)
$("#gd-prompt").addEventListener("input", autoGrow);
$("#gd-prompt").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendPrompt($("#gd-prompt").value, "guide", { saisie: true }); } });
$("#gd-send").addEventListener("click", () => sendPrompt($("#gd-prompt").value, "guide", { saisie: true }));
$("#gd-ia-stop").addEventListener("click", stopChat);
$("#gd-ia-new").addEventListener("click", () => { if (streaming?.ch === "guide") return toast("Réponse en cours."); if (conv.guides) delete conv.guides[guideConvKey()]; saveConv(); renderMessages("guide"); });
// ---- points vivants (le joueur, le groupe) : les positions arrivent par à-coups (5 par seconde pour le joueur, 1 ou 2 pour le groupe) ;
// chaque point glisse vers sa dernière position, 60 fois par seconde, au rythme où elles arrivent. La carte suit en douceur.
const LIVEDOT = { me: null, grp: new Map(), raf: 0, last: 0 };
// Le joueur : l'addon numérote ses images et les envoie à cadence régulière, mais l'app les lit à son propre rythme. Elles sont donc
// rejouées d'après leur numéro, avec un peu plus d'une image de retard : vitesse constante, sans à-coups.
window.__LIVEDOT = LIVEDOT; // diagnostic (tests)
const TRACK_LATE = 1.4; // en images de l'addon
function trackPush(d, seq, mod) {
  const now = performance.now(), q = (d.q ||= []), last = q.at(-1);
  const p = { x: d.tx, y: d.ty, rot: d.trot };
  if (!last || d.jump || now - d.qAt > 2000) { q.length = 0; q.push({ n: 0, ...p }); d.u = 0; d.seq = seq; d.qAt = now; d.P ||= 210; d.jump = false; return; }
  const k = (seq - d.seq + mod) % mod;
  if (!k) return; // même image, déjà lue
  d.P += (Math.min(600, Math.max(100, (now - d.qAt) / k)) - d.P) * 0.08;
  d.seq = seq; d.qAt = now;
  q.push({ n: last.n + k, ...p });
  if (d.still) { d.u = Math.max(d.u, last.n + k - TRACK_LATE); d.still = false; }
  while (q.length > 2 && q[1].n <= d.u) q.shift();
}
const turn = (a) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI; // plus court chemin
function trackStep(d, dt) { // avance dans les images reçues ; renvoie false une fois arrivé et immobile
  const q = d.q, end = q.at(-1), late = end.n - TRACK_LATE - d.u;
  if (late > 4) d.u = end.n - TRACK_LATE; // liaison coupée un moment : pas de course pour rattraper
  // la cadence s'ajuste de 25 % au plus : le retard se résorbe sans se voir
  d.u = Math.min(end.n, d.u + ((dt * 1000) / d.P) * (1 + Math.max(-0.25, Math.min(0.25, late * 0.12))));
  let i = 0;
  while (i < q.length - 2 && q[i + 1].n <= d.u) i++;
  const a = q[i], b = q[i + 1] || a, k = b === a ? 1 : Math.min(1, Math.max(0, (d.u - a.n) / (b.n - a.n)));
  d.x = a.x + (b.x - a.x) * k; d.y = a.y + (b.y - a.y) * k;
  d.rot = b.rot == null ? null : a.rot == null ? b.rot : a.rot + turn(b.rot - a.rot) * k;
  d.still = q.every((p) => p.n < d.u - 1 || (p.x === end.x && p.y === end.y && p.rot === end.rot));
  return !d.still;
}
function liveTargets(st) {
  if (!MAPV.zones) return;
  const now = performance.now();
  const upd = (cur, wx, wy, rot, extra) => {
    if (!cur) return { x: wx, y: wy, rot, tx: wx, ty: wy, trot: rot, at: now, dt: 200, ...extra };
    if (cur.tx !== wx || cur.ty !== wy) { cur.dt = Math.min(1500, Math.max(60, now - cur.at)); cur.at = now; }
    if (Math.hypot(wx - cur.x, wy - cur.y) > 0.25) { cur.x = wx; cur.y = wy; cur.jump = true; } // saut (pierre de foyer, autre zone) : pas de glissade
    Object.assign(cur, { tx: wx, ty: wy, trot: rot }, extra);
    return cur;
  };
  const lv = livePos();
  const pos = lv ? { mapID: lv.mapID, x: lv.x, y: lv.y } : state.raw?.position;
  const z = zoneById(pos?.mapID);
  if (z?.g && pos?.x != null) { const [ax, ay] = zonePt(z, pos.x, pos.y); LIVEDOT.me = upd(LIVEDOT.me, ax, ay, lv?.facing ?? null, { live: !!lv }); if (!lv) LIVEDOT.me.q = null; else if (st?.version >= 4) trackPush(LIVEDOT.me, st.seq, 256); }
  else LIVEDOT.me = null;
  const seen = new Set();
  for (const g of liveGroup()) {
    const gz = zoneById(g.map);
    if (!gz?.g || g.x == null) continue;
    const [gx, gy] = zonePt(gz, g.x, g.y), key = g.name || "place" + g.slot;
    seen.add(key);
    LIVEDOT.grp.set(key, upd(LIVEDOT.grp.get(key), gx, gy, null, { g }));
  }
  for (const k of [...LIVEDOT.grp.keys()]) if (!seen.has(k)) LIVEDOT.grp.delete(k);
  liveDotsStart();
}
function liveDotsStart() { if (!LIVEDOT.raf) { LIVEDOT.last = performance.now(); LIVEDOT.raf = requestAnimationFrame(liveDotsFrame); } }
function liveDotsFrame(now) {
  LIVEDOT.raf = 0;
  if (!carteVisible() || !MAPV.world) return;
  const dt = Math.min(0.1, Math.max(0, (now - LIVEDOT.last) / 1000));
  LIVEDOT.last = now;
  let moving = false;
  const step = (d) => {
    const tau = Math.min(0.5, Math.max(0.06, (d.dt / 1000) * 0.7)); // au rythme des positions reçues
    const k = 1 - Math.exp(-dt / tau), ex = d.tx - d.x, ey = d.ty - d.y;
    if (Math.abs(ex) + Math.abs(ey) > 1e-7) { d.x += ex * k; d.y += ey * k; moving = true; }
    if (d.trot != null) {
      if (d.rot == null) d.rot = d.trot;
      const a = ((((d.trot - d.rot + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI; // plus court chemin
      if (Math.abs(a) > 1e-3) { d.rot += a * (1 - Math.exp(-dt / 0.08)); moving = true; }
    }
  };
  if (LIVEDOT.me?.q) moving = trackStep(LIVEDOT.me, dt); else if (LIVEDOT.me) step(LIVEDOT.me);
  for (const d of LIVEDOT.grp.values()) step(d);
  // suivi : la carte glisse avec le joueur
  // (pas quand le guide cadre lui-même la carte : les deux se renverraient la vue en boucle, effet « vomito »)
  if (MAPV.follow && !MAPV.autoFrame && LIVEDOT.me && !MAPV.anim && !DMAP.key && !MAPV.drawnZone) {
    const nx = nearX(LIVEDOT.me.x);
    if (Math.abs(nx - MAPV.cx) + Math.abs(LIVEDOT.me.y - MAPV.cy) > 1e-7) { MAPV.cx = nx; MAPV.cy = LIVEDOT.me.y; drawMap(); }
  }
  liveDotsRender();
  if (moving) LIVEDOT.raf = WIN.focus ? requestAnimationFrame(liveDotsFrame) : setTimeout(() => liveDotsFrame(performance.now()), 30); // second écran, jeu au premier plan : 30 images par seconde
}
// éléments gardés d'une image à l'autre : seules leurs coordonnées changent (pas de réécriture de la carte)
function liveDotsRender() {
  const box = $("#map-live");
  if (!box || !MAPV.world) return;
  let me = box.querySelector(".mme");
  const m = LIVEDOT.me;
  if (m) {
    if (!me) { me = document.createElement("span"); box.appendChild(me); }
    const cls = "mme" + (m.live && m.rot != null ? " live" : "");
    if (me.className !== cls) { me.className = cls; me.title = m.live ? "Position en direct" : "Position au dernier /reload"; }
    me.style.setProperty("--x", nearX(m.x) + "px"); me.style.setProperty("--y", m.y + "px");
    if (m.rot != null) me.style.setProperty("--rot", -m.rot + "rad");
  } else me?.remove();
  const els = new Map([...box.querySelectorAll(".mgrp")].map((e) => [e.dataset.k, e]));
  for (const [k, d] of LIVEDOT.grp) {
    let e = els.get(k);
    els.delete(k);
    if (!e) { e = document.createElement("span"); e.dataset.k = k; e.appendChild(document.createElement("b")); box.appendChild(e); }
    const g = d.g, cls = "mgrp" + (g.dead ? " dead" : ""), tip = `${g.name || "Membre du groupe"} · niveau ${g.level}${g.hp != null ? ` · ${g.hp} % de vie` : ""}${g.dead ? " · mort" : ""}`;
    if (e.className !== cls) e.className = cls;
    if (e.title !== tip) { e.title = tip; e.firstChild.textContent = g.name || "?"; e.style.setProperty("--cc", classColor(g.classFile)); }
    e.style.setProperty("--x", nearX(d.x) + "px"); e.style.setProperty("--y", d.y + "px");
  }
  for (const e of els.values()) e.remove();
  if (GUIDE.on) qgDraw();
}
// Membres du groupe vus par le jeu (page 6, moins de 10 s), hors instance ; seulement si la liaison voit le perso affiché
function liveGroup() {
  const p = LIVE.pages?.[6];
  if (!p || Date.now() - p.at > 10000 || !livePos()) return [];
  const out = [];
  for (let k = 1; k <= Math.min(4, p.gN); k++) {
    const x = p[`g${k}x`], y = p[`g${k}y`];
    out.push({ slot: k - 1, map: p[`g${k}map`], x: x < 1023 ? x / 10 : null, y: y < 1023 ? y / 10 : null, classFile: LIVE_CLASS[p[`g${k}class`]] || null,
      level: p[`g${k}level`], hp: p[`g${k}hp`] <= 100 ? p[`g${k}hp`] : null, dead: !!p[`g${k}dead`], name: LIVE.groupNames?.[k - 1] || "" });
  }
  return out;
}
window.__liveGroup = liveGroup; // diagnostic (tests)
// Position en direct si elle est récente et que c'est bien le perso affiché : son empreinte (page 8), sinon même classe et niveau (addon ancien)
function livePos() { const s = liveState(); return s?.x == null ? null : s; }
// le même direct, coordonnées ou non : en donjon le jeu n'en donne pas, la vie, le combat et la quête restent connus
function liveState() {
  const s = LIVE.state;
  if (!s || Date.now() - LIVE.at > 10000) return null;
  if (LIVE.whoPage) return LIVE.sur && LIVE.sur === state.key ? s : null;
  if (Date.now() - LIVE.since < 10000) return null; // le personnage va peut-être être annoncé
  const r = state.raw;
  if (r && (s.classFile !== r.classFile || Math.abs(s.level - (r.level || 0)) > 1)) return null;
  return s;
}
// Personnage qui joue en ce moment : sa clé ; false : pas encore enregistré dans l'app ; null : pas encore annoncé ; undefined : jeu non lu
function quiJoue() {
  if (!LIVE.state || Date.now() - LIVE.at > 15000) return undefined;
  if (LIVE.whoPage ? LIVE.douteux || LIVE.sur === undefined : Date.now() - LIVE.since < 10000) return null;
  return LIVE.sur || false;
}
function liveStatus() {
  const el = $("#st-live");
  if (!el) return;
  const fresh = LIVE.state && Date.now() - LIVE.at < 10000;
  const rate = LIVE.stats?.rate;
  const rt = rate ? ` · ${rate.ok.toFixed(1).replace(".", ",")} images/s` : "";
  const html = !LIVE.enabled ? `<span class="live-dot"></span>Direct : coupé` : fresh ? `<span class="live-dot on"></span>Direct${rt}` : LIVE.video ? `<span class="live-dot"></span>Direct : anneau de la minicarte non visible` : LIVE.refus ? `<span class="live-dot"></span>Direct : <a href="#" data-ecran>autorisation à donner</a>` : `<span class="live-dot"></span>Direct : jeu non détecté`;
  if (el.__html !== html) el.innerHTML = el.__html = html; // appelée à chaque lecture : réécrit seulement si le texte change
  el.title = LIVE.enabled && LIVE.refus ? "Réglages Système, Confidentialité, Enregistrement de l'écran : retirer puis remettre BigiTools si la case est déjà cochée, et relancer l'app." : !LIVE.enabled ? "Réactivation : Réglages, « Liaison en direct »." : fresh ? "Position, vie, combat et quête suivie lus en direct sur l'écran du jeu (sans IA)." : "Nécessite le jeu lancé avec l'addon BigiTools. Désactivation : /bigitools direct.";
}
$("#st-live")?.addEventListener("click", (e) => { if (e.target.closest("[data-ecran]")) { e.preventDefault(); G.live.autorise(); } });
setTimeout(async () => { const s = await G.settings.get().catch(() => null); LIVE.enabled = s?.live !== false; liveStart(); }, 3000);

// Pages de détails de la liaison en direct, en texte pour le Conseiller (seulement les récentes : moins de 30 s)
function liveDetails() {
  const P = LIVE.pages || {}, fresh = (p) => p && Date.now() - p.at < 30000;
  const out = [];
  const p1 = P[1];
  if (fresh(p1)) {
    const g = Math.floor(p1.money / 10000), s = Math.floor((p1.money % 10000) / 100);
    out.push(`or ${g} po ${s} pa`);
    if (p1.xp < 1023) out.push(`XP ${(p1.xp / 10).toFixed(1).replace(".", ",")} % du niveau${p1.rested && p1.rested < 255 ? `, repos ${p1.rested} % du niveau` : ""}`);
    if (p1.bagTotal) out.push(`sacs ${p1.bagFree}/${p1.bagTotal} places libres`);
    if (p1.durability < 127) out.push(`durabilité mini ${p1.durability} %`);
  }
  const p2 = P[2];
  if (fresh(p2) && p2.oQuest && p2.oCount) {
    const o = [];
    for (let k = 1; k <= p2.oCount; k++) o.push(`${p2[`o${k}have`]}/${p2[`o${k}need`]}`);
    out.push(`objectifs de la quête #${p2.oQuest} : ${o.join(", ")}`);
  }
  const p3 = P[3];
  if (fresh(p3) && p3.tLevel) {
    const type = ["", " élite", " rare", " rare élite", " boss", " faible", " mineur"][p3.tClass] || "";
    const reac = ["hostile", "neutre", "amical", ""][p3.tReaction];
    out.push(`cible : ${p3.tPlayer ? "joueur" : p3.tNpc ? `PNJ #${p3.tNpc}` : "?"} niveau ${p3.tLevel === 127 ? "??" : p3.tLevel}${type}${p3.tHp < 127 ? `, vie ${p3.tHp} %` : ""}${reac ? `, ${reac}` : ""}`);
  }
  return out.length ? `, ${out.join(", ")}` : "";
}

// Quête suivie terminée en direct : la carte du chat passe à l'étape « rendre »
let liveQuestDone = null;
setInterval(() => {
  const s = livePos();
  if (!s || !s.quest) return;
  const key = `${s.quest}:${s.questDone}`;
  if (key === liveQuestDone) return;
  const was = liveQuestDone;
  liveQuestDone = key;
  if (was && s.questDone && chatMapOpen && MAPV.plan?.quest?.id === s.quest && MAPV.plan.quest.next !== "rendre") openChatMap({ quete: s.quest, termine: true });
}, 1000);

// Outil « trouver » du Conseiller : la carte du chat s'ouvre sur le résultat le plus proche, avec le trajet
async function chatFind(input) {
  const r = await call("findNearest", { key: state.key, quoi: input.quoi, zone: input.zone }).catch(() => null);
  const best = r?.resultats?.[0];
  if (!best?.zone) return;
  const game = { uimap: best.uimap, x: best.x, y: best.y, npc: best.type === "npc" ? best.id : 0, kind: best.type === "object" ? "o" : "a", name: best.nom };
  await openChatMap({ lieu: { zone: best.zone, x: best.x, y: best.y, nom: best.nom } }, game);
}
window.__chatFind = chatFind; // diagnostic (tests)

// ---- envoi au jeu par le presse-papiers : « /bt va <carte> <x> <y> <idPNJ> <a|h|o> <nom> » (addon Guide.lua)
// En jeu : Entrée, Ctrl+V, Entrée -> flèche ou repère du jeu ; message dans le chat quand le PNJ apparaît à l'écran.
// Question posée en jeu (/bt ou bouton longue-vue) : le presse-papiers contient « /bt attente » tant que la réponse n'est pas prête, puis le GPS,
// ou, sans lieu, « /bt dit <début de la réponse> » (l'addon l'affiche dans le chat).
let IA = null;
async function clipGame(cmd) {
  if (G.clipGame) return G.clipGame(cmd).catch(() => false);
  try { await navigator.clipboard.writeText(cmd); return true; } catch { return false; } // ancien exe : seulement si l'app a le focus
}
function shortAnswer(md) {
  let s = String(md).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`#>|]+/g, "").replace(/\s+/g, " ").trim();
  const enc = new TextEncoder();
  if (enc.encode(s).length > 230) { while (enc.encode(s + "…").length > 230) s = s.slice(0, -1); s += "…"; }
  return s;
}
const gameTargetOf = (p) => MAPV.gameTarget || (p?.target?.uimap && p.target.x != null ? { uimap: p.target.uimap, x: p.target.x, y: p.target.y, npc: p.target.npc || 0, kind: p.target.npc ? "a" : "o", name: p.target.label || "Destination" } : null);
async function gameSend(t) {
  if (!t?.uimap) return;
  const name = String(t.name || "Destination").replace(/[\r\n|]+/g, " ").trim().slice(0, 80);
  const cmd = `/bt va ${t.uimap} ${Number(t.x).toFixed(1)} ${Number(t.y).toFixed(1)} ${t.npc || 0} ${t.kind || "o"} ${name}`;
  const q = IA; if (q) q.gps = true;
  if (!await clipGame(cmd)) { if (q) q.gps = false; toast(`<b>GPS non copié</b> : ${esc(name)}<div class="muted small">Presse-papiers occupé par un autre programme. Réessayer.</div>`); return false; }
  playReady();
  toast(`<b>GPS copié pour le jeu</b> : ${esc(name)}<div class="muted small">En jeu : <b>Entrée</b>, <b>${COLLER}</b>, <b>Entrée</b>${t.npc ? " · bouton « Cibler » pour le prendre en cible" : ""}</div>`);
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-gamecmd]")) gameSend(gameTargetOf(MAPV.plan)); });

// ---- petit son « réponse prête à coller » : voix du jeu au choix (Réglages), volume réglable
// deux réglages : « recv » (question reçue du jeu) et « done » (GPS ou réponse copiés). Plusieurs voix cochées : une au
// hasard à chaque fois (jamais deux fois de suite la même). Anciens formats ({ id } ou { recv: { id } }) repris.
const SND_DEF = { recv: { ids: [100558141], vol: 0.4 }, done: { ids: [100558136], vol: 0.4 } }; // péon en français (ID + 100 000 000 = frFR)
function sndAll() {
  let all = {};
  try { all = JSON.parse(localStorage.getItem("bt.sound") || "{}"); } catch { /* vide */ }
  if ("id" in all) all = { done: { id: all.id, vol: all.vol } };
  for (const k of ["recv", "done"]) if (all[k] && !Array.isArray(all[k].ids)) all[k] = { ids: all[k].id ? [all[k].id] : [], vol: all[k].vol };
  return all;
}
const soundPref = (k) => ({ ...SND_DEF[k], ...(sndAll()[k] || {}) });
function soundSave(k, p) { const all = sndAll(); all[k] = { ...soundPref(k), ...p }; localStorage.setItem("bt.sound", JSON.stringify(all)); }
const sndLast = {};
// Volume : le curseur suit l'oreille (courbe au carré : 10 % du curseur = 1 % de l'amplitude, soit -40 dB ;
// en linéaire, 10 % restait fort).
function playId(id, vol, force) {
  const a = new Audio(`wowsound://s/${id}`);
  const v = Math.max(0, Math.min(1, Number(vol) || 0));
  a.volume = v * v;
  a.play().catch(() => { if (force) toast("Son en cours de chargement. Réessayer dans quelques secondes."); });
}
function playSound(k, force) {
  const p = soundPref(k);
  if (!p.ids.length) return;
  const pool = p.ids.length > 1 ? p.ids.filter((x) => x !== sndLast[k]) : p.ids;
  const id = pool[Math.floor(Math.random() * pool.length)];
  sndLast[k] = id;
  playId(id, p.vol, force);
}
// Réglages : par son, groupes repliables de voix à cocher, ▶ pour écouter chaque voix, « tout » par groupe
function sndRow(cat, k, title, help) {
  const p = soundPref(k), on = new Set(p.ids);
  const groups = cat.groups.map((g) => {
    const n = g.sounds.filter((x) => on.has(x.id)).length;
    return `<details class="snd-g"${n ? " open" : ""}><summary>${esc(g.name)} <span class="muted small" data-snd-n>${n ? pl(n, "cochée") : ""}</span>
      <button class="mf-all" data-snd-all="${k}">tout</button></summary><div class="snd-list">${g.sounds.map((x) => `<label class="snd-v">
      <input type="checkbox" data-snd-id="${k}" value="${x.id}" ${on.has(x.id) ? "checked" : ""}><span>${esc(x.label)}</span>
      <button class="snd-play" data-snd-try="${x.id}" title="Écouter">▶</button></label>`).join("")}</div></details>`;
  }).join("");
  return `<div class="settings-row"><span class="gold">${title} ${qtip(help)}</span><div data-snd-k="${k}">
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><span class="small" data-snd-count></span>
      <button class="btn small" data-snd-test="${k}" title="Une voix au hasard parmi celles cochées">▶ Au hasard</button>
      <button class="btn small ghost" data-snd-none="${k}">Tout décocher</button>
      <label class="small muted" style="display:flex;align-items:center;gap:6px">Volume <input type="range" data-snd-vol="${k}" min="0.05" max="1" step="0.05" value="${p.vol}"></label></div>
    ${groups}</div></div>`;
}
function sndBind() {
  for (const box of $$("[data-snd-k]")) {
    const k = box.dataset.sndK;
    const sync = (garde = true) => {
      // catalogue non reçu : aucune case à lire, le choix enregistré reste
      const ids = $(`[data-snd-id="${k}"]`, box) ? $$(`[data-snd-id="${k}"]:checked`, box).map((c) => Number(c.value)) : soundPref(k).ids;
      if (garde) soundSave(k, { ids, vol: Number($(`[data-snd-vol="${k}"]`, box).value) });
      $("[data-snd-count]", box).textContent = ids.length ? `${pl(ids.length, "voix cochée", "voix cochées")}${ids.length > 1 ? ", lecture aléatoire" : ""}` : "Aucun son";
      for (const g of $$(".snd-g", box)) { const n = $$("input:checked", g).length; $("[data-snd-n]", g).textContent = n ? pl(n, "cochée") : ""; }
    };
    sync(false); // à l'ouverture : les compteurs seulement
    box.addEventListener("change", () => sync());
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-snd-try], [data-snd-test], [data-snd-none], [data-snd-all]");
      if (!t) return;
      e.preventDefault();
      if (t.dataset.sndTry) playId(Number(t.dataset.sndTry), Number($(`[data-snd-vol="${k}"]`, box).value), true);
      else if (t.dataset.sndTest) playSound(k, true);
      else if (t.dataset.sndNone) { $$("input[type=checkbox]", box).forEach((c) => { c.checked = false; }); sync(); }
      else { const cs = $$("input[type=checkbox]", t.closest(".snd-g")); const all = cs.every((c) => c.checked); cs.forEach((c) => { c.checked = !all; }); sync(); }
    });
  }
}
const playReady = () => playSound("done");
// préchargement au démarrage : la première lecture dans les fichiers du jeu se fait en avance
setTimeout(() => { const id = soundPref("done").ids[0] || soundPref("recv").ids[0]; if (id) { const a = new Audio(); a.preload = "auto"; a.src = `wowsound://s/${id}`; } }, 8000);

// ================================================================= quêtes de donjon (et leurs chaînes) + guidage pas à pas
// Moteur dungeons.js. Le guide copie le GPS de chaque étape (prendre, faire, rendre) dans le presse-papiers, avec le son ;
// il avance seul : données du /reload, et liaison en direct (quête suivie prise, objectifs remplis, quête rendue).
const QD = { list: null, sel: null, data: null, mode: localStorage.getItem("bt.qmode") || "log" };
const STEP_ICON = { "à faire": "•", "faite": "✓", "en cours": "▶", "à rendre": "?", "à prendre": "!", "niveau trop bas": "🔒" };
function setQMode(mode) {
  QD.mode = mode;
  localStorage.setItem("bt.qmode", mode);
  $$("#qmode button").forEach((b) => b.classList.toggle("on", b.dataset.qmode === mode));
  $("#qlog-view").hidden = mode !== "log";
  $("#dungeon-view").hidden = mode !== "dungeons";
  if (mode === "dungeons") renderDungeons();
}
$$("#qmode button").forEach((b) => b.addEventListener("click", () => setQMode(b.dataset.qmode)));

async function renderDungeons() {
  if (!QD.list) {
    const l = await call("dungeonList").catch(() => null);
    if (!l) { $("#dlist").innerHTML = `<div class="empty-note">Liste indisponible. Rouvrir l'onglet pour réessayer.</div>`; return; }
    QD.list = l;
  }
  const lvl = state.raw?.level || 1;
  const fit = (d) => (d.levels ? (lvl >= d.levels[0] - 5 && lvl <= d.levels[1] + 3 ? 0 : 1) : 2);
  const list = [...QD.list].filter((d) => d.quests > 0).sort((a, b) => fit(a) - fit(b) || (a.levels?.[0] ?? 99) - (b.levels?.[0] ?? 99));
  $("#dlist").innerHTML = list.map((d) => `<div class="qrow dg-row ${QD.sel === d.name ? "sel" : ""} ${fit(d) ? "" : "fit"}" ${KEYS} data-dg="${esc(d.name)}">
    <span class="dg-n">${esc(d.name)}</span><span class="muted small">${d.levels ? `${d.levels[0]}-${d.levels[1]}` : ""} · ${d.quests} q.</span></div>`).join("")
    || `<div class="empty-note">Aucun donjon.</div>`;
  $$("#dlist [data-dg]").forEach((el) => el.addEventListener("click", () => selectDungeon(el.dataset.dg)));
  if (QD.sel) await selectDungeon(QD.sel); // relu : personnage ou journal ont pu changer
}
async function selectDungeon(name) {
  const key = state.key, deja = QD.data && QD.sel === name;
  QD.sel = name;
  $$("#dlist [data-dg]").forEach((el) => el.classList.toggle("sel", el.dataset.dg === name));
  if (!deja) { QD.data = null; $("#ddetail").innerHTML = `<div class="empty-note">Chargement…</div>`; }
  const d = await call("dungeonQuests", { key, donjon: name }).catch((e) => ({ error: e.message }));
  if (state.key !== key || QD.sel !== name) return; // autre personnage ou autre donjon choisi entre-temps
  QD.data = d;
  renderDungeonDetail();
}
const placeTxt = (p) => (p ? `${esc(p.name)}${p.dungeon ? " (dans le donjon)" : ""}${p.zone ? ` · <span class="muted">${esc(p.zone)} ${p.x}, ${p.y}</span>` : ""}` : `<span class="muted">lieu inconnu</span>`);
function renderDungeonDetail() {
  const d = QD.data, box = $("#ddetail");
  if (!d) return;
  if (d.error) { box.innerHTML = `<div class="empty-note">${esc(d.error)}</div>`; return; }
  const lvl = state.raw?.level;
  const g = guideGet();
  box.innerHTML = `<div class="dg-head"><h3>${esc(d.dungeon)}</h3>
      <span class="muted">${d.summary.done}/${d.summary.total} faites${d.entrance ? ` · entrée : <a class="maplink" href="#" data-gps-x="${d.entrance.x}" data-gps-y="${d.entrance.y}" data-gps-m="${d.entrance.uimap}" data-gps-n="${esc(d.dungeon)}">${esc(d.entrance.zone)} ${d.entrance.x}, ${d.entrance.y}</a>` : ""}</span></div>
    ${d.quests.map((q) => `<div class="dq ${q.status === "faite" ? "done" : ""} ${g && g.quest === q.id ? "guided" : ""}">
      <div class="dq-h"><span class="wowlink" data-tt="quest:${q.id}" data-kind="quest" data-id="${q.id}" style="color:${questColor(q.level, lvl)}">[${esc(q.level ?? "?")}] ${esc(q.name)}</span>
        <span class="pill">${esc(q.status)}</span>${q.chain.length > 1 ? `<span class="muted small">${q.chain.length} étapes, reste ${q.todo}</span>` : ""}
        <span class="grow"></span>${q.status !== "faite" ? `<button class="btn small" data-guide="${q.id}">${g && g.quest === q.id ? "Guide actif" : "Guider"}</button>` : ""}</div>
      ${q.chain.length > 1 || q.status !== "faite" ? `<ol class="dq-chain">${q.chain.map((c) => {
        const p = c.status === "à rendre" ? c.end : c.start;
        return `<li class="st-${c.status.replace(/\s+/g, "-")}"><span class="dq-i">${STEP_ICON[c.status] || "•"}</span>
          <span class="wowlink" data-tt="quest:${c.id}" data-kind="quest" data-id="${c.id}">${esc(c.name)}</span> <span class="muted small">niv. ${esc(c.level ?? "?")}${c.req ? `, requis ${esc(c.req)}` : ""}</span>
          <div class="small">${c.status === "à rendre" ? "Rendre à " : "Donnée par "}${placeTxt(p)}${p?.uimap && c.status !== "faite" ? ` <button class="btn small ghost" data-gps-x="${p.x}" data-gps-y="${p.y}" data-gps-m="${p.uimap}" data-gps-n="${esc(p.name)}" data-gps-npc="${p.type === "npc" ? p.id : 0}">GPS</button>` : ""}</div></li>`;
      }).join("")}</ol>` : ""}</div>`).join("") || `<div class="empty-note">Aucune quête de ce donjon pour ce personnage.</div>`}`;
  $$("[data-guide]", box).forEach((b) => b.addEventListener("click", () => guideStart(Number(b.dataset.guide))));
}
// boutons GPS (étape, entrée du donjon) : commande pour le jeu
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-gps-m]");
  if (!b) return;
  e.preventDefault();
  gameSend({ uimap: Number(b.dataset.gpsM), x: Number(b.dataset.gpsX), y: Number(b.dataset.gpsY), npc: Number(b.dataset.gpsNpc || 0), kind: Number(b.dataset.gpsNpc || 0) ? "a" : "o", name: b.dataset.gpsN });
});

// ---- guide : une quête de donjon cible, sa chaîne, et la prochaine étape
const guideGet = () => { try { return JSON.parse(localStorage.getItem("bt.guideDonjon") || "null"); } catch { return null; } };
const guideSave = (g) => (g ? localStorage.setItem("bt.guideDonjon", JSON.stringify(g)) : localStorage.removeItem("bt.guideDonjon"));
async function guideStart(questId) {
  const d = QD.data, q = d?.quests.find((x) => x.id === questId);
  if (!q) return;
  guideSave({ dungeon: d.dungeon, quest: questId, name: q.name, key: state.key, local: {}, last: null });
  await guideRefresh(true);
  renderDungeonDetail();
}
function guideStop() { guideSave(null); renderGuidePill(); if (QD.mode === "dungeons") renderDungeonDetail(); }
// prochaine étape de la chaîne, en tenant compte de ce que le direct a vu depuis le dernier /reload
function guideNext(g, chain) {
  for (const c of chain) {
    const s = g.local[c.id] || c.status;
    if (s === "faite") continue;
    const action = s === "à rendre" ? "rendre" : s === "en cours" ? "faire" : s === "niveau trop bas" ? "attendre" : "prendre";
    return { quest: c.id, name: c.name, action, req: c.req, place: action === "rendre" ? c.end : action === "prendre" ? c.start : null, inDungeon: c.inDungeon };
  }
  return null;
}
let guideChain = null;
async function guideRefresh(force) {
  let g = guideGet();
  if (!g || g.key !== state.key) { renderGuidePill(); return; }
  const { quest, key } = g, d = await call("dungeonQuests", { key, donjon: g.dungeon }).catch(() => null);
  g = guideGet(); // relu : arrêté, avancé ou remplacé pendant l'appel
  if (!g || g.quest !== quest || g.key !== key || state.key !== key) { renderGuidePill(); return; }
  const q = d?.quests.find((x) => x.id === g.quest);
  if (!q) { renderGuidePill(); return; }
  guideChain = { chain: q.chain, entrance: d.entrance, dungeon: d.dungeon };
  // ce que le /reload confirme n'a plus besoin d'être deviné
  for (const c of q.chain) if (g.local[c.id] && (c.status === "faite" || c.status === g.local[c.id])) delete g.local[c.id];
  guideSave(g);
  await guideAnnounce(force);
}
async function guideAnnounce(force) {
  const g = guideGet();
  if (!g || !guideChain || g.key !== state.key) return;
  const n = guideNext(g, guideChain.chain);
  renderGuidePill(n);
  const sig = n ? `${n.quest}:${n.action}` : "fin";
  if (!force && sig === g.last) return;
  g.last = sig; guideSave(g);
  if (!n) { toast(`<b>Chaîne terminée</b> : ${esc(g.name)}`); playReady(); return; }
  if (n.action === "attendre") { toast(`<b>Guide</b> : « ${esc(n.name)} » demande le niveau ${n.req}.`); return; }
  // lieu de l'étape : PNJ (prendre, rendre), sinon objectifs (plan de quête), sinon l'entrée du donjon
  let t = n.place?.uimap ? { uimap: n.place.uimap, x: n.place.x, y: n.place.y, npc: n.place.type === "npc" ? n.place.id : 0, kind: n.place.type === "npc" ? "a" : "o", name: n.place.name } : null;
  if (!t && n.action === "faire" && !n.inDungeon) {
    const plan = await call("mapPlan", { key: state.key, req: { quete: n.quest } }).catch(() => null);
    if (plan?.target?.uimap) t = { uimap: plan.target.uimap, x: plan.target.x, y: plan.target.y, npc: plan.target.npc || 0, kind: plan.target.npc ? "h" : "o", name: plan.target.label || n.name };
  }
  if (!guideChain || state.key !== g.key || guideGet()?.quest !== g.quest) return; // personnage ou guide changé pendant le calcul
  if (!t && guideChain.entrance) t = { uimap: guideChain.entrance.uimap, x: guideChain.entrance.x, y: guideChain.entrance.y, npc: 0, kind: "o", name: guideChain.dungeon };
  toast(`<b>Guide : ${esc(n.action)}</b> « ${esc(n.name)} »${n.place?.name ? ` · ${esc(n.place.name)}` : ""}`);
  if (t) gameSend(t); else playReady();
}
// direct : la quête suivie en jeu fait avancer l'étape (prise, objectifs remplis, rendue)
setInterval(() => {
  const g = guideGet(), lv = livePos();
  if (!g || !guideChain || g.key !== state.key || (LIVE.whoPage && LIVE.douteux)) return;
  let changed = false;
  // rendue : seulement si le jeu l'a dit (QUEST_TURNED_IN) ; suivre une autre quête ne prouve rien. À défaut, le prochain /reload le confirme.
  if (LIVE.whoPage ? LIVE.sur === g.key : lv) for (const c of guideChain.chain) if (LIVE.inv.rendues.has(c.id) && c.status !== "faite" && g.local[c.id] !== "faite") { g.local[c.id] = "faite"; changed = true; }
  const n = guideNext(g, guideChain.chain);
  if (n && lv && lv.quest === n.quest) {
    if (n.action === "prendre") { g.local[n.quest] = "en cours"; changed = true; }
    if (lv.questDone && n.action !== "rendre") { g.local[n.quest] = "à rendre"; changed = true; }
  }
  if (changed) { guideSave(g); guideAnnounce(); if (QD.mode === "dungeons" && state.view === "quests") renderDungeonDetail(); }
}, 2000);
// pastille dans la barre d'état : étape en cours ; clic = ouvrir la vue Donjons
function renderGuidePill(n) {
  let el = $("#st-guide");
  if (!el) { el = document.createElement("span"); el.id = "st-guide"; $("#st-live").before(el); el.addEventListener("click", (e) => { if (e.target.closest(".gx")) { guideStop(); return; } show("quests"); setQMode("dungeons"); const g = guideGet(); if (g) selectDungeon(g.dungeon); }); }
  const g = guideGet();
  if (!g || g.key !== state.key) { el.innerHTML = ""; return; }
  el.innerHTML = `<span class="guide-pill" title="Guide de donjon : clic pour voir la chaîne">🧭 ${esc(g.name)}${n ? ` · ${esc(n.action)} « ${esc(n.name)} »` : ""}<b class="gx" title="Arrêter le guide">×</b></span>`;
}
window.__guideRefresh = guideRefresh; // diagnostic (tests)

const RATES = new Set(); // fichiers de l'addon non écrits, déjà signalés
const retardTxt = (r) => `données du client ${r.vers || "installé"} non téléchargées, nouvel essai automatique`;
// ---- mises à jour automatiques (moteur updates.js) : hotfixes officiels intégrés aux fiches, base du jeu reconstruite
G.onService((m) => {
  if (m.event === "ecriture" && !RATES.has(m.data?.quoi)) { // une fois par lancement et par fichier
    RATES.add(m.data?.quoi);
    toast(`<b>Addon non mis à jour : ${esc(m.data?.quoi)}</b><div class="muted small">${m.data?.plein ? "Disque plein : libérer de la place." : `Écriture refusée dans le dossier de l'addon (${esc(m.data?.code)}).`} Les données précédentes restent en jeu.</div>`);
  }
  if (m.event === "patch") {
    const d = m.data || {};
    const dates = (d.fresh || []).map((x) => new Date(x + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })).join(", ");
    toast(d.integrated
      ? `<b>Patch intégré</b> : hotfixes du ${esc(dates)}<div class="muted small">${esc(String(d.summary || "").slice(0, 220))}</div>`
      : `<b>Nouveaux hotfixes</b> : ${esc(dates)}<div class="muted small">Intégration aux fiches impossible pour l'instant${d.error ? ` (${esc(String(d.error).slice(0, 120))})` : ""} : nouvel essai dans 6 h.</div>`);
  }
  if (m.event === "gamedata-progress") { if (state.status) (state.status.game ||= {}).job = m.data; verPaint(); if (m.data?.incomplet) toast(`<b>Base du jeu incomplète</b><div class="muted small">${m.data.incomplet === "tables du jeu" ? "Téléchargement interrompu : carte et sorts incomplets." : "QuestieDB n'a pas pu être téléchargé : il manque des quêtes et des PNJ."} Nouvel essai au prochain lancement, ou avec « Tout vérifier ».</div>`); if (m.data?.state === "done" || m.data?.state === "idle") refreshStatus().then(() => verRefresh(true)); }
  if (m.event === "dungeonmaps") { DMAP.list = null; if (state.view === "map") loadDungeonList(); }
  if (m.event === "gamedata") {
    const d = m.data || {};
    toast(`<b>Base du jeu mise à jour</b>${d.client || d.sig?.client ? ` : client ${esc(d.client || d.sig.client)}` : ""}<div class="muted small">${d.retard ? `${esc(retardTxt(d.retard))}. ` : ""}${d.installed ? "Quêtes, PNJ et objets relus." : "Installée au prochain démarrage (fichier occupé)."}</div>`);
  }
});

// ================================================================= assistant de premier lancement
// Dossier du jeu, Claude Code, addon, polices et textures (extraites du jeu du joueur), base du jeu.
const dernierPrix = (s) => (s.tsm?.realms || []).map((r) => r.at).filter(Boolean).sort().pop(); // l'application écrit tous ses marchés ensemble : le plus récent dit si elle tourne
const vieuxPrix = (s) => { const at = dernierPrix(s); return !!at && Date.now() - new Date(at) > 864e5; }; // plus d'un jour : l'application TSM n'écrit plus
const SETUP_STEPS = [
  { key: "wow", title: "Dossier du jeu", ok: (s) => s.wowOk, info: (s) => (s.wowOk ? esc(s.wowDir) : "Introuvable. Choisir le dossier World of Warcraft ou son sous-dossier _forever_."),
    action: { label: "Choisir…", toujours: "Changer", run: () => G.setup.chooseWow() } },
  { key: "claude", title: "Claude Code, pour le Conseiller (compte Claude connecté)", optional: true, ok: (s) => s.claudeOk, info: (s) => (s.claudeOk ? `Version ${esc(s.claude)} ${qtip("Conseiller sans réponse : ouvrir un terminal, saisir claude et se connecter.")}` : `Absent : le Conseiller ne répond pas, tout le reste fonctionne ${qtip("Installer Claude Code, saisir claude dans un terminal pour se connecter (abonnement Claude), puis relancer BigiTools.")}`),
    action: { label: "Installer Claude Code", run: () => G.setup.open("https://claude.com/claude-code") } },
  { key: "addon", title: "Addon BigiTools dans le jeu", ok: (s) => s.addon.ok, need: (s) => s.wowOk, info: (s) => (s.addon.ok ? `Version ${esc(s.addon.have)}` : s.addon.have ? `Version ${esc(s.addon.have)} installée, ${esc(s.addon.want)} disponible` : "Non installé"),
    action: { label: "Installer", run: () => G.setup.installAddon() } },
  { key: "bigiui", masque: (s) => !s.bigiui?.livre && !s.bigiui?.installe, title: "Interface BigiUI (remplace les addons actuels, gardés à côté)", ok: (s) => !!s.bigiui?.installe, optional: true, need: (s) => s.wowOk,
    info: (s) => (s.bigiui?.installe ? `Version ${esc(s.bigiui.bigiui)}` : `Recommandé ${qtip("Tous les addons actuels sont mis de côté, aucun n'est supprimé. Chacun peut revenir depuis la page Addons, et l'ancienne interface d'un clic.")}`),
    action: { label: "Voir et installer", toujours: "Gérer", run: () => window.__openBigiui() } },
  { key: "tsm", title: "Prix de l'HV à jour : application TSM pour ordinateur (recommandé)", ok: (s) => !!s.tsm?.installed && !!s.tsm?.realms?.length && !vieuxPrix(s), optional: true, need: (s) => s.wowOk,
    info: (s) => (vieuxPrix(s) ? `Derniers prix reçus ${esc(ago(dernierPrix(s)))} ${qtip("Ouvrir l'application TSM et la laisser ouverte. Sans effet : y installer de nouveau l'addon pour Forever. Avec BigiUI, il reste désactivé en jeu.")}` : s.tsm?.installed && s.tsm?.realms?.length ? `Prix reçus pour ${esc(s.tsm.realms.map((r) => r.name).join(", "))}`
      : s.tsm?.installed ? `Application détectée, aucun prix reçu ${qtip("Dans l'application TSM : se connecter, choisir le serveur Forever, y installer l'addon, puis laisser l'application ouverte. Les prix arrivent en quelques minutes.")}`
        : `Absente ${qtip("Compte TSM gratuit nécessaire. L'application TSM écrit les prix toutes les heures, BigiTools les lit. Avec BigiUI, son addon est désactivé en jeu.")}`),
    action: { label: "Télécharger", run: async () => {
      G.setup.open("https://tradeskillmaster.com/download");
      toast("<b>Application TSM</b><div class=\"muted small\">L'installer, se connecter, choisir le serveur Forever, y installer l'addon et la laisser ouverte.</div>");
      return { ok: true };
    } } },
  { key: "assets", title: "Polices et images du jeu", ok: (s) => s.assetsMissing === 0, need: (s) => s.wowOk, info: (s) => (s.assetsMissing === 0 ? "Extraites du jeu" : `${s.assetsMissing ?? "?"} fichiers à extraire du jeu ${qtip("Fichiers Blizzard, non distribués par BigiTools.")}`),
    action: { label: "Extraire", run: () => G.setup.assets() } },
  { key: "db", title: "Base du jeu (quêtes, PNJ, objets, carte)", ok: (s) => s.gameDb, need: (s) => s.wowOk, info: (s) => (s.gameDb ? `Prête ${qtip("Mise à jour automatique à chaque changement du jeu.")}` : "À construire (1 à 3 minutes)"),
    action: { label: "Construire", run: () => G.setup.buildDb() } },
];
let setupState = null, baseEchec = false;
const setupEnCours = new Map(); // étape -> promesse : deux étapes lancées ensemble, la première finie ne rend pas l'autre cliquable
async function renderSetup() {
  setupState = await G.setup.status();
  setupState.bigiui = await G.bigiui.etat().catch(() => null);
  setupState.tsm = await call("tsmStatus").catch(() => null);
  const s = setupState;
  $("#setup-steps").innerHTML = SETUP_STEPS.filter((st) => !st.masque?.(s)).map((st) => {
    const ok = st.ok(s), blocked = st.need && !st.need(s);
    return `<div class="setup-step ${ok ? "ok" : st.optional ? "opt" : "ko"}"><span class="setup-i">${ok ? "✓" : st.optional ? "○" : "!"}</span>
      <div class="grow"><b>${esc(st.title)}</b><div class="small muted">${st.info(s)}</div></div>
      ${st.action && (!ok || st.action.toujours) ? `<button class="btn small" data-setup="${st.key}" ${setupEnCours.has(st.key) ? "disabled" : blocked ? "disabled title=\"Étape précédente requise\"" : ""}>${esc(setupEnCours.has(st.key) ? "En cours…" : ok ? st.action.toujours : st.action.label)}</button>` : ""}</div>`;
  }).join("");
  $$("[data-setup]", $("#setup-steps")).forEach((b) => b.addEventListener("click", () => setupRun(b.dataset.setup, b)));
  const essentials = ["wow", "db"].every((k) => SETUP_STEPS.find((x) => x.key === k).ok(s));
  const sansJeu = !s.wowOk && s.gameDb && s.done; // jeu désinstallé ou disque débranché : les données enregistrées restent lisibles
  const sansBase = !essentials && s.wowOk && baseEchec; // hors ligne : l'écran ne bloque pas, il revient au prochain lancement
  $("#setup-ok").disabled = !essentials && !sansBase && !sansJeu;
  $("#setup-ok").textContent = sansJeu ? "Continuer sans le jeu" : sansBase ? "Continuer sans la base" : essentials && !s.addon.have ? "Continuer sans l'addon" : "Terminer";
  $("#setup-ok").title = sansJeu ? "Données déjà enregistrées seulement. Le dossier du jeu sera redemandé au prochain lancement." : sansBase ? "Quêtes, objets et carte resteront vides. Nouvel essai au prochain lancement." : !essentials ? "Dossier du jeu et base du jeu sont nécessaires" : s.addon.have ? "" : "Sans l'addon BigiTools, aucun personnage ne s'affiche";
}
function setupRun(key, btn) {
  if (!setupEnCours.has(key)) setupEnCours.set(key, setupEtape(key, btn));
  return setupEnCours.get(key);
}
async function setupEtape(key, btn) {
  const st = SETUP_STEPS.find((x) => x.key === key);
  if (btn) { btn.disabled = true; btn.textContent = "En cours…"; }
  const r = await st.action.run().catch((e) => ({ ok: false, error: e.message }));
  setupEnCours.delete(key);
  if (r && r.ok === false && (r.error || r.failed?.length)) toast(`<b>${esc(st.title)}</b> : ${esc(r.error || `${pl(r.failed.length, "fichier")} non extraits. Fermer le jeu, puis réessayer.`)}`);
  if (key === "db") baseEchec = r?.ok === false;
  await renderSetup();
  return r;
}
async function openSetup(force) {
  const s = await G.setup.status().catch(() => null);
  if (!s) return;
  const essentials = s.wowOk && s.gameDb && (s.addon.have || s.done); // sans addon : montré tant que le joueur n'a pas choisi de continuer
  if (!force && essentials) { if (!s.done) G.setup.done(); return; } // tout est prêt : pas d'écran (installation existante)
  $("#setup").hidden = false;
  renderSetup();
}
$("#setup-ok").addEventListener("click", async () => { await G.setup.done(); $("#setup").hidden = true; loadChars?.(); });
$("#setup-all").addEventListener("click", async (ev) => {
  const btn = ev.currentTarget;
  if (btn.disabled) return;
  btn.disabled = true;
  try { await setupAll(); } finally { btn.disabled = false; }
});
async function setupAll() {
  if (!setupState) await renderSetup();
  if (!setupState?.wowOk) return setupRun("wow", $('[data-setup="wow"]')); // le reste dépend du dossier du jeu
  for (const k of ["addon", "bigiui", "assets", "db"]) { // TSM demande une appli et un compte : bouton à part. BigiUI avant la base, longue à construire
    if (k === "bigiui") { if (setupState?.wowOk && setupState.bigiui?.livre && !setupState.bigiui.installe) { await window.__openBigiui(); await window.__bigiuiFerme(); await renderSetup(); } continue; } // rien n'est déplacé sans accord : le récapitulatif s'affiche
    const st = SETUP_STEPS.find((x) => x.key === k);
    if (!setupState || st.ok(setupState) || (st.need && !st.need(setupState))) continue;
    await setupRun(k, $(`[data-setup="${k}"]`));
  }
}
window.addEventListener("bigiui-change", () => { if (state.view === "addons") loadAddons(); if (!$("#setup").hidden) renderSetup(); verRefresh(true); });
window.__openSetup = openSetup; // diagnostic (tests)
setTimeout(() => openSetup(false), 1500);

// ---- confirmation d'installation ou de retrait d'addon demandé par le Conseiller (reste affichée jusqu'au choix)
// Console Addons : après une action faite, on repart d'une session Claude neuve (le contexte ne grossit plus sans fin).
// On garde à l'écran le dernier message du Conseiller et le résultat de l'action.
let addonResetPending = null;
function resetAddonConsole(note) {
  if (streaming?.ch === "addons") { addonResetPending = note || ""; return; } // réponse en cours : à la fin du tour
  const old = CH.addons.conv;
  const last = [...(old.messages || [])].reverse().find((m) => m.role === "bot" && (m.text || m.error));
  conv.addons = { id: "addons", title: "Addons", sessionId: null, created: Date.now(),
    messages: [...(last ? [{ ...last, streaming: false }] : []), ...(note ? [{ role: "bot", text: note, tools: [], t: Date.now(), instant: true }] : [])] };
  saveConv();
  renderMessages("addons");
}
window.__resetAddonConsole = resetAddonConsole; // diagnostic (tests)
$("#addon-clear").addEventListener("click", () => { if (streaming?.ch === "addons") return toast("Réponse en cours."); conv.addons = null; saveConv(); renderMessages("addons"); });

function addonConfirm(kind, input, fromCh = "main") {
  const el = document.createElement("div");
  el.className = "frame toast confirm";
  const LABEL = { install: "Installer", uninstall: "Retirer", update: "Mettre à jour", updateAll: "Tout mettre à jour" };
  const DONE = { install: "Installé", uninstall: "Retiré", update: "Mis à jour", updateAll: "Mises à jour faites" };
  const what = kind === "update" ? `Mettre à jour l'addon <b>${esc(input.cle)}</b> ?<div class="muted small">Demandé par le Conseiller. L'ancienne version est sauvegardée.</div>`
    : kind === "updateAll" ? `Mettre à jour tous les addons qui en ont besoin ?<div class="muted small">Demandé par le Conseiller. Addons protégés exclus, anciennes versions sauvegardées.</div>`
    : kind === "install"
    ? `Installer l'addon <b>${esc(input.ref)}</b>${input.fichier_id ? ` (fichier ${esc(input.fichier_id)})` : ""} ?<div class="muted small">Source proposée par le Conseiller. Vérifier qu'il s'agit du bon addon. Anciens dossiers sauvegardés.</div>`
    : `Retirer l'addon <b>${esc(input.cle)}</b> ?<div class="muted small">Dossiers déplacés dans la sauvegarde du jour, rien n'est effacé.</div>`;
  el.innerHTML = `${what}<div class="confirm-btns"><button class="btn small" data-ok>${LABEL[kind]}</button><button class="btn small ghost" data-no>Annuler</button></div>`;
  $("#toasts").appendChild(el);
  el.querySelector("[data-no]").addEventListener("click", () => el.remove());
  el.querySelector("[data-ok]").addEventListener("click", async () => {
    el.querySelector(".confirm-btns").innerHTML = `<span class="muted small">En cours…</span>`;
    try {
      const r = kind === "install" ? await call("addonInstall", { ref: input.ref, fileId: input.fichier_id || undefined })
        : kind === "update" ? await call("addonUpdate", { key: input.cle })
        : kind === "updateAll" ? await call("addonsCycle", { auto: true })
        : await call("addonUninstall", { key: input.cle });
      el.remove();
      if (kind === "updateAll" && !r?.error) {
        const l = r?.updated || [], ok = l.filter((x) => x.ok).map((x) => x.addon), ko = l.filter((x) => !x.ok && !x.skipped);
        if (ok.length && fromCh === "addons") resetAddonConsole(`Mis à jour : ${ok.join(", ")}. Nouvelle conversation.`);
        if (r?.reporte) return toast("Mises à jour reportées : le jeu est ouvert.");
        const fait = ok.length ? `<b>${pl(ok.length, "addon")}</b> mis à jour : ${esc(ok.join(", "))}.` : ko.length ? "Aucun addon mis à jour." : "Rien à mettre à jour.";
        return toast(`${fait}${ko.length ? `<br>Échecs : ${esc(ko.map((x) => `${x.addon} (${x.error})`).join(" ; "))}` : ""}`);
      }
      if (!r?.error && fromCh === "addons") resetAddonConsole(`${DONE[kind]} : ${r?.title || input.ref || input.cle || "addons"}. Nouvelle conversation.`);
      toast(r?.error ? `<b>Échec</b> : ${esc(r.error)}` : `<b>${DONE[kind]}</b> : ${esc(r?.title || input.ref || input.cle)}<div class="muted small">En jeu : /reload</div>`);
    } catch (e) { el.remove(); toast(`<b>Échec</b> : ${esc(e.message)}`); }
  });
}
window.__addonConfirm = addonConfirm; // diagnostic (tests)

// ================================================================= accès : clés, harmonisations et quêtes de donjon, perso par perso
const ACC = { data: null, mode: localStorage.getItem("bt.acc") || "tout", sel: null, busy: false, v: 0 };
const ACC_ICON = { acquis: "✓", "en cours": "▶", "pas commencé": "•", "niveau trop bas": "🔒" };
const accSlug = (s) => String(s).replace(/\s+/g, "-");
async function renderAccess() {
  $$("#acc-mode button").forEach((b) => b.classList.toggle("on", b.dataset.acc === ACC.mode));
  if (!ACC.data && !ACC.busy) {
    ACC.busy = true;
    $("#acc-grid").innerHTML = `<div class="loading">Calcul des accès…</div>`;
    let v; do { v = ACC.v; ACC.data = await call("accessOverview").catch((e) => ({ error: e.message })); } while (v !== ACC.v); // données changées pendant le calcul : à refaire
    ACC.busy = false;
  }
  const d = ACC.data;
  if (!d) return;
  if (d.error) { ACC.data = null; failBox($("#acc-grid"), d.error, renderAccess); return; }
  const persos = [...d.persos].sort((a, b) => b.level - a.level);
  const label = (p) => charLabel(p.key);
  const insts = d.instances.filter((i) => ACC.mode === "tout" || (ACC.mode === "cle" ? i.acces.length : i.type === ACC.mode));
  const cell = (i, p) => {
    const q = i.quetes[p.key];
    const chips = i.acces.map((a) => ({ a, r: a.persos[p.key] })).filter(({ r }) => r && r.statut !== "autre faction");
    const qhtml = q ? `<span class="acc-q ${q.faites === q.total ? "full" : ""}" title="Quêtes de donjon faites : ${q.faites} sur ${q.total}${q.enCours ? ` · ${q.enCours} dans le journal` : ""}"><i style="width:${Math.round((q.faites / q.total) * 100)}%"></i><b>${q.faites}/${q.total}</b></span>` : "";
    const chtml = chips.map(({ a, r }) => `<span class="acc-chip st-${accSlug(r.statut)} ${a.obligatoire ? "" : "opt"}" title="${esc(a.nom)} : ${esc(r.statut)} ${r.fait}/${r.total}${a.obligatoire ? "" : " (facultatif)"}${r.prochaine ? ` · ${esc(r.prochaine)}` : ""}${r.alerte ? ` ⚠ ${esc(r.alerte)}` : ""}">${ACC_ICON[r.statut] || "•"}${r.statut === "en cours" ? ` ${r.fait}/${r.total}` : ""}${r.alerte ? " ⚠" : ""}</span>`).join("");
    const sel = ACC.sel && ACC.sel.inst === i.key && ACC.sel.key === p.key;
    return `<td class="acc-cell ${sel ? "sel" : ""} ${p.level < i.niveaux[0] - 5 ? "low" : ""}" ${KEYS} data-acc-i="${esc(i.key)}" data-acc-k="${esc(p.key)}">${qhtml || chtml ? qhtml + chtml : `<span class="muted">–</span>`}</td>`;
  };
  $("#acc-grid").innerHTML = `<table class="acc-t"><thead><tr><th>Instance</th>${persos.map((p) => `<th><span style="color:${classColor(classFileOf(p.cls))}">${esc(label(p))}</span> <span class="muted small">${p.level}</span></th>`).join("")}</tr></thead>
    <tbody>${insts.map((i) => `<tr class="${i.ferme ? "closed" : ""}"><th><div class="acc-n">${esc(i.nom)}</div>
      <div class="muted small">${i.type === "raid" ? "Raid" : "Donjon"} ${i.joueurs} · ${i.niveaux[0] === i.niveaux[1] ? i.niveaux[0] : i.niveaux.join("-")}${i.neuf ? ` · <span class="acc-new">neuf</span>` : ""}${i.ferme ? " · pas encore ouvert" : ""}</div></th>
      ${persos.map((p) => cell(i, p)).join("")}</tr>`).join("")}</tbody></table>
    <div class="acc-legend muted small"><span class="acc-chip st-acquis">✓</span> acquis <span class="acc-chip st-en-cours">▶</span> en cours <span class="acc-chip st-pas-commencé">•</span> pas commencé <span class="acc-chip st-niveau-trop-bas">🔒</span> niveau trop bas <span class="acc-chip opt">•</span> facultatif (raccourci, boss caché) · barre : quêtes de donjon faites · clic sur une case : étapes et lieux</div>`;
  $$("#acc-grid [data-acc-i]").forEach((el) => el.addEventListener("click", () => accSelect(el.dataset.accI, el.dataset.accK)));
  const qsrc = await call("dungeonList").then((l) => (l.some((x) => x.journal) ? "Quêtes : Dungeon Journal" : "Quêtes : base du jeu")).catch(() => "");
  $("#acc-src").textContent = qsrc;
  if (ACC.sel) return accDetail();
}
$$("#acc-mode button").forEach((b) => b.addEventListener("click", () => { ACC.mode = b.dataset.acc; localStorage.setItem("bt.acc", ACC.mode); renderAccess(); }));
function accSelect(inst, key) {
  ACC.sel = { inst, key };
  $$("#acc-grid .acc-cell").forEach((el) => el.classList.toggle("sel", el.dataset.accI === inst && el.dataset.accK === key));
  accDetail();
}
const gpsBtn = (p, label = "GPS") => (p?.uimap ? ` <button class="btn small ghost" data-gps-x="${p.x}" data-gps-y="${p.y}" data-gps-m="${p.uimap}" data-gps-n="${esc(p.name || p.dungeon || "")}" data-gps-npc="${p.type === "npc" ? p.id : 0}">${label}</button>` : "");
async function accDetail() {
  const box = $("#acc-detail"), d = ACC.data, sel = ACC.sel;
  const i = d?.instances.find((x) => x.key === sel?.inst), p = d?.persos.find((x) => x.key === sel?.key);
  if (!i || !p) return;
  const mine = i.acces.filter((a) => a.persos[p.key] && a.persos[p.key].statut !== "autre faction");
  const cas = `${sel.inst}|${sel.key}`; // même case relue en direct : l'ancien détail reste jusqu'au nouveau
  if (box.dataset.cas !== cas || !box.querySelector(".dg-head")) box.innerHTML = `<div class="empty-note">Chargement…</div>`;
  box.dataset.cas = cas;
  const details = await Promise.all(mine.map((a) => call("accessDetail", { key: p.key, id: a.id }).catch((e) => ({ error: e.message }))));
  if (ACC.sel !== sel) return;
  const q = i.quetes[p.key];
  box.innerHTML = `<div class="dg-head"><h3>${esc(i.nom)}</h3>
      <span class="muted">${i.type === "raid" ? "Raid" : "Donjon"} ${i.joueurs} joueurs · niv. ${i.niveaux.join("-")}${i.ouvert ? ` · ouvert le ${esc(i.ouvert)}` : ""}${i.ferme ? " · <b>pas encore ouvert dans Forever</b>" : ""}</span>
      ${i.entree ? `<span class="muted small">Entrée : ${esc(i.entree.zone)} ${i.entree.x}, ${i.entree.y}${gpsBtn({ ...i.entree, name: i.nom })}</span>` : ""}</div>
    <h4 class="acc-h">Accès${mine.length ? "" : " : aucune clé ni harmonisation"}</h4>
    ${details.map((a) => a.error ? `<div class="empty-note">${esc(a.error)}</div>` : `<div class="dq ${a.statut === "acquis" ? "done" : ""}">
      <div class="dq-h"><span class="acc-chip st-${accSlug(a.statut)} ${a.obligatoire ? "" : "opt"}">${ACC_ICON[a.statut] || "•"}</span><b>${esc(a.nom)}</b>
        <span class="pill">${esc(a.statut)}${a.statut === "en cours" ? ` ${a.fait}/${a.total}` : ""}</span><span class="pill">${a.obligatoire ? "obligatoire" : "facultatif"}</span>${a.niveau ? `<span class="muted small">dès le niveau ${a.niveau}</span>` : ""}</div>
      <div class="small" style="margin-top:4px">${esc(a.ouvre || "")}</div>
      ${a.alerte ? `<div class="acc-alert">⚠ ${esc(a.alerte)}</div>` : ""}
      ${a.note ? `<div class="muted small" style="margin-top:3px">${esc(a.note)}</div>` : ""}
      ${a.statut !== "acquis" ? `<ol class="dq-chain">${a.etapes.map((s) => `<li class="st-${accSlug(s.status)}"><span class="dq-i">${STEP_ICON[s.status] || "•"}</span>
        ${s.type === "quête" ? `<span class="wowlink" data-tt="quest:${s.id}" data-kind="quest" data-id="${s.id}">${esc(s.texte)}</span> <span class="muted small">niv. ${esc(s.level ?? "?")}${s.req ? `, requis ${esc(s.req)}` : ""}</span>`
          : s.type === "objet" ? `<span class="wowlink" data-tt="item:${s.id}" data-kind="item" data-id="${s.id}">${esc(s.texte)}</span>${s.have ? ` <span class="muted small">${s.have}</span>` : ""}`
          : esc(s.texte)}
        ${s.status !== "faite" && s.place ? `<div class="small">${s.type === "quête" ? (s.status === "à rendre" || s.status === "en cours" ? "Rendre à " : "Donnée par ") : ""}${esc(s.place.name || "")}${s.place.dungeon && s.place.dungeon !== s.place.name ? " (dans " + esc(s.place.dungeon) + ")" : ""}${s.place.zone ? ` · <span class="muted">${esc(s.place.zone)} ${s.place.x}, ${s.place.y}</span>` : ""}${gpsBtn(s.place)}</div>` : ""}</li>`).join("")}</ol>` : ""}
    </div>`).join("")}
    ${mine.length ? `<div style="margin-top:8px">${details.filter((x) => !x.error && x.statut !== "acquis").map((x) => `<button class="btn small ghost" data-goal-acc="${esc(x.id)}" data-goal-name="${esc(x.nom)}">Objectif : ${esc(x.nom)}</button>`).join(" ")}</div>` : ""}
    ${i.donjon ? `<button class="btn small" id="acc-dmode" style="margin-top:8px">Mode donjon : boss, butin, quêtes</button>` : ""}
    <h4 class="acc-h">Quêtes du donjon</h4>
    ${q ? `<div class="dq"><div class="dq-h"><span class="acc-q ${q.faites === q.total ? "full" : ""}"><i style="width:${Math.round((q.faites / q.total) * 100)}%"></i><b>${q.faites}/${q.total}</b></span>
        <span class="muted small">faites${q.enCours ? ` · ${q.enCours} dans le journal` : ""}${q.prenables ? ` · ${q.prenables} à prendre` : ""}</span><span class="grow"></span>
        ${i.donjon ? `<button class="btn small" id="acc-openq">Voir les quêtes et les chaînes</button>` : ""}</div></div>`
      : `<div class="empty-note">Aucune quête connue pour ce personnage.</div>`}`;
  $$("[data-goal-acc]", box).forEach((b) => b.addEventListener("click", async () => {
    if (state.key !== p.key) { state.key = p.key; await loadChar(); }
    setGoal("acces", b.dataset.goalAcc, b.dataset.goalName);
  }));
  $("#acc-dmode")?.addEventListener("click", async () => {
    if (state.key !== p.key) { state.key = p.key; await loadChar(); }
    DMODE.auto = false; // ouvert à la main : la sortie d'instance ne le ferme pas
    openDungeonMode(i.donjon);
  });
  $("#acc-openq")?.addEventListener("click", async () => {
    if (state.key !== p.key) { state.key = p.key; await loadChar(); }
    show("quests"); setQMode("dungeons"); selectDungeon(QD.list?.find((x) => x.name_en === i.donjon)?.name || i.donjon);
  });
}

// ================================================================= BiS (Personnage) et « Comment l'obtenir » (partout)
const CB = { mode: localStorage.getItem("bt.charMode") || "gear", phase: localStorage.getItem("bt.bisPhase") || "preraid", spec: {}, data: null, how: {} };
const SRC_SHORT = { "Method": "M", "Wowhead": "W", "Icy Veins": "I" };
const STATE_CLS = { "BiS": "st-bis", "proche": "st-close", "en sac": "st-bag", "à obtenir": "st-todo", "aucune donnée": "st-none", "deux mains": "st-none" };
$$("#char-mode button").forEach((b) => b.addEventListener("click", () => { CB.mode = b.dataset.cmode; localStorage.setItem("bt.charMode", CB.mode); applyCharMode(); }));
function applyCharMode() {
  $$("#char-mode button").forEach((b) => b.classList.toggle("on", b.dataset.cmode === CB.mode));
  $("#character-body").hidden = CB.mode !== "gear";
  $("#char-bis").hidden = CB.mode !== "bis";
  $("#char-sessions").hidden = CB.mode !== "sessions";
  $("#char-account").hidden = CB.mode !== "account";
  // la vue 3D garde ≈ 3 Go : hors de l'équipement, on la libère au bout d'une minute comme si on quittait l'onglet
  if (CB.mode === "bis") { char3dLeave(true); renderBis(); }
  else if (CB.mode === "sessions") { char3dLeave(true); renderSessions(); }
  else if (CB.mode === "account") { char3dLeave(true); renderAccount(); }
  else char3dLeave(false);
}
async function renderBis() {
  const box = $("#char-bis");
  if (!state.key) { box.innerHTML = noChar(); return; }
  const ver = CB.ver = (CB.ver || 0) + 1;
  if (!CB.data || CB.data.key !== state.key) box.innerHTML = `<div class="loading">Calcul de la BiS…</div>`;
  const d = await call("bisForChar", { key: state.key, spec: CB.spec[state.key], phase: CB.phase }).catch((e) => ({ error: e.message }));
  if (ver !== CB.ver) return;
  CB.data = d.error ? null : d;
  if (d.error) { failBox(box, d.error, renderBis); return; }
  const meta = d.meta?.sites || {};
  const srcTxt = d.sources.map((s) => `${esc(s)}${meta[s]?.updated ? ` <span class="muted">(${esc(meta[s].updated)})</span>` : ""}`).join(" · ");
  const sm = d.summary;
  const haut = box.dataset.vu === state.key && $("#bis-up")?.innerHTML || ""; box.dataset.vu = state.key; // gardé pendant le nouveau calcul : la page ne saute pas
  box.innerHTML = `<div class="bis-head">
      <select class="input" id="bis-spec">${d.choices.map((c) => `<option value="${esc(c.key)}" ${c.key === d.spec ? "selected" : ""}>${esc(c.label)}${c.key === d.auto ? " (talents actuels)" : ""}</option>`).join("")}</select>
      <div class="qmode"><button data-bphase="preraid" class="${d.phase === "preraid" ? "on" : ""}">Pré-raid</button><button data-bphase="raid" class="${d.phase === "raid" ? "on" : ""}">Raid</button></div>
      <div class="bis-prog"><b>${sm.bis}</b>/${sm.total} BiS<span class="muted"> · ${sm.close} proche${sm.close > 1 ? "s" : ""} · ${sm.bag} en sac · ${sm.todo} à obtenir</span></div>
      <span class="grow"></span><span class="muted small">Sources : ${srcTxt} ${qtip("Clic sur un objet : comment l'obtenir. M = Method, W = Wowhead, I = Icy Veins. Clic droit sur tout objet de l'application : même panneau.")}</span></div>
    ${d.sources.length < 2 ? `<div class="muted small" style="margin:0 2px 10px">Source unique pour cette spé ${qtip("Listes Wowhead et Icy Veins ajoutées après collecte.")}</div>` : ""}
    <div id="bis-up">${haut}</div>
    <div class="bis-grid">${d.slots.map((s) => bisCard(s)).join("")}</div>`;
  $("#bis-spec").addEventListener("change", (e) => { CB.spec[state.key] = e.target.value; renderBis(); });
  $$("[data-bphase]", box).forEach((b) => b.addEventListener("click", () => { CB.phase = b.dataset.bphase; localStorage.setItem("bt.bisPhase", CB.phase); renderBis(); }));
  $$("[data-obtain]", box).forEach((el) => el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openObtain(Number(el.dataset.obtain)); }));
  hydrateIcons(box);
  // améliorations accessibles (calculées après l'affichage)
  call("upgradesForChar", { key: state.key, spec: CB.spec[state.key] }).then((u) => {
    const el = $("#bis-up");
    if (ver !== CB.ver || !el) return;
    if (!u?.upgrades?.length) { el.innerHTML = ""; return; }
    const EASE = { facile: "c-green", moyen: "c-yellow", difficile: "c-orange" };
    el.innerHTML = `<div class="rs-card wide bis-upcard"><h4>Accessible maintenant ${qtip("Meilleur objet obtenable dès maintenant, emplacement par emplacement.")}</h4>
      ${u.upgrades.map((x) => `<div class="bis-up" ${KEYS} data-obtain="${x.item.id}"><span class="tag ${EASE[x.ease] || ""}">${esc(x.ease)}</span> <b>${esc(x.label)}</b> :
        <img src="${icon()}" data-icon="item:${x.item.id}"><span class="q${x.item.quality ?? 1}" data-tt="item:${x.item.id}">${esc(x.item.name)}</span>
        <span class="muted small">${esc(x.how || "")}</span></div>`).join("")}</div>`;
    $$("[data-obtain]", el).forEach((n) => n.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openObtain(Number(n.dataset.obtain)); }));
    hydrateIcons(el);
  }).catch(() => {});
  // une ligne « comment l'obtenir » pour chaque objet à obtenir (calculée après l'affichage)
  for (const s of d.slots) {
    if (!s.best || s.state === "BiS") continue;
    const cle = `${state.key}|${s.best.id}`;
    call("howToGet", { id: s.best.id, key: state.key }).then((h) => {
      const el = $(`#bis-how-${s.slot}`);
      if (ver === CB.ver && el && h?.sources) el.textContent = CB.how[cle] = h.sources.filter((x) => x.type !== "hv").map((x) => x.summary)[0] || h.sources[0]?.summary || "";
    }).catch(() => {});
  }
}
function bisCard(s) {
  const b = s.best;
  const badges = (x) => x.sources.map((y) => `<span class="srcb ${/alternative/.test(y.from) ? "alt" : ""}" title="${esc(y.from)}${y.note ? " : " + esc(y.note) : ""}">${SRC_SHORT[y.from.replace(" (alternative)", "")] || "?"}</span>`).join("");
  return `<div class="bis-card ${STATE_CLS[s.state] || ""}">
    <div class="bis-slot">${esc(s.label)}<span class="bis-state">${esc(s.state)}</span></div>
    <div class="bis-now muted small">Porté : ${s.equipped ? `<span class="wowlink" data-tt="item:${s.equipped.id}" data-kind="item" data-id="${s.equipped.id}"><span class="q${s.equipped.quality ?? 1}">${esc(s.equipped.name || "?")}</span></span>` : "rien"}</div>
    ${b ? `<div class="bis-best" ${KEYS} data-obtain="${b.id}"><img src="${icon()}" data-icon="item:${b.id}"><div><div class="q${b.quality ?? 1}" data-tt="item:${b.id}">${esc(b.name)}</div>
      <div class="small">${badges(b)}${b.owned ? ` <span class="tag">possédé (${esc(b.ownedWhere.join(", "))})</span>` : ""}</div>
      ${s.state !== "BiS" ? `<div class="bis-how small muted" id="bis-how-${s.slot}">${esc(CB.how[`${state.key}|${b.id}`] ?? "…")}</div>` : ""}</div></div>
      ${s.list.length > 1 ? `<div class="bis-alts">${s.list.slice(1).map((x) => `<span class="bis-alt ${x.worn ? "worn" : ""}" ${KEYS} data-obtain="${x.id}" data-tt="item:${x.id}" title=""><img src="${icon()}" data-icon="item:${x.id}">${badges(x)}</span>`).join("")}</div>` : ""}`
      : `<div class="muted small">${s.twoHand ? "Rien : l'arme recommandée se tient à deux mains." : "Pas de recommandation."}</div>`}
  </div>`;
}

// ---- panneau « Comment l'obtenir »
let obtainTok = 0;
async function openObtain(id) {
  const tok = ++obtainTok;
  const pane = $("#obtain"), body = $("#obtain-body");
  pane.hidden = false;
  body.innerHTML = `<div class="loading">Recherche des sources…</div>`;
  const h = await call("howToGet", { id, key: state.key }).catch((e) => ({ error: e.message }));
  if (tok !== obtainTok) return;
  if (h.error) { body.innerHTML = `<div class="empty-note">${esc(h.error)}</div>`; return; }
  const placeLine = (p, label = "") => p ? `<div class="small">${label}${esc(p.name || "")}${p.zone ? ` · <span class="muted">${esc(p.zone)} ${p.x ?? ""}, ${p.y ?? ""}</span>` : ""}${p.uimap ? ` <button class="btn small ghost" data-gps-x="${p.x}" data-gps-y="${p.y}" data-gps-m="${p.uimap}" data-gps-n="${esc(p.name || "")}" data-gps-npc="${p.type === "npc" ? p.id : 0}">GPS</button>` : ""}</div>` : "";
  const sec = (s) => {
    if (s.type === "quête") return `<div class="dq"><div class="dq-h"><b>Quête</b><span class="pill">${s.done}/${s.total}</span><span class="muted small">${esc(s.summary)}</span></div>
      <ol class="dq-chain">${s.steps.map((c) => `<li class="st-${c.status.replace(/\s+/g, "-")}"><span class="dq-i">${STEP_ICON[c.status] || "•"}</span>
        <span class="wowlink" data-tt="quest:${c.id}" data-kind="quest" data-id="${c.id}">${esc(c.name)}</span> <span class="muted small">niv. ${esc(c.level ?? "?")}${c.req ? `, requis ${esc(c.req)}` : ""} · ${esc(c.status)}</span>
        ${c.place ? placeLine(c.place, c.status === "à rendre" || c.status === "en cours" ? "Rendre à " : "Donnée par ") : ""}</li>`).join("")}</ol></div>`;
    if (s.type === "donjon" || s.type === "butin") return `<div class="dq"><div class="dq-h"><b>${s.type === "donjon" ? "Donjon" : "Butin"}</b><span class="muted small">${esc(s.summary)}</span></div>
      ${s.mobs.map((m) => placeLine(m.place || { name: m.name }, "")).join("")}
      ${s.access?.length ? `<div class="small" style="margin-top:4px">${s.access.map((a) => `Accès : <b>${esc(a.nom)}</b> ${a.obligatoire ? "" : "(facultatif) "}<span class="pill">${esc(a.statut)}</span>${a.prochaine ? ` <span class="muted">→ ${esc(a.prochaine)}</span>` : ""}`).join("<br>")}</div>` : ""}</div>`;
    if (s.type === "marchand") return `<div class="dq"><div class="dq-h"><b>Marchand</b>${s.price ? ` <span>${esc(s.priceText || moneyShort(s.price))}</span>` : ""}</div>${s.vendors.map((v) => placeLine(v.place || { name: v.name, zone: v.zone })).join("")}</div>`;
    if (s.type === "fabrication") return `<div class="dq"><div class="dq-h"><b>${esc(s.profession)}</b><span class="muted small">${esc(s.summary)}</span></div>
      <div class="small">${s.reagents.map((x) => `${x.n}× <span class="wowlink" data-tt="item:${x.id}" data-kind="item" data-id="${x.id}">${esc(x.name || "?")}</span>${x.unit ? ` <span class="muted">(${moneyShort(x.unit)})</span>` : ""}`).join("<br>")}</div>
      ${s.cost ? `<div class="small">Coût des composants : ${moneyShort(s.cost)}</div>` : ""}${s.recipeItems?.length ? `<div class="small muted">Recette : ${s.recipeItems.map((r) => `<span class="wowlink" data-tt="item:${r.id}" data-kind="item" data-id="${r.id}">${esc(r.name || "?")}</span>`).join(", ")}</div>` : ""}</div>`;
    if (s.type === "coffre") return `<div class="dq"><div class="dq-h"><b>Coffre ou objet au sol</b></div>${s.objects.map((o) => placeLine(o.place || { name: o.name, zone: o.instance || o.zone })).join("")}</div>`;
    return `<div class="dq"><div class="dq-h"><b>${s.type === "hv" ? "Hôtel des ventes" : s.type === "contenant" ? "Contenant" : "Origine"}</b><span class="muted small">${esc(s.summary)}</span></div></div>`;
  };
  body.innerHTML = `<div class="price-head">${slotHTML({ id, quality: h.quality })}<div><div class="nm q${h.quality ?? 1}">${esc(h.name)}</div>
      <div class="muted small">niv. d'objet ${esc(h.ilvl ?? "?")}${h.reqLevel ? ` · niveau ${esc(h.reqLevel)} requis` : ""}${h.bound ? " · lié quand ramassé" : ""}</div></div></div>
    ${h.held?.length ? `<div class="obtain-held">Déjà possédé : ${h.held.map((x) => `${esc(charLabel(x.char))} ${x.count} (${esc(x.where)})`).join(", ")}</div>` : ""}
    <h4 class="acc-h">Comment l'obtenir</h4>${h.sources.map(sec).join("")}
    <button class="btn small" id="obtain-goal" style="margin-top:8px">Définir comme objectif</button>
    <button class="btn small ghost" id="obtain-ask" style="margin-top:8px">Demander un plan au Conseiller</button>`;
  hydrateIcons(body);
  $("#obtain-goal").addEventListener("click", () => setGoal("objet", id, h.name));
  $("#obtain-ask").addEventListener("click", () => { ask(`Comment j'obtiens [${h.name}](wow:item/${id}) le plus vite possible avec mon perso ? Donne les étapes dans l'ordre.`); closeObtain(); });
}
function closeObtain() { $("#obtain").hidden = true; }
$("#obtain-x").addEventListener("click", closeObtain);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#obtain").hidden) closeObtain(); });
// clic droit sur n'importe quel objet de l'app
document.addEventListener("contextmenu", (e) => {
  const el = e.target.closest('[data-tt^="item:"]');
  if (!el) return;
  e.preventDefault();
  if (Date.now() - TOUCH.lastLong < 1500) return;
  TOUCH.lastLong = Date.now();
  unpinTip(); tipFor = null; tipEl.classList.remove("show");
  openObtain(Number(el.dataset.tt.split(":")[1]));
});

// ================================================================= sessions de jeu (journaux du jeu, lus après la fermeture)
let sessSel = 0, sessKey = null;
async function renderSessions() {
  const box = $("#char-sessions"), key = state.key;
  const list = await call("sessions", { key, limit: 40 }).catch((e) => ({ error: e.message }));
  if (key !== state.key) return;
  if (list.error) { box.innerHTML = `<div class="empty-note">${esc(list.error)}</div>`; return; }
  if (!list.length) {
    box.innerHTML = `<div class="empty-note">Aucune session pour ce personnage ${qtip("Journaux de combat et de chat écrits par le jeu à sa fermeture. Le bilan apparaît ensuite.")}</div>`;
    return;
  }
  if (sessSel >= list.length || sessKey !== key) sessSel = 0;
  sessKey = key;
  const s = list[sessSel];
  const d = (iso) => new Date(iso).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const n = (x) => (x ?? 0).toLocaleString("fr-FR");
  box.innerHTML = `<div class="sess">
    <div class="sess-list">${list.map((x, i) => `<div class="sess-row ${i === sessSel ? "sel" : ""}" data-si="${i}"><b>${esc(d(x.start))}</b>
      <div class="muted small">${x.minutes} min · ${esc(x.zone || "?")} · ${x.killsTotal} tués${x.deaths.length ? ` · <span class="warn">${x.deaths.length} mort${x.deaths.length > 1 ? "s" : ""}</span>` : ""}${x.lootValue ? ` · ${moneyShort(x.lootValue)}` : ""}</div></div>`).join("")}</div>
    <div class="sess-detail">
      <h3>${esc(d(s.start))} <span class="muted small">${s.minutes} min · ${esc(s.zone || "")}</span></h3>
      <div class="kpis">
        <div class="kpi"><div class="label">Monstres tués</div><div class="v">${n(s.killsTotal)}</div><div class="muted small">${n(s.perHour.kills)} / heure</div></div>
        <div class="kpi"><div class="label">Butin</div><div class="v">${moneyShort(s.lootValue)}</div><div class="muted small">${moneyShort(s.perHour.loot)} / heure (au mieux PNJ ou HV)</div></div>
        <div class="kpi"><div class="label">XP</div><div class="v">${s.xpGain != null ? n(s.xpGain) : "—"}</div><div class="muted small">${s.perHour.xp != null ? `${n(s.perHour.xp)} / heure` : "pas d'instantané au début et à la fin"}</div></div>
        <div class="kpi"><div class="label">DPS moyen</div><div class="v">${n(s.combat.dps)}</div><div class="muted small">${s.combat.fights} combats · ${s.combat.minutes} min en combat</div></div>
        <div class="kpi"><div class="label">Dégâts</div><div class="v">${n(s.combat.dmgDone)}</div><div class="muted small">subis ${n(s.combat.dmgTaken)}${s.combat.healDone ? ` · soins ${n(s.combat.healDone)}` : ""}</div></div>
      </div>
      ${s.insights?.length ? `<div class="rs-card" style="margin:10px 0"><h4>À retenir</h4>${s.insights.map((x) => `<div class="small">• ${esc(x.text)}</div>`).join("")}</div>` : ""}
      ${s.deaths.length ? `<h4 class="acc-h">Morts</h4>${s.deaths.map((m) => `<div class="dq"><div class="dq-h"><b class="warn">${esc(new Date(m.t).toLocaleTimeString("fr-FR"))}</b><span class="muted small">${esc(m.zone || "")} · 10 dernières secondes</span></div>
        <table class="inv-t death"><tbody>${m.recap.map((r) => `<tr><td class="num muted">-${r.ago} s</td><td>${esc(r.from)}</td><td>${esc(r.spell)}</td><td class="num loss">${n(r.amount)}</td><td class="num muted">${r.hp != null ? `vie ${n(r.hp)}` : ""}</td></tr>`).join("")}</tbody></table></div>`).join("")}` : ""}
      <div class="sess-cols">
        <div><h4 class="acc-h">Sorts</h4><table class="inv-t"><thead><tr><th>Sort</th><th class="num">Lancers</th><th class="num">Dégâts</th><th class="num">Critiques</th></tr></thead><tbody>
          ${s.spells.map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${p.casts || ""}</td><td class="num">${p.dmg ? n(p.dmg) : p.heal ? `soin ${n(p.heal)}` : ""}</td><td class="num">${p.hits ? `${Math.round((p.crits / p.hits) * 100)} %` : ""}</td></tr>`).join("")}</tbody></table></div>
        <div><h4 class="acc-h">Monstres tués</h4><table class="inv-t"><tbody>${s.kills.map((k) => `<tr><td>${esc(k.name)}</td><td class="num">${k.n}</td></tr>`).join("") || `<tr><td class="muted">aucun</td></tr>`}</tbody></table>
          <h4 class="acc-h">Butin</h4><table class="inv-t"><tbody>${s.loot.map((l) => `<tr><td>${l.id ? `<span class="wowlink" data-tt="item:${l.id}" data-kind="item" data-id="${l.id}">${esc(l.name)}</span>` : esc(l.name)}</td><td class="num">${l.count}</td><td class="num">${l.value ? moneyShort(l.value) : ""}</td></tr>`).join("") || `<tr><td class="muted">rien d'enregistré</td></tr>`}</tbody></table></div>
      </div>
    </div></div>`;
  $$("[data-si]", box).forEach((el) => el.addEventListener("click", () => { sessSel = Number(el.dataset.si); renderSessions(); }));
}

// ================================================================= compte : tous les persos, ce qui demande une action, qui sait quoi
async function renderAccount() {
  const box = $("#char-account");
  if (!box.childElementCount) box.innerHTML = `<div class="empty-note">Lecture des personnages…</div>`;
  const d = await call("accountDashboard").catch((e) => ({ error: e.message }));
  if (d.error) { box.innerHTML = `<div class="empty-note">${esc(d.error)}</div>`; return; }
  const restTxt = (r) => !r ? `<span class="muted">niveau max</span>` : `<div class="restbar ${r.full ? "full" : ""}" title="${r.inn ? "en auberge : 5 % d'un niveau par 8 h" : "hors auberge : 4 fois moins vite"}"><i style="width:${Math.min(100, r.pctOfLevel / 1.5)}%"></i><b>${r.pctOfLevel} %</b></div>`;
  const cherche = $("#who-q")?.value || "", trouve = $("#who-res")?.innerHTML || "";
  box.innerHTML = `<div class="inv-sum">
      <div class="inv-card static"><span>Or du compte</span><b>${moneyShort(d.totalMoney)}</b><i>${d.chars.length} personnage${d.chars.length > 1 ? "s" : ""}</i></div>
      ${d.restPick ? `<div class="inv-card static"><span>À jouer pour son repos</span><b>${esc(charLabel(d.restPick.key))}</b><i>${d.restPick.pct} % d'un niveau en XP doublée</i></div>` : ""}
    </div>
    <div class="acct-grid">${d.chars.map((c) => `<div class="acct-card" data-ck="${esc(c.key)}">
      <div class="acct-h"><b style="color:${classColor(classFileOf(c.cls))}">${esc(charLabel(c.key))}</b><span class="muted small">niv. ${c.level}${c.xpPct != null && c.level < 60 ? ` · ${String(c.xpPct).replace(".", ",")} %` : ""} · ${esc(c.zone || "")}</span><span class="grow"></span><span class="muted small">${esc(ago(c.lastSeen))}</span><button class="btn small ghost acct-x" data-retire="${esc(c.key)}" title="Personnage supprimé, renommé ou transféré : ne plus le compter. Son historique est gardé, et il revient s'il est rejoué.">Retirer</button></div>
      <div class="acct-row"><span class="k" title="Estimé à cette minute : le repos monte hors ligne">Repos ≈</span>${restTxt(c.rested)}</div>
      <div class="acct-row"><span class="k">Or</span>${moneyShort(c.money)}<span class="k" style="margin-left:14px">Sacs</span>${c.bags.free}/${c.bags.size} libres${c.minDura != null ? `<span class="k" style="margin-left:14px">Usure</span><span class="${c.minDura <= 25 ? "warn" : ""}">${c.minDura} %</span>` : ""}</div>
      <div class="acct-row"><span class="k">Recharges</span>${c.cooldownsKnown ? (c.cooldowns.length ? c.cooldowns.map((x) => `<span class="tag ${x.ready ? "c-green" : ""}">${esc(x.name)} : ${x.ready ? "prête" : `${x.inH} h`}</span>`).join(" ") : `<span class="muted">aucune</span>`) : `<span class="muted">au prochain /reload</span>`}</div>
      <div class="acct-row"><span class="k">Verrous</span>${c.lockoutsKnown ? (c.lockouts.length ? c.lockouts.map((l) => `<span class="tag" title="réinitialisé dans ${l.inH} h">${esc(l.name)}${l.total ? ` ${l.done}/${l.total}` : ""}</span>`).join(" ") : `<span class="muted">aucun</span>`) : `<span class="muted">au prochain /reload</span>`}</div>
      ${c.mail.soon ? `<div class="acct-row"><span class="k">Courrier</span><span class="${c.mail.soon.days <= 3 ? "warn" : ""}">« ${esc(c.mail.soon.subject)} » expire dans ${String(c.mail.soon.days).replace(".", ",")} j</span></div>` : ""}
      ${c.todo.length ? `<ul class="acct-todo">${c.todo.map((t) => `<li class="t-${t.level}">${esc(t.text)}</li>`).join("")}</ul>` : ""}
    </div>`).join("")}</div>
    <h4 class="acc-h">Qui sait quoi ?</h4>
    <input class="input" id="who-q" placeholder="Recette, quête, faction ou objet…" style="width:100%;margin-bottom:10px">
    <div id="who-res"></div>`;
  $$("[data-retire]", box).forEach((b) => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Confirmer ?"; setTimeout(() => { b.dataset.armed = ""; b.textContent = "Retirer"; }, 4000); return; }
    const r = await call("characterRemove", { key: b.dataset.retire }).catch((x) => ({ error: x.message }));
    if (!r?.ok) return toast(`Personnage non retiré${r?.error ? ` : ${esc(r.error)}` : "."}`);
    await loadChars();
    renderAccount();
  }));
  $$(".acct-card", box).forEach((el) => el.addEventListener("click", async () => { state.key = el.dataset.ck; await loadChar(); }));
  let tm;
  const qui = async () => {
    const q = $("#who-q")?.value.trim();
    if (q === undefined) return;
    if (q.length < 2) { $("#who-res").innerHTML = ""; return; }
    const r = await call("whoKnows", { query: q }).catch((e) => ({ error: e.message }));
    if (r.error || !$("#who-res")) return;
    const by = {};
    for (const h of r.hits) (by[h.kind] ||= []).push(h);
    $("#who-res").innerHTML = r.hits.length ? Object.entries(by).map(([k, list]) => `<div class="dq"><div class="dq-h"><b>${esc(k)}</b><span class="muted small">${list.length}</span></div>
      <table class="inv-t"><tbody>${list.map((h) => `<tr><td>${esc(charLabel(h.char))}</td><td>${h.id ? `<span class="wowlink" data-tt="item:${h.id}" data-kind="item" data-id="${h.id}">${esc(h.what)}</span>` : h.questId ? `<span class="wowlink" data-tt="quest:${h.questId}" data-kind="quest" data-id="${h.questId}">${esc(h.what)}</span>` : esc(h.what)}</td><td class="muted">${esc(h.detail || "")}</td></tr>`).join("")}</tbody></table></div>`).join("")
      : `<div class="empty-note">Aucun résultat.</div>`;
  };
  $("#who-q").addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(qui, 250); });
  if (cherche) { $("#who-q").value = cherche; $("#who-res").innerHTML = trouve; qui(); }
}

// ================================================================= « Reprendre ma partie » (accueil du Conseiller)
async function fillResume() {
  const box = $("#resume"), key = state.key;
  if (!box || !key) return;
  const r = await call("resumeFor", { key }).catch(() => null);
  if (!r || r.error || key !== state.key || !box.isConnected) return;
  const gps = (p) => (p?.uimap ? ` <button class="btn small ghost" data-gps-x="${p.x}" data-gps-y="${p.y}" data-gps-m="${p.uimap}" data-gps-n="${esc(p.name || "")}" data-gps-npc="${p.type === "npc" ? p.id : 0}">GPS</button>` : "");
  const qlink = (id, name) => `<span class="wowlink" data-tt="quest:${id}" data-kind="quest" data-id="${id}">${esc(name)}</span>`;
  const ilink = (x) => `<span class="wowlink" data-tt="item:${x.id}" data-kind="item" data-id="${x.id}"><span class="q${x.quality ?? 1}">${esc(x.name)}</span></span>`;
  const cards = [];
  cards.push(`<div class="rs-card"><h4>Progression</h4>
    <div><b>${esc(charLabel(r.key))}</b> niv. ${r.level}${r.xpPct != null && r.level < 60 ? ` · ${String(r.xpPct).replace(".", ",")} %` : ""}</div>
    <div class="muted small">${esc(r.subzone ? `${r.subzone}, ` : "")}${esc(r.zone || "?")} · données ${esc(ago(r.updated))}</div>
    ${r.rested && r.level < 60 ? `<div class="small" style="margin-top:4px">Repos estimé : <b>${r.rested.pctOfLevel} %</b> d'un niveau en XP doublée</div>` : ""}
    ${r.last ? `<div class="small" style="margin-top:4px">Dernière session : ${r.last.minutes} min, ${r.last.kills} monstre${r.last.kills > 1 ? "s" : ""}${r.last.loot ? `, ${moneyShort(r.last.loot)} de butin` : ""}${r.last.deaths ? `, <span class="warn">${r.last.deaths} mort${r.last.deaths > 1 ? "s" : ""}</span>` : ""}</div>` : ""}</div>`);
  if (r.ready.length || r.almost.length) cards.push(`<div class="rs-card"><h4>Quêtes</h4>
    ${r.ready.length ? `<div class="small"><b class="ok">${r.ready.length} à rendre</b></div>${r.ready.slice(0, 4).map((q) => `<div class="small">• ${qlink(q.id, q.title)}${q.to ? ` <span class="muted">→ ${esc(q.to.name)}</span>${gps(q.to)}` : ""}</div>`).join("")}` : ""}
    ${r.almost.length ? `<div class="small" style="margin-top:4px"><b>Presque finies</b></div>${r.almost.map((q) => `<div class="small">• ${qlink(q.id, q.title)} <span class="muted">${q.pct} %</span></div>`).join("")}` : ""}</div>`);
  const acts = [...r.todo.map((t) => `<div class="small t-${t.level}">• ${esc(t.text)}</div>`)];
  if (r.sell && (r.sell.hv || r.sell.pnj)) acts.push(`<div class="small">• Vente des sacs : <b>≈ ${moneyShort(r.sell.hv)}</b> à l'HV (${pl(r.sell.nHv, "objet")}) + ${moneyShort(r.sell.pnj)} au PNJ <button class="btn small ghost" id="rs-sell">Voir</button></div>`);
  if (acts.length) cards.push(`<div class="rs-card"><h4>À faire</h4>${acts.join("")}</div>`);
  if (r.patches?.length) cards.push(`<div class="rs-card wide"><h4>Changements récents <span class="muted small">hotfixes officiels</span></h4>
    ${r.patches.map((p) => `<div class="small rs-patch"><span class="muted">${esc(frDay(p.date))} · ${esc(p.why)}</span><div>${esc(p.line.replace(/\*\*/g, ""))}</div></div>`).join("")}</div>`);
  if (r.here.length) cards.push(`<div class="rs-card wide"><h4>Dans la zone <span class="muted small">${esc(r.zone || "")}</span></h4>
    ${r.here.map((h) => `<div class="rs-here"><div>${qlink(h.id, h.name)} <span class="muted small">niv. ${h.level}${h.from ? ` · ${esc(h.from.name)}` : ""}</span>${gps(h.from)}</div>
      <div class="small">${h.rewards.length ? `Récompense : ${h.rewards.map(ilink).join(", ")}` : ""}${h.chainBest ? `${h.rewards.length ? " · " : ""}au bout de ${h.chainLen} quête${h.chainLen > 1 ? "s" : ""} : ${h.chainBest.items.map(ilink).join(", ")}` : ""}</div></div>`).join("")}</div>`);
  box.innerHTML = `<div class="rs-title">Reprendre la partie</div><div class="rs-grid">${cards.join("")}</div>`;
  hydrateIcons(box);
  $("#rs-sell")?.addEventListener("click", () => { show("inventory"); });
}

// ================================================================= mode donjon : ouvert tout seul en entrant dans une instance (liaison en direct)
const DMODE = { map: null, nameEn: null, all: false };
async function openDungeonMode(nameEn, auto = false) {
  const pane = $("#dmode"), body = $("#dmode-body");
  DMODE.nameEn = nameEn;
  pane.hidden = false;
  body.innerHTML = `<div class="loading">Préparation du donjon…</div>`;
  const key = state.key;
  const d = await call("dungeonMode", { key, nameEn }).catch((e) => ({ error: e.message }));
  if (DMODE.nameEn !== nameEn || key !== state.key) return;
  if (d.error) { body.innerHTML = `<div class="empty-note">${esc(d.error)}</div>`; return; }
  const ilink = (x) => `<span class="dm-item ${x.bis ? "bis" : ""} ${x.quest ? "quest" : ""}" data-tt="item:${x.id}" title=""><img src="${icon()}" data-icon="item:${x.id}">${x.bis || x.quest ? `<span class="q${x.quality ?? 1}">${esc(x.name)}</span>${x.bis ? ` <span class="tag c-yellow">BiS ${esc(x.bis.slot)}${x.bis.rank > 1 ? ` (n° ${x.bis.rank})` : ""}</span>` : ""}${x.quest ? ` <span class="tag c-green">quête</span>` : ""}` : ""}</span>`;
  const bosses = DMODE.all ? d.bosses : d.bosses.filter((b) => b.interest);
  body.innerHTML = `<div class="price-head"><img class="dm-ico" src="wowicon://large/inv_misc_key_03"><div><div class="nm">${esc(d.instance)}</div>
      <div class="muted small">${auto ? "Entrée détectée · " : ""}${d.bosses.length} boss · ${d.quests.length} quête${d.quests.length > 1 ? "s" : ""} à faire</div></div></div>
    ${!auto && d.prep ? `<div class="rs-card dm-prep"><h4>Préparation</h4>
      ${d.prep.checks.map((c) => `<div class="small ${c.ok ? "" : "warn"}">${c.ok ? "✓" : "⚠"} ${esc(c.text)}</div>`).join("")}
      ${d.prep.blockers.map((b) => `<div class="small warn">⚠ ${esc(b.nom)} : ${esc(b.statut)}${b.prochaine ? ` → ${esc(b.prochaine)}` : ""}</div>`).join("")}
      ${d.prep.take.length ? `<div class="small" style="margin-top:6px"><b>À prendre avant d'entrer</b></div>${d.prep.take.map((q) => `<div class="small">! <span class="wowlink" data-tt="quest:${q.id}" data-kind="quest" data-id="${q.id}">${esc(q.name)}</span> <span class="muted">· ${esc(q.where.name || "")}${q.where.zone ? `, ${esc(q.where.zone)}` : ""}</span>${q.where.uimap ? ` <button class="btn small ghost" data-gps-x="${q.where.x}" data-gps-y="${q.where.y}" data-gps-m="${q.where.uimap}" data-gps-n="${esc(q.where.name || "")}" data-gps-npc="${q.where.type === "npc" ? q.where.id : 0}">GPS</button>` : ""}</div>`).join("")}` : `<div class="small muted" style="margin-top:6px">Aucune quête à prendre dehors avant d'entrer.</div>`}
    </div>` : ""}
    ${d.access.length ? `<h4 class="acc-h">Accès</h4>${d.access.map((a) => `<div class="small">${ACC_ICON[a.statut] || "•"} <b>${esc(a.nom)}</b> <span class="pill">${esc(a.statut)}${a.statut === "en cours" ? ` ${a.fait}/${a.total}` : ""}</span>${a.prochaine ? ` <span class="muted">→ ${esc(a.prochaine.texte)}</span>` : ""}${a.alerte ? ` <span class="warn">⚠ ${esc(a.alerte)}</span>` : ""}</div>`).join("")}` : ""}
    ${d.bisHere.length ? `<h4 class="acc-h">BiS disponible ici</h4>${d.bisHere.map((x) => `<div class="small">${ilink(x)} <span class="muted">· ${esc(x.boss)}</span></div>`).join("")}` : ""}
    ${d.quests.length ? `<h4 class="acc-h">Quêtes du donjon</h4>${d.quests.slice(0, 14).map((q) => `<div class="small">${STEP_ICON[q.status] || "•"} <span class="wowlink" data-tt="quest:${q.id}" data-kind="quest" data-id="${q.id}">${esc(q.name)}</span> <span class="muted">${esc(q.status)}${q.next ? ` · ${esc(q.next)}` : ""}</span></div>`).join("")}` : ""}
    <h4 class="acc-h">Boss <span class="muted small"><label><input type="checkbox" id="dm-all" ${DMODE.all ? "checked" : ""}> tous (${d.bosses.length})</label></span></h4>
    ${bosses.length ? bosses.map((b) => `<div class="dm-boss ${b.interest ? "hot" : ""}"><div class="dm-bn">${b.npc ? `<span class="wowlink" data-tt="npc:${b.npc}" data-kind="npc" data-id="${b.npc}">${esc(b.nameFr || b.name)}</span>` : esc(b.nameFr || b.name)}${b.wing ? ` <span class="muted small">${esc(b.wing)}</span>` : ""}</div>
      <div class="dm-loot">${b.loot.map(ilink).join("")}</div></div>`).join("") : `<div class="muted small">Aucun boss avec un objet utile. Liste complète : « tous ».</div>`}`;
  $("#dm-all").addEventListener("change", (e) => { DMODE.all = e.target.checked; openDungeonMode(nameEn, auto); });
  hydrateIcons(body);
}
function closeDungeonMode() { $("#dmode").hidden = true; DMODE.nameEn = null; }
$("#dmode-x").addEventListener("click", () => { DMODE.auto = false; closeDungeonMode(); });
// appelé par la liaison en direct à chaque image : entrée et sortie d'instance
async function dungeonLive(instMap) {
  if (instMap === DMODE.map) return;
  DMODE.map = instMap;
  if (!instMap) { if (DMODE.auto) { closeDungeonMode(); DMODE.auto = false; } return; }
  const dg = await call("dungeonForInstance", { map: instMap }).catch(() => null);
  if (DMODE.map !== instMap) return; // sorti (ou changé d'instance) pendant la recherche
  if (!dg || dg.unknown || !dg.name_en) { toast(`<b>Instance</b> : ${esc(dg?.name || `#${instMap}`)}`); return; }
  DMODE.auto = true;
  openDungeonMode(dg.name_en, true);
}

window.__dungeonLive = dungeonLive; // diagnostic : simuler une entrée d instance

// ================================================================= objectif actif (barre de gauche) : une seule prochaine étape, partout
async function renderGoal() {
  const box = $("#goal-box"), key = state.key;
  if (!box || !key) return;
  const g = await call("goalStatus", { key }).catch(() => null);
  if (key !== state.key) return;
  if (!g) {
    box.innerHTML = `<div class="goal-empty"><span class="muted small">Aucun objectif.</span> <button class="btn small ghost" id="goal-pick">Choisir</button></div>`;
    $("#goal-pick").addEventListener("click", goalPicker);
    return;
  }
  const p = g.next?.place;
  box.innerHTML = `<div class="goal-h"><span class="label">Objectif</span><span class="grow"></span><button class="btn small ghost" id="goal-x" title="Retirer l'objectif">✕</button></div>
    <div class="goal-t ${g.done ? "ok" : ""}">${g.done ? "✓ " : ""}${esc(g.label || "?")}${g.progress ? ` <span class="muted small">${esc(g.progress)}</span>` : ""}</div>
    ${g.next ? `<div class="goal-n small">${g.done ? "" : "→ "}${esc(g.next.text)}${p?.uimap ? ` <button class="btn small ghost" data-gps-x="${p.x}" data-gps-y="${p.y}" data-gps-m="${p.uimap}" data-gps-n="${esc(p.name || "")}" data-gps-npc="${p.type === "npc" ? p.id : 0}">GPS</button>` : p?.name ? ` <span class="muted">(${esc(p.name)}${p.zone ? `, ${esc(p.zone)}` : ""})</span>` : ""}</div>` : ""}`;
  $("#goal-x").addEventListener("click", async () => { await call("clearGoal", { key: state.key }); renderGoal(); });
}
async function setGoal(kind, target, label) {
  const r = await call("setGoal", { key: state.key, kind, target, label }).catch((e) => ({ error: e.message }));
  if (r?.error) { toast(esc(r.error)); return; }
  toast(`<b>Objectif</b> : ${esc(r.label || label || "")}${r.next ? `<div class="muted small">→ ${esc(r.next.text)}</div>` : ""}`);
  renderGoal();
}
function goalPicker() {
  const metiers = Object.keys(state.raw?.professions || {}).filter((n) => (state.raw?.skills || []).some((s) => s.name === n));
  const box = $("#goal-box");
  box.innerHTML = `<div class="goal-pick">
    <div class="small muted">Nouvel objectif ${qtip("Objet : clic droit sur l'objet. Clé : onglet Accès.")}</div>
    <div class="goal-row"><span>Niveau</span><input class="input small" id="gp-lvl" type="number" min="2" max="60" value="${Math.min(60, (state.raw?.level || 1) + 1)}"><button class="btn small" data-gp="niveau">OK</button></div>
    <div class="goal-row"><span>Or (po)</span><input class="input small" id="gp-or" type="number" min="1" value="100"><button class="btn small" data-gp="or">OK</button></div>
    ${metiers.length ? `<div class="goal-row"><span>Métier</span><select class="input small" id="gp-prof">${metiers.map((n) => `<option>${esc(n)}</option>`).join("")}</select><input class="input small" id="gp-rank" type="number" min="1" max="300" value="300"><button class="btn small" data-gp="metier">OK</button></div>` : `<div class="small muted">Métier : ouvrir une fois sa fenêtre en jeu.</div>`}
    <button class="btn small ghost" id="gp-cancel">Annuler</button></div>`;
  $("#gp-cancel").addEventListener("click", renderGoal);
  $$("[data-gp]", box).forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.gp;
    if (k === "niveau") setGoal("niveau", $("#gp-lvl").value, `niveau ${$("#gp-lvl").value}`);
    if (k === "or") { const po = Number($("#gp-or").value); if (!(po > 0)) return toast("Montant d'or requis."); setGoal("or", Math.round(po * 10000), `${po} po`); }
    if (k === "metier") setGoal("metier", `${$("#gp-prof").value}:${$("#gp-rank").value}`, `${$("#gp-prof").value} ${$("#gp-rank").value}`);
  }));
}

// ================================================================= addons : revenir à une version sauvegardée
$("#addon-backups")?.addEventListener("click", openBackups);
async function openBackups() {
  const tok = ++obtainTok;
  const pane = $("#obtain"), body = $("#obtain-body");
  pane.hidden = false;
  body.innerHTML = `<div class="loading">Lecture des sauvegardes…</div>`;
  const all = await call("addonBackups").catch((e) => ({ error: e.message }));
  if (tok !== obtainTok) return;
  if (all.error) { body.innerHTML = `<div class="empty-note">Sauvegardes illisibles : ${esc(all.error)}</div>`; return; }
  // seulement les versions différentes de celle installée (les vrais retours en arrière), 3 au plus par addon
  const by = new Map();
  for (const b of all) {
    if (b.version && b.installed && b.version === b.installed) continue;
    const l = by.get(b.folder) || [];
    if (l.length < 3 && !l.some((x) => x.version === b.version)) l.push(b);
    by.set(b.folder, l);
  }
  const draw = (q = "") => {
    const n = q.toLowerCase();
    const list = [...by.entries()].filter(([f]) => !n || f.toLowerCase().includes(n)).sort((x, y) => x[0].localeCompare(y[0]));
    $("#bk-list").innerHTML = list.length ? list.map(([f, l]) => `<div class="dq"><div class="dq-h"><b>${esc(f)}</b><span class="muted small">installé : ${esc(l[0].installed || (l[0].present ? "?" : "absent"))}</span></div>
      ${l.map((b) => `<div class="small" style="display:flex;gap:8px;align-items:center;margin-top:3px"><span>${esc(b.version || "version inconnue")}</span><span class="muted">sauvegardé le ${esc(frDay(b.date))}</span><span class="grow"></span><button class="btn small ghost" data-bk="${esc(b.path)}" data-bkn="${esc(f)}" data-bkv="${esc(b.version || "")}">Restaurer</button></div>`).join("")}</div>`).join("")
      : `<div class="empty-note">Aucune ancienne version différente de celle installée.</div>`;
    $$("[data-bk]", body).forEach((btn) => btn.addEventListener("click", () => {
      const el = document.createElement("div");
      el.className = "frame toast confirm";
      el.innerHTML = `Remettre <b>${esc(btn.dataset.bkn)}</b> en version <b>${esc(btn.dataset.bkv || "?")}</b> ?<div class="muted small">Version installée sauvegardée avant restauration.</div><div class="confirm-btns"><button class="btn small" data-ok>Restaurer</button><button class="btn small ghost" data-no>Annuler</button></div>`;
      $("#toasts").appendChild(el);
      el.querySelector("[data-no]").addEventListener("click", () => el.remove());
      el.querySelector("[data-ok]").addEventListener("click", async (ev) => {
        ev.currentTarget.disabled = true;
        const r = await call("addonRestore", { path: btn.dataset.bk }).catch((e) => ({ error: e.message }));
        el.remove();
        toast(r.error ? esc(r.error) : `<b>${esc(r.folder)}</b> remis en ${esc(r.restored || "?")}<div class="muted small">${esc(r.note)}</div>`);
        openBackups(); loadAddons?.();
      });
    }));
  };
  body.innerHTML = `<h3>Revenir en arrière ${qtip("Versions sauvegardées avant chaque mise à jour. Seules celles différentes de la version installée sont listées.")}</h3><div class="muted small" style="margin-bottom:8px">${pl(all.length, "dossier sauvegardé", "dossiers sauvegardés")}</div>
    <input class="input" id="bk-q" placeholder="Chercher un addon…" style="width:100%;margin-bottom:8px"><div id="bk-list"></div>`;
  $("#bk-q").addEventListener("input", (e) => draw(e.target.value));
  draw();
  // place prise par les anciennes sauvegardes : rien n'est supprimé sans confirmation
  const old = await call("addonBackupsClean", { dry: true }).catch(() => null);
  if (!old?.count || !$("#bk-list")) return;
  const size = (n) => (n > 1e9 ? `${(n / 1e9).toFixed(1).replace(".", ",")} Go` : `${Math.max(1, Math.round(n / 1e6))} Mo`);
  const bar = document.createElement("div");
  bar.className = "small muted"; bar.style.cssText = "display:flex;gap:8px;align-items:center;margin:10px 0 0";
  bar.innerHTML = `<span class="grow">${old.count} sauvegarde${old.count > 1 ? "s" : ""} au-delà des ${old.keep} plus récentes par dossier (${size(old.bytes)})</span><button class="btn small ghost">Supprimer…</button>`;
  $("#bk-list").after(bar);
  bar.querySelector("button").addEventListener("click", () => {
    const el = document.createElement("div");
    el.className = "frame toast confirm";
    el.innerHTML = `Supprimer <b>${old.count}</b> ancienne${old.count > 1 ? "s" : ""} sauvegarde${old.count > 1 ? "s" : ""} d'addons (${size(old.bytes)}) ?<div class="muted small">Les ${old.keep} plus récentes de chaque dossier sont gardées. Suppression définitive.</div><div class="confirm-btns"><button class="btn small" data-ok>Supprimer</button><button class="btn small ghost" data-no>Annuler</button></div>`;
    $("#toasts").appendChild(el);
    el.querySelector("[data-no]").addEventListener("click", () => el.remove());
    el.querySelector("[data-ok]").addEventListener("click", async (ev) => {
      ev.currentTarget.disabled = true;
      const r = await call("addonBackupsClean", { dry: false }).catch((e) => ({ error: e.message }));
      el.remove();
      toast(r.error ? esc(r.error) : `<b>${r.count}</b> sauvegarde${r.count > 1 ? "s" : ""} supprimée${r.count > 1 ? "s" : ""}`);
      openBackups();
    });
  });
}


// ================================================================= Signaler un bug
// Rapport préparé ici et envoyé en un clic par main.js (bug:send), sans compte. « Voir ce qui sera envoyé » montre le texte exact.
// Pseudos cachés partout, dans le texte et dans la capture : les persos du joueur, leur royaume et leur guilde, les contacts de MP, les expéditeurs de courrier.
let bugMask = nameMask([]), bugConnus = null; // bugConnus : noms rendus par le moteur, gardés s'il tombe en panne ensuite. null : liste incomplète, rien ne part
async function bugNames() {
  const raw = state.raw || {}, parts = (n) => [n, String(n || "").split("-")[0], String(n || "").trim().split(/[ -]/)[0]]; // « Joueur-Royaume », « Prénom Nom » affiché par son prénom
  // ce que l'interface connaît est masqué tout de suite, moteur en panne ou non
  const pose = () => { bugMask = nameMask([...(state.chars || []).flatMap((c) => [c.key, c.name, c.realm, String(c.key || "").split("-").pop()]), raw.name, raw.realm, raw.guild?.name,
    ...(Array.isArray(raw.mail) ? raw.mail : []).flatMap((m) => parts(m.sender)), ...(bugConnus?.noms || []).flatMap(parts), ...(bugConnus?.entiers || []),
    ...[...(LIVE.groupVus || []), ...Object.values(LIVE.groupNames || {}), ...liveGroup().map((g) => g.name)].flatMap(parts)]); };
  pose();
  const lu = call("bugNoms").then((r) => { if (r) { bugConnus = r; pose(); } }); // moteur muet : pas plus de 5 s d'attente, sa réponse servira quand même
  await Promise.race([lu, new Promise((_, non) => setTimeout(non, 5000, new Error("Moteur sans réponse.")))]).catch((e) => { if (!bugConnus) throw e; });
}
const bugClean = (t) => bugMask(pathMask(t), "<pseudo>");
// capture de l'app au moment du clic : pseudos masqués ; messages privés et screens du jeu collés, floutés en entier
let bugShot = null; // { ok, thumb } ou { ok: false, error }
async function bugCapture() {
  let undo = null;
  try {
    await bugNames();
    undo = maskPage(document.body, bugMask, '#mp-contacts .contact, .wline .txt, .wline .who, img[src^="screen:"], .attach img');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); // le masque est à l'écran
    const r = await G.bug.capture();
    return r.ok && !r.masked ? { ok: false, error: "exe plus ancien que l'interface : masque non vérifié" } : r;
  } catch (e) { return { ok: false, error: e?.message || String(e) }; } finally { undo?.(); }
}
async function bugReport(text) {
  await bugNames().catch(() => {}); // liste incomplète : l'aperçu masque ce qui est connu, l'envoi et la copie sont refusés
  const info = await G.bug.info().catch(() => ({}));
  const ctx = await Promise.race([call("bugContext", { key: state.key }), new Promise((_, non) => setTimeout(non, 5000, new Error("Moteur sans réponse.")))]).catch((e) => ({ quests: [], events: [], error: e?.message || String(e) }));
  const r = state.raw, d = GUIDE.data;
  const VIEW_FR = { chat: "Conseiller", guide: "Guide", character: "Personnage", quests: "Journal de quêtes", access: "Accès", map: "Carte", inventory: "Sacs et banque", ah: "Hôtel des ventes", whispers: "Messages privés", addons: "Addons", settings: "Réglages" };
  const where = [`Onglet : ${VIEW_FR[state.view] || state.view}${document.body.classList.contains("map-full") ? " (plein écran)" : ""}`,
    GUIDE.on && d && !d.none ? `Guide : ${d.guide || "?"} (${d.guideId || "?"}), étape ${d.step == null ? "?" : etapeDe(d)}${d.lines?.length ? ` : « ${d.lines.map((l) => l.text).join(" | ").slice(0, 200)} »` : ""}` : null].filter(Boolean);
  const tech = [`BigiTools ${info.version || "?"}${info.installed ? " (installé)" : ""} · ${info.platform === "win32" ? "Windows" : info.platform === "darwin" ? "Mac" : info.platform} ${info.os || ""} ${info.arch || ""}`,
    r ? `Personnage : ${r.race || "?"} ${r.class || r.classFile || "?"} niv. ${r.level ?? "?"} (${r.faction || "?"})` : null,
    ctx.bigiui ? `BigiUI ${ctx.bigiui.version}, session enregistrée le ${ctx.bigiui.session}` : null,
    state.status?.dataAge ? `Données du jeu : ${state.status.dataAge}` : null].filter(Boolean);
  const errs = BUG_ERRS.slice(-12);
  const body = [`### Ce qui s'est passé`, text || "(à compléter)", "", `### Où`, ...where.map((x) => `- ${x}`),
    ...(bugShot?.ok ? [] : ["", `(capture impossible : ${bugShot?.error || "?"})`]),
    "", "### Quêtes en cours", ...(ctx.quests.length ? ctx.quests.map((x) => `- ${x}`) : [ctx.error ? `(illisibles : ${ctx.error})` : "(aucune)"]),
    "", "### Infos techniques", ...tech.map((x) => `- ${x}`), ...(errs.length ? ["", "Dernières erreurs :", "```", ...errs, "```"] : []),
    ...(ctx.bigiui?.erreurs.length ? ["", "Erreurs de BigiUI :", "```", ...ctx.bigiui.erreurs, "```"] : []),
    "", "### Dernières actions", "```", ...(ctx.events.length ? ctx.events : ["(aucune)"]), "```"].join("\n");
  return bugClean(body);
}
// Moteur jamais démarré : la liste des pseudos manque, le rapport complet n'est pas sûr. Rapport réduit, seulement à copier : texte tapé, versions,
// erreurs dont chaque mot est connu (BUG_MOTS). Les passages entre guillemets sont retirés ; un chemin, un nom ou un mot inconnu écarte la ligne entière.
const BUG_MOTS = new Set(`a absente app arrêté at aucune base bigiui busy call constant copyfile Cannot database data date de defined directory disk disque du end Error EACCES EBUSY EIO ENOENT ENOSPC ENOTFOUND EPERM
  ECONNREFUSED ECONNRESET ETIMEDOUT exceeded Failed failed fetch fichier file full function image in input interface Invalid is iterable jeu js JSON length locked loop malformed Maximum mkdir Moteur moteur no not null number object of open or
  operation permitted plein position properties property pseudo RangeError read reading redémarré ReferenceError rename réessayer réponse resource sans Script set setting size SQLITE_BUSY SQLITE_CORRUPT SQLITE_FULL stack string such SyntaxError
  table the timeout to token TypeError undefined Unexpected unlink value`.split(/\s+/));
function bugErreurSure(l) {
  const t = bugClean(l).replace(/^\d\d:\d\d:\d\d moteur [a-z]\w* : /i, (m) => m.replace(/ moteur \w+/, " moteur")) // nom de la demande : inutile
    .replace(/«[^«»]*»|“[^“”]*”|"[^"]*"|'[^']*'|`[^`]*`/g, "[…]");
  return (t.match(/[\p{L}\p{N}_]+/gu) || []).every((m) => /^\d{1,5}$/.test(m) || BUG_MOTS.has(m)) ? t : null;
}
async function bugReduit(text) {
  const info = await G.bug.info().catch(() => ({})), errs = BUG_ERRS.slice(-12), sures = errs.map(bugErreurSure).filter(Boolean), hors = errs.length - sures.length;
  const corps = bugClean([`### Ce qui s'est passé`, text || "(à compléter)", "", "### Versions", `- BigiTools ${info.version || "?"}${info.installed ? " (installé)" : ""} · ${info.platform === "win32" ? "Windows" : info.platform === "darwin" ? "Mac" : info.platform || "?"} ${info.os || ""} ${info.arch || ""}`,
    "", "### Dernières erreurs", ...(sures.length ? ["```", ...sures, "```"] : ["(aucune)"]), ...(hors ? [`(${hors} ligne${hors > 1 ? "s" : ""} laissée${hors > 1 ? "s" : ""} de côté)`] : []), "", "(rapport réduit : moteur indisponible)"].join("\n"));
  return G.bug.apercu ? G.bug.apercu(corps).catch(() => corps) : corps; // dernier filtre de main.js compris : l'aperçu est le texte copié
}
let bugVu = null; // { texte, corps } : rapport réduit affiché, copié tel quel au clic suivant
function bugMontre(vu) {
  bugVu = vu;
  $("#bug-copy").textContent = vu ? "Copier ce rapport réduit" : "Copier le rapport";
  $("#bug-avert").hidden = !vu;
  $("#bug-avert").textContent = vu ? "Moteur indisponible : envoi impossible, la liste des pseudos à masquer manque. Rapport réduit ci-dessous, sans capture, sans quêtes ni actions. Un pseudo tapé dans le texte peut y rester : à relire avant de copier. Rien n'est encore copié." : "";
  $("#bug-thumb").hidden = !!vu || !bugShot?.thumb;
  if (vu) { $("#bug-prev").textContent = vu.corps; $("#bug-det").open = true; }
}
async function bugOpen() {
  $("#w-bug").disabled = true;
  bugShot = await bugCapture(); // l'écran tel qu'il était au moment du clic, avant le formulaire
  bugMontre(null); $("#bug-thumb").src = bugShot.thumb || "";
  $("#w-bug").disabled = false;
  $("#bug-dlg").hidden = false;
  $("#bug-txt").focus();
  await bugApercu();
}
async function bugApercu() { const t = await bugReport($("#bug-txt").value.trim()); if (!bugVu) $("#bug-prev").textContent = t; }
$("#w-bug").addEventListener("click", bugOpen);
$("#bug-x").addEventListener("click", () => ($("#bug-dlg").hidden = true));
$("#bug-dlg").addEventListener("click", (e) => { if (e.target.id === "bug-dlg") $("#bug-dlg").hidden = true; });
$("#bug-txt").addEventListener("change", bugApercu);
$("#bug-txt").addEventListener("input", () => { if (bugVu) bugMontre(null); }); // texte changé : l'aperçu ne vaut plus
$("#bug-send").addEventListener("click", async () => {
  const text = $("#bug-txt").value.trim();
  if (text.length < 5) { $("#bug-txt").focus(); return toast("Description du problème requise."); }
  const btn = $("#bug-send"); btn.disabled = true; btn.textContent = "Envoi…";
  const body = await bugReport(text);
  if (!bugConnus) { btn.disabled = false; btn.textContent = "Envoyer"; return toast("Rapport non envoyé : la liste des pseudos à masquer n'est pas disponible. Réessayer dans un instant, ou « Copier le rapport » pour une version réduite."); }
  const r = await G.bug.send({ title: bugClean(`[Bug] ${text.replace(/\s+/g, " ").slice(0, 70)}`), body, withShot: !!bugShot?.ok }).catch((e) => ({ ok: false, error: e?.message || String(e) }));
  btn.disabled = false; btn.textContent = "Envoyer";
  if (!r.ok) return toast(`Envoi impossible (${esc(r.error)}). Utiliser « Copier le rapport ».`); // le texte reste dans la fenêtre
  $("#bug-dlg").hidden = true; $("#bug-txt").value = "";
  toast(r.queued ? "Service injoignable : rapport conservé, envoi automatique ultérieur." : "Rapport envoyé.");
});
$("#bug-copy").addEventListener("click", async () => {
  const text = $("#bug-txt").value.trim();
  if (bugVu?.texte === text && Date.now() - bugVu.quand < 1000) return; // double-clic : l'aperçu n'a pas encore été lu
  if (bugVu?.texte === text) { await G.bug.copy(bugVu.corps); return toast("Rapport réduit copié, sans capture."); }
  const btn = $("#bug-copy"); btn.disabled = true;
  try { await bugNames().catch(() => {}); if (!bugConnus) { const corps = await bugReduit(text); return bugMontre({ texte: text, corps, quand: Date.now() }); } } finally { btn.disabled = false; }
  const body = await bugReport(text);
  bugMontre(null);
  await G.bug.copy(body);
  toast("Rapport copié. Capture enregistrée à part : clic pour ouvrir son dossier.", () => G.bug.showShot());
});
// icône : celle de l'aide de Blizzard, extraite du jeu ; en attendant, un insecte dessiné
{
  const svg = `<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#6fb6ff" d="M12 5a3 3 0 0 1 3 3v.3A5 5 0 0 1 17 12v1h3v2h-3v1c0 .3 0 .7-.1 1H20v2h-3.7A5 5 0 0 1 12 22a5 5 0 0 1-4.3-3H4v-2h3.1L7 16v-1H4v-2h3v-1a5 5 0 0 1 2-3.7V8a3 3 0 0 1 3-3zM9 3l1.5 1.5M15 3l-1.5 1.5" stroke="#6fb6ff" stroke-width="1.5"/></svg>`;
  const imgs = [$("#w-bug-img"), $(".bug-ic")];
  const fallback = (img) => { if (img.hidden) return; img.hidden = true; img.insertAdjacentHTML("afterend", `<span class="bug-svg">${svg}</span>`); };
  for (const img of imgs) {
    img.addEventListener("error", () => fallback(img));
    if (img.complete && !img.naturalWidth) fallback(img); // image en échec avant ce script : l’événement « error » est déjà passé
  }
  G.onAssets?.(() => { for (const img of imgs) { if (img.nextElementSibling?.matches(".bug-svg")) img.nextElementSibling.remove(); img.hidden = false; img.src = `btasset://a/ui/bug-help.png?${Date.now()}`; } });
}


// ================================================================= plan d'un métier : objectif, coût, achats d'abord, validation
async function profPlanOpen(guideId, startTarget) {
  const p0 = await call("profPlan", { key: state.key, guide: guideId, target: startTarget || 300, pos: qgBlockPos() }).catch(() => null);
  if (!p0 || !p0.craft) return "plain"; // métier de récolte : pas de composants à acheter
  const dlg = $("#pp-dlg"), box = $("#pp-box");
  let p = p0;
  const caps = [75, 150, 225, 300].filter((c) => c > p.cur);
  const cost = (c) => (c == null ? `<span class="muted">prix relevé à la visite chez le maître</span>` : esc(fmtMoney(c)));
  const stopName = { ah: "Hôtel des ventes", vendor: "Marchand", trainer: "Maître" };
  const render = () => {
    const short = p.money < p.totals.all;
    box.innerHTML = `<div class="bug-head"><img src="wowicon://large/${GD_PROF_IC[Object.keys(GD_PROF_IC).find((k) => guideId.includes(k))] || "trade_blacksmithing"}" class="bug-ic" alt=""><b>${esc(p.skill)} : plan</b><span class="grow"></span><button class="btn small ghost" id="pp-x">✕</button></div>
      <div class="pp-goal">${p.cur >= 300 ? `Rang actuel : <b>${p.cur}</b> · métier au maximum` : `Rang actuel : <b>${p.cur}</b>. Objectif :
        ${caps.map((c) => `<button class="btn small ${p.target === c ? "on" : "ghost"}" data-pt="${c}">${c}</button>`).join("")}
        <input class="input" type="number" id="pp-t" min="${p.cur + 1}" max="300" value="${p.target}">`}</div>
      <div class="pp-total"><div><span class="muted small">Coût estimé ${qtip("Prix HV : derniers relevés TSM. Crafts ratés ou chanceux : quantités légèrement différentes.")}</span><b>${esc(p.text.all)}</b></div>
        <div class="pp-split small"><span>HV ${esc(p.text.ah)}</span><span>marchands ${esc(p.text.vendor)}</span><span>formations ${p.train.length ? (p.train.some((t) => t.cost == null) ? "?" : esc(p.text.train)) : "aucune"}</span><span>recettes ${p.recipes.length ? (p.recipes.some((r) => r.cost == null) ? "?" : esc(p.text.recipes)) : "aucune"}</span></div>
        <div class="small ${short ? "pp-warn" : "muted"}">Or disponible : ${esc(fmtMoney(p.money || 0))}${short ? ` · manque ≈ ${esc(fmtMoney(p.totals.all - (p.money || 0)))}` : ""}</div></div>
      <div class="pp-sec">1. Achats ${qtip("Première étape du guide : tous les achats en une fois.")}</div>
      ${p.stops.filter((st) => st.kind !== "trainer").map((st, k) => `<div class="pp-stop"><div class="pp-stop-h">${k + 1}. ${esc(stopName[st.kind] || "")} · ${esc(st.name || "")} <span class="muted">(${esc(st.where || "?")})${st.secs != null ? ` · ${st.secs < 90 ? `${st.secs} s` : `${Math.round(st.secs / 60)} min`} de trajet` : ""}</span></div>
        ${p.buy.filter((l) => (l.npcName || "") === (st.name || "") && (st.kind === "ah" ? l.src === "ah" : l.src === "vendor")).map((l) => `<div class="pp-row"><span>${l.n} × ${esc(l.name)}</span><span class="muted">${esc(fmtMoney(l.total || 0))}</span></div>`).join("")}</div>`).join("")}
      ${(() => { // achats dont le guide ne donne pas le lieu : dits quand même, ils sont dans le total
        const places = p.stops.filter((st) => st.kind !== "trainer"), reste = p.buy.filter((l) => l.src !== "unknown" && !places.some((st) => (l.npcName || "") === (st.name || "") && st.kind === l.src));
        return reste.length ? ["ah", "vendor"].map((k) => { const ls = reste.filter((l) => l.src === k); return ls.length ? `<div class="pp-stop"><div class="pp-stop-h">${esc(stopName[k])}</div>${ls.map((l) => `<div class="pp-row"><span>${l.n} × ${esc(l.name)}</span><span class="muted">${esc(fmtMoney(l.total || 0))}</span></div>`).join("")}</div>` : ""; }).join("")
          : places.length || p.unknown.length ? "" : `<div class="muted small">Aucun achat nécessaire.</div>`; })()}
      ${p.unknown.length ? `<div class="pp-warn small">Sans prix à l'HV (à farmer ou à guetter) : ${esc(p.unknown.join(", "))}</div>` : ""}
      ${p.farm.length ? `<div class="pp-sec">À récolter (métier de récolte)</div><div class="small muted">${esc(p.farm.map((f) => `${f.n} × ${f.name}`).join(" · "))}</div>` : ""}
      <div class="pp-sec">2. ${p.cur >= 300 ? "Fabrication" : `Fabrication jusqu'à ${p.target}`}</div>
      ${p.train.length ? p.train.map((t) => `<div class="pp-row"><span>Formation ${esc(t.name)}${t.tooLow ? ` <span class="pp-warn">· niveau ${t.level} requis (actuel : ${p.level})</span>` : ` <span class="muted">· niveau ${t.level}</span>`}</span><span>${cost(t.cost)}</span></div>`).join("") : ""}
      <div class="pp-row"><span>${p.recipes.length} recette${p.recipes.length > 1 ? "s" : ""} à apprendre au fil du guide</span><span>${p.recipes.some((r) => r.cost == null) ? cost(null) : esc(p.text.recipes)}</span></div>
      ${(() => { const other = [...new Map(p.recipes.filter((r) => r.otherTrainer && r.trainer).map((r) => [r.trainer, r])).values()];
        return other.length ? `<div class="small pp-note">Changement de maître en route : ${other.map((r) => `${esc(r.trainer)} (${esc(r.where || "?")})`).join(", ")} ${qtip("Le guide y mène au bon moment, par le chemin le plus court.")}</div>` : ""; })()}
      <div class="bug-btns"><span class="grow"></span>
        <button class="btn small ghost" id="pp-cancel">Annuler</button><button class="btn" id="pp-go">Lancer le guide</button></div>`;
    $("#pp-x").onclick = $("#pp-cancel").onclick = () => { dlg.hidden = true; done(false); };
    $$("[data-pt]", box).forEach((b) => (b.onclick = () => retarget(Number(b.dataset.pt))));
    if ($("#pp-t")) $("#pp-t").onchange = (e) => retarget(Number(e.target.value));
    $("#pp-go").onclick = async () => {
      $("#pp-go").disabled = true;
      const voulu = Math.round(Number($("#pp-t")?.value)) || p.target; // tapé juste avant le clic : le plan n'est pas encore revenu
      parti = true;
      await guideFait("guideProfStart", { guide: guideId, target: Math.max(Math.min(p.cur + 1, 300), Math.min(300, voulu)), pos: qgBlockPos() });
      dlg.hidden = true;
      GUIDE.on = true; GUIDE.data = null;
      guidePage("run");
      done(true);
    };
  };
  let parti = false;
  const retarget = async (t) => { const np = await call("profPlan", { key: state.key, guide: guideId, target: t, pos: qgBlockPos() }).catch(() => null);
    while ($("#pp-go")?.matches(":active")) await new Promise((r) => setTimeout(r, 40)); // un clic en cours garde son bouton
    if (np?.craft && !parti) { p = np; render(); } };
  let done;
  const result = new Promise((r) => (done = r));
  dlg.hidden = false;
  render();
  return result;
}
const fmtMoney = (c) => { c = Math.max(0, Math.round(c || 0)); const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cu = c % 100; return [g && `${g} po`, s && `${s} pa`, (cu || (!g && !s)) && `${cu} pc`].filter(Boolean).join(" "); };

// ================================================================= État de BigiTools : appli, addon, base du jeu, direct
// Une pastille dans la barre du bas (verte : tout est à jour ; orange : un point à voir ; bleue : base du jeu en reconstruction),
// et un panneau qui dit pour chaque élément ce qui tourne, ce qui est attendu, avec un bouton pour le remettre à jour.
const VER = { app: null, appv: null, setup: null, bigiui: null };
const verAgo = (iso) => { if (!iso) return "jamais"; const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); return m < 2 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : new Date(iso).toLocaleDateString("fr-FR"); };
function verRows() {
  const s = state.status || {}, g = s.game || {}, j = g.job || {}, su = VER.setup, av = VER.appv, a = VER.app || (av?.installed === false ? { state: "dev" } : null);
  const rows = [];
  // 1. l'appli
  const appTxt = !a ? "pas encore vérifiée" : a.state === "uptodate" ? "à jour" : a.state === "dev" ? "version de développement (pas de mise à jour automatique)"
    : a.state === "available" ? `version ${a.version} disponible` : a.state === "downloading" ? `version ${a.version} en téléchargement${a.percent != null ? ` (${a.percent} %)` : ""}`
    : a.state === "ready" ? `version ${a.version} prête : redémarrer pour l'installer` : a.state === "error" ? `non vérifiée (${a.error || "réseau"})` : "à jour";
  rows.push({ key: "app", ok: !a || ["uptodate", "dev", "error"].includes(a.state), inconnu: !a || a.state === "error", busy: a?.state === "downloading", title: `Application BigiTools ${av?.version || ""}`, text: appTxt,
    action: a?.state === "available" ? ["Télécharger", () => G.openExternal(a.url)] : a?.state === "ready" ? ["Installer et redémarrer", () => G.appUpdate.install()] : null });
  // 2. l'addon en jeu
  if (su?.wowOk) {
    const ad = su.addon || {};
    rows.push({ key: "addon", ok: !!ad.ok, title: `Addon en jeu ${ad.have || "absent"}`, text: ad.ok ? "à jour" : `version ${ad.want} livrée avec l'application : installer, puis relancer le jeu`,
      action: ad.ok ? null : ["Installer l'addon", async () => { const r = await G.setup.installAddon(); toast(r?.ok ? `<b>Addon ${esc(r.version)} installé</b><div class="muted small">Relancer le jeu s'il est ouvert : /reload ne suffit pas.</div>` : `<b>Échec</b> : ${esc(r?.error || "?")}`); verRefresh(true); }] });
  }
  // 2 bis. BigiUI, installé par l'app
  const bu = VER.bigiui;
  if (bu?.installe) rows.push({ key: "bigiui", ok: !bu.maj.length, title: `BigiUI ${bu.bigiui}`, text: bu.maj.length ? "mise à jour livrée avec l'application : fermer le jeu, puis installer" : "à jour", action: ["Ouvrir", () => window.__openBigiui()], actionAlways: true });
  // 3. la base du jeu
  if (j.state === "download" || j.state === "build") rows.push({ key: "db", busy: true, title: "Base du jeu : mise à jour en cours", pct: j.state === "download" && j.n ? Math.round((j.i / j.n) * 80) : 90,
    text: j.state === "download" ? `téléchargement des données du jeu ${j.i}/${j.n}` : "construction de la base (quêtes, PNJ, objets, sorts)…" });
  else if (g.attente) rows.push({ key: "db", ok: true, attente: true, title: "Base du jeu", text: "nouvelle version prête : installée au prochain lancement de BigiTools" });
  else {
    const stale = !g.incomplet && g.expected && (g.schema ?? 0) < g.expected, noSpells = g.quests && !g.spells;
    const absente = !g.installed && !s.gameDbBuilt && !g.quests;
    const ok = !absente && !stale && !g.incomplet && !noSpells && !g.retard && j.state !== "error";
    rows.push({ key: "db", ok, title: "Base du jeu", text: j.state === "error" ? `échec de la mise à jour : ${j.error}` : absente ? "absente : à télécharger" : ok
      ? `à jour : ${g.quests ? `${g.quests.toLocaleString("fr-FR")} quêtes, ${(g.spells || 0).toLocaleString("fr-FR")} sorts détaillés, ` : ""}construite ${verAgo(s.gameDbBuilt)}`
      : g.retard && !stale && !g.incomplet && !noSpells ? `construite pour le client ${g.retard.de || "?"} ${verAgo(s.gameDbBuilt)} ; ${retardTxt(g.retard)}`
      : !stale ? "incomplète : téléchargement interrompu, à reprendre" : `ancienne (version ${g.schema ?? "?"}, attendue ${g.expected}) : à reconstruire`,
      action: ["Mettre à jour", async () => { verBusy(true); try { await call("rebuildGame"); } catch (e) { toast(`<b>Échec</b> : ${esc(e.message)}`); } verBusy(false); await refreshStatus(); verRefresh(true); }], actionAlways: ok });
  }
  // 4. le direct (bande de pixels lue sur l'écran du jeu)
  const liveOk = LIVE.state && Date.now() - LIVE.at < 15000;
  rows.push({ key: "live", ok: !!liveOk, title: "Direct (position, quêtes, sacs)", text: !LIVE.enabled ? "coupé : Réglages, « Liaison en direct »" : LIVE.refus ? "inactif : enregistrement de l'écran à autoriser dans les Réglages Système, puis relancer l'app" : liveOk ? "actif" : "inactif : jeu fermé, ou anneau de la minicarte masqué (/bigitools direct)" });
  // 5. les données du dernier /reload
  const sv = releveLu(s), lu = sv.at ? `dernier /reload ${sv.echec ? "lu " : ""}${verAgo(sv.at)}` : null;
  rows.push({ key: "sv", ok: !sv.echec, title: "Relevé complet du personnage", text: sv.echec ? `import en échec. ${causeImport(sv.echec)} ${lu || "Aucun relevé lu"}` : lu || "aucun : faire /reload en jeu" });
  return rows;
}
function verPaint() {
  const rows = verRows(), b = $("#st-ver");
  const busy = rows.find((r) => r.busy && r.key === "db"), warn = rows.filter((r) => !r.ok && !r.busy && r.key !== "live");
  if (b) {
    b.className = `st-ver ${busy ? "busy" : warn.length ? "warn" : rows.some((r) => r.inconnu) ? "" : "ok"}`;
    b.textContent = busy ? `Base du jeu : ${busy.text.replace(/^téléchargement des données du jeu/, "téléchargement")}` : warn.length ? `État : ${warn.length} point${warn.length > 1 ? "s" : ""} à voir` : rows.some((r) => r.attente) ? "État : à relancer" : rows.some((r) => r.inconnu) ? "État : mise à jour non vérifiée" : "État : à jour ✓";
  }
  if ($("#ver-dlg").hidden) return;
  const html = rows.map((r, k) => `<div class="ver-row ${r.busy ? "busy" : r.ok ? "" : "warn"}"><i></i><div class="ver-t"><b>${esc(r.title)}</b><span>${esc(r.text)}</span>${r.busy && r.pct != null ? `<div class="ver-bar"><div style="width:${r.pct}%"></div></div>` : ""}</div>${r.action && (!r.ok || r.actionAlways) && !r.busy ? `<button class="btn small" data-ver="${k}">${esc(r.action[0])}</button>` : ""}</div>`).join("");
  if ($("#ver-rows").__html === html) return; // rien de neuf : boutons et focus gardés
  $("#ver-rows").innerHTML = $("#ver-rows").__html = html;
  $$("[data-ver]", $("#ver-rows")).forEach((btn) => btn.addEventListener("click", async () => { btn.disabled = true; await rows[Number(btn.dataset.ver)].action[1](); }));
}
let verBusyFlag = false;
const verBusy = (on) => { verBusyFlag = on; if (on && state.status) (state.status.game ||= {}).job = { state: "download", i: 0, n: 48 }; verPaint(); };
async function verRefresh(full) {
  if (full) {
    [VER.bigiui, VER.setup, VER.appv, VER.app] = await Promise.all([G.bigiui.etat().catch(() => null), G.setup.status().catch(() => null), G.appUpdate.version?.().catch(() => null), G.appUpdate.get().catch(() => null)]);
  }
  verPaint();
}
$("#st-ver").addEventListener("click", async () => { $("#ver-dlg").hidden = false; await verRefresh(true); });
$("#ver-x").addEventListener("click", () => ($("#ver-dlg").hidden = true));
$("#ver-dlg").addEventListener("click", (e) => { if (e.target.id === "ver-dlg") $("#ver-dlg").hidden = true; });
$("#ver-check").addEventListener("click", async (e) => {
  const b = e.currentTarget; // vide après une attente
  b.disabled = true;
  try {
    const u = await G.appUpdate.check?.().catch((e) => ({ state: "error", error: e.message }));
    const r = await call("gameCheck").catch(() => null);
    if (r?.status) state.status = r.status;
    await verRefresh(true);
    if (u?.state === "error" || u?.state === "dev") { VER.app = u; verPaint(); }
    if (u?.state === "error") toast(`<b>BigiTools</b> : vérification impossible (${esc(u.error || "réseau")})`);
    toast(r?.gameData?.attente || r?.gameData?.installed === false ? "Base du jeu prête : installée au prochain lancement de BigiTools." : r?.status?.game?.retard ? `Base du jeu : ${esc(retardTxt(r.status.game.retard))}.` : r?.gameData?.changed ? "<b>Base du jeu mise à jour</b>" : u?.state === "error" ? "Base du jeu vérifiée." : "Vérification faite.");
  } finally { b.disabled = false; }
});
G.appUpdate?.on(() => G.appUpdate.get().then((u) => { VER.app = u; verPaint(); }).catch(() => {}));
setTimeout(() => verRefresh(true), 3000);
setInterval(() => verPaint(), 5000);
