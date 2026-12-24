// Mise en pause du moteur avant un remplacement du dossier AddOns : plus aucun nouveau travail, attente de la fin de ceux en
// cours, puis réponse. Délai dépassé : le moteur reprend normalement et le dit. Rien n'est jamais coupé au milieu d'une écriture.
export function creePause() {
  let active = false, n = 0;
  const travaux = new Map(), differes = new Map(); // en cours ; demandés pendant la pause, lancés à la reprise
  const P = {
    get active() { return active; },
    get libre() { return !active && !travaux.size; }, // rien en cours, aucun remplacement du dossier AddOns par l'app
    suit(nom, promesse) { const k = ++n, fin = () => travaux.delete(k); travaux.set(k, nom); promesse.then(fin, fin); return promesse; },
    // travail de fond : remis à la reprise (une seule fois par nom). Rend vrai s'il ne doit pas démarrer maintenant.
    differe(nom, fn) { if (active) differes.set(nom, fn); return active; },
    refuse() { if (active) throw new Error("BigiTools prépare un remplacement des addons : réessayer dans un instant."); },
    async pause(delai = 60000) {
      active = true;
      for (const fin = Date.now() + delai; travaux.size; await new Promise((r) => setTimeout(r, 25))) {
        if (Date.now() >= fin) { const noms = [...new Set(travaux.values())]; P.reprise(); return { ok: false, travaux: noms }; }
      }
      return { ok: true };
    },
    reprise() { active = false; const l = [...differes.values()]; differes.clear(); for (const f of l) f(); return true; },
  };
  return P;
}
