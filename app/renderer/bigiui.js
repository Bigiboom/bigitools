// Écran « Installer BigiUI » : BigiTools et BigiUI mis en place en un geste, ancienne interface gardée et remise à la demande.
// Tout le travail est fait par engine\src\bigiui.js ; ici, l'affichage seulement.
import { etapes, etatDe, recap } from "./bigiui-etapes.js";
const A = window.bigitools.bigiui;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const mo = (n) => (n >= 1e9 ? `${(n / 1e9).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Go` : `${Math.max(1, Math.round(n / 1e6)).toLocaleString("fr-FR")} Mo`);
const pl = (n, mot) => `${n.toLocaleString("fr-FR")} ${mot}${n > 1 ? "s" : ""}`;
const jour = (s) => new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const toast = (h, f) => window.__toast?.(h, f);

const el = document.createElement("div");
el.className = "setup-back bu-back"; el.id = "bigiui"; el.hidden = true;
el.innerHTML = `<div class="frame setup-box bu" role="dialog" aria-modal="true" aria-labelledby="bu-titre"><header class="bu-tete"><h2 id="bu-titre">BigiTools et BigiUI</h2><span class="grow"></span><select class="input" id="bu-client" aria-label="Client du jeu" hidden></select></header><div class="bu-corps" id="bu-corps"></div><footer class="setup-foot" id="bu-pied"></footer></div>`;
document.body.append(el);

let clients = [], dir = "", P = null, L = null, vue = "", ouvert = false, minuteur = 0, tour = 0, avant = null;
const chemin = (n) => (P.dir.startsWith("/") ? `${P.dir}/${n}` : `${P.dir}\\${String(n).replace(/\//g, "\\")}`);
const corps = (h) => { $(".bu", el).classList.toggle("bu-haut", vue === "anciens" && L?.groupes.length > 6); $("#bu-corps").innerHTML = h; $("#bu-corps").scrollTop = 0; };
const pied = (h) => { $("#bu-pied").innerHTML = h; };
const occupe = () => vue === "travail";

let versAnciens = false;
export const ouvreAnciens = () => { versAnciens = true; dir = ""; return ouvre(); };
export async function ouvre() {
  if (occupe()) { versAnciens = false; return; }
  if (el.hidden) avant = document.activeElement;
  el.hidden = false; vue = "charge";
  corps(`<p class="muted">Lecture du dossier du jeu…</p>`); pied(`<span class="grow"></span><button class="btn ghost" data-a="ferme">Fermer</button>`);
  $("[data-a=ferme]", el).focus();
  const l = await A.clients().catch(() => []);
  clients = Array.isArray(l) ? l : [];
  if (!clients.length) { corps(`<p>Aucun client WoW Forever trouvé. Choisir le dossier du jeu dans Réglages, « Vérifier l'installation ».</p>`); return; }
  if (!clients.some((c) => c.dir === dir)) dir = (clients.find((c) => c.actif) || clients[0]).dir;
  peintClients();
  await charge();
}
function peintClients() {
  const s = $("#bu-client");
  s.hidden = clients.length < 2;
  s.innerHTML = clients.map((c) => `<option value="${esc(c.dir)}" ${c.dir === dir ? "selected" : ""}>${esc(c.nom)} : ${pl(c.addons, "addon")}</option>`).join("");
}
function ferme() {
  if (occupe()) return;
  el.hidden = true; versAnciens = false; el.dispatchEvent(new Event("ferme")); clearInterval(minuteur); minuteur = 0; vue = ""; avant?.focus?.();
}
async function charge() {
  const n = ++tour;
  vue = "charge"; P = null; corps(`<p class="muted">Lecture des addons…</p>`); pied(""); // autre client choisi : les boutons du précédent disparaissent
  const p = await A.plan(dir).catch((e) => ({ ok: false, error: e.message }));
  if (n !== tour || el.hidden) return; // un autre client a été choisi entre-temps
  if (!p.ok) { corps(`<p class="bu-alerte">${esc(p.error)}</p>`); pied(`<button class="btn ghost" data-a="recharge">Réessayer</button><span class="grow"></span><button class="btn" data-a="ferme">Fermer</button>`); return; }
  P = p; ouvert = p.ouvert;
  clearInterval(minuteur);
  minuteur = setInterval(async () => { // le jeu fermé ou relancé pendant que l'écran est affiché
    if (occupe() || document.hidden || !P) return;
    const r = await A.ouvert(dir).catch(() => null);
    if (r?.ok && r.ouvert !== ouvert) { ouvert = r.ouvert; if (vue === "coupee" && !ouvert) return charge(); peintJeu(); }
  }, 4000);
  if (P.coupe) return vueCoupee();
  if (versAnciens) { versAnciens = false; return vueAnciens(); }
  P.installe ? vueInstallee() : vueAvant();
}

// ------------------------------------------------ jeu ouvert : boutons d'action bloqués, message visible
function peintJeu() {
  const b = $("#bu-jeu"); if (b) b.hidden = !ouvert;
  $$("[data-ferme]", el).forEach((x) => { x.disabled = ouvert || (x.dataset.ferme === "place" && !assez()); });
}
const JEU = `<div class="bu-alerte" id="bu-jeu" role="status" hidden>Le jeu est ouvert. Le fermer complètement pour continuer.</div>`;

// ------------------------------------------------ étapes : plan (futur), avancement, résultat (passé)
const assez = () => P.dispo == null || P.dispo >= P.base;
const RETOUR = "Revenir à mon ancienne interface";
const infos = () => ({ wtf: P.noms.wtf && chemin(P.noms.wtf), ancien: P.addons > 0 && P.noms.ancien ? chemin(P.noms.ancien) : null, addons: P.addons, bigitools: P.paquet.bigitools, bigiui: P.paquet.bigiui, repris: !!P.bigitools, wim: P.wim });
const listeEtapes = (l, etat) => l.map((e) => { const q = etat(e.cle), d = q === "apres" ? e.detailApres ?? e.detail : e.detail; return `<li class="bu-e-${q}" ${q === "encours" ? 'aria-current="step"' : ""}><b>${esc(e[q])}</b>${d && (q === "avant" || q === "apres") ? `<span class="muted small">${esc(d)}</span>` : ""}</li>`; }).join("");
// une coupure a laissé le dossier des addons entre deux états : rien d'autre n'est proposé avant la reprise
function vueCoupee() {
  vue = "coupee"; versAnciens = false;
  corps(`<p class="bu-alerte" role="status"><b>Opération interrompue par une coupure.</b><br>${ouvert ? "Fermer complètement le jeu : les addons seront remis en place aussitôt." : esc(P.refus || "Reprise impossible pour le moment.")}</p><p class="muted">Aucun addon n'est perdu : les dossiers sont toujours sur le disque.</p>`);
  pied(`<button class="btn ghost" data-a="recharge">Réessayer</button><span class="grow"></span><button class="btn" data-a="ferme">Fermer</button>`);
}
function vueAvant() {
  vue = "avant";
  const range = P.addons > 0 && P.noms.ancien ? chemin(P.noms.ancien) : null, addons = P.groupes.filter((g) => g.enJeu).map((g) => ({ titre: g.titre, dossiers: g.dossiers.length }));
  corps(`${JEU}<p>Une interface complète à la place des addons actuels. Rien n'est supprimé : l'ancien dossier est gardé en entier.</p>
    <section class="bu-recap" aria-label="Récapitulatif"><p class="small muted">Rien n'est encore modifié. Après un clic sur « Installer » :</p>
      ${recap({ ...infos(), addons, dossiers: P.addons, range, tsm: P.tsm }).map((r) => `<details name="bu-recap"><summary><b>${r.titre} :</b><span>${r.compte}</span><span class="muted bu-noms">${esc(r.noms)}</span></summary><div class="small">${r.notes.map((x) => `<p class="muted">${esc(x)}</p>`).join("")}${r.liste.length ? `<ul>${r.liste.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div></details>`).join("")}
      <p class="small">Retour possible à tout moment : Réglages, « Interface BigiUI », « ${RETOUR} ».${range ? ` <span class="bu-dossier">Dossier conservé : <span class="bu-chemin">${esc(range)}</span></span>` : ""}</p></section>`);
  pied(`${P.retour ? `<button class="btn ghost" data-a="retour" data-ferme>${RETOUR}</button>` : ""}<span class="small muted ${assez() ? "" : "bu-rouge"}">${P.dispo == null ? "" : `${mo(P.base)} nécessaires, ${mo(P.dispo)} libres`}</span><span class="grow"></span><button class="btn ghost" data-a="ferme">Plus tard</button><button class="btn on" data-a="installe" data-ferme="place">Installer</button>`);
  peintJeu();
}

// ------------------------------------------------ anciens addons : remis un par un depuis le dossier gardé
async function vueAnciens() {
  vue = "anciens"; corps(`<p class="muted">Lecture de l'ancien dossier…</p>`); pied("");
  const r = await A.anciens(dir).catch((e) => ({ ok: false, error: e.message }));
  if (vue !== "anciens" || el.hidden) return;
  L = r.ok ? r : { groupes: [] };
  const l = [...L.groupes].sort((a, b) => (a.present && !a.desactive) - (b.present && !b.desactive));
  const ligne = (g) => `<div class="bu-addon" data-nom="${esc((g.titre + " " + g.dossiers.join(" ")).toLowerCase())}"><span class="bu-nom"><b>${esc(g.titre)}</b>${g.dossiers.length > 1 ? ` <span class="muted small">${g.dossiers.length} dossiers</span>` : ""}<span class="muted small bu-raison">${esc(g.desactive ? `Désactivé en jeu par BigiTools. ${g.raison}` : g.raison)}</span></span>${g.present && !g.desactive ? `<span class="muted small">Dans le jeu</span>` : `<button class="btn small" data-a="reprend" data-cle="${esc(g.cle)}" data-ferme aria-label="${g.desactive ? "Réactiver" : "Remettre"} ${esc(g.titre)}">${g.desactive ? "Réactiver" : "Remettre"}</button>`}</div>`;
  corps(`${JEU}${!r.ok ? `<p class="bu-alerte">${esc(r.error)}</p>` : !l.length ? `<p>Aucun ancien addon : aucun dossier mis de côté.</p>` : `<div class="bu-outils"><b>${pl(l.length, "addon")} dans l'ancien dossier</b><span class="grow"></span>${l.length > 12 ? `<input class="input" id="bu-filtre" type="search" placeholder="Filtrer" aria-label="Filtrer les addons">` : ""}</div>
    <p class="small muted">BigiTools et BigiUI n'ont besoin d'aucun d'eux. Un addon remis est une copie : l'ancien dossier reste entier. Pour l'enlever : page Addons, « Retirer ».</p><div class="bu-liste">${l.map(ligne).join("")}</div>`}`);
  pied(`<span class="grow"></span><button class="btn ghost" data-a="accueil">Retour</button><button class="btn on" data-a="ferme">Fermer</button>`);
  peintJeu();
}

// ------------------------------------------------ déjà installé
function vueInstallee() {
  vue = "installee";
  const maj = P.bigiui !== P.paquet.bigiui || P.bigitools !== P.paquet.bigitools;
  corps(`${JEU}<div class="bu-etat"><div><span class="muted small">BigiUI</span><b>${esc(P.bigiui)}</b></div><div><span class="muted small">BigiTools en jeu</span><b>${esc(P.bigitools || "absent")}</b></div><div><span class="muted small">Installé le</span><b>${jour(P.date)}</b></div></div>
    ${maj ? `<p class="small muted">Livrés avec l'application : BigiUI ${esc(P.paquet.bigiui)}, BigiTools ${esc(P.paquet.bigitools)}. Mise à jour automatique au lancement de BigiTools, jeu fermé.</p>` : ""}
    <div class="settings-row"><span class="gold">Ancienne interface</span><div class="small muted">${P.retour ? (P.ancien ? esc(chemin(P.ancien)) : "Aucun addon avant l'installation") : "Dossier introuvable : retour impossible"}</div></div>
    ${P.wtf ? `<div class="settings-row"><span class="gold">Copie des réglages</span><div class="small muted">${esc(chemin(P.wtf))}</div></div>` : ""}`);
  pied(`${P.retour ? `<button class="btn ghost" data-a="retour" data-ferme>${RETOUR}</button>` : ""}<span class="grow"></span>${maj ? `<button class="btn" data-a="maj" data-ferme>Mettre à jour</button>` : ""}<button class="btn" data-a="anciens">Anciens addons</button><button class="btn on" data-a="ferme">Fermer</button>`);
  peintJeu();
}
function vueRetour() {
  vue = "retour";
  corps(`${JEU}<p>L'ancien dossier AddOns reprendra sa place. Le dossier avec BigiUI sera mis de côté, rien ne sera supprimé. L'addon BigiTools restera dans le jeu, pour le suivi des personnages.</p>
    ${P.wtf ? `<label class="bu-addon bu-seul"><input type="checkbox" id="bu-reglages"><span class="bu-nom"><b>Remettre aussi les réglages d'avant</b><span class="muted small bu-raison">Décoché : les réglages actuels seront gardés. Coché : ceux faits depuis l'installation ne s'appliqueront plus, un exemplaire restera à côté.</span></span></label>` : ""}`);
  pied(`<span class="grow"></span><button class="btn ghost" data-a="accueil">Annuler</button><button class="btn on" data-a="revient" data-ferme>${RETOUR}</button>`);
  peintJeu();
}

// ------------------------------------------------ opération et résultat
let suivi = null; // étapes affichées pendant l'installation, phase en cours
async function travaille(titre, fn, reussi, l = null, suite = "") {
  vue = "travail"; suivi = l && { l, phase: null }; $("#bu-client").disabled = true;
  corps(`<div class="bu-travail"><b>${esc(titre)}</b>${l ? `<ol class="bu-etapes" id="bu-suivi" aria-live="polite">${listeEtapes(l, () => "avant")}</ol>` : ""}<div class="ver-bar"><div id="bu-barre" style="width:0%"></div></div><span class="small muted" id="bu-etape">Préparation…</span></div>`);
  pied(`<span class="small muted">Ne pas lancer le jeu pendant l'opération.</span>`);
  const r = await fn().catch((e) => ({ ok: false, error: e.message }));
  const c = await A.clients().catch(() => null); // nombre d'addons à jour dans la liste des clients
  if (Array.isArray(c) && c.length) { clients = c; peintClients(); }
  vue = "fin"; $("#bu-client").disabled = false;
  if (r.ok) { corps(`<div class="bu-fin"><span class="setup-i bu-ok">✓</span><div>${reussi(r)}</div></div>`); pied(`${l && r.retour ? `<button class="btn bu-retour" data-a="retourApres">${RETOUR}</button>` : ""}<span class="grow"></span>${suite}<button class="btn on" data-a="ferme">Fermer</button>`); }
  else { corps(`<div class="bu-fin"><span class="setup-i bu-ko">!</span><div><b>${esc(titre)} : arrêt</b><p>${esc(r.error)}</p></div></div>`); pied(`<span class="grow"></span><button class="btn ghost" data-a="ferme">Fermer</button><button class="btn on" data-a="${suite ? "anciens" : "recharge"}">Réessayer</button>`); }
  $(".btn.on", $("#bu-pied"))?.focus();
  window.dispatchEvent(new Event("bigiui-change"));
}
A.onAvance((a) => { if (vue !== "travail") return; $("#bu-barre").style.width = `${Math.round(a.part * 100)}%`; $("#bu-etape").textContent = a.etape;
  if (suivi && a.phase && a.phase !== suivi.phase) { suivi.phase = a.phase; $("#bu-suivi").innerHTML = listeEtapes(suivi.l, (c) => etatDe(c, a.phase)); } });
// listes d'addons occupées par un autre programme : dit tout de suite, repris seul au prochain lancement
const partiel = (r) => { const n = (r.restes || []).filter((x) => !/\/BigiTools$/.test(x)).length; return r.partiel && n ? note(`Partiel : ${n} liste${n > 1 ? "s" : ""} d'addons occupée${n > 1 ? "s" : ""} par un autre programme, certains addons peuvent rester désactivés. Nouvel essai au prochain lancement de BigiTools, jeu fermé.`) : ""; };
const collecte = (r) => (r.collecte === undefined ? "" : note(r.collecte ? "Addon BigiTools gardé dans le jeu : le suivi des personnages continue." : "Addon BigiTools récent non remis dans le jeu : le suivi des personnages est arrêté ou incomplet. Nouvel essai au prochain lancement de BigiTools, jeu fermé."));
const note = (t) => `<p class="small muted">${t}</p>`;
const AGIT = {
  ferme, recharge: charge, anciens: vueAnciens, retourApres: async () => { await charge(); if (P?.retour && vue === "installee") vueRetour(); }, retour: vueRetour, accueil: () => (P.installe ? vueInstallee() : vueAvant()),
  installe: () => {
    const avantCoup = infos(), l = etapes(avantCoup);
    return travaille("Installation de BigiTools et BigiUI", () => A.installe(dir), (r) => {
      const fait = etapes({ ...avantCoup, wtf: r.copieWtf && chemin(r.copieWtf), ancien: avantCoup.ancien && r.range ? chemin(r.range) : null, bigitools: r.bigitools, bigiui: r.bigiui, wim: r.wim });
      return `<b>Installation terminée</b><p>Le jeu peut être lancé.</p><ol class="bu-etapes">${listeEtapes(fait, () => "apres")}</ol>${r.wimIllisible ? note("Historique de WIM illisible : non repris, fichier laissé en place.") : ""}${avantCoup.ancien ? note("Un ancien addon manque ? Page Addons, « Anciens addons ».") : ""}${r.retour ? note(`« ${RETOUR} » reste disponible dans Réglages, « Interface BigiUI ».`) : ""}`;
    }, l);
  },
  reprend: (b) => {
    const g = L.groupes.find((x) => x.cle === b.dataset.cle);
    return travaille(`Remise de ${g.titre}`, () => A.reprend(dir, [g.cle]), (r) => `<b>${esc(r.repris.join(", "))} : de retour dans le jeu</b><p>Le jeu peut être lancé.</p>${partiel(r)}`, null, `<button class="btn" data-a="anciens">Anciens addons</button>`);
  },
  revient: () => { const reglages = !!$("#bu-reglages")?.checked; return travaille("Retour à l'ancienne interface", () => A.revient(dir, reglages), (r) => `<b>Ancienne interface remise en place${r.partiel ? ", en partie" : ""}</b><p>Le jeu peut être lancé.</p>${partiel(r)}${collecte(r)}${note(`Dossier avec BigiUI mis de côté : ${esc(chemin(r.cote))}`)}`); },
  maj: () => travaille("Mise à jour", () => A.maj(dir), (r) => `<b>${r.maj.length ? esc(r.maj.map((x) => `${x.nom === "BIGILUA" ? "BigiUI" : x.nom} ${x.version}`).join(", ")) + " installé" + (r.maj.length > 1 ? "s" : "") : "Déjà à jour"}</b><p>Le jeu peut être lancé.</p>`),
};
el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) AGIT[b.dataset.a](b); });
el.addEventListener("change", (e) => {
  if (e.target.id === "bu-client") { dir = e.target.value; charge(); }
});
el.addEventListener("input", (e) => { if (e.target.id === "bu-filtre") { const q = e.target.value.trim().toLowerCase(); $$(".bu-liste .bu-addon", el).forEach((l) => { l.hidden = !!q && !l.dataset.nom.includes(q); }); } });
window.addEventListener("keydown", (e) => {
  if (el.hidden) return;
  if (e.key === "Escape") { e.stopPropagation(); ferme(); return; }
  if (e.key !== "Tab") return; // le focus reste dans la fenêtre
  const f = $$("button, input, select, summary", el).filter((x) => !x.disabled && x.offsetParent), i = f.indexOf(document.activeElement);
  if (!f.length) return;
  if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
}, true);

// ------------------------------------------------ messages au lancement
const reprise = (r) => (r?.resultat === "partielle" ? "Des listes d'addons sont encore occupées par un autre programme. Nouvel essai au prochain lancement." : r?.resultat === "abandonnee" ? `Fichiers toujours occupés après plusieurs essais : ${esc((r.restes || []).join(", "))}. Les addons concernés sont à cocher dans la liste des add-ons du jeu.` : r?.resultat === "terminee" ? "Opération terminée au redémarrage."
  : r?.resultat !== "annulee" ? esc(r?.error || "")
  : r.quoi === "retour" ? "BigiUI est toujours en place. Le retour est à relancer." + (r.garde ? ` Réglages de la dernière partie gardés dans ${esc(r.garde)}.` : "") : r.quoi === "installation" ? "L'interface d'avant a été remise en place." + (r.restes?.length ? " Des listes d'addons occupées par un autre programme restent à compléter : nouvel essai au prochain lancement." : "") : "Rien n'a changé dans le jeu. À relancer.");
A.onInfo((d) => {
  const liste = (d.maj || []).map((x) => `${x.nom === "BIGILUA" ? "BigiUI" : x.nom} ${x.version}`).join(", ");
  if (d.type === "maj" && d.ok) toast(`<b>${esc(liste)} installé${d.maj.length > 1 ? "s" : ""} dans le jeu</b>`);
  else if (d.type === "maj") toast(`<b>Mise à jour de BigiUI impossible</b><div class="muted small">${esc(d.error)}</div>`, ouvre);
  else if (d.type === "attente") toast(`<b>${esc(liste)} disponible${d.maj.length > 1 ? "s" : ""}</b><div class="muted small">Installation au prochain lancement de BigiTools, jeu fermé.</div>`);
  else if (d.type === "interrompue") toast("<b>Installation interrompue par une coupure</b><div class=\"muted small\">Fermer complètement le jeu : les addons seront remis en place aussitôt.</div>", ouvre);
  else if (d.type === "refus") toast("<b>Remplacement des addons en cours</b><div class=\"muted small\">Mise à jour de BigiTools possible une fois terminé.</div>");
  else if (d.type === "reprise") toast(`<b>${{ retour: "Retour à l'ancienne interface interrompu", reprise: "Remise d'un ancien addon interrompue", "mise à jour": "Mise à jour interrompue" }[d.resultat?.quoi] || "Installation interrompue"}</b><div class="muted small">${reprise(d.resultat)}</div>`, ouvre);
  window.dispatchEvent(new Event("bigiui-change"));
});
// proposé une seule fois aux installations existantes ; ensuite : Réglages ou panneau d'état
setTimeout(async () => {
  if (localStorage.getItem("bigiui-propose") || !$("#setup").hidden || !el.hidden) return;
  const s = await A.etat().catch(() => null);
  if (!s?.ok || s.installe || !s.livre) return;
  localStorage.setItem("bigiui-propose", "1");
  toast(`<b>BigiUI ${esc(s.livre)} disponible</b><div class="muted small">Nouvelle interface du jeu, reliée à BigiTools. Les addons actuels sont gardés à côté. Clic pour voir.</div>`, ouvre);
}, 30000);
window.__openAnciens = ouvreAnciens;
window.__openBigiui = ouvre;
window.__bigiuiFerme = () => new Promise((ok) => (el.hidden ? ok() : el.addEventListener("ferme", () => ok(), { once: true })));
