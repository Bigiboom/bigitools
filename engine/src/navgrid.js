// Marche au sol avec les cartes de navigation livrées dans engine/data/nav (cartes de Leffe et de Polestar, GPL-3.0-or-later,
// crédits dans engine/data/nav/CREDITS.md ; format décrit en tête de Polestar_Nav/Nav/Nav0.lua). Mise à jour : tools/cartes-nav.mjs.
// Elles savent ce que le terrain seul ne dit pas : pas interdits (murs, falaises), étages (villes sous terre, tunnels, ponts, grottes)
// avec leur hauteur, routes, villes ennemies, et un réseau de points de passage pour les longues distances.
//
// Repère du jeu : X vers le nord, Y vers l'ouest, en yards. Une grappe = un bloc de terrain (533,33), 128 × 128 cases.
// Un nœud = une case du sol (0 à 16383) ou un étage (16384 et plus) ; numéro global = grappe × NODE + nœud.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { LuaReader } from "./lua.js";

const T = 1600 / 3, C = 128, CS = T / C, N0 = C * C, NODE = 131072;
const BUNDLE = fileURLToPath(new URL("../data/nav/", import.meta.url)); // cartes livrées avec BigiTools
const MAPS = { 0: ["Polestar_Nav_EK"], 1: ["Polestar_Nav_Kalimdor"], 2991: [path.join("Polestar_Nav", "Nav")] }; // dossier des morceaux de chaque carte (2991 : île de Zéphras)
const FIELDS = ["grid", "height", "floor", "class", "graph"];
const B64 = new Uint8Array(128).fill(255);
for (let i = 0; i < 64; i++) B64["ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".charCodeAt(i)] = i;
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], LEN = DX.map((x, d) => Math.hypot(x, DY[d]) * CS), OPP = [1, 0, 3, 2, 7, 6, 5, 4];

// ---------------------------------------------------------------- import depuis un Polestar_Nav : pages rangées dans un fichier par continent
export const polestarVersion = (ADDONS) => { try { return /## Version:\s*(\S+)/.exec(fs.readFileSync(path.join(ADDONS, "Polestar_Nav", "Polestar_Nav.toc"), "utf8"))?.[1] || "?"; } catch { return null; } };
export function importPolestar(ADDONS, cont, OUT = BUNDLE) {
  const ver = polestarVersion(ADDONS);
  if (!ver) throw new Error("Polestar_Nav absent");
  const head = fs.readFileSync(path.join(ADDONS, "Polestar_Nav", "Nav", `Nav${cont}.lua`), "latin1");
  const num = (k) => Number(new RegExp(`\\b${k}\\s*=\\s*(-?[\\d.]+)`).exec(head)?.[1]);
  const meta = { v: 1, ver, format: num("format"), cells: num("cells"), cx0: num("cx0"), cy0: num("cy0"), nx: num("nx"), ny: num("ny"), zstep: num("zstep"), pages: {} };
  if (meta.format !== 5 || meta.cells !== C) throw new Error(`cartes Polestar au format ${meta.format} : pas encore lu`);
  const files = [path.join(ADDONS, "Polestar_Nav", "Nav", `Nav${cont}.lua`)];
  for (const p of MAPS[cont]) { const d = path.join(ADDONS, p); for (const f of fs.readdirSync(d)) if (new RegExp(`^(Nav|Region)${cont}_.*\\.lua$`).test(f)) files.push(path.join(d, f)); }
  const chunks = [];
  let off = 0;
  const put = (field, key, blocks, raw) => {
    if (!FIELDS.includes(field)) return;
    const b = zlib.deflateRawSync(Buffer.concat(blocks.map((x) => (raw ? x : zlib.inflateSync(x)))), { level: 1 });
    (meta.pages[field] ||= {})[key] = [off, b.length]; chunks.push(b); off += b.length;
  };
  for (const f of files) {
    const s = f === files[0] ? head : fs.readFileSync(f, "latin1");
    const re = /(?:packed\.(\w+)\[(\d+)\]|regions\[(\d+)\])\s*=\s*/g;
    for (let m; (m = re.exec(s));) {
      const r = new LuaReader(s, { bytes: true }); r.i = m.index + m[0].length;
      let v; try { v = r.readValue(); } catch { continue; }
      if (m[1]) { // champ seul : { "bloc", "bloc" }
        const l = typeof v === "string" ? [v] : Object.values(v || {});
        if (l.length && l.every((x) => typeof x === "string")) put(m[1], Number(m[2]), l.map((x) => Buffer.from(x, "latin1")), false);
        continue;
      }
      if (typeof v !== "string") continue; // région : « champs:pages », page = champ (1), clé (3), nombre de blocs (1 ; 0 = texte nu), tailles (3)
      const b = Buffer.from(v, "latin1"), colon = b.indexOf(58), names = b.subarray(0, colon).toString("latin1").split(",");
      for (let o = colon + 1; o + 5 <= b.length;) {
        const name = names[b[o] - 1], key = b.readUIntBE(o + 1, 3), nb = b[o + 4], parts = []; o += 5;
        for (let k = 0; k < Math.max(1, nb); k++) { const L = b.readUIntBE(o, 3); parts.push(b.subarray(o + 3, o + 3 + L)); o += 3 + L; }
        if (name?.startsWith("packed.")) { try { put(name.slice(7), key, parts, false); } catch { if (!nb) put(name.slice(7), key, parts, true); } }
      }
    }
  }
  // Polestar annonce le nombre de pages de chaque sorte : compte différent = import refusé (jamais des cartes à trous en silence)
  const want = /\bcounts\s*=\s*\{([^}]*)\}/.exec(head)?.[1] || "";
  for (const f of FIELDS) { const n = Number(new RegExp(`\\b${f}\\s*=\\s*(\\d+)`).exec(want)?.[1] || 0), got = Object.keys(meta.pages[f] || {}).length; if (!n || got !== n) throw new Error(`cartes Polestar incomplètes : ${f} ${got}/${n}`); }
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = path.join(OUT, `nav5-${cont}.${process.pid}`);
  fs.writeFileSync(`${tmp}.bin`, Buffer.concat(chunks)); fs.renameSync(`${tmp}.bin`, path.join(OUT, `nav5-${cont}.bin`));
  fs.writeFileSync(`${tmp}.json`, JSON.stringify(meta)); fs.renameSync(`${tmp}.json`, path.join(OUT, `nav5-${cont}.json`));
}

// ascenseurs et villes sous terre (faits relevés : lieu, bas, haut, attente moyenne + trajet)
const { ascenseurs: LIFTS, sousterre: UNDER } = JSON.parse(fs.readFileSync(new URL("../data/sorties.json", import.meta.url), "utf8"));

const CONT = new Map();
// cartes d'un continent (Royaumes de l'Est 0, Kalimdor 1, île de Zéphras 2991) ; null ailleurs : l'appelant garde son calcul de secours
export function nav(cont) {
  if (CONT.has(cont)) return CONT.get(cont);
  let M = null;
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(BUNDLE, `nav5-${cont}.json`), "utf8"));
    if (meta.v === 1 && meta.format === 5) M = new Nav(cont, meta);
  } catch { M = null; }
  CONT.set(cont, M);
  return M;
}

// mémoire de travail rendue (grappes ouvertes, recherches gardées) : tout se relit à la demande
let used = 0; // dernière recherche (ms) ; 0 = rien en mémoire
export const lastUse = () => used;
export function release() { used = 0; for (const M of CONT.values()) if (M) { M.cl.clear(); M.trees.length = 0; } }

// lecteur des colonnes de nombres (symboles de 6 bits)
const reader = (s) => {
  let p = 0;
  const r = { sym: () => B64[s[p++]], num: (w) => { let v = 0; while (w--) v = v * 64 + B64[s[p++]]; return v; },
    b32: () => { let v = 0, k = 1; for (;;) { const x = B64[s[p++]]; if (x < 32) return v + x * k; v += (x - 32) * k; k *= 32; } },
    zig: () => { const v = r.b32(); return v & 1 ? -(v + 1) / 2 : v / 2; } };
  return r;
};

class Nav {
  constructor(cont, meta) { this.cont = cont; this.m = meta; this.fd = fs.openSync(path.join(BUNDLE, `nav5-${cont}.bin`), "r"); this.cl = new Map(); this.trees = []; this.K = meta.nx * meta.ny; }
  page(field, k) { const p = this.m.pages[field]?.[k + 1]; if (!p) return null; const b = Buffer.alloc(p[1]); fs.readSync(this.fd, b, 0, p[1], p[0]); return zlib.inflateRawSync(b); }
  // grappe décodée : valeur (0 bloqué, 1 sol, 2 eau), classe de sol, hauteur, pas ouverts, étages et liaisons
  cluster(k) {
    if (!(k >= 0 && k < this.K)) return null;
    let c = this.cl.get(k);
    if (c === undefined) { c = this.decode(k); if (this.cl.size > 240) this.cl.delete(this.cl.keys().next().value); this.cl.set(k, c); }
    return c;
  }
  decode(k) {
    const g = this.page("grid", k), h = this.page("height", k);
    if (!g || !h) return null;
    const V = new Uint8Array(N0), F = new Uint8Array(N0), Z = new Float32Array(N0);
    for (let i = 0, n = 0, v = 0, f = 0; i < g.length && n < N0; i++) {
      const s = B64[g[i]];
      if (s < 48) { v = s >> 4; f = s & 15; V[n] = v; F[n++] = f; } else for (let q = 48; q <= s && n < N0; q++) { V[n] = v; F[n++] = f; }
    }
    let p = 0, rep = 0, delta = 0, last = 0;
    for (let a = 0; a < N0; a++) if (V[a]) {
      const pred = a % C > 0 && V[a - 1] ? Z[a - 1] : a >= C && V[a - C] ? Z[a - C] : last;
      let v;
      if (rep > 0) { rep--; v = pred + delta; } else {
        const s = B64[h[p]];
        if (s === 47) { v = B64[h[p + 1]] * 64 + B64[h[p + 2]] - 2048; p += 3; } else { delta = s - 23; p++; while (p < h.length && B64[h[p]] >= 48) rep += B64[h[p++]] - 47; v = pred + delta; }
      }
      last = v; Z[a] = v;
    }
    for (let a = 0; a < N0; a++) Z[a] *= this.m.zstep;
    // pas ouverts du sol : 1 = +x, 2 = +y, 4 = +x+y, 8 = +x-y (une diagonale passe si un des deux détours en L passe, ou si la carte l'ouvre)
    const M = new Uint8Array(N0);
    for (let a = N0 - 1; a >= 0; a--) if (V[a]) {
      const y = a % C, f = F[a];
      let m = 0;
      if (a + C < N0 && V[a + C] && !(f & 1)) m |= 1;
      if (y < C - 1 && V[a + 1] && !(f & 2)) m |= 2;
      if (a + C < N0 && y < C - 1 && V[a + C + 1] && ((f & 4) || ((m & 1) && (M[a + C] & 2)) || ((m & 2) && (M[a + 1] & 1)))) m |= 4;
      if (a + C < N0 && y > 0 && V[a + C - 1] && ((f & 8) || ((m & 1) && (M[a + C - 1] & 2)) || (V[a - 1] && !(F[a - 1] & 3)))) m |= 8;
      M[a] = m;
    }
    const c = { V, F, M, Z, T: N0, at: new Uint16Array(0), first: new Int32Array(N0), count: new Uint8Array(N0), lm: null, xi: null, xd: null, xl: null, cls: null };
    this.floors(c, this.page("floor", k));
    c.cls = new Uint8Array(c.T);
    const cl = this.page("class", k);
    if (cl) for (let i = 0, n = 0, v = 0; i < cl.length && n < c.T; i++) { const s = B64[cl[i]]; if (s < 48) c.cls[n++] = v = s; else for (let q = 48; q <= s && n < c.T; q++) c.cls[n++] = v; }
    return c;
  }
  // masque d'un bloc pour le calcul de secours de pathing.js : 0 bloqué, 1 sol, 2 eau, 3 bloqué au sol mais avec un étage (porte, pont) ;
  // repère de pathing.js : bloc (tx, ty) = (31 - j, 31 - i), case (cx vers l'est, cy vers le sud) = case locale (C-1-cy, C-1-cx)
  mask(tx, ty) {
    const i = 31 - ty - this.m.cx0, j = 31 - tx - this.m.cy0;
    if (i < 0 || j < 0 || i >= this.m.nx || j >= this.m.ny) return null;
    const c = this.cluster(i * this.m.ny + j);
    if (!c) return null;
    const out = new Uint8Array(N0);
    for (let cy = 0; cy < C; cy++) for (let cx = 0; cx < C; cx++) { const a = (C - 1 - cy) * C + (C - 1 - cx); out[cy * C + cx] = c.V[a] || (c.count[a] ? 3 : 0); }
    return out;
  }
  floors(c, page) {
    if (!page) return;
    const r = reader(page), n = r.b32(), cells = new Uint16Array(n), cnt = new Uint8Array(n);
    for (let i = 0, p = -1; i < n; i++) cells[i] = p = p + r.b32() + 1;
    let total = 0;
    for (let i = 0; i < n; i++) total += cnt[i] = r.sym();
    const Tn = N0 + total, V = new Uint8Array(Tn), Z = new Float32Array(Tn), at = new Uint16Array(total), lm = new Uint8Array(Tn);
    V.set(c.V); Z.set(c.Z);
    for (let i = 0; i < total; i++) V[N0 + i] = r.sym();
    for (let i = 0, q = 0, first = 0; i < n; i++) {
      c.first[cells[i]] = N0 + q; c.count[cells[i]] = cnt[i];
      let below = first;
      for (let j = 0; j < cnt[i]; j++, q++) { below += r.zig(); if (!j) first = below; Z[N0 + q] = below; at[q] = cells[i]; }
    }
    for (let i = 0; i < total; i++) lm[N0 + i] = r.num(2) & 255;
    Object.assign(c, { V, Z, T: Tn, at, lm });
    const m = r.b32(), who = new Int32Array(m), dir = new Uint8Array(m), lay = new Uint8Array(m);
    for (let i = 0, u = 0; i < m; i++) who[i] = u += r.zig();
    for (let i = 0; i < m; i++) dir[i] = r.sym();
    for (let i = 0; i < m; i++) lay[i] = r.sym();
    const links = [], add = (u, d, layer) => links.push(u, d, layer);
    for (let i = 0; i < m; i++) add(who[i], dir[i], lay[i]);
    // dans la grappe, une case du sol rejoint un étage par l'inverse des liaisons de l'étage
    const back = (f, d, layer) => {
      const lc = at[f - N0], x = (lc >> 7) + DX[d], y = (lc & 127) + DY[d];
      if (x < 0 || y < 0 || x >= C || y >= C) return;
      const t = this.surface(c, x * C + y, layer, Z[f]);
      if (t >= 0 && t < N0) add(t, OPP[d], f - c.first[lc] + 1);
    };
    for (let f = N0; f < Tn; f++) for (let d = 0; d < 8; d++) if ((lm[f] >> d) & 1) back(f, d, -1);
    for (let i = 0; i < m; i++) if (who[i] >= N0) back(who[i], dir[i], lay[i]);
    // liaisons rangées à plat : celles du nœud u vont de xi[u] à xi[u + 1] dans xd (direction) et xl (couche), dans l'ordre d'ajout
    const nl = links.length / 3, xi = new Int32Array(Tn + 1), xd = new Uint8Array(nl), xl = new Int16Array(nl);
    for (let i = 0; i < nl; i++) xi[links[3 * i] + 1]++;
    for (let u = 0; u < Tn; u++) xi[u + 1] += xi[u];
    const at2 = xi.slice();
    for (let i = 0; i < nl; i++) { const o = at2[links[3 * i]]++; xd[o] = links[3 * i + 1]; xl[o] = links[3 * i + 2]; }
    Object.assign(c, { xi, xd, xl });
  }
  // surface d'une case : couche 0 = sol, i = i-ème étage, -1 = la plus proche de la hauteur h
  surface(c, lc, layer, h) {
    if (layer === 0) return c.V[lc] ? lc : -1;
    const f = c.first[lc], n = c.count[lc];
    if (layer > 0) return layer <= n ? f + layer - 1 : -1;
    let best = -1, gap = Infinity;
    if (c.V[lc]) { best = lc; gap = Math.abs(c.Z[lc] - h); }
    for (let i = 0; i < n; i++) { const g = Math.abs(c.Z[f + i] - h); if (g < gap) { gap = g; best = f + i; } }
    return best;
  }
  cell(c, u) { return u < N0 ? u : c.at[u - N0]; }
  // case voisine : [grappe, case], ou null hors de la carte
  next(k, lc, d) {
    let X = (lc >> 7) + DX[d], Y = (lc & 127) + DY[d];
    if (X >= 0 && Y >= 0 && X < C && Y < C) return [k, X * C + Y];
    const ny = this.m.ny, a = Math.floor(k / ny) + (X < 0 ? -1 : X >= C ? 1 : 0), b = (k % ny) + (Y < 0 ? -1 : Y >= C ? 1 : 0);
    if (a < 0 || b < 0 || a >= this.m.nx || b >= ny) return null;
    X &= 127; Y &= 127;
    return [a * ny + b, X * C + Y];
  }
  // voisins d'un nœud : cb(numéro global, direction, longueur imposée)
  each(k, u, cb) {
    const c = this.cluster(k), lc = this.cell(c, u);
    for (let d = 0; d < 8; d++) {
      const link = c.lm && (c.lm[u] >> d) & 1;
      if (u >= N0 && !link) continue;
      const q = this.next(k, lc, d);
      if (!q) continue;
      if (u < N0 && this.open(k, c, u, q[0], q[1], d)) cb(q[0] * NODE + q[1], d);
      if (link) { const t = this.cluster(q[0]), v = t ? this.surface(t, q[1], -1, c.Z[u]) : -1; if (v >= 0) cb(q[0] * NODE + v, d); }
    }
    if (c.xi) for (let i = c.xi[u], e = c.xi[u + 1]; i < e; i++) {
      const q = this.next(k, lc, c.xd[i]), t = q && this.cluster(q[0]), v = t ? this.surface(t, q[1], c.xl[i], c.Z[u]) : -1;
      if (v >= 0) cb(q[0] * NODE + v, c.xd[i]);
    }
    const id = k * NODE + u;
    for (const l of this.lifts()) if (l.a === id) cb(l.b, 8, l.yards); else if (l.b === id) cb(l.a, 8, l.yards);
  }
  // pas droit du sol : [grappe, case] de l'autre côté, ou null s'il est fermé
  straight(k, a, d) {
    const q = this.next(k, a, d), A = this.cluster(k), B = q && this.cluster(q[0]);
    if (!A || !B || !A.V[a] || !B.V[q[1]]) return null;
    const f = d === 0 || d === 2 ? A.F[a] : B.F[q[1]];
    return f & (d < 2 ? 1 : 2) ? null : q;
  }
  open(k, c, u, k2, v, d) {
    if (k === k2) return !!((d === 0 || d === 2 || d === 4 || d === 5 ? c.M[u] : c.M[v]) & [1, 1, 2, 2, 4, 8, 8, 4][d]);
    if (d < 4) return !!this.straight(k, u, d);
    const dx = DX[d] > 0 ? 0 : 1, dy = DY[d] > 0 ? 2 : 3;
    const p = this.straight(k, u, dx);
    if (p && this.straight(p[0], p[1], dy)) return true;
    const r = this.straight(k, u, dy);
    if (r && this.straight(r[0], r[1], dx)) return true;
    const t = this.cluster(k2);
    if (!t?.V[v]) return false;
    return DX[d] > 0 ? !!(c.F[u] & (DY[d] > 0 ? 4 : 8)) : !!(t.F[v] & (DY[d] < 0 ? 4 : 8));
  }
  lifts() {
    if (!this._l) {
      this._l = []; // pendant la recherche des pieds d'ascenseur
      const out = [];
      for (const l of LIFTS.filter((x) => x.cont === this.cont)) { const a = this.snap(l.X, l.Y, { z: l.bas, tol: 6, big: 900 })[0], b = this.snap(l.X, l.Y, { z: l.haut, tol: 6, big: 900 })[0]; if (a != null && b != null && a !== b) out.push({ a, b, yards: l.secs * 8 }); }
      this._l = out;
    }
    return this._l;
  }
  // taille de la zone reliée à un nœud (comptée jusqu'à max) : un toit, un rebord isolé n'en fait que quelques cases
  size(id, max) {
    const s = new Set([id]), q = [id];
    for (let i = 0; i < q.length && s.size < max; i++) this.each(Math.floor(q[i] / NODE), q[i] % NODE, (v, d) => { if (d < 8 && !s.has(v)) { s.add(v); q.push(v); } });
    return s.size;
  }
  // nœuds où l'on se tient à ce point (14 cases autour au plus), le plus proche d'abord, reliés au reste du monde (au moins `big`
  // cases, sinon c'est un toit ou un rebord). z : hauteur connue, à tol près ; map : carte du jeu
  // (dans l'emprise d'une ville sous terre, elle dit si on est dedans ou en surface)
  snap(X, Y, { z = null, map = null, tol = 10, big = 400 } = {}) {
    const gx = X / CS - this.m.cx0 * C, gy = Y / CS - this.m.cy0 * C, ix = Math.floor(gx), iy = Math.floor(gy), ny = this.m.ny;
    const city = UNDER[map]?.cont === this.cont ? UNDER[map] : null;
    const zone = Object.values(UNDER).find((u) => u.cont === this.cont && X > u.monde[0] && X < u.monde[2] && Y > u.monde[1] && Y < u.monde[3]);
    const fits = (h) => (city ? h >= city.hauteur[0] && h <= city.hauteur[1] : zone && map != null ? h < zone.hauteur[0] || h > zone.hauteur[1] : true);
    let far = null, alone = null;
    for (let r = 0; r <= 14; r++) {
      const hits = [];
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = ix + dx, y = iy + dy;
        if (x < 0 || y < 0 || x >= this.m.nx * C || y >= ny * C) continue;
        const k = Math.floor(x / C) * ny + Math.floor(y / C), c = this.cluster(k), lc = (x % C) * C + (y % C);
        if (!c) continue;
        const d = Math.hypot(x + 0.5 - gx, y + 0.5 - gy) * CS;
        for (let i = -1; i < c.count[lc]; i++) {
          const u = i < 0 ? lc : c.first[lc] + i;
          if (i < 0 && !c.V[lc]) continue;
          const h = c.Z[u], gap = z != null ? Math.abs(h - z) : 0;
          if (z != null ? gap <= tol : fits(h)) hits.push([d + 2 * gap + (i < 0 ? 0 : 0.5), k * NODE + u]);
          else if (z != null && (!far || gap < far[0])) far = [gap, k * NODE + u];
        }
      }
      if (!hits.length) continue;
      const near = hits.sort((a, b) => a[0] - b[0]).map((x) => x[1]), ok = near.slice(0, 12).filter((id) => this.size(id, big) >= big);
      if (ok.length) return ok;
      alone ||= near;
    }
    return alone || (far ? [far[1]] : []);
  }
  pos(id) {
    const k = Math.floor(id / NODE), lc = this.cell(this.cluster(k), id % NODE), ny = this.m.ny;
    return [(this.m.cx0 + Math.floor(k / ny)) * T + ((lc >> 7) + 0.5) * CS, (this.m.cy0 + (k % ny)) * T + ((lc & 127) + 0.5) * CS];
  }
  // prix d'un pas vers ce nœud : route, pente, eau, intérieur, ville ennemie ; sentiers relevés par BigiTools
  price(k, u, horde, trail) {
    const c = this.cluster(k), b = c.cls[u] & 7, hub = horde === true ? c.cls[u] & 8 : horde === false ? c.cls[u] & 16 : 0;
    let p = c.V[u] === 2 ? 3 : b === 1 ? 0.5 : b === 2 ? 1.3 : b === 3 ? 3 : b === 4 ? 1.5 : 1;
    if (u < N0 && p >= 1 && p < 2 && trail?.(this, k, u)) p = 0.6;
    return hub ? p * 20 : p;
  }
}

class Heap { // file de priorité (coût, nœud)
  constructor() { this.k = []; this.v = []; }
  push(key, val) { const { k, v } = this; let i = k.length; k.push(key); v.push(val); while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() {
    const { k, v } = this, top = v[0], lk = k.pop(), lv = v.pop();
    if (k.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= k.length) break; if (c + 1 < k.length && k[c + 1] < k[c]) c++; if (lk <= k[c]) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; }
    return top;
  }
  get size() { return this.k.length; }
}

// Recherche qu'on peut reprendre : le joueur bouge, la cible non, donc on cherche DEPUIS la cible et on garde le travail.
class Tree {
  constructor(M, roots, { horde = null, trail = null, only = null } = {}) {
    Object.assign(this, { M, horde, trail, only, heap: new Heap(), g: new Map(), p: new Map(), done: new Map(), n: 0 });
    for (const r of roots) { const k = Math.floor(r / NODE); this.arr(k)[r % NODE] = 0; this.heap.push(0, r); }
  }
  arr(k) { let a = this.g.get(k); if (!a) { const t = this.M.cluster(k).T; a = new Float32Array(t).fill(Infinity); this.g.set(k, a); this.p.set(k, new Int32Array(t).fill(-1)); this.done.set(k, new Uint8Array(t)); } return a; }
  isDone(id) { return !!this.done.get(Math.floor(id / NODE))?.[id % NODE]; }
  cost(id) { return this.g.get(Math.floor(id / NODE))?.[id % NODE] ?? Infinity; }
  prev(id) { return this.p.get(Math.floor(id / NODE))[id % NODE]; }
  // avance jusqu'au premier des nœuds voulus (ou jusqu'à tous) ; bound(id) limite la zone explorée. Renvoie le nœud atteint.
  run(goals, { all = false, bound = null, max = 900000 } = {}) {
    const { M } = this, want = new Set(goals.filter((id) => !this.isDone(id)));
    if (!all && want.size < goals.length) return goals.find((id) => this.isDone(id));
    while (this.heap.size && want.size && this.n < max) {
      const id = this.heap.pop(), k = Math.floor(id / NODE), u = id % NODE, dn = this.done.get(k);
      if (dn[u]) continue;
      dn[u] = 1; this.n++;
      const here = this.g.get(k)[u], pu = M.price(k, u, this.horde, this.trail), nb = [];
      M.each(k, u, (v, d, yards) => nb.push(v, d, yards || 0));
      const tight = nb.length < 24 ? 1.25 : 1; // au bord d'un mur ou d'un vide : un peu plus cher, on marche au milieu
      for (let i = 0; i < nb.length; i += 3) {
        const v = nb[i], kv = Math.floor(v / NODE), uv = v % NODE;
        if (this.only && !this.only.has(kv)) continue;
        const a = this.arr(kv);
        if (this.done.get(kv)[uv] || (bound && !bound(v))) continue;
        const ng = here + (nb[i + 2] || (LEN[nb[i + 1]] * (pu + M.price(kv, uv, this.horde, this.trail)) * tight) / 2);
        if (ng < a[uv] - 1e-4) { a[uv] = ng; this.p.get(kv)[uv] = id; this.heap.push(ng, v); }
      }
      if (want.delete(id) && !all) return id; // ses voisins sont déjà dans la file : la reprise repart d'ici
    }
    return goals.find((id) => this.isDone(id)) ?? null;
  }
  path(id) { const out = [id]; for (let v = this.prev(id), n = 0; v !== -1 && n < 300000; v = this.prev(v), n++) out.push(v); return out; }
}

// Tend le fil entre les nœuds d'un chemin : ligne droite tant que chaque pas est ouvert, au même étage, et ne coûte pas plus cher.
const DIR = new Map(DX.map((x, d) => [(x + 1) * 3 + DY[d] + 1, d]));
function straighten(M, ids, opt) {
  const step = (id, d) => { let r = -1; M.each(Math.floor(id / NODE), id % NODE, (v, dd) => { if (r < 0 && dd === d) r = v; }); return r; };
  const price = (id) => M.price(Math.floor(id / NODE), id % NODE, opt.horde, opt.trail);
  const P = ids.map((id) => { const k = Math.floor(id / NODE), lc = M.cell(M.cluster(k), id % NODE); return [Math.floor(k / M.m.ny) * C + (lc >> 7), (k % M.m.ny) * C + (lc & 127)]; });
  const pr = ids.map(price), acc = [0];
  for (let i = 1; i < ids.length; i++) acc.push(acc[i - 1] + (Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * (pr[i] + pr[i - 1])) / 2);
  const line = (i, j) => {
    const limit = (acc[j] - acc[i]) * 1.08 + 1, [x0, y0] = P[i], [X, Y] = P[j], n = Math.max(Math.abs(X - x0), Math.abs(Y - y0)), L = Math.hypot(X - x0, Y - y0) / (n || 1);
    let id = ids[i], x = x0, y = y0, s = 0, p = pr[i];
    for (let t = 1; t <= n; t++) {
      const nx = Math.round(x0 + ((X - x0) * t) / n), ny = Math.round(y0 + ((Y - y0) * t) / n);
      id = step(id, DIR.get((nx - x + 1) * 3 + ny - y + 1));
      if (id < 0) return false;
      const q = price(id);
      s += (L * (p + q)) / 2;
      if (s > limit) return false;
      p = q; x = nx; y = ny;
    }
    return id === ids[j];
  };
  const out = [0];
  for (let i = 0; i < ids.length - 1;) {
    let best = i + 1;
    for (let w = 64; w >= 2; w = Math.floor(w * 0.7)) { const j = Math.min(ids.length - 1, i + w); if (j > i + 1 && line(i, j)) { best = j; break; } }
    out.push(best); i = best;
  }
  // virages en trop laissés par les pas de longueur fixe
  for (let pass = 0; pass < 2; pass++) for (let q = 1; q < out.length - 1;) { if (out[q + 1] - out[q - 1] < 160 && line(out[q - 1], out[q + 1])) out.splice(q, 1); else q++; }
  return out.map((i) => ids[i]);
}

const toBlock = ([X, Y]) => [32 - Y / T, 32 - X / T];
const world = ([bx, by]) => [(32 - by) * T, (32 - bx) * T];
function result(M, ids, from, to, opt) {
  let road = 0;
  for (const id of ids) { const k = Math.floor(id / NODE), u = id % NODE; if ((M.cluster(k).cls[u] & 7) === 1 || (u < N0 && opt.trail?.(M, k, u))) road++; }
  const pts = straighten(M, ids, opt).map((id) => toBlock(M.pos(id)));
  if (pts.length < 2) pts.push(pts[0].slice());
  pts[0] = from; pts[pts.length - 1] = to;
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { points: pts, meters: Math.round(len * T), roadShare: Math.round((road / ids.length) * 100), indoor: false, cut: false };
}

// Chemin à pied (blocs du continent). maps : cartes du jeu du départ et de l'arrivée ; z : hauteur connue de l'arrivée.
// null = pas de cartes, ou point hors d'atteinte : l'appelant garde son calcul de secours.
export function walk(cont, from, to, { maps = {}, horde = null, trail = null, z = null } = {}) {
  const M = nav(cont);
  if (!M) return null;
  used = Date.now();
  const [fx, fy] = world(from), [tx, ty] = world(to), d = Math.hypot(fx - tx, fy - ty), opt = { horde, trail };
  const long = () => far(M, from, [to], { maps, opt, z })?.[0]?.full() || null;
  if (d > 3200) return long();
  const S = M.snap(fx, fy, { map: maps.from }), G = M.snap(tx, ty, { map: maps.to, z });
  if (!S.length || !G.length) return null;
  const key = `${G[0]}:${horde}:${!!trail}`;
  let t = M.trees.find((x) => x.key === key && Math.hypot(x.fx - fx, x.fy - fy) < 400);
  if (!t) { // zone explorée : une ellipse autour du départ et de la cible, assez large pour les détours
    const L = d * 1.7 + 900;
    t = { key, fx, fy, tree: new Tree(M, G.slice(0, 6), opt), bound: (id) => { const [x, y] = M.pos(id); return Math.hypot(x - fx, y - fy) + Math.hypot(x - tx, y - ty) < L; } };
    M.trees.unshift(t);
    if (M.trees.length > 4) M.trees.length = 4;
  }
  const hit = t.tree.run(S.slice(0, 6), { bound: t.bound });
  return hit == null ? long() : result(M, t.tree.path(hit), from, to, opt);
}

// ---------------------------------------------------------------- entonnoir : tous les chemins qui mènent à une cible
// Pour la flèche en jeu : elle ne sait pas d'où le joueur arrive (le plan est écrit avant qu'il bouge). Depuis des points
// marchables semés tous les `spacing` m à moins de `radius` m de la cible (+ `extra`, blocs), le meilleur chemin, tendu ;
// les chemins se rejoignent en arbre. Renvoie [{ x, y, p }] en coordonnées du monde, p = index du parent (-1 = la cible),
// un parent toujours avant ses enfants. null = pas de cartes ou cible hors d'atteinte.
export function funnel(cont, to, { maps = {}, horde = null, trail = null, z = null, radius = 1200, spacing = 120, extra = [] } = {}) {
  const M = nav(cont);
  if (!M) return null;
  const [tx, ty] = world(to), opt = { horde, trail };
  const G = M.snap(tx, ty, { map: maps.to, z });
  if (!G.length) return null;
  const tree = new Tree(M, G.slice(0, 6), opt), lim = radius * 1.3;
  const bound = (id) => { const [x, y] = M.pos(id); return Math.hypot(x - tx, y - ty) < lim; };
  const seeds = [];
  for (const p of extra) { const [x, y] = world(p), s = M.snap(x, y, { map: maps.from })[0]; if (s != null) seeds.push(s); }
  for (let dx = -radius; dx <= radius; dx += spacing) for (let dy = -radius; dy <= radius; dy += spacing) {
    if (Math.hypot(dx, dy) > radius) continue;
    const s = M.snap(tx + dx, ty + dy, { big: 200 })[0];
    if (s != null) seeds.push(s);
  }
  tree.run([...new Set(seeds)], { all: true, bound });
  const nodes = [], claimed = new Map(); // nœud du sol déjà sur l'arbre -> { at: index du point posé là, next: point suivant vers la cible }
  const add = (id, p) => { const [x, y] = M.pos(id); nodes.push({ x: Math.round(x), y: Math.round(y), p }); return nodes.length - 1; };
  const order = [...new Set(seeds)].filter((id) => tree.isDone(id) && tree.cost(id) < Infinity).sort((a, b) => tree.cost(a) - tree.cost(b));
  for (const s of order) {
    if (claimed.has(s)) continue;
    const seg = [];
    for (let v = s, n = 0; n < 300000; n++) { seg.push(v); if (claimed.has(v)) break; const u = tree.prev(v); if (u === -1) break; v = u; }
    const end = seg.at(-1), c = claimed.get(end);
    // jonction : point déjà posé, ou point neuf rattaché au suivant ; la cible elle-même = -1
    const [ex, ey] = M.pos(end), [sx, sy] = M.pos(s);
    if (Math.hypot(ex - sx, ey - sy) < spacing * 0.35) continue; // déjà au bord de l'arbre : rien à ajouter
    const where = new Map(seg.map((id, i) => [id, i]));
    const st = straighten(M, seg, opt).map((id) => where.get(id)); // indices dans seg, du départ (0) à la jonction
    const idx = new Array(st.length);
    if (c && c.at == null) c.at = add(end, c.next);
    idx[st.length - 1] = c ? c.at : -1;
    for (let j = st.length - 2; j >= 0; j--) idx[j] = add(seg[st[j]], idx[j + 1]);
    for (let j = 0; j < st.length - 1; j++) for (let r = st[j]; r < st[j + 1]; r++) if (!claimed.has(seg[r])) claimed.set(seg[r], r === st[j] ? { at: idx[j], next: idx[j + 1] } : { at: null, next: idx[j + 1] });
  }
  return nodes;
}

// ---------------------------------------------------------------- longues distances : réseau des points de passage entre grappes
// Point de passage = un numéro : grappe of[n], rang n - first(grappe). Ses liaisons : de at[n] à at[n + 1] dans to (arrivée),
// a / h / n (coût pour l'Alliance, la Horde, faction inconnue) et y (yards). Des colonnes de nombres : dix fois moins de mémoire que des objets.
function graph(M) {
  if (M.G) return M.G;
  const pages = Object.keys(M.m.pages.graph).map((key) => { // en-tête d'abord : une liaison vise souvent une grappe lue plus tard
    const k = Number(key) - 1, r = reader(M.page("graph", k)), n = r.num(2), cells = [], deg = [];
    for (let i = 0; i < n; i++) { cells.push(r.num(3), r.sym()); r.num(2); deg.push(r.sym()); }
    return { k, r, n, cells, deg };
  });
  const N = pages.reduce((s, p) => s + p.n, 0), E = pages.reduce((s, p) => s + p.deg.reduce((x, d) => x + d, 0), 0);
  const G = { N, span: new Map(), of: new Int32Array(N), cell: new Int32Array(N), layer: new Uint8Array(N), at: new Int32Array(N + 1),
    to: new Int32Array(E), a: new Int32Array(E), h: new Int32Array(E), n: new Int32Array(E), y: new Uint16Array(E) };
  let node = 0, e = 0;
  for (const p of pages) { G.span.set(p.k, [node, node + p.n]); for (let i = 0; i < p.n; i++, node++) { G.of[node] = p.k; G.cell[node] = p.cells[i * 2]; G.layer[node] = p.cells[i * 2 + 1]; } }
  node = 0;
  for (const { k, r, deg } of pages) for (const d of deg) {
    G.at[node++] = e;
    for (let j = 0; j < d; j++, e++) {
      const o = r.sym(), v = r.num(2), span = G.span.get(k + (Math.floor(o / 3) - 1) * M.m.ny + (o % 3) - 1);
      G.to[e] = span && span[0] + v < span[1] ? span[0] + v : -1;
      G.a[e] = r.num(3); G.h[e] = r.num(3); G.n[e] = r.num(3); G.y[e] = r.num(2);
    }
  }
  G.at[N] = e;
  return (M.G = G);
}
const gateNode = (M, n) => { const G = graph(M), k = G.of[n], c = M.cluster(k), u = c ? M.surface(c, G.cell[n], G.layer[n], 0) : -1; return u < 0 ? null : k * NODE + u; };
const yardsOf = (M, p) => { let y = 0; for (let i = 1; i < p.length; i++) { const a = M.pos(p[i - 1]), b = M.pos(p[i]); y += Math.hypot(a[0] - b[0], a[1] - b[1]); } return y; };
// depuis des nœuds : coût jusqu'aux points de passage de leur grappe, case par case
function ends(M, roots, opt) {
  const ks = new Set(roots.map((r) => Math.floor(r / NODE))), G = graph(M), list = [];
  const tree = new Tree(M, roots, { ...opt, only: ks });
  for (const k of ks) { const [n0, n1] = G.span.get(k) || [0, 0]; for (let n = n0; n < n1; n++) { const id = gateNode(M, n); if (id != null) list.push([n, id]); } }
  tree.run(list.map((x) => x[1]), { all: true });
  const out = list.filter(([, id]) => tree.isDone(id)).map(([e, id]) => { const p = tree.path(id); return { e, c: tree.cost(id), y: yardsOf(M, p), p }; });
  return { out, tree };
}
// mètres d'escalade d'un chemin : plus de 0,55 de montée ou descente par mètre, sur 40 m (les cartes laissent passer ce que le jeu ne
// bloque pas, mais grimper une montagne n'est pas un chemin : la crête entre Mulgore et les Serres-Rocheuses en compte 194, quinze
// trajets normaux mesurés en comptent 41 au plus)
const CLIMB = 0.55, CLIMB_MAX = 60;
function climb(M, ids) {
  let j = 0, out = 0;
  const p = ids.map((id) => [...M.pos(id), M.cluster(Math.floor(id / NODE)).Z[id % NODE]]), acc = [0], jump = [0];
  for (let i = 1; i < p.length; i++) { acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); jump.push(jump[i - 1] + (Math.abs(p[i][2] - p[i - 1][2]) > 20 ? 1 : 0)); } // ascenseur : pas une pente
  for (let i = 1; i < p.length; i++) { while (acc[i] - acc[j] > 40) j++; const d = acc[i] - acc[j]; if (d >= 32 && jump[i] === jump[j] && Math.abs(p[i][2] - p[j][2]) / d > CLIMB) out += acc[i] - acc[i - 1]; }
  return out;
}
// Tracé d'un trajet de far(), calculé à la première demande puis gardé. À part de far() : une fonction créée là-bas garderait en
// mémoire tous ses arbres de recherche aussi longtemps que le trajet (l'itinéraire en garde plusieurs centaines).
// again : { maps, map, z, depth }, réglages pour chercher un autre passage quand le chemin fait escalader (tronçons raides renchéris).
function fullPath(M, { ids: direct, seq, head, tail }, from, to, again, opt) {
  let out = null;
  return () => {
    if (out) return out;
    let ids = direct;
    if (!ids) { // case par case : chaque tronçon du réseau recalculé dans ses deux grappes
      const G = graph(M), legs = []; // tronçons dans la liste des nœuds : [départ, arrivée, début, longueur]
      ids = head.slice().reverse();
      for (const [a, b, via] of seq) {
        if (via) { ids = ids.concat(via[0], via[1].slice().reverse()); continue; }
        const na = gateNode(M, a), nb = gateNode(M, b);
        if (na == null || nb == null || na === nb) continue;
        const t = new Tree(M, [nb], { ...opt, only: new Set([G.of[a], G.of[b]]) });
        const part = t.run([na]) != null ? t.path(na) : [na, nb];
        legs.push([a, b, ids.length, part.length]);
        ids = ids.concat(part);
      }
      ids = ids.concat(tail);
      if (again && climb(M, ids) > CLIMB_MAX) {
        M.rough ||= new Map();
        let added = 0;
        for (const [a, b, at, n] of legs) { const k = a * G.N + b, c = climb(M, ids.slice(Math.max(0, at - 10), at + n + 10)); if (c > 15 && !M.rough.has(k)) { M.rough.set(k, 400 + c * 15); added++; } }
        const alt = added ? far(M, from, [to], { maps: again.maps, toMaps: [again.map], opt, z: again.z }, again.depth)?.[0]?.full() : null;
        if (alt) return (out = alt);
      }
    }
    return (out = result(M, ids.filter((v, j, l) => v !== l[j - 1]), from, to, opt));
  };
}
// Distances (yards) et chemins d'un point vers plusieurs autres : [{ yards, full() }] ; yards Infinity = injoignable à pied.
export function far(M, from, points, { maps = {}, toMaps = null, opt = {}, z = null } = {}, depth = 0) {
  used = Date.now();
  const G = graph(M), [fx, fy] = world(from), S = M.snap(fx, fy, { map: maps.from }).slice(0, 4);
  if (!S.length) return null;
  const w = opt.horde === true ? "h" : opt.horde === false ? "a" : "n";
  const A = ends(M, S, opt), dist = new Float64Array(G.N).fill(Infinity), yards = new Float64Array(G.N), prev = new Int32Array(G.N).fill(-1), via = new Map(), heap = new Heap(), done = new Uint8Array(G.N), cost = G[w];
  for (const x of A.out) { dist[x.e] = x.c; yards[x.e] = x.y; heap.push(x.c, x.e); }
  // ascenseurs : reliés aux points de passage de leur grappe, en bas et en haut
  if (!M.liftLinks) {
    M.liftLinks = new Map();
    for (const l of M.lifts()) {
      const a = ends(M, [l.a], {}).out, b = ends(M, [l.b], {}).out;
      for (const [P, Q] of [[a, b], [b, a]]) for (const x of P) for (const q of Q) { if (!M.liftLinks.has(x.e)) M.liftLinks.set(x.e, []); M.liftLinks.get(x.e).push({ to: q.e, c: x.c + q.c + l.yards, y: x.y + q.y + l.yards, via: [x.p, q.p] }); }
    }
  }
  while (heap.size) {
    const u = heap.pop();
    if (done[u]) continue;
    done[u] = 1;
    const du = dist[u], relax = (v, c, y, by) => { if (v >= 0 && !done[v] && du + c < dist[v]) { dist[v] = du + c; yards[v] = yards[u] + y; prev[v] = u; if (by) via.set(v, by); else via.delete(v); heap.push(du + c, v); } };
    for (let e = G.at[u]; e < G.at[u + 1]; e++) relax(G.to[e], cost[e] + (M.rough?.get(u * G.N + G.to[e]) || 0), G.y[e]);
    for (const e of M.liftLinks.get(u) || []) relax(e.to, e.c, e.y, e.via);
  }
  const start = new Map(A.out.map((x) => [x.e, x]));
  return points.map((p, i) => {
    const [tx, ty] = world(p), R = M.snap(tx, ty, { map: toMaps ? toMaps[i] : maps.to, z }).slice(0, 4), none = { yards: Infinity, full: () => null };
    if (!R.length) return none;
    const B = ends(M, R, opt);
    let best = null, low = Infinity;
    for (const x of B.out) { const c = dist[x.e] + x.c; if (c < low) { low = c; best = x; } }
    for (const s of S) if (B.tree.isDone(s) && B.tree.cost(s) <= low) { low = B.tree.cost(s); best = { direct: s }; } // même grappe : chemin direct
    if (!best) return none;
    if (best.direct != null) { const ids = B.tree.path(best.direct); return { yards: yardsOf(M, ids), full: fullPath(M, { ids }, from, p, null, opt) }; }
    const seq = []; // tronçons du réseau, du départ à l'arrivée : [point, point suivant, trajet d'ascenseur : jusqu'à lui, puis depuis lui à l'envers]
    let e = best.e;
    for (; prev[e] >= 0; e = prev[e]) seq.unshift([prev[e], e, via.get(e)]);
    const again = depth < 6 ? { maps, map: toMaps ? toMaps[i] : maps.to, z, depth: depth + 1 } : null;
    return { yards: yards[best.e] + best.y, full: fullPath(M, { seq, head: start.get(e).p, tail: best.p }, from, p, again, opt) };
  });
}
