// Les étapes de l'installation, dans l'ordre réel du moteur (engine\src\bigiui.js, « phase »), écrites selon le moment :
// « avant » au futur (rien n'a commencé), « encours », « pret » (étape finie, ancien dossier encore en place), « apres » au passé.
const pl = (n, mot) => `${n.toLocaleString("fr-FR")} ${mot}${n > 1 ? "s" : ""}`;
export const PHASES = ["reglages", "paquet", "addons", "echange"];

// i : { wtf, ancien : chemins ou null ; addons : nombre actuel ; bigitools, bigiui : versions livrées ; repris : BigiTools déjà en jeu ;
//       wim : messages à reprendre ; gardes : noms des addons gardés ; choix : des addons sont proposés }
export function etapes(i) {
  const duo = `BigiTools ${i.bigitools} et BigiUI ${i.bigiui}`, n = i.gardes.length, l = [];
  if (i.wtf) l.push({ cle: "reglages", avant: "Les réglages du jeu seront copiés", encours: "Copie des réglages du jeu", pret: "Réglages du jeu copiés", apres: "Réglages du jeu copiés", detail: i.wtf });
  l.push({ cle: "paquet", avant: `${duo} seront installés`, encours: `Préparation de ${duo}`, pret: `${duo} prêts`, apres: `${duo} installés`,
    detail: [i.repris ? "Le guide en cours et les rappels de BigiTools seront repris." : "", i.wim ? `${pl(i.wim, "message")} de WIM ${i.wim > 1 ? "seront repris" : "sera repris"} par BigiUI à la première connexion.` : ""].filter(Boolean).join(" "),
    detailApres: [i.repris ? "Guide en cours et rappels de BigiTools repris." : "", i.wim ? `${pl(i.wim, "message")} de WIM : reprise à la première connexion.` : ""].filter(Boolean).join(" ") });
  if (i.choix) l.push(n
    ? { cle: "addons", avant: n > 1 ? `Les ${n} addons cochés seront gardés dans le jeu` : "L'addon coché sera gardé dans le jeu", encours: "Copie des addons gardés", pret: "Addons gardés prêts", apres: `${pl(n, "addon")} gardé${n > 1 ? "s" : ""} dans le jeu`, detail: "", detailApres: i.gardes.join(", ") }
    : { cle: "addons", avant: "Aucun addon coché : aucun autre addon ne sera gardé dans le jeu", encours: "Aucun autre addon gardé", pret: "Aucun autre addon gardé", apres: "Aucun autre addon gardé dans le jeu", detail: "" });
  l.push(i.ancien
    ? { cle: "echange", avant: `Le dossier AddOns actuel (${pl(i.addons, "addon")}) sera mis de côté, puis remplacé. Rien ne sera supprimé`, encours: "Remplacement du dossier AddOns", pret: "Dossier AddOns remplacé", apres: "Ancien dossier AddOns mis de côté, rien n'a été supprimé", detail: i.ancien }
    : { cle: "echange", avant: "Le dossier AddOns sera créé", encours: "Création du dossier AddOns", pret: "Dossier AddOns créé", apres: "Dossier AddOns créé", detail: "" });
  return l;
}
// état de chaque étape pendant l'opération, d'après la phase annoncée par le moteur
export const etatDe = (cle, phase) => { const a = PHASES.indexOf(cle), b = PHASES.indexOf(phase); return a < b ? "pret" : a === b ? "encours" : "avant"; };
