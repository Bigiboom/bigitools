// Trajets à pied de l'app. Le calcul et les cartes sont dans nav3d.js (sol du jeu en trois dimensions : murs, étages, tunnels, ascenseurs,
// sauts sans retour, villes ennemies). Repère : blocs du continent (533,33 yards ; x vers l'est, y vers le sud), comme la carte de l'app.
import * as N3 from "./nav3d.js";

// point du monde du jeu (X vers le nord, Y vers l'ouest) -> blocs du continent
export const worldToBlock = (X, Y) => [32 - Y / 533.33333, 32 - X / 533.33333];

// Itinéraire entre deux points : { points: [[bx, by]...], hauteurs, meters }, ou null quand aucun chemin à pied n'y mène (île, portail,
// tour fermée) ou que le point est hors des cartes. Rien n'est inventé : sans chemin, l'appelant cherche un voyage (travel.js) ou le dit.
// horde : true / false (villes ennemies évitées), null = on ne sait pas ; z : hauteur connue de l'arrivée.
export async function walkPath(cont, from, to, { horde = null, z = null } = {}) {
  const r = N3.chemin(cont, from, to, { horde, z });
  return r?.points ? r : null;
}
export const hasPaths = (cont) => N3.pret(cont);
// Distances par les chemins depuis `from` jusqu'à chacun des `points` : [{ yards, pts }] (Infinity si hors d'atteinte à pied) ; null sans
// cartes. pts est une fonction : le tracé n'est calculé que pour le trajet retenu.
export function groundDists(cont, from, points, { horde = null, rebours = false } = {}) {
  const l = N3.distances(cont, from, points, { horde, rebours });
  return l && l.map((yards, i) => {
    let t;
    const trace = () => (t === undefined ? (t = yards < Infinity ? (rebours ? N3.chemin(cont, points[i], from, { horde }) : N3.chemin(cont, from, points[i], { horde })) : null) : t);
    return { yards, pts: () => trace()?.points || null, settle: () => trace()?.meters ?? yards };
  });
}
// mémoire de travail rendue quand plus rien ne calcule
export const pathsIdle = (ms) => N3.derniere() > 0 && Date.now() - N3.derniere() > ms;
export const releasePaths = () => N3.rends();
