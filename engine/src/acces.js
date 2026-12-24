// Accès aux donjons et raids : clés, harmonisations et objets d'accès (engine/data/acces.json),
// et où en est chaque perso : quêtes rendues, journal, objets possédés (sacs, trousseau, banque, courrier), réputations.
import fs from "node:fs";
import { dbs, parseLink, listCharacters } from "./knowledge.js";
import { charState, placeOf, questInfo, statusOf, dungeonList, dungeonQuests, findDungeon, by } from "./dungeons.js";
import { toWorld } from "./travel.js";
import { bankOf } from "./inventory.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const PALIER = { 1: "Haï", 2: "Hostile", 3: "Inamical", 4: "Neutre", 5: "Amical", 6: "Honoré", 7: "Révéré", 8: "Exalté" };
const SIDE = { Horde: "H", Alliance: "A" };
const ids = (v) => [].concat(v ?? []);

const itemName = (id) => dbs().G.prepare("SELECT name FROM item WHERE id = ?").get(id)?.name || `objet ${id}`;
const npcName = (id) => dbs().G.prepare("SELECT name FROM npc WHERE id = ?").get(id)?.name || null;
const instOf = (key) => DATA.instances.find((i) => i.key === key);

// entrée de chaque instance (QuestieDB), pour le GPS
let ENTRANCES = null;
function entranceOf(inst) {
  if (!ENTRANCES?.size) {
    ENTRANCES = new Map();
    try {
      for (const d of dungeonList()) {
        const e = d.entrances?.[0];
        const w = e && toWorld({ area: e.area, x: e.x, y: e.y });
        if (w) ENTRANCES.set(d.name_en, { zone: w.zone, uimap: w.uimap, x: e.x, y: e.y });
      }
    } catch {}
  }
  return (inst && ENTRANCES.get(inst.en)) || null;
}

// tout ce que le perso possède : id -> lieux (équipé, sacs, trousseau, banque, courrier)
function owned(d) {
  const m = new Map();
  const add = (link, place, itemId) => { const id = parseLink(link)?.id || itemId; if (id) m.set(id, [...(m.get(id) || []), place]); }; // relevé sans lien : l'identifiant suffit
  for (const link of Object.values(d.equipment || {})) add(link, "équipé");
  for (const [bag, b] of Object.entries(d.bags || {})) for (const it of Object.values(b?.items || {})) add(it.link, Number(bag) === -2 ? "trousseau" : "sacs", it.id);
  for (const b of Object.values(bankOf(d))) for (const it of Object.values(b?.items || {})) add(it.link, "banque", it.id);
  for (const ml of Array.isArray(d.mail) ? d.mail : []) for (const it of ml.items || []) add(it.link, "courrier", it.id);
  return m;
}

export function charData(key) {
  const row = dbs().P.prepare("SELECT key, name, class, faction, level, data FROM character WHERE key = ?").get(key);
  if (!row) return null;
  const d = jparse(row.data) || {};
  const reps = new Map((Array.isArray(d.reputations) ? d.reputations : Object.values(d.reputations || {})).map((r) => [r.id, r]));
  return { key, name: row.name, cls: row.class, side: SIDE[row.faction] || null, level: row.level || d.level || 1,
    st: charState(key), own: owned(d), reps, bankSeen: Object.keys(bankOf(d)).length > 0 };
}

// lieu d'une quête : donneur (à prendre) ou destinataire (à rendre) ; dans une instance : son entrée
function questPlace(q, status) {
  const [sNpc, sObj] = by(q.qd.startedBy);
  const [eNpc, eObj] = by(q.qd.finishedBy);
  return status === "à rendre" || status === "en cours" ? placeOf("npc", eNpc) || placeOf("object", eObj) : placeOf("npc", sNpc) || placeOf("object", sObj);
}
const inside = (p, inst) => {
  if (p && p.zone) return p;
  const e = entranceOf(inst);
  return e ? { ...(p || {}), name: p?.name || inst.nom, dungeon: inst.nom, ...e } : p ? { ...p, dungeon: inst?.nom } : null;
};

// une étape et son état pour ce perso
function evalStep(s, c, a) {
  if (s.q) {
    // quête absente de la base construite sans QuestieDB : l'identifiant suffit pour l'état, sans lieu
    const qs = ids(s.q).map((id) => questInfo(id) || { id, name: DATA.noms_quetes?.[id] || `quête ${id}`, qd: {} });
    const done = qs.find((q) => c.st.done.has(q.id));
    const logged = qs.find((q) => c.st.log.has(q.id));
    const q = done || logged || qs[0];
    const status = statusOf(q, c.st);
    return { type: "quête", id: q.id, name: q.name, level: q.level, req: q.req, status, alternatives: qs.length > 1 ? qs.map((x) => x.id) : undefined,
      place: status === "faite" ? null : inside(questPlace(q, status), instOf(a.inst)) };
  }
  if (s.o) {
    const list = ids(s.o);
    const have = list.filter((id) => c.own.has(id));
    const ok = s.tous ? have.length === list.length : have.length > 0;
    const src = s.pnj ? placeOf("npc", [s.pnj]) : null;
    return { type: "objet", id: list[0], ids: list.length > 1 ? list : undefined, name: list.map(itemName).join(", "), txt: s.txt,
      have: list.length > 1 ? `${have.length}/${list.length}` : undefined, where: have.length ? c.own.get(have[0]) : undefined,
      status: ok ? "faite" : "à faire", place: ok ? null : s.dans ? inside(src, instOf(s.dans)) : src, npc: s.pnj ? npcName(s.pnj) : undefined };
  }
  if (s.rep) {
    const r = c.reps.get(s.rep);
    const cur = r?.reaction ?? 4;
    return { type: "réputation", id: s.rep, name: r?.name || s.txt, txt: s.txt, need: PALIER[s.palier],
      now: r ? `${PALIER[cur]}${r.max ? ` ${r.value - r.min}/${r.max - r.min}` : ""}` : "pas encore rencontrée", status: cur >= s.palier ? "faite" : "à faire" };
  }
  return { type: "note", txt: s.txt, status: "à faire" };
}

// un accès pour un perso : état global, étapes, prochaine étape
export function evalAccess(a, c, withSteps = true) {
  const inst = instOf(a.inst);
  const base = { id: a.id, instance: inst?.nom, nom: a.objet ? itemName(a.objet) : a.nom, genre: a.genre, obligatoire: !!a.obligatoire, niveau: a.niveau || null };
  if (a.faction && c.side && a.faction !== c.side) return { ...base, statut: "autre faction" };
  const steps = a.etapes.map((s) => evalStep(s, c, a));
  // une étape faite plus loin dans la chaîne valide celles d'avant (objet consommé, réputation déjà comptée)
  let later = false;
  for (let i = steps.length - 1; i >= 0; i--) { if (later && steps[i].status !== "faite") steps[i].status = "faite"; if (steps[i].status === "faite" && steps[i].type === "quête") later = true; }
  const goalDone = a.but ? (a.un ? a.but.some((q) => c.st.done.has(q)) : a.but.every((q) => c.st.done.has(q))) : false;
  const keyHere = a.objet ? c.own.get(a.objet) : null;
  let statut, alerte = null;
  if (a.objet && keyHere) {
    statut = "acquis";
    if (a.sacs && !keyHere.some((p) => p === "sacs" || p === "trousseau" || p === "équipé")) alerte = `À mettre dans les sacs : elle est ${keyHere.join(", ")}.`;
  } else if (a.accepter && a.but?.some((q) => c.st.log.has(q))) statut = "acquis";
  else if (goalDone) {
    statut = "acquis";
    if (a.objet) alerte = `Quêtes faites mais « ${itemName(a.objet)} » introuvable${c.bankSeen ? "" : " (banque jamais lue : l'ouvrir en jeu)"}.`;
  } else {
    const started = steps.some((s) => s.status !== "à faire" && s.status !== "à prendre" && s.status !== "niveau trop bas");
    statut = started ? "en cours" : a.niveau && c.level < a.niveau ? "niveau trop bas" : "pas commencé";
  }
  if (statut === "acquis") for (const s of steps) s.status = "faite";
  const fait = steps.filter((s) => s.status === "faite").length;
  const next = statut === "acquis" ? null : steps.find((s) => s.status !== "faite") || null;
  const out = { ...base, statut, fait, total: steps.length, alerte,
    prochaine: next && { ...stepLabel(next), place: next.place || null } };
  if (withSteps) Object.assign(out, { ouvre: a.ouvre, note: a.note || null, etapes: steps.map((s) => ({ ...s, ...stepLabel(s) })) });
  return out;
}
function stepLabel(s) {
  if (s.type === "quête") {
    const verb = { "à rendre": "Rendre", "en cours": "Finir", "niveau trop bas": `Niveau ${s.req} requis pour`, "à prendre": "Prendre", faite: "Faite :" }[s.status] || "Faire";
    return { texte: `${verb} « ${s.name} »` };
  }
  if (s.type === "objet") return { texte: s.txt || `Obtenir « ${s.name} »` };
  if (s.type === "réputation") return { texte: `${s.txt || s.name} (${s.need} ; actuellement ${s.now})` };
  return { texte: s.txt };
}

// quêtes de donjon d'une instance pour un perso : faites / total (journal Dungeon Journal ou base du jeu)
function questsOf(c, inst, dungeons) {
  const dg = dungeons.find((d) => d.name_en === inst.en);
  if (!dg) return null;
  try {
    const r = dungeonQuests(c.key, dg, { light: true, state: c.st });
    if (!r?.quests?.length) return null;
    const open = r.quests.filter((q) => q.status !== "faite");
    return { faites: r.summary.done, total: r.summary.total, enCours: open.filter((q) => q.status === "en cours" || q.status === "à rendre").length,
      prenables: open.filter((q) => q.next && !String(q.next.action).startsWith("attendre")).length };
  } catch { return null; }
}

// tableau général : toutes les instances, leurs accès, l'état de chaque perso
export function accessOverview() {
  const chars = listCharacters().map((c) => charData(c.key)).filter(Boolean);
  const dungeons = dungeonList();
  const persos = chars.map((c) => ({ key: c.key, name: c.name, cls: c.cls, side: c.side, level: c.level }));
  const instances = DATA.instances.map((i) => ({
    key: i.key, nom: i.nom, type: i.type, joueurs: i.joueurs, niveaux: i.niveaux, neuf: !!i.neuf, ferme: !!i.ferme, ouvert: i.ouvert || null,
    entree: entranceOf(i), donjon: (findDungeon(i.en) || findDungeon(i.nom))?.name_en || null,
    quetes: Object.fromEntries(chars.map((c) => [c.key, questsOf(c, i, dungeons)])),
    acces: DATA.acces.filter((a) => a.inst === i.key).map((a) => ({
      id: a.id, nom: a.objet ? itemName(a.objet) : a.nom, genre: a.genre, faction: a.faction || null, obligatoire: !!a.obligatoire, niveau: a.niveau || null, ouvre: a.ouvre,
      persos: Object.fromEntries(chars.map((c) => { const r = evalAccess(a, c, false); return [c.key, { statut: r.statut, fait: r.fait, total: r.total, alerte: r.alerte, prochaine: r.prochaine?.texte || null }]; })),
    })),
  }));
  return { maj: DATA.maj, persos, instances };
}

// détail d'un accès pour un perso
export function accessDetail(charKey, id) {
  const a = DATA.acces.find((x) => x.id === id);
  const c = charKey && charData(charKey);
  if (!a || !c) return { error: !a ? `Accès inconnu : ${id}` : "Perso introuvable" };
  return { perso: c.name, ...evalAccess(a, c, true), entree: entranceOf(instOf(a.inst)) };
}

// pour le Conseiller : un perso (ou tous), filtré par instance si demandé
export function accessFor(charKey, instance) {
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "'").toLowerCase();
  const want = instance ? DATA.instances.filter((i) => norm(i.nom).includes(norm(instance)) || norm(i.en).includes(norm(instance)) || i.key.includes(norm(instance).replace(/\s+/g, "-"))) : DATA.instances;
  if (instance && !want.length) return { error: `Instance inconnue : « ${instance} ». Connues : ${DATA.instances.map((i) => i.nom).join(", ")}` };
  const keys = charKey ? [charKey] : listCharacters().map((c) => c.key);
  const chars = keys.map(charData).filter(Boolean);
  return {
    legende: "statut : acquis | en cours | pas commencé | niveau trop bas | autre faction. obligatoire=false : raccourci ou contenu optionnel. Les raids « ferme » ne sont pas encore ouverts dans Forever.",
    instances: want.map((i) => ({
      nom: i.nom, type: i.type, joueurs: i.joueurs, niveaux: i.niveaux.join("-"), ferme: i.ferme || undefined,
      acces: DATA.acces.filter((a) => a.inst === i.key).map((a) => ({
        nom: a.objet ? itemName(a.objet) : a.nom, obligatoire: !!a.obligatoire, faction: a.faction || undefined, ouvre: a.ouvre, note: a.note,
        persos: chars.map((c) => {
          const r = evalAccess(a, c, !!charKey || !!instance);
          if (r.statut === "autre faction") return null;
          return { perso: c.name, statut: r.statut, progression: `${r.fait}/${r.total}`, alerte: r.alerte || undefined,
            prochaine: r.prochaine ? `${r.prochaine.texte}${r.prochaine.place?.zone ? ` (${r.prochaine.place.name ? r.prochaine.place.name + ", " : ""}${r.prochaine.place.zone} ${r.prochaine.place.x}, ${r.prochaine.place.y})` : r.prochaine.place?.dungeon ? ` (dans ${r.prochaine.place.dungeon})` : ""}` : undefined,
            etapes: r.etapes?.map((s) => `${s.status === "faite" ? "✔" : "•"} ${s.texte}${s.type === "quête" ? ` [quest:${s.id}]` : s.type === "objet" ? ` [item:${s.id}]` : ""}`) };
        }).filter(Boolean),
      })),
    })).filter((i) => i.acces.length || instance),
    sans_acces: instance ? undefined : DATA.instances.filter((i) => !DATA.acces.some((a) => a.inst === i.key)).map((i) => i.nom).join(", ") + " : aucune clé ni harmonisation.",
  };
}
