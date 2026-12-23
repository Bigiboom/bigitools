// Habillage commun avec BigiUI : un lieu et une couleur par page, thème choisi dans l'app ou repris du jeu.
// Lieux et couleurs : mêmes valeurs que Decors.lua et Themes.lua de BigiUI.
const COULEURS = { feu: "#ff8f42", givre: "#8fe0ff", arcane: "#c799ff", sacre: "#ffd680", ombre: "#bd80ff", nature: "#a3eb75", orage: "#80c2ff", sang: "#ff7557", acier: "#b8d6f0", lune: "#9ec2ff", ruse: "#80f0b3", gangre: "#9eff4d", savane: "#ffb361", cretes: "#99d6e0",
  forge: "#ff9e52", coffre: "#ffcc6b", poste: "#ffbd9e", portail: "#a8adff", ciel: "#9ec2ff", prairie: "#b3e075", camp: "#ffb36b", biblio: "#cca8ff", carte: "#80e6bd", marche: "#ffbd6b" };
// [lieu, clarté] ; clarté réduite pour les pages chargées en texte
const PAGES = { chat: ["ciel", .95], guide: ["cretes", .8], quests: ["carte", .65], access: ["portail", .75], map: ["carte", .55], inventory: ["coffre", .75], ah: ["marche", .8], whispers: ["poste", .85], addons: ["forge", .75], settings: ["biblio", .75] };
const CLASSES = { MAGE: "givre", WARRIOR: "sang", PALADIN: "sacre", HUNTER: "savane", ROGUE: "ruse", PRIEST: "sacre", SHAMAN: "orage", WARLOCK: "ombre", DRUID: "nature" };
export const THEMES = [["jeu", "Comme en jeu (BigiUI)"], ["givre", "Givre"], ["encre", "Encre"], ["braise", "Braise"], ["brume", "Brume"], ["legende", "Légende"]];
const ACCENTS = { encre: "#f1e7d1", braise: "#f59752", brume: "#adc1ff", legende: "#f4c666" }; // Givre : la couleur du lieu
const etat = { page: "chat", classe: "", choix: "jeu", jeu: "givre", lieu: "" };
const racine = document.documentElement, fond = document.querySelector("#bg");

function pose() {
  const theme = etat.choix === "jeu" ? etat.jeu : etat.choix;
  if (theme === "givre") delete racine.dataset.theme; else racine.dataset.theme = theme;
  const [lieu, force] = etat.page === "character" ? [CLASSES[etat.classe] || "ciel", .9] : PAGES[etat.page] || PAGES.chat;
  racine.style.setProperty("--acc", ACCENTS[theme] || COULEURS[lieu]);
  if (lieu === etat.lieu) return;
  etat.lieu = lieu;
  const n = document.createElement("div");
  n.className = "lieu";
  n.style.setProperty("--force", force);
  const im = new Image();
  im.onload = () => {
    if (etat.lieu !== lieu) return; // page déjà changée
    n.style.backgroundImage = `url("${im.src}")`;
    fond.prepend(n);
    n.getBoundingClientRect();
    for (const v of fond.querySelectorAll(".lieu.la")) { v.classList.remove("la"); setTimeout(() => v.remove(), 800); }
    n.classList.add("la");
  };
  im.src = `decors/${lieu}.webp`;
}
export function habille(d) { Object.assign(etat, d); pose(); }

// quelques grains de lumière, arrêtés quand la fenêtre passe derrière le jeu
const grains = document.createElement("div");
grains.className = "grains";
for (let i = 0; i < 16; i++) {
  const g = document.createElement("i"), t = 14 + (i * 7) % 13;
  g.style.cssText = `left:${(i * 61 + 7) % 100}%;animation-duration:${t}s;animation-delay:-${(i * 5.3) % t}s;scale:${.5 + (i % 4) * .25}`;
  grains.append(g);
}
fond.append(grains);
pose();
