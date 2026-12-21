// La position du joueur dans un donjon, retrouvée par l'image : la minicarte (capture de l'écran, centrée sur le joueur) est cherchée dans
// l'image de minicarte du donjon tirée des fichiers du jeu. Comparaison par corrélation normalisée (couleurs) sur des points
// répartis dans la minicarte ; échelle (zoom de la minicarte) cherchée au besoin. Rien ne sort du PC, aucune IA.
// Images : { data (RGBA), w, h }.

// points comparés : grille dans le carré inscrit au cercle de la minicarte (sans le bord, ni la flèche au centre)
function samplePoints(side, n) {
  const pts = [], step = side / Math.sqrt(n), half = side / 2;
  for (let y = -half + step / 2; y < half; y += step) for (let x = -half + step / 2; x < half; x += step) {
    if (Math.hypot(x, y) < side * 0.07) continue; // flèche du joueur
    pts.push([x, y]);
  }
  return pts;
}
// valeurs RGB de la minicarte capturée aux points (coordonnées autour du centre, en pixels de la capture)
function templateValues(cap, cx, cy, pts) {
  const v = new Float32Array(pts.length * 3);
  pts.forEach(([x, y], i) => {
    const px = Math.round(cx + x), py = Math.round(cy + y), o = (py * cap.w + px) * 4;
    v[i * 3] = cap.data[o]; v[i * 3 + 1] = cap.data[o + 1]; v[i * 3 + 2] = cap.data[o + 2];
  });
  return normalize(v);
}
function normalize(v) {
  let m = 0; for (const x of v) m += x; m /= v.length;
  let s = 0; for (let i = 0; i < v.length; i++) { v[i] -= m; s += v[i] * v[i]; }
  s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s;
  return v;
}
// corrélation entre la minicarte (valeurs normalisées T) et l'image du donjon centrée en (mx, my), échelle k (px de l'image par px capturé)
function score(mos, T, pts, mx, my, k, buf) {
  let m = 0;
  for (let i = 0; i < pts.length; i++) {
    const x = Math.round(mx + pts[i][0] * k), y = Math.round(my + pts[i][1] * k);
    if (x < 0 || y < 0 || x >= mos.w || y >= mos.h) return -1;
    const o = (y * mos.w + x) * 4;
    buf[i * 3] = mos.data[o]; buf[i * 3 + 1] = mos.data[o + 1]; buf[i * 3 + 2] = mos.data[o + 2];
    m += buf[i * 3] + buf[i * 3 + 1] + buf[i * 3 + 2];
  }
  m /= pts.length * 3;
  let s = 0, c = 0;
  for (let i = 0; i < pts.length * 3; i++) { const d = buf[i] - m; s += d * d; c += d * T[i]; }
  return s > 0 ? c / Math.sqrt(s) : -1;
}

// Suivi : garde la dernière position et l'échelle ; recherche locale si on était trouvé, sinon recherche sur toute l'image.
export function makeTracker(mos) {
  const st = { pos: null, k: null, score: 0, lostAt: 0 };
  // meilleurs candidats (top : combien en garder, éloignés d'au moins un pas de grille)
  const search = (cap, cx, cy, side, region, ks, step, nPts, top = 1) => {
    const pts = samplePoints(side, nPts), T = templateValues(cap, cx, cy, pts), buf = new Float32Array(pts.length * 3);
    const bests = [];
    for (const k of ks) {
      const r = region(k);
      for (let y = r.y0; y <= r.y1; y += step) for (let x = r.x0; x <= r.x1; x += step) {
        const s = score(mos, T, pts, x, y, k, buf);
        if (bests.length < top || s > bests[bests.length - 1].s) {
          const near = bests.findIndex((b) => Math.abs(b.x - x) <= step * 3 && Math.abs(b.y - y) <= step * 3);
          if (near >= 0) { if (s > bests[near].s) bests[near] = { s, x, y, k }; }
          else bests.push({ s, x, y, k });
          bests.sort((a, b) => b.s - a.s);
          if (bests.length > top) bests.pop();
        }
      }
    }
    return top === 1 ? (bests[0] || { s: -1 }) : bests;
  };
  // cap : capture de la minicarte ; (cx, cy) son centre ; r son rayon (pixels de la capture)
  st.locate = (cap, cx, cy, r) => {
    const side = r * 2 * 0.62;
    const whole = (k) => { const m = (side / 2) * k + 1; return { x0: Math.ceil(m), y0: Math.ceil(m), x1: Math.floor(mos.w - m), y1: Math.floor(mos.h - m) }; };
    let best;
    if (st.pos) { // suivi : autour de la dernière position, même échelle
      const around = (d) => () => ({ x0: Math.round(st.pos.x - d), y0: Math.round(st.pos.y - d), x1: Math.round(st.pos.x + d), y1: Math.round(st.pos.y + d) });
      best = search(cap, cx, cy, side, around(side * st.k * 0.35), [st.k], 2, 500);
      if (best.s > 0.5) {
        const fine = search(cap, cx, cy, side, () => ({ x0: best.x - 2, y0: best.y - 2, x1: best.x + 2, y1: best.y + 2 }), [st.k * 0.97, st.k, st.k * 1.03], 1, 900);
        if (fine.s > best.s) best = fine;
      }
    }
    if (!best || best.s < 0.5) { // perdu : toute l'image, toutes les échelles (grossièrement), puis affinage
      const ks = st.k ? [st.k] : [];
      for (let k = 0.3; k <= 3.5; k *= 1.12) ks.push(k);
      // grossier : les 12 meilleurs endroits, chacun affiné (le meilleur grossier n'est pas toujours le bon)
      const rough = search(cap, cx, cy, side, whole, ks, 5, 160, 12);
      best = { s: -1 };
      for (const c of rough) {
        const ks2 = [c.k * 0.94, c.k * 0.97, c.k, c.k * 1.03, c.k * 1.06];
        const f = search(cap, cx, cy, side, () => ({ x0: c.x - 5, y0: c.y - 5, x1: c.x + 5, y1: c.y + 5 }), ks2, 1, 500);
        if (f.s > best.s) best = f;
      }
    }
    st.score = best.s;
    if (best.s >= 0.5) { st.pos = { x: best.x, y: best.y }; st.k = best.k; return { x: best.x, y: best.y, k: best.k, score: best.s }; }
    st.pos = null;
    return null;
  };
  return st;
}
