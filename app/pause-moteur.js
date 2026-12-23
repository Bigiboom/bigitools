// Arrêt propre du moteur (engine\src\service.js) : pause demandée, travaux finis, puis fermeture. Sans accord dans le délai,
// l'opération est refusée et le moteur continue : jamais d'arrêt forcé pendant qu'il écrit.
const attend = (ms) => new Promise((r) => setTimeout(r, ms));
module.exports = async function pauseMoteur(proc, demande, { delai = 60000, marge = 5000 } = {}) {
  let r;
  try { r = await Promise.race([demande("pause", { delai }), attend(delai + marge).then(() => null)]); } catch { r = null; }
  if (proc.exitCode !== null || proc.signalCode) throw new Error("Le moteur de BigiTools a redémarré : réessayer dans un instant. Rien n'a été changé."); // arrêté sans avoir répondu, ou base du jeu installée
  if (!r?.ok) {
    demande("reprise", {}).catch(() => {}); // réponse arrivée trop tard : il ne doit pas rester en pause
    throw new Error(`BigiTools termine un travail en cours${r?.travaux?.length ? ` (${r.travaux.join(", ")})` : ""}. Réessayer dans une minute. Rien n'a été changé.`);
  }
  const fin = new Promise((ok) => proc.once("exit", ok));
  proc.stdin.end(); // le moteur se ferme seul
  if (await Promise.race([fin.then(() => true), attend(5000)])) return;
  proc.kill(); // en pause, plus rien en cours : sans risque
  if (!(await Promise.race([fin.then(() => true), attend(5000)]))) throw new Error("Le moteur de BigiTools ne se ferme pas : redémarrer l'application. Rien n'a été changé.");
};
