// Sacs et quêtes reçus en direct (bande de pixels, format grand de l'addon) appliqués au perso, sans attendre le /reload.
// Le direct ne transporte que l'essentiel (objet, quantité ; quête, terminée, objectifs faits/requis) : on garde tout le reste
// du dernier relevé de l'addon (liens d'objets, textes des objectifs, titres, banque, courrier…). Le prochain /reload remplace
// tout par le relevé complet. La colonne « updated » n'est pas touchée : le relevé suivant de l'addon passe toujours.
import { dbs, questInfo, resolveChar } from "./knowledge.js";
import { invalidateHoldings } from "./inventory.js";
import { logDone } from "./sessionlog.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// payload : { key, level, classFile,
//   bags: { "<sac>": { size, slots: { "<case>": [objet, quantité, lié 0 ou 1 (absent : addon d'avant)] ([0, 0] = case vide) }, full } } ; full : le sac entier (remplace),
//         sinon seulement les cases qui ont changé (fusion : les autres cases restent telles quelles)
//   quests: [{ id, done, obj: [[fait, requis], …] }], questsAll : true si la liste est complète (aucun titre replié), removed: [id] }
export function liveOverlay(p = {}) {
  const key = resolveChar(p.key);
  const { P } = dbs();
  const row = key && P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  if (!row) return { error: "Perso introuvable." };
  const d = jparse(row.data) || {};
  // garde-fou : le direct vient-il bien de ce perso ? identité : reconnu par son empreinte (page 8 de l'addon), plusieurs niveaux ont pu être
  // gagnés depuis le dernier relevé. Sinon même classe, niveau à un près.
  if ((p.classFile && d.classFile && p.classFile !== d.classFile) || (!p.identite && p.level && d.level && Math.abs(p.level - d.level) > 1)) return { skipped: "autre perso" };
  const now = Math.floor(Date.now() / 1000);
  d.ts ||= {};
  let changed = false;

  if (p.bags && typeof p.bags === "object") {
    d.bags ||= {};
    const lies = () => { const m = new Map(); for (const b of Object.values(d.bags)) for (const it of Object.values(b?.items || {})) if (it.bound) m.set(Number(it.id), (m.get(Number(it.id)) || 0) + 1); return m; };
    const avant = lies(), vus = [];
    for (const [b, info] of Object.entries(p.bags)) {
      const old = d.bags[b] || {};
      const oldBySlot = new Map((Array.isArray(old.items) ? old.items : Object.values(old.items || {})).map((it) => [Number(it.slot), it]));
      // sac complet : on repart de zéro ; sinon on part de l'existant et on n'applique que les cases reçues
      const bySlot = info.full ? new Map() : new Map(oldBySlot);
      for (const [slot, v] of Object.entries(info.slots || {})) {
        const [id, count, lie] = Array.isArray(v) ? v : [];
        const s = Number(slot);
        if (!id) { bySlot.delete(s); continue; }
        const o = oldBySlot.get(s);
        const it = o && Number(o.id) === id ? { ...o, count } : { id, count, slot: s }; // même objet : on garde son lien
        if (lie !== undefined && (it.bound === true) !== !!lie || lie === 0 && !it.link) it.bound = !!lie; // dit par le jeu ; false : vendable à coup sûr
        bySlot.set(s, it);
      }
      if (info.size) for (const s of [...bySlot.keys()]) if (s > info.size) bySlot.delete(s);
      const items = [...bySlot.values()];
      items.sort((a, b) => a.slot - b.slot);
      const next = { ...old, size: info.size ?? old.size, items };
      if (JSON.stringify(next) !== JSON.stringify(old)) { d.bags[b] = next; changed = true; }
    }
    // Addon qui ne dit pas l'état lié : un exemplaire lié a quitté sa case et un exemplaire inconnu est apparu, c'est peut-être lui.
    // Compté comme lié : seul ce qui est certain est annoncé à vendre.
    const apres = lies();
    for (const b of Object.values(d.bags)) for (const it of Object.values(b?.items || {})) if (!it.link && it.bound === undefined && (avant.get(Number(it.id)) || 0) > (apres.get(Number(it.id)) || 0)) vus.push(it);
    for (const it of vus) { it.bound = true; changed = true; }
    d.ts.bags = now; d.ts.liveBags = now;
  }

  const journal = { taken: [], turned: [], removed: [] }; // pour le journal de session (onglet Guide)
  if (Array.isArray(p.quests)) {
    const list = Array.isArray(d.quests) ? d.quests.map((q) => ({ ...q })) : [];
    const byId = new Map(list.map((q) => [Number(q.id), q]));
    const before = JSON.stringify(list);
    for (const q of p.quests) {
      const obj = Array.isArray(q.obj) ? q.obj : [];
      const e = byId.get(Number(q.id));
      if (e) {
        e.complete = !!q.done;
        const objs = Array.isArray(e.objectives) ? e.objectives.map((o) => ({ ...o })) : [];
        obj.forEach(([have, need], i) => {
          const o = objs[i] || (objs[i] = { text: "" });
          o.have = have; o.need = need; o.done = need > 0 ? have >= need : !!q.done;
          if (need === 255 && o.text) return; // avancement ramené sur 255 : le texte du jeu garde le vrai compte
          if (typeof o.text === "string" && /\d+\s*\/\s*\d+\s*$/.test(o.text)) o.text = o.text.replace(/\d+\s*\/\s*\d+\s*$/, `${have}/${need}`);
          else if (!o.text) o.text = `${have}/${need}`;
        });
        e.objectives = objs;
      } else {
        const info = questInfo(Number(q.id));
        const nq = { id: Number(q.id), title: info?.name || `Quête ${q.id}`, level: info?.level ?? null, header: info?.zone || null, complete: !!q.done, live: true,
          objectives: obj.map(([have, need]) => ({ have, need, done: need > 0 ? have >= need : !!q.done, text: `${have}/${need}` })) };
        list.push(nq);
        byId.set(nq.id, nq);
        journal.taken.push(nq.id);
      }
    }
    let kept = list;
    if (p.questsAll) { const ids = new Set(p.quests.map((q) => Number(q.id))); kept = list.filter((q) => ids.has(Number(q.id))); }
    else if (Array.isArray(p.removed) && p.removed.length) { const gone = new Set(p.removed.map(Number)); kept = list.filter((q) => !gone.has(Number(q.id))); }
    for (const q of list) if (!kept.includes(q)) journal.removed.push(Number(q.id));
    if (JSON.stringify(kept) !== before) { d.quests = kept; changed = true; }
    d.ts.quests = now; d.ts.liveQuests = now;
  }

  // rangs de métier et sorts appris (direct) : le guide valide « Monte Couture à 60 » ou « Apprends … » sans /reload
  if (Array.isArray(p.skills) && p.skills.length) {
    const list = Array.isArray(d.skills) ? d.skills.map((x) => ({ ...x })) : [];
    const before = JSON.stringify(list);
    for (const k of p.skills) {
      const e = list.find((x) => Number(x.id) === Number(k.id));
      if (e) { e.rank = k.rank; e.max = k.max; }
      else { const nm = dbs().G.prepare("SELECT name FROM skill_line WHERE id = ?").get(k.id)?.name; list.push({ id: Number(k.id), name: nm || `Métier ${k.id}`, rank: k.rank, max: k.max, live: true }); }
    }
    if (JSON.stringify(list) !== before) { d.skills = list; changed = true; }
    d.ts.liveSkills = now;
  }
  if (Array.isArray(p.spells) && p.spells.length) {
    const have = new Set((d.spells || []).map((x) => Number(x.id)));
    const add = p.spells.map(Number).filter((id) => id > 0 && !have.has(id));
    if (add.length) {
      const nm = (id) => dbs().G.prepare("SELECT name FROM spell WHERE id = ?").get(id)?.name || null;
      d.spells = [...(d.spells || []), ...add.map((id) => ({ id, name: nm(id), live: true }))];
      changed = true;
    }
  }
  // quêtes que le joueur vient de rendre (QUEST_TURNED_IN, en direct) : rendues tout de suite, sans attendre le /reload
  if (Array.isArray(p.turned) && p.turned.length) {
    const done = new Set((d.completedQuests || []).map(Number));
    const add = p.turned.map(Number).filter((id) => id > 0 && !done.has(id));
    if (add.length) { d.completedQuests = [...(d.completedQuests || []), ...add]; changed = true; journal.turned.push(...add); }
    // rendue puis reprise dans le même lot (quête répétable) : l'app l'a remise dans la liste, elle reste au journal
    if (Array.isArray(d.quests)) { const la = new Set((p.quests || []).map((q) => Number(q.id))), t = new Set(p.turned.map(Number).filter((id) => !la.has(id))); const kept = d.quests.filter((q) => !t.has(Number(q.id))); if (kept.length !== d.quests.length) { d.quests = kept; changed = true; } }
    d.ts.liveTurned = now;
  }
  // quête répétable reprise : elle est au journal, donc de nouveau à faire
  if (Array.isArray(p.quests) && Array.isArray(d.completedQuests)) {
    const rendues = new Set((p.turned || []).map(Number)), prises = new Set(journal.taken);
    // rendue dans ce lot et encore « terminée » : le journal a été relevé juste avant qu'elle n'en sorte. Reprise plus tard avec ses objets déjà en sac : terminée aussitôt, mais à rendre.
    const nouvelles = new Set(p.quests.filter((q) => (rendues.has(Number(q.id)) ? !q.done : prises.has(Number(q.id)))).map((q) => Number(q.id)));
    const reste = nouvelles.size ? d.completedQuests.filter((id) => !nouvelles.has(Number(id))) : d.completedQuests;
    if (reste.length !== d.completedQuests.length) { d.completedQuests = reste; changed = true; }
  }
  if (journal.taken.length || journal.turned.length || journal.removed.length) {
    const t = new Set(journal.turned); // rendue : pas aussi « retirée »
    logDone({ key, taken: journal.taken, turned: journal.turned, removed: journal.removed.filter((x) => !t.has(x)) });
  }
  if (!changed) return { ok: true, changed: false };
  P.prepare("UPDATE character SET data = ? WHERE key = ?").run(JSON.stringify(d), key);
  invalidateHoldings();
  return { ok: true, changed: true };
}
