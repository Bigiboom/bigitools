// Les étapes de l'installation, dans l'ordre réel du moteur (engine\src\bigiui.js, « phase »), écrites selon le moment :
// « avant » au futur (rien n'a commencé), « encours », « pret » (étape finie, ancien dossier encore en place), « apres » au passé.
const pl = (n, mot) => `${n.toLocaleString("fr-FR")} ${mot}${n > 1 ? "s" : ""}`;
export const PHASES = ["reglages", "paquet", "echange"];

// i : { wtf, ancien : chemins ou null ; addons : nombre actuel ; bigitools, bigiui : versions livrées ; repris : BigiTools déjà en jeu ;
//       wim : messages à reprendre }
export function etapes(i) {
  const duo = `BigiTools ${i.bigitools} et BigiUI ${i.bigiui}`, l = [];
  if (i.wtf) l.push({ cle: "reglages", avant: "Les réglages du jeu seront copiés", encours: "Copie des réglages du jeu", pret: "Réglages du jeu copiés", apres: "Réglages du jeu copiés", detail: i.wtf });
  l.push({ cle: "paquet", avant: `${duo} seront installés`, encours: `Préparation de ${duo}`, pret: `${duo} prêts`, apres: `${duo} installés`,
    detail: [i.repris ? "Le guide en cours et les rappels de BigiTools seront repris." : "", i.wim ? `${pl(i.wim, "message")} de WIM ${i.wim > 1 ? "seront repris" : "sera repris"} par BigiUI à la première connexion.` : ""].filter(Boolean).join(" "),
    detailApres: [i.repris ? "Guide en cours et rappels de BigiTools repris." : "", i.wim ? `${pl(i.wim, "message")} de WIM : reprise à la première connexion.` : ""].filter(Boolean).join(" ") });
  l.push(i.ancien
    ? { cle: "echange", avant: `Le dossier AddOns actuel (${pl(i.addons, "addon")}) sera mis de côté, puis remplacé. Rien ne sera supprimé`, encours: "Remplacement du dossier AddOns", pret: "Dossier AddOns remplacé", apres: "Ancien dossier AddOns mis de côté, rien n'a été supprimé", detail: i.ancien }
    : { cle: "echange", avant: "Le dossier AddOns sera créé", encours: "Création du dossier AddOns", pret: "Dossier AddOns créé", apres: "Dossier AddOns créé", detail: "" });
  return l;
}
// état de chaque étape pendant l'opération, d'après la phase annoncée par le moteur
export const etatDe = (cle, phase) => { const a = PHASES.indexOf(cle), b = PHASES.indexOf(phase); return a < b ? "pret" : a === b ? "encours" : "avant"; };

// Récapitulatif affiché avant l'installation. Mêmes infos que plus haut, avec :
// addons : [{ titre, dossiers : nombre }] ; dossiers : nombre total ; range : chemin où l'ancien dossier sera gardé, ou null ; tsm : prix TSM présents
export function recap(i) {
  const nom = (g) => g.titre + (g.dossiers > 1 ? ` (${g.dossiers} dossiers)` : "");
  const ligne = (cle, titre, l, liste, notes) => ({ cle, titre, compte: l.length ? pl(l.length, "addon") : "aucun", noms: l.map((g) => g.titre).join(", "), liste, notes: l.length || notes.some(Boolean) ? notes.filter(Boolean) : ["Rien à afficher."] });
  const duo = [{ titre: `BigiTools ${i.bigitools}` }, { titre: `BigiUI ${i.bigiui}` }];
  return [
    ligne("installes", "Installés", duo, duo.map(nom), [i.repris && "Le guide en cours et les rappels de BigiTools seront repris.", i.wim && `${pl(i.wim, "message")} de WIM ${i.wim > 1 ? "seront repris" : "sera repris"} par BigiUI à la première connexion.`]),
    ligne("cote", "Mis de côté", i.addons, i.addons.map(nom), [i.range && `Le dossier AddOns actuel (${pl(i.dossiers, "dossier")}) sera gardé en entier : ${i.range}`,
      i.addons.length && "Ensuite, un addon peut revenir à tout moment : page Addons, « Anciens addons ».", i.tsm && "TSM reste en place pour ses prix, désactivé : rien ne s'affiche en jeu.",
      i.wtf && `Les réglages du jeu ne changent pas. Copie prévue : ${i.wtf}`]),
  ];
}
