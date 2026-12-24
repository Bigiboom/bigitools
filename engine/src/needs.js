// Besoins de chaque perso en donjons et raids, pour le radar de groupes de l'addon (Radar.lua) :
// instances à son niveau où il a des quêtes à faire, une clé ou une harmonisation à finir, ou un objet BiS qui y tombe.
// L'app les écrit dans Interface\AddOns\BigiTools\Needs.lua, lu par l'addon à la connexion (ou au /reload).
import fs from "node:fs";
import path from "node:path";
import { WOW_DIR } from "./paths.js";
import { saveFile } from "./files.js";
import { dbs, listCharacters } from "./knowledge.js";
import { dungeonList, dungeonQuests } from "./dungeons.js";
import { evalAccess, charData } from "./acces.js";
import { bisForChar } from "./bis.js";
import { howToGet } from "./obtain.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// abréviations utilisées dans les canaux (anglais et français), en minuscules
export const TAGS = {
  "ragefire-chasm": ["rfc", "ragefire", "ragefeu"], "the-hall-of-thanes": ["hall of thanes", "thanes", "hot"],
  "ruins-of-lordaeron": ["ruins of lordaeron", "lordaeron", "rol"], "deadmines": ["deadmines", "vc", "dm deadmines", "mortemines"],
  "wailing-caverns": ["wailing caverns", "wc", "lamentations"], "shadowfang-keep": ["sfk", "shadowfang", "ombrecroc"],
  "blackfathom-deeps": ["bfd", "blackfathom", "brassenoire"], "stormwind-stockade": ["stockade", "stocks", "stocks"],
  "excavation-site-wetlands": ["excavation", "excavations", "dig site"], "city-of-dalaran": ["dalaran", "city of dalaran", "cod"],
  "gnomeregan": ["gnomer", "gnomeregan"], "razorfen-kraul": ["rfk", "razorfen kraul", "kraul"], "scarlet-monastery": ["sm", "scarlet", "sm gy", "sm lib", "sm arm", "sm cath", "monastere", "monastère"],
  "the-drowned-city": ["drowned city", "drowned", "cite submergee", "cité submergée"], "razorfen-downs": ["rfd", "razorfen downs", "downs"],
  "kroldok-stronghold": ["kroldok", "krol'dok", "krol dok"], "uldaman": ["ulda", "uldaman", "uld"], "zulfarrak": ["zf", "zul'farrak", "zulfarrak", "zul farrak"],
  "maraudon": ["mara", "maraudon"], "alcaz-prison": ["alcaz"], "sunken-temple": ["st", "sunken temple", "sunken", "atal'hakkar", "temple englouti"],
  "blackrock-depths": ["brd", "blackrock depths", "prdr", "profondeurs de rochenoire"], "dire-maul": ["dm", "dire maul", "dme", "dmw", "dmn", "dm east", "dm west", "dm north", "tribute", "hache-tripes", "hache tripes"],
  "blackrock-spire": ["lbrs", "ubrs", "brs", "blackrock spire", "pic rochenoire"], "blackmaw-hold": ["blackmaw", "bmh", "noiregueules"],
  "scholomance": ["scholo", "scholomance", "scholo"], "stratholme": ["strat", "stratholme", "strat ud", "strat live", "strath"], "the-shapers-terrace": ["shaper", "shaper's terrace", "shapers terrace", "terrace", "façonneur", "faconneur"],
  "barrow-deeps": ["barrow deeps", "barrow", "bd"], "hyjal-summit": ["hyjal", "hyjal summit"], "onyxias-lair": ["ony", "onyxia", "onyxia's lair"],
  "molten-core": ["mc", "molten core"], "blackwing-lair": ["bwl", "blackwing"], "zulgurub": ["zg", "zul'gurub", "zulgurub"],
  "ruins-of-ahnqiraj": ["aq20", "ruins of ahn'qiraj"], "ahnqiraj-temple": ["aq40", "temple of ahn'qiraj"], "naxxramas": ["naxx", "naxxramas"],
};

export async function computeNeeds() {
  const out = {};
  const list = dungeonList();
  for (const c of listCharacters()) {
    const d = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(c.key)?.data) || {};
    const lvl = c.level || 1;
    // objets BiS (pré-raid et raid) qui tombent dans une instance : instance -> noms
    const bisHere = new Map();
    for (const phase of ["preraid", "raid"]) {
      if (phase === "raid" && lvl < 58) continue;
      try {
        const b = await bisForChar(c.key, { phase });
        for (const s of b.slots || []) {
          if (!s.best || s.state === "BiS" || s.state === "proche" || s.state === "en sac") continue;
          const h = howToGet(s.best.id, c.key);
          for (const src of h.sources || []) if (src.type === "donjon" && src.instance) bisHere.set(src.instance, [...(bisHere.get(src.instance) || []), s.best.name]);
        }
      } catch { /* pas de liste BiS pour cette spé */ }
    }
    const cd = charData(c.key);
    const needs = [];
    for (const inst of DATA.instances) {
      if (inst.ferme) continue;
      const [lo, hi] = inst.niveaux;
      if (lvl < lo - 2 || lvl > hi + 3) continue;
      const why = [];
      const dg = list.find((x) => x.name_en === inst.en);
      if (dg) {
        try {
          const r = dungeonQuests(c.key, dg, { light: true });
          const todo = (r.quests || []).filter((q) => q.status !== "faite" && q.status !== "niveau trop bas").length;
          if (todo) why.push(`${todo} quête${todo > 1 ? "s" : ""}`);
        } catch { /* donjon sans quêtes connues */ }
      }
      for (const a of DATA.acces.filter((x) => x.inst === inst.key)) {
        if (!cd) break;
        const r = evalAccess(a, cd, false);
        if (r.statut === "en cours" || (r.statut === "pas commencé" && a.obligatoire)) why.push(`${r.nom} ${r.statut === "en cours" ? `${r.fait}/${r.total}` : "à faire"}`);
      }
      const bis = bisHere.get(inst.nom) || [];
      if (bis.length) why.push(`BiS : ${bis.slice(0, 2).join(", ")}${bis.length > 2 ? "…" : ""}`);
      if (why.length) needs.push({ key: inst.key, name: inst.nom, tags: TAGS[inst.key] || [inst.en.toLowerCase()], why: why.join(" · ") });
    }
    out[c.key] = needs;
  }
  return out;
}
// écrit Needs.lua dans le dossier de l'addon
export async function writeNeeds() {
  const dir = path.join(WOW_DIR, "Interface", "AddOns", "BigiTools");
  if (!fs.existsSync(dir)) return false;
  const needs = await computeNeeds();
  const q = (s) => JSON.stringify(String(s ?? ""));
  const lua = `-- Écrit par l'app BigiTools après chaque /reload : donjons et raids utiles à chaque perso, pour le radar de groupes. Ne pas modifier.\nBigiToolsNeeds = {\n  t = ${Math.floor(Date.now() / 1000)},\n  chars = {\n${
    Object.entries(needs).map(([k, list]) => `    [${q(k)}] = {\n${list.map((n) => `      { key = ${q(n.key)}, name = ${q(n.name)}, why = ${q(n.why)}, tags = { ${n.tags.map(q).join(", ")} } },`).join("\n")}\n    },`).join("\n")}\n  },\n}\n`;
  const file = path.join(dir, "Needs.lua");
  try { if (fs.readFileSync(file, "utf8").replace(/t = \d+/, "") === lua.replace(/t = \d+/, "")) return false; } catch {}
  saveFile(file, lua); // jamais de fichier coupé : le jeu ne chargerait plus rien
  return true;
}
