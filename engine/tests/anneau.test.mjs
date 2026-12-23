// L'anneau autour de la minicarte, de bout en bout : le vrai code de l'addon choisit les teintes, une image est dessinée d'après
// ce qu'il a demandé (points lissés, décor de jeu, sous-échantillonnage des couleurs du flux vidéo), et le vrai lecteur de l'app la lit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ringRead, ringFind, ringSearch, rsFix, ringLayout, liveHash } from "../../app/renderer/livecodec.js";
import { ringAddon, frames, paint, resize, crop, view } from "./sim/anneau.mjs";

const W = 1920, H = 1080, AT = { x: 1793.5, y: 156.5, r: 99 }; // place réelle de la minicarte en 1080p

test("anneau : chaque image de l'addon est lue sans aucun octet à réparer", () => {
  const a = ringAddon();
  let seq = null, pages = new Set();
  for (const dots of frames(a, 40)) {
    const st = ringRead(...view(W, H, AT, dots));
    assert.ok(st, "image lue");
    assert.equal(st.fixed, 0);
    assert.equal(st.version, 5); assert.equal(st.mapID, 1422); assert.equal(st.x, 400); assert.equal(st.y, 500);
    if (seq !== null) assert.equal(st.seq, (seq + 1) % 256);
    seq = st.seq; pages.add(st.page);
  }
  assert.ok(pages.has(1) && pages.has(5), "pages perso et sacs reçues");
});

test("anneau : toutes les cases de sac et l'identité du personnage arrivent", () => {
  const a = ringAddon('BigiToolsKey = "Bôb-Ici Là"'), got = new Set();
  let who = 0;
  for (const dots of frames(a, 90)) {
    const st = ringRead(...view(W, H, AT, dots));
    assert.ok(st);
    for (const r of st.records || []) if (r.type === 1 && r.item === 1000 + r.bag * 100 + r.slot) got.add(`${r.bag}:${r.slot}`);
    if (st.page === 8) who = st.pageVals.who;
  }
  assert.equal(got.size, 120);
  assert.equal(who, liveHash("Bôb-Ici Là"));
});

test("anneau : reste lu avec une icône, un curseur, un quart du tour caché", () => {
  const a = ringAddon(), [dots] = frames(a, 1);
  for (const hide of [{ a: 0.16, w: 0.05 }, { a: 0.6, w: 0.1 }, { a: 0.9, w: 0.2 }]) for (const c of [[240, 200, 60], [10, 10, 10], [255, 255, 255]]) {
    const st = ringRead(...view(W, H, AT, dots, { hide, hideColor: c }));
    assert.ok(st, `${hide.w * 100} % caché`);
    assert.ok(st.fixed > 0);
  }
  assert.equal(ringRead(...view(W, H, AT, dots, { hide: { a: 0.3, w: 0.6 }, hideColor: [90, 90, 90] })), null, "trop caché : refusé, jamais une valeur fausse");
});

test("anneau : luminosité du jeu, minicarte agrandie ou réduite, écran 4K, capture réduite", () => {
  for (const [opt, at, size] of [
    [{ gamma: 0.7 }, AT, [W, H]], [{ gamma: 1.4 }, AT, [W, H]], [{ dim: 0.6 }, AT, [W, H]],
    [{}, { x: 1700.2, y: 220.7, r: 140 }, [W, H]], [{}, { x: 1810.4, y: 140.3, r: 70 }, [W, H]], [{}, { x: 3587, y: 313, r: 198 }, [3840, 2160]],
  ]) {
    const a = ringAddon("", at, size);
    for (const dots of frames(a, 4)) { const st = ringRead(...view(...size, at, dots, opt)); assert.ok(st, JSON.stringify([opt, at])); assert.equal(st.mapID, 1422); }
  }
  const a = ringAddon(), k = 0.75; // capture à 75 %
  for (const dots of frames(a, 4)) {
    const img = resize(paint(W, H, AT, dots), W, H, k), w = Math.round(W * k), h = Math.round(H * k);
    assert.ok(ringRead(img, w, h, { cx: AT.x * k, cy: AT.y * k, r: 99, k }));
  }
});

test("anneau : retrouvé n'importe où sur l'écran, et rien trouvé quand il est absent", () => {
  for (const at of [AT, { x: 400.5, y: 800.5, r: 120 }, { x: 960, y: 300, r: 81 }]) for (const scene of [0, 1, 2]) {
    const a = ringAddon("", at), [dots] = frames(a, 1), img = paint(W, H, at, dots, { scene });
    const t0 = performance.now();
    const list = ringFind(img, W, H);
    let st = null;
    for (const c of list) { const [d, w, h, n] = crop(img, W, H, { x: c.cx, y: c.cy, r: c.r }); st = ringSearch(d, w, h, n); if (st) break; }
    assert.ok(st, `décor ${scene}, ${JSON.stringify(at)}, ${list.length} candidats`);
    assert.ok(performance.now() - t0 < 4000, `${Math.round(performance.now() - t0)} ms`);
  }
  for (const scene of [0, 1, 2]) {
    const img = paint(W, H, AT, null, { scene });
    for (const c of ringFind(img, W, H)) assert.equal(ringRead(...crop(img, W, H, { x: c.cx, y: c.cy, r: c.r })), null);
  }
});

test("anneau : correction d'erreurs, jusqu'à 22 octets, jamais de fausse réussite au-delà", () => {
  let s = 5; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };
  const a = ringAddon("RAW = {}");
  const good = JSON.parse(a.run('local b = {} for i = 0, 45 do b[i] = (i * 37 + 11) % 256 end BigiToolsRing.Paint(b) local t = {} for i = 0, 89 do t[#t + 1] = b[i] end return "[" .. table.concat(t, ",") .. "]"'));
  for (let n = 0; n <= 22; n++) for (let k = 0; k < 8; k++) {
    const m = Uint8Array.from(good), at = new Set(); while (at.size < n) at.add(rnd(90));
    for (const p of at) m[p] ^= 1 + rnd(255);
    assert.equal(rsFix(m), n); assert.deepEqual([...m], good);
  }
  for (let k = 0; k < 200; k++) { const m = Uint8Array.from({ length: 90 }, () => rnd(256)); assert.equal(rsFix(m), -1); }
});

test("anneau : mêmes places dans l'addon et dans l'app", () => {
  const a = ringAddon();
  for (const R of [55, 70, 88, 99, 100, 133, 198, 260]) {
    const lua = a.run(`local d, s, o = BigiToolsRing.Layout(${R}) local t = {} for i, p in ipairs(d) do t[i] = string.format("%.3f:%.3f", math.sin(p.a * 2 * math.pi) * p.r, -math.cos(p.a * 2 * math.pi) * p.r) end return #d .. ";" .. string.format("%.3f", o) .. ";" .. table.concat(t, ",")`).split(";");
    const L = ringLayout(R), f = (v) => { const t = v.toFixed(3); return t === "-0.000" ? "0.000" : t; };
    assert.equal(lua[0], "360"); assert.equal(lua[1], L.out.toFixed(3));
    lua[2].split(",").forEach((p, i) => { const [x, y] = p.split(":").map(Number); assert.ok(Math.hypot(x - L.x[i], y - L.y[i]) < 0.01, `R ${R}, point ${i} : ${p} / ${f(L.x[i])}`); });
  }
});

test("anneau ou bloc : le choix du menu est suivi, et le bloc revient seul si la minicarte est carrée", () => {
  const a = ringAddon();
  const seen = () => a.run('return tostring(BigiToolsLiveRing.shown and true or false) .. " " .. tostring(BigiToolsLiveStrip.shown and true or false) .. " " .. BigiToolsLive.Mode()');
  assert.equal(seen(), "true false anneau", "jamais les deux à la fois");
  a.run('BigiToolsLive.SetMode("bloc")'); assert.equal(seen(), "false true bloc");
  a.run('BigiToolsLive.SetMode("anneau")'); assert.equal(seen(), "true false anneau");
  a.run("BigiToolsLive.Toggle(false)"); assert.equal(seen(), "false false anneau");
  a.run("BigiToolsLive.Toggle(true)"); assert.equal(seen(), "true false anneau");
  a.run('function GetMinimapShape() return "SQUARE" end Fire("PLAYER_ENTERING_WORLD")'); assert.equal(seen(), "false true bloc");
  a.run('function GetMinimapShape() return "ROUND" end Fire("PLAYER_ENTERING_WORLD")'); assert.equal(seen(), "true false anneau");
  a.run('Fire("PLAYER_LOGOUT")');
  assert.equal(a.run("local r = BigiToolsDB.liveGeo.ring return r.x .. ' ' .. r.y .. ' ' .. r.r"), "1793.5 923.5 99");
});

test("anneau : position au seizième de millième, orientation au quart de cran, valeurs inconnues gardées", () => {
  const a = ringAddon("function GetPlayerFacing() return FACE end FACE = 1 PX, PY = .4, .5 C_Map.GetPlayerMapPosition = function() return PX and { GetXY = function() return PX, PY end } end");
  for (const [x, y, f] of [[0.123456, 0.987654, 0.5], [0.40003, 0.50009, 3.1], [0, 1, 6.28], [0.69999, 0.00004, 2.2]]) {
    a.run(`PX, PY, FACE = ${x}, ${y}, ${f}`);
    const st = [...frames(a, 1)].map((dots) => ringRead(...view(W, H, AT, dots)))[0];
    assert.ok(Math.abs(st.x / 1000 - x) <= 1 / 32000 + 1e-9, `x ${x} lu ${st.x}`); assert.ok(Math.abs(st.y / 1000 - y) <= 1 / 32000 + 1e-9, `y ${y} lu ${st.y}`);
    const d = Math.abs((st.facing / 63) * 2 * Math.PI - f); assert.ok(Math.min(d, 2 * Math.PI - d) < 0.013, `orientation ${f} lue ${st.facing}`);
  }
  a.run("PX, FACE = nil, nil");
  const st = ringRead(...view(W, H, AT, [...frames(a, 1)][0]));
  assert.equal(st.x, 1023); assert.equal(st.y, 1023); assert.equal(st.facing, 63);
});
