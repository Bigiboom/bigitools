// Données de l'infobulle d'objet en jeu : écrites dans Interface\AddOns\BigiTools\ItemTips.lua (lu au /reload ou à la connexion).
// Pour chaque objet qui a un prix : valeur HV retenue (comme dans l'app), source, ventes par jour sur la région.
// Pour chaque perso : conseil garder / vendre sur ce qu'il possède, objets de quête à garder, objets BiS.
// Pour tout le compte : qui possède quoi (sacs, banque, courrier, équipé).
import fs from "node:fs";
import path from "node:path";
import { WOW_DIR } from "./paths.js";
import { saveFile } from "./files.js";
import { dbs } from "./knowledge.js";
import { itemPrice, marketOf, pricedItemIds } from "./prices.js";
import { accountHoldings, inventoryView, keepReasons } from "./inventory.js";
import { bisForChar, SLOT_FR } from "./bis.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
// source du prix retenu, en un chiffre (l'addon a la table inverse)
const SRC = { "TSM serveur": 1, Auctionator: 2, "TSM serveur (moyenne)": 3, "TSM région": 4 };
const WHERE = { sacs: "sacs", banque: "banque", courrier: "courrier", "équipé": "équipé", trousseau: "trousseau" };
// chaîne Lua sûre : guillemets et barres échappés, pas de caractères de contrôle, longueur bornée
const q = (s, n = 120) => JSON.stringify(String(s ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, n));

export async function computeItemTips() {
  const { P } = dbs();
  const chars = P.prepare("SELECT key, data FROM character").all().map((r) => ({ key: r.key, d: jparse(r.data) || {} }));
  // « Prénom-Nom » : le prénom ; le nom quand plusieurs personnages ont le même prénom
  const court = (key) => { const k = String(key), i = k.indexOf("-"), p = k.slice(0, i); return i < 0 ? k : chars.filter((c) => c.key.startsWith(`${p}-`)).length > 1 ? k.slice(i + 1) || k : p || k; };
  const label = (key) => (chars.filter((c) => court(c.key) === court(key)).length > 1 ? String(key) : court(key)); // deux personnages au même nom affiché : clé complète
  const out = { markets: {}, held: new Map(), chars: {} };

  // prix : un tableau par marché utilisé par au moins un perso (« PvP Horde »…)
  const markets = [...new Set(chars.map((c) => marketOf(c.d)).filter(Boolean))];
  for (const m of markets.length ? markets : [undefined]) {
    const rows = new Map();
    for (const id of pricedItemIds(m)) {
      const p = itemPrice(id, { market: m });
      if (!p.ah?.value || p.bound) continue;
      // [valeur, source, ventes/j × 10, moins chère en vente (TSM), nombre d'enchères]
      rows.set(id, [Math.round(p.ah.value), SRC[p.ah.source] || 0, p.region?.soldPerDay != null ? Math.round(p.region.soldPerDay * 10) : -1, p.tsm?.min || 0, p.tsm?.auctions || 0]);
    }
    out.markets[m || "?"] = rows;
  }

  // possessions du compte
  for (const [id, list] of accountHoldings()) {
    const by = new Map();
    for (const h of list) {
      const k = `${label(h.char)}|${WHERE[h.where] || h.where}`;
      by.set(k, (by.get(k) || 0) + h.count);
    }
    out.held.set(id, [...by].map(([k, n]) => { const [who, where] = k.split("|"); return `${who} ${n} (${where})`; }).join(", "));
  }

  // par perso : conseil sur ce qu'il possède, quêtes, BiS
  for (const c of chars) {
    const v = new Map(), bis = new Map();
    try {
      const inv = inventoryView(c.key, "all");
      const codes = { garder: "g", hv: "h", pnj: "p" }, dit = { hv: "HV", pnj: "marchand" }, vus = new Map();
      for (const r of inv.rows || []) vus.set(r.id, [...(vus.get(r.id) || []), r]);
      for (const [id, l] of vus) {
        // exemplaires lié et non lié, conseils différents : les deux sont dits, l'infobulle ne sait pas lequel est survolé
        const lie = l.find((r) => r.lie), non = l.find((r) => !r.lie), r = l.find((x) => codes[x.verdict]);
        if (lie && non && lie.verdict !== non.verdict) v.set(id, `m:lié, ${dit[lie.verdict] || "sans valeur connue"} ; non lié, ${dit[non.verdict] || "sans valeur connue"}${non.verdict === "hv" ? ` (${String(non.why).match(/^(?:.* : )?(.*?) net/)?.[1] || "?"} net)` : ""}`);
        else if (r) v.set(id, `${codes[r.verdict]}${r.why ? `:${r.why}` : ""}`);
      }
    } catch { /* perso sans sacs connus */ }
    // objets pas encore possédés mais demandés par une quête du journal (butin à ramasser)
    try { for (const [id, why] of keepReasons(c.d)) if (!v.has(id)) v.set(id, `g:${why}`); } catch {}
    for (const phase of ["preraid", "raid"]) {
      if (phase === "raid" && (c.d.level || 0) < 58) continue;
      try {
        const b = await bisForChar(c.key, { phase });
        for (const s of b.slots || []) {
          (s.list || []).forEach((x, i) => {
            if (bis.has(x.id)) return;
            const where = `${phase === "raid" ? "raid" : "pré-raid"}, ${SLOT_FR[s.slot] || s.slot}`;
            bis.set(x.id, i === 0 ? `BiS ${where}` : `Choix n°${i + 1} ${where}`);
          });
        }
      } catch { /* liste BiS indisponible */ }
    }
    out.chars[c.key] = { nom: label(c.key), market: marketOf(c.d) || null, v, bis };
  }
  return out;
}

export async function writeItemTips() {
  const dir = path.join(WOW_DIR, "Interface", "AddOns", "BigiTools");
  if (!WOW_DIR || !fs.existsSync(dir)) return false;
  const t = await computeItemTips();
  const L = [];
  L.push("-- Écrit par l'app BigiTools : données de l'infobulle d'objet (prix HV, conseil, BiS, possessions). Ne pas modifier.");
  L.push(`BigiToolsItems = { t = ${Math.floor(Date.now() / 1000)},`);
  L.push("  m = {");
  for (const [m, rows] of Object.entries(t.markets)) {
    L.push(`    [${q(m)}] = {`);
    for (const [id, [v, s, d, mn, na]] of rows) L.push(`[${id}]={${v},${s},${d},${mn},${na}},`);
    L.push("    },");
  }
  L.push("  },");
  L.push("  held = {");
  for (const [id, txt] of t.held) L.push(`[${id}]=${q(txt, 160)},`);
  L.push("  },");
  L.push("  c = {");
  for (const [key, c] of Object.entries(t.chars)) {
    L.push(`    [${q(key)}] = { n = ${q(c.nom)}, m = ${q(c.market || "")},`);
    L.push("      v = {"); for (const [id, x] of c.v) L.push(`[${id}]=${q(x, 140)},`); L.push("      },");
    L.push("      b = {"); for (const [id, x] of c.bis) L.push(`[${id}]=${q(x, 60)},`); L.push("      },");
    L.push("    },");
  }
  L.push("  },");
  L.push("}");
  const lua = L.join("\n") + "\n";
  const file = path.join(dir, "ItemTips.lua");
  try { if (fs.readFileSync(file, "utf8").replace(/t = \d+/, "") === lua.replace(/t = \d+/, "")) return false; } catch {}
  saveFile(file, lua); // jamais de fichier coupé : le jeu ne chargerait plus rien
  return true;
}
