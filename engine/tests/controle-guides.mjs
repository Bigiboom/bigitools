// Contrôle automatique de TOUS les guides (comportement du moteur, pas seulement les données).
// Pour chaque guide, un joueur simulé (tests/sim/joueur.mjs) :
//   1. SUIVI : le suit de bout en bout. Fautes : étape validée alors que le jeu dit qu'elle n'est pas faite (« trop tôt »),
//      étape sur laquelle le guide reste bloqué alors que tout est fait (« bloquée »), guide qui s'arrête avant la fin (« abandon »).
//   2. REPRISE : reprend le guide à 25 %, 50 % et 75 % depuis sa capitale, sans progression enregistrée (cas réel du 18/12 :
//      un mage 57 à Hyjal). Faute : le guide revient en arrière sur une étape déjà derrière lui (trajet, point de vol, quête rendue).
// Usage :
//   node tests/controle-guides.mjs                 tous les guides, en parallèle, rapport dans docs/CONTROLE-GUIDES.md
//   node tests/controle-guides.mjs <id> [<id>…]    seulement ces guides (détail à l'écran)
//   --jobs N (défaut : cœurs - 2) ; --cat Leveling (une catégorie)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const OUT = process.env.BT_OUT || path.join(HERE, "out", "guides");
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };

// ---------------------------------------------------------------- cas connus : expliqués, gardés visibles dans le rapport
// Chaque entrée dit POURQUOI ce n'est pas une faute du guide. Un cas qui disparaît doit être retiré d'ici.
const CONNUS = [
  { id: "a--59-60-winterspring-silithus-part-2", kind: "reprise-retour", why: "limite connue : RestedXP répète les mêmes quêtes à plusieurs étapes ; la reprise les compte à leur première apparition et peut s'arrêter un peu avant" },
  { id: /^a-(avec-donjons-)?-39-40-alterac-arathi$|^a-(avec-donjons-)?-40-41-desolace$/, kind: "bloquee", why: "limite du simulateur sur le dernier vol d'un guide ; le moteur est correct (test permanent « Vol validé après l'atterrissage »)" },
];
const connu = (id, f) => CONNUS.find((c) => (c.id instanceof RegExp ? c.id.test(id) : c.id === id) && c.kind === f.kind);

// ---------------------------------------------------------------- un guide (processus enfant : son propre dossier de test)
async function checkGuide(id, J, E, sim) {
  const g = sim.loadGuide(id);
  const ch = sim.pickCharFor(g, id);
  const key = `T-${id}`.slice(0, 60);
  const lvl0 = J.startLevel(g, id);
  const p = new J({ key, ...ch, level: lvl0 });
  p.prerequisitesOf(g);
  p.carryOver(g);
  p.save();
  E.guideStart({ key, guide: id });
  p.toCapital(); // il part de sa capitale (position connue dès le début, comme un vrai perso)
  const res = { id, title: g.title, src: g.src, category: g.category || "Leveling", char: ch, steps: g.steps.length, shown: 0, faults: [], warnings: [] };
  const fault = (kind, step, text, extra = {}) => res.faults.push({ kind, step, text: String(text || "").slice(0, 200), ...extra });
  const seq = [];
  let last = -1, same = 0, end = null;
  const CHECK = new Set(["accept", "turnin", "complete", "collect", "xp", "money", "buy", "auction", "craft", "skill"]);
  const t0 = Date.now();
  for (let k = 0; k < g.steps.length * 5 + 50; k++) {
    if (Date.now() - t0 > 240000) { res.warnings.push({ kind: "temps", text: "contrôle arrêté après 4 min" }); break; }
    const r = await p.state();
    if (r.none) { end = "aucun guide"; break; }
    if (r.finished || r.switched || r.guideId !== id) { end = "fin"; break; }
    if (r.step !== last) {
      // retour sur une étape DÉJÀ montrée = faute ; sur une étape jamais montrée (laissée en route, tu repasses à côté) = rattrapage voulu
      // une étape déjà montrée qui revient parce qu'une de ses quêtes est maintenant à faire (prise depuis) : rattrapage voulu
      const stR = g.steps[r.step], CR = p.char, lqR = (qid) => CR.quests.find((x) => x.id === qid);
      const pendR = stR.actions.some((a) => (a.id || a.quest) && E.applies(a.cond, p.me()) && (a.t === "turnin" ? !!lqR(a.id || a.quest) : ["complete", "collect", "use", "interact"].includes(a.t) ? !!lqR(a.id || a.quest) && !lqR(a.id || a.quest).complete : false));
      if (r.step < last) (seq.some((x) => x.step === r.step) && !pendR ? fault : (kind, step, text) => res.warnings.push({ kind: "rattrapage", step, text }))("retour-arriere", r.step, `après l'étape ${last} : ${r.lines.map((l) => l.text).join(" | ")}`);
      last = r.step; same = 0; res.shown++;
      seq.push({ step: r.step, snap: p.snapshot(), text: r.lines.map((l) => l.text).join(" | ") });
    } else if (++same > 3) {
      if (process.env.DBG === `${id}:${r.step}`) console.error("DBGB", JSON.stringify({ lines: r.lines, log: p.char.quests.map((q) => q.id), level: p.live.level, pos: p.pos, mapID: p.live.mapID, notes: r.notes }));
      fault("bloquee", r.step, r.lines.map((l) => l.text).join(" | "));
      E.guideMark({ key, guide: id, step: r.step }); same = 0; continue;
    }
    // 1) arrivé sur place, il repart sans rien faire : le guide ne doit pas valider ce que le jeu peut contrôler
    p.moveTo(r);
    if (p.pos) {
      await p.state({ now: p.tick(1000) });
      const away = { ...p.pos, bx: p.pos.bx + 0.6 };
      const r2 = await E.guideState({ key, pos: away, live: p.live, noRoute: true, now: p.tick(2000) });
      if (process.env.DBG === `${id}:${r.step}`) console.error("DBG", JSON.stringify({ r: { step: r.step, lines: r.lines, side: r.side, manual: r.manual }, r2: { step: r2.step, lines: r2.lines, lastWhy: r2.lastWhy, notes: r2.notes, missing: r2.missing }, log: p.char.quests.map((q) => [q.id, q.complete]), done: p.char.completedQuests.slice(-15) }));
      if (r2.guideId === id && r2.step > r.step) {
        const st = g.steps[r.step], C = p.char, inLog = (qid) => C.quests.some((x) => x.id === qid);
        const due = st.actions.filter((a) => E.applies(a.cond, p.me()) && CHECK.has(a.t) && !a.skipstep && !a.below && !a.reverse && !a.optional && !(a.t === "money" && a.op === "<")
          && !((a.t === "complete" || a.t === "turnin") && !inLog(a.id))
          // objectif précis déjà fait (ou quête terminée) : rien à faire
          && !(["complete", "use", "interact", "collect"].includes(a.t) && a.id && (C.quests.find((x) => x.id === a.id)?.complete || (a.obj && C.quests.find((x) => x.id === a.id)?.objectives?.[a.obj - 1]?.done)))
          && !(a.t === "accept" && (inLog(a.id) || C.completedQuests.includes(a.id)))
          && !(a.t === "collect" && (C.bags[0].items.find((x) => x.id === a.item)?.count || 0) >= (a.count || 1))
          && !(a.t === "collect" && a.quest && !inLog(a.quest)) // pour une quête que le joueur n'a pas : sans objet
          && !st.actions.some((x) => x.t === "zoneskip"));
        // l'étape est-elle ENREGISTRÉE faite ? Sinon le guide l'a seulement laissée en route (dit au joueur, reproposée en repassant)
        const prog = (() => { try { return JSON.parse(fs.readFileSync(path.join(process.env.BIGITOOLS_DATA, "guides-progress", `${key}.json`), "utf8")); } catch { return {}; } })();
        const recorded = (prog.completed || []).includes(`${id}:${r.step}`);
        // pas enregistrée : laissée en route (dite au joueur). Il revient sur place et la fait, comme un vrai joueur au pied du PNJ.
        if (due.length && !recorded) { res.warnings.push({ kind: "laissee-en-route", step: r.step, text: (r2.notes || []).find((n) => /Laiss/.test(n))?.slice(0, 150) || r.lines.map((l) => l.text).join(" | ") }); p.moveTo(r); p.doStep(r, id); if (r.manual) await p.leave(r, g); continue; }
        if (due.length) { fault("trop-tot", r.step, `${due.map((a) => a.t + (a.id ? " " + a.id : a.item ? " " + a.item : "")).join(", ")} | ${r.lines.map((l) => l.text).join(" | ")}`); continue; } // validée à tort : il ne la fait pas
        // validée en passant sur place (point de vol, pierre de foyer, maître…) : un vrai joueur l'a faite en passant
        p.doStep({ ...r, side: [] }, id);
        continue;
      }
    }
    // 2) il fait l'étape
    p.doStep(r, id);
    if (r.manual) await p.leave(r, g);
  }
  if (end !== "fin") fault("abandon", last, `le guide s'arrête (${end || "boucle"}) à l'étape ${last} sur ${g.steps.length}`);
  // couverture : part des quêtes rendues du guide (pour ce perso) que le joueur a réellement rendues en le suivant
  const turnins = new Set(g.steps.flatMap((s) => ((s.cond || []).every((c) => E.applies(c, p.me())) ? s.actions : []).filter((a) => a.t === "turnin" && a.id && E.applies(a.cond, p.me())).map((a) => a.id)));
  const doneT = [...turnins].filter((x) => p.char.completedQuests.includes(x)).length;
  res.coverage = turnins.size ? Math.round((doneT / turnins.size) * 100) : null;
  res.level = { from: lvl0, to: p.live.level };
  res.seen = seq.map((x) => x.step);

  // REPRISE : 25 / 50 / 75 % du parcours, depuis la capitale, progression du guide vide
  for (const frac of [0.25, 0.5, 0.75]) {
    const s = seq[Math.floor(seq.length * frac)];
    if (!s || seq.length < 8) continue;
    const k2 = `${key}-R${Math.round(frac * 100)}`.slice(0, 64);
    const q = new J({ key: k2, ...ch });
    q.restore(s.snap);
    q.char.key = k2; q.key = k2;
    q.toCapital();
    E.guideStart({ key: k2, guide: id });
    const r = await q.state();
    if (r.none || r.finished || r.guideId !== id) { fault("reprise-perdue", s.step, `reprise à ${frac * 100} % : ${r.text || "autre guide"}`); continue; }
    // dernière vraie progression de quête du joueur dans ce guide (quête prise ou rendue) : le guide ne doit jamais renvoyer avant
    let lastQ = -1;
    g.steps.forEach((st2, i) => { if (i < s.step && st2.actions.some((a) => a.id && E.applies(a.cond, q.me()) && ((a.t === "accept" && (q.char.quests.some((x) => x.id === a.id) || q.char.completedQuests.includes(a.id))) || (a.t === "turnin" && q.char.completedQuests.includes(a.id))))) lastQ = i; });
    // une seule quête du guide faite : impossible de distinguer d'une quête venue d'un guide voisin (garde-fou du moteur) : limite connue
    const nQ = new Set(g.steps.flatMap((st2, i) => (i < s.step ? st2.actions : []).filter((a) => a.id && E.applies(a.cond, q.me()) && ((a.t === "accept" && (q.char.quests.some((x) => x.id === a.id) || q.char.completedQuests.includes(a.id))) || (a.t === "turnin" && q.char.completedQuests.includes(a.id)))).map((a) => a.id))).size;
    if (r.step < s.step && nQ < 2) res.warnings.push({ kind: "reprise-une-seule-quete", step: r.step, at: s.step, text: `une seule quête faite : ${r.lines.map((l) => l.text).join(" | ").slice(0, 100)}` });
    else if (r.step < s.step && r.step >= lastQ) res.warnings.push({ kind: "reprise-frontiere", step: r.step, at: s.step, text: `entre la dernière quête (étape ${lastQ}) et l'arrêt (étape ${s.step}) : ${r.lines.map((l) => l.text).join(" | ").slice(0, 100)}` });
    else if (r.step < s.step) {
      // revenir sur une quête que le joueur n'a jamais pu prendre (niveau, prérequis) est permis : c'est du rattrapage
      const st = g.steps[r.step], C = q.char;
      // rattrapage permis : l'étape affichée porte une quête encore à faire pour ce perso (pas prise, ou prise et pas finie, ou à rendre)
      const lq = (qid) => C.quests.find((x) => x.id === qid), turned = (qid) => C.completedQuests.includes(qid);
      const pending = (a) => a.t === "accept" ? !lq(a.id) && !turned(a.id) : a.t === "turnin" ? !turned(a.id) && !!lq(a.id)
        : ["complete", "collect", "use", "interact"].includes(a.t) ? !!lq(a.id) && !lq(a.id).complete : false;
      const catchUp = st.actions.some((a) => a.id && E.applies(a.cond, q.me()) && pending(a));
      (catchUp ? res.warnings : res.faults).push({ kind: catchUp ? "reprise-rattrapage" : "reprise-retour", step: r.step, at: s.step, frac,
        text: `reprise à ${frac * 100} % (il en était à l'étape ${s.step} : ${s.text.slice(0, 70)}) -> le guide affiche l'étape ${r.step} : ${r.lines.map((l) => l.text).join(" | ").slice(0, 120)}` });
    }
  }
  // cas connus : sortis des fautes, gardés à part avec leur raison
  res.known = res.faults.filter((f) => connu(id, f)).map((f) => ({ ...f, why: connu(id, f).why }));
  res.faults = res.faults.filter((f) => !connu(id, f));
  return res;
}

// ---------------------------------------------------------------- processus enfant : une liste de guides
async function child(ids) {
  const env = await import("./env.mjs");
  await env.loadChars();
  const sim = await import("./sim/joueur.mjs");
  const E = await import("../src/guides.js");
  fs.mkdirSync(OUT, { recursive: true });
  for (const id of ids) {
    let res;
    try { res = await checkGuide(id, sim.Joueur, E, sim); }
    catch (e) { res = { id, crash: String(e?.stack || e).slice(0, 600), faults: [{ kind: "plantage", text: String(e?.message || e) }], warnings: [] }; }
    fs.writeFileSync(path.join(OUT, `${id}.json`), JSON.stringify(res, null, 1));
    process.stdout.write(`${res.faults.length ? "✖" : "✔"} ${id} : ${res.faults.length} faute(s)\n`);
  }
  await env.cleanup();
}

// ---------------------------------------------------------------- rapport
function report() {
  const all = fs.readdirSync(OUT).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")));
  const kinds = {}, byCat = {};
  for (const r of all) {
    const c = (byCat[r.category || "?"] ||= { guides: 0, ok: 0, faults: 0 });
    c.guides++; c.faults += r.faults.length; if (!r.faults.length) c.ok++;
    for (const f of r.faults) (kinds[f.kind] ||= []).push({ id: r.id, ...f });
  }
  const NAMES = { "trop-tot": "Étape validée trop tôt", bloquee: "Guide bloqué sur une étape faite", abandon: "Guide qui s'arrête avant la fin",
    "retour-arriere": "Retour en arrière en suivant le guide", "reprise-retour": "Reprise : retour sur une étape déjà derrière", "reprise-perdue": "Reprise : guide perdu", plantage: "Plantage du moteur" };
  const L = [`# Contrôle des guides (${new Date().toLocaleString("fr-FR")})`, "",
    `${all.length} guides contrôlés, ${all.filter((r) => !r.faults.length).length} sans faute.`, "",
    "| Catégorie | Guides | Sans faute | Fautes |", "|---|---|---|---|",
    ...Object.entries(byCat).map(([k, v]) => `| ${k} | ${v.guides} | ${v.ok} | ${v.faults} |`), "",
    "| Faute | Nombre | Guides touchés |", "|---|---|---|",
    ...Object.entries(kinds).map(([k, v]) => `| ${NAMES[k] || k} | ${v.length} | ${new Set(v.map((x) => x.id)).size} |`), ""];
  const known = all.flatMap((r) => (r.known || []).map((f) => ({ id: r.id, ...f })));
  const cov = all.filter((r) => r.category === "Leveling" && r.coverage != null);
  const band = (a, b) => cov.filter((r) => r.coverage >= a && r.coverage < b).length;
  L.push("## Couverture (guides de montée de niveau)", "", "Part des quêtes de chaque guide que le joueur simulé a réellement rendues en le suivant. Un guide peu couvert a été peu contrôlé.", "",
    `| ≥ 90 % | 75–90 % | 50–75 % | 25–50 % | < 25 % |`, "|---|---|---|---|---|", `| ${band(90, 101)} | ${band(75, 90)} | ${band(50, 75)} | ${band(25, 50)} | ${band(0, 25)} |`, "",
    ...cov.filter((r) => r.coverage < 50).map((r) => `- ${r.id} : ${r.coverage} %`), "");
  if (known.length) { L.push(`## Cas connus, expliqués (${known.length})`, ""); for (const f of known) L.push(`- ${f.id} étape ${f.step ?? "?"} : ${f.why}`); L.push(""); }
  for (const [k, v] of Object.entries(kinds)) {
    L.push(`## ${NAMES[k] || k} (${v.length})`, "");
    for (const f of v.slice(0, 40)) L.push(`- ${f.id} étape ${f.step ?? "?"} : ${f.text}`);
    if (v.length > 40) L.push(`- … ${v.length - 40} de plus dans engine/tests/out/guides/`);
    L.push("");
  }
  if (!process.env.BT_OUT) fs.writeFileSync(path.join(ROOT, "docs", "CONTROLE-GUIDES.md"), L.join("\n")); // runs annexes (base, mutants) : pas de rapport
  const total = all.reduce((n, r) => n + r.faults.length, 0);
  console.log(`\n${all.length} guides, ${total} fautes. Rapport : ${path.join(ROOT, "docs", "CONTROLE-GUIDES.md")}`);
  return total;
}

// ---------------------------------------------------------------- lanceur
if (process.env.BT_CHILD) {
  await child(JSON.parse(process.env.BT_CHILD));
} else {
  const ids = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
  if (ids.length) {
    // détail à l'écran, un seul processus
    process.env.BT_CHILD = JSON.stringify(ids);
    await child(ids);
    for (const id of ids) { const r = JSON.parse(fs.readFileSync(path.join(OUT, `${id}.json`), "utf8")); console.log(JSON.stringify({ ...r, faults: r.faults.slice(0, 30) }, null, 1)); }
  } else {
    const env = await import("./env.mjs"); // lecture de la liste seulement
    const sim = await import("./sim/joueur.mjs");
    const cat = opt("--cat");
    // --liste fichier : une liste d'identifiants (un par ligne), pour un contrôle rapide sur un échantillon
    const only = opt("--liste") ? new Set(fs.readFileSync(opt("--liste"), "utf8").split(/\r?\n/).filter(Boolean)) : null;
    const list = sim.allGuideIds().filter((g) => (!cat || g.category === cat) && (!only || only.has(g.id))).map((g) => g.id);
    await env.cleanup();
    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    const jobs = Number(opt("--jobs", Math.max(2, os.cpus().length - 2)));
    // répartition équilibrée : les guides les plus longs d'abord, chacun au processus le moins chargé
    const size = (id) => { try { return sim.loadGuide(id).steps.length; } catch { return 100; } };
    const sized = list.map((id) => [id, size(id)]).sort((a, b) => b[1] - a[1]);
    const buckets = Array.from({ length: jobs }, () => ({ n: 0, ids: [] }));
    for (const [id, n] of sized) { const b = buckets.reduce((m, x) => (x.n < m.n ? x : m)); b.ids.push(id); b.n += n; }
    console.log(`${list.length} guides, ${jobs} processus`);
    await Promise.all(buckets.filter((b) => b.ids.length).map((b) => new Promise((ok) => {
      const c = spawn(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url)], { env: { ...process.env, BT_CHILD: JSON.stringify(b.ids) }, stdio: ["ignore", "inherit", "inherit"] });
      c.on("exit", ok);
    })));
    const total = report();
    process.exitCode = total ? 1 : 0;
  }
}
