// Masque les pseudos (les persos du joueur, leur royaume, les autres joueurs) dans un rapport de bug : texte du rapport et capture de l'app.
// nameMask : sans DOM (testé par engine\tests\rapport-bug.test.mjs). maskPage : le temps de la capture, puis tout est remis.
export const HIDDEN = "•••••";

export function nameMask(names) {
  const all = [...new Set([...names].map((n) => String(n ?? "").trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  // Sans tenir compte des majuscules. Deux lettres (« Li ») : aussi, sauf un mot courant (« Le »), masqué seulement écrit comme le nom ou seul.
  const long = all.filter((n) => n.length > 1), exact = new Set(all.map((n) => n.toLowerCase()));
  const mots = new Set("ah ai as au ça ce ci de du eh el en es et eu ex if il in is it je la le ma me my ne ni no nu of oh ok on or os ou où pa po pc pu qu sa se si so su ta te to tu un us va vu we à hv xp pv pm id ui mo go ko".split(" "));
  const re = long.length ? new RegExp(`(?<![\\p{L}\\d_])(?:${long.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\d_])`, "giu") : null;
  return (t, by = HIDDEN) => { const s = String(t ?? ""); return exact.has(s.trim().toLowerCase()) ? s.replace(s.trim(), () => by) : re ? s.replace(re, (m) => (m.length < 3 && mots.has(m.toLowerCase()) && !all.includes(m) ? m : by)) : s; };
}

// dossier du compte de l'ordinateur (espaces compris) et numéro du compte WoW, dans les chemins écrits en clair ou en JSON
export const pathMask = (t) => String(t ?? "")
  .replace(/[A-Z]:[\\/]+Users[\\/]+[^\\/"'<>|\r\n]+/gi, "%USERPROFILE%")
  .replace(/\/(Users|home)\/[^/"'<>\r\n]+/g, "~")
  .replace(/(WTF[\\/]+Account[\\/]+)[^\\/"'<>|\r\n]+/gi, "$1<compte>");

// blur : sélecteurs floutés en entier (messages privés, screens du jeu collés). Renvoie la fonction qui remet tout.
export function maskPage(root, mask, blur) {
  const done = new Map(), fields = new Set(), doc = root.ownerDocument;
  const style = doc.createElement("style");
  style.textContent = `${[blur, ".bug-masque"].join(", ")} { filter: blur(9px) !important; }`;
  doc.head.append(style);
  // repère magenta, affiché dans la même image que le masque : main.js (bug:capture) refuse toute capture où il manque
  const mark = doc.createElement("div");
  mark.style.cssText = "position:fixed;top:0;left:40px;width:8px;height:8px;background:#f0f;z-index:2147483647;pointer-events:none";
  root.append(mark);
  const text = (n) => {
    if (/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName || "")) return;
    const v = n.nodeValue, m = mask(v);
    if (m !== v) { done.set(n, { v, m }); n.nodeValue = m; }
  };
  const walk = (el) => {
    if (el.nodeType === 3) return text(el);
    if (el.nodeType !== 1) return;
    const w = doc.createTreeWalker(el, 4 /* textes */);
    for (let n = w.nextNode(); n; n = w.nextNode()) text(n);
    for (const f of [el, ...el.querySelectorAll("input, textarea")]) if (/^(INPUT|TEXTAREA)$/.test(f.nodeName) && mask(f.value) !== f.value) { f.classList.add("bug-masque"); fields.add(f); }
  };
  walk(root);
  // le direct redessine des morceaux de page à tout moment : masqués aussi, avant d'être affichés
  const obs = new MutationObserver((l) => { for (const m of l) { if (m.type === "characterData") text(m.target); else m.addedNodes.forEach(walk); } });
  obs.observe(root, { subtree: true, childList: true, characterData: true });
  return () => {
    obs.disconnect(); style.remove(); mark.remove();
    for (const f of fields) f.classList.remove("bug-masque");
    for (const [n, { v, m }] of done) if (n.nodeValue === m) n.nodeValue = v; // changé entre-temps : on n'y touche pas
  };
}
