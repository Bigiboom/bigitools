# Solidité des tests (18/12/2026 16:07:06)

60 bugs glissés un par un dans engine/src/guides.js (graine 7) : **28 attrapés, 32 passés** (score 47 %).
Contrôle sur 147 guides (1 sur 4), plus les scénarios. Un bug « passé » est soit un angle mort des tests, soit une mutation sans effet réel : chacun est jugé ci-dessous.

## Bugs passés

- ligne 1316
  - avant : `if (first?.mode === "sol" && first.to.cont === pos.cont) walkTo = worldToBlock(first.to.wx, first.to.wy);`
  - après : `if (first?.mode === "sol" || first.to.cont === pos.cont) walkTo = worldToBlock(first.to.wx, first.to.wy);`
- ligne 1343
  - avant : `const [area, pts] = Object.entries(sp).sort((x, y) => (y[0] === zone) - (x[0] === zone) || (y[1]?.length || 0) - (x[1]?.length || 0))[0] || [];`
  - après : `const [area, pts] = Object.entries(sp).sort((x, y) => (y[0] === zone) - (x[0] !== zone) || (y[1]?.length || 0) - (x[1]?.length || 0))[0] || [];`
- ligne 1267
  - avant : `notes: [...notes, ...(st.notes || []).filter((n) => applies(n.cond, C.me) && !n.tip && !(REDUNDANT.test(n.text || "") && (n.text || "").length < 45)).map((n) =>`
  - après : `notes: [...notes, ...(st.notes || []).filter((n) => applies(n.cond, C.me) && !n.tip || !(REDUNDANT.test(n.text || "") && (n.text || "").length < 45)).map((n) =>`
- ligne 794
  - avant : `const lo = a.id && a.obj ? C.log.get(a.id)?.objectives?.[a.obj - 1] : null; // objectif lisible dans le journal : c'est LUI qui valide, pas le passage sur place`
  - après : `const lo = a.id || a.obj ? C.log.get(a.id)?.objectives?.[a.obj - 1] : null; // objectif lisible dans le journal : c'est LUI qui valide, pas le passage sur place`
- ligne 490
  - avant : `case "bindlocation": { const nm = areaFr(a.area); if (nm && C.bind && (nm === C.bind) === !(a.flags & 1)) return "skip"; break; }`
  - après : `case "bindlocation": { const nm = areaFr(a.area); if (nm && C.bind || (nm === C.bind) === !(a.flags & 1)) return "skip"; break; }`
- ligne 1441
  - avant : `if (c && Date.now() - c.at < 20000) return c.v;`
  - après : `if (c && Date.now() - c.at <= 20000) return c.v;`
- ligne 1056
  - avant : `loopInfo: [c.area && `zone : ${(c.areaId && areaFr(c.areaId)) || signFr(c.area) || c.area}`, c.count && `${c.count} nœuds`, c.lap && `boucle ≈ ${Math.round(c.la`
  - après : `loopInfo: [c.area && `zone : ${(c.areaId && areaFr(c.areaId)) && signFr(c.area) || c.area}`, c.count && `${c.count} nœuds`, c.lap && `boucle ≈ ${Math.round(c.la`
- ligne 1194
  - avant : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") &`
  - après : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") &`
- ligne 1194
  - avant : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") &`
  - après : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") |`
- ligne 853
  - avant : `const q = acts.find((a) => a.t === "complete" && C.log.has(a.id));`
  - après : `const q = acts.find((a) => a.t === "complete" || C.log.has(a.id));`
- ligne 972
  - avant : `const skippedQ = (id, i) => (firstAccept(G).get(id) ?? Infinity) < i;`
  - après : `const skippedQ = (id, i) => (firstAccept(G).get(id) ?? Infinity) <= i;`
- ligne 1265
  - avant : `.filter((a, k, arr) => !main.some((m) => m.text === a.text) && arr.findIndex((b) => b.text === a.text) === k),`
  - après : `.filter((a, k, arr) => !main.some((m) => m.text === a.text) && arr.findIndex((b) => b.text === a.text) !== k),`
- ligne 793
  - avant : `if (a.id && (turnedIn(C, a.id) || C.log.get(a.id)?.complete || (a.obj && C.log.get(a.id)?.objectives?.[a.obj - 1]?.done))) return { check: true, done: true, tex`
  - après : `if (a.id && (turnedIn(C, a.id) && C.log.get(a.id)?.complete || (a.obj && C.log.get(a.id)?.objectives?.[a.obj - 1]?.done))) return { check: true, done: true, tex`
- ligne 509
  - avant : `const cmp = (v, op, n) => (op === ">=" ? v >= n : op === "<=" ? v <= n : op === ">" ? v > n : op === "<" ? v < n : v === n);`
  - après : `const cmp = (v, op, n) => (op === ">=" ? v >= n : op !== "<=" ? v <= n : op === ">" ? v > n : op === "<" ? v < n : v === n);`
- ligne 1254
  - avant : `if (!condAll(v.cond, C.me) || (v.ps.when || []).some((w) => { const r = psWhen(w, C, G); return r != null && (w.neg ? r : !r); })) continue;`
  - après : `if (!condAll(v.cond, C.me) || (v.ps.when || []).some((w) => { const r = psWhen(w, C, G); return r != null && (w.neg ? r : r); })) continue;`
- ligne 789
  - avant : `case "home": { const loc = a.area ? areaFr(a.area) : a.location || a.place; return { check: !!loc && C.bind === loc, done: !!loc && C.bind === loc, text: `Lie t`
  - après : `case "home": { const loc = a.area ? areaFr(a.area) : a.location || a.place; return { check: !!loc && C.bind === loc, done: !!loc || C.bind === loc, text: `Lie t`
- ligne 644
  - avant : `if (dbAny && (a.npc || who || a.npcName)) guideOk = !!gid && dbN.includes(Number(gid));`
  - après : `if (dbAny && (a.npc || who || a.npcName)) guideOk = !!gid || dbN.includes(Number(gid));`
- ligne 1432
  - avant : `const z = cur.tg && placeOf(cur.tg);`
  - après : `const z = cur.tg || placeOf(cur.tg);`
- ligne 530
  - avant : `case "cooldown": return w.item === 6948 ? Date.now() - C.s.hsAt < 3600e3 : null;`
  - après : `case "cooldown": return w.item !== 6948 ? Date.now() - C.s.hsAt < 3600e3 : null;`
- ligne 939
  - avant : `if (first < 0 && keys.some((x, m) => m !== j && x.ok && x.i !== k.i && Math.abs(m - j) <= 20)) first = k.i;`
  - après : `if (first < 0 && keys.some((x, m) => m !== j && x.ok && x.i !== k.i && Math.abs(m - j) < 20)) first = k.i;`
- ligne 519
  - avant : `case "done": { const i = G.steps.findIndex((x) => x.label === w.label); return i >= 0 && (C.s.completed.has(`${G.id}:${i}`) || !!C.behindDone?.has(i)); }`
  - après : `case "done": { const i = G.steps.findIndex((x) => x.label !== w.label); return i >= 0 && (C.s.completed.has(`${G.id}:${i}`) || !!C.behindDone?.has(i)); }`
- ligne 523
  - avant : `case "money": return cmp(C.money, w.op || ">=", w.n);`
  - après : `case "money": return cmp(C.money, w.op && ">=", w.n);`
- ligne 1192
  - avant : `if (c && !c.complete && c.turnTg && Math.hypot(c.turnTg.X - cur.tg.X, c.turnTg.Y - cur.tg.Y) < 80) groupTrip = c;`
  - après : `if (c && !c.complete || c.turnTg && Math.hypot(c.turnTg.X - cur.tg.X, c.turnTg.Y - cur.tg.Y) < 80) groupTrip = c;`
- ligne 503
  - avant : `if (sec?.skillLine && skillOf(C, { skillLine: sec.skillLine }) >= sec.to && !st.actions.some((a) => a.t === "learn" && !C.recipes.has(a.spell) && !C.spells.has(`
  - après : `if (sec?.skillLine && skillOf(C, { skillLine: sec.skillLine }) >= sec.to && !st.actions.some((a) => a.t === "learn" && !C.recipes.has(a.spell) || !C.spells.has(`
- ligne 1056
  - avant : `loopInfo: [c.area && `zone : ${(c.areaId && areaFr(c.areaId)) || signFr(c.area) || c.area}`, c.count && `${c.count} nœuds`, c.lap && `boucle ≈ ${Math.round(c.la`
  - après : `loopInfo: [c.area && `zone : ${(c.areaId && areaFr(c.areaId)) || signFr(c.area) && c.area}`, c.count && `${c.count} nœuds`, c.lap && `boucle ≈ ${Math.round(c.la`
- ligne 1341
  - avant : `const sp = jparse(one("SELECT data FROM npc WHERE id = ?", npc)?.data)?.spawns || {};`
  - après : `const sp = jparse(one("SELECT data FROM npc WHERE id = ?", npc)?.data)?.spawns && {};`
- ligne 707
  - avant : `progress: frac ? { have: C.level === lv ? Math.round(C.xpFrac * 100) : C.level > lv ? 100 : 0, need: Math.round(frac * 100), unit: "%" } : { have: C.level, need`
  - après : `progress: frac ? { have: C.level === lv ? Math.round(C.xpFrac * 100) : C.level >= lv ? 100 : 0, need: Math.round(frac * 100), unit: "%" } : { have: C.level, nee`
- ligne 786
  - avant : `case "fp": { const has = a.node != null && C.taxi.has(a.node); return { check: has, done: has, // pas encore dans le relevé : validée en passant sur place`
  - après : `case "fp": { const has = a.node != null || C.taxi.has(a.node); return { check: has, done: has, // pas encore dans le relevé : validée en passant sur place`
- ligne 748
  - avant : `return { check: false, done: false, text: `Apprends chez ton maître de classe${npc ? ` (${npc})` : ""} : ${pending.slice(0, 4).map((x) => `${x.name}${x.sub ? ` `
  - après : `return { check: false, done: false, text: `Apprends chez ton maître de classe${npc ? ` (${npc})` : ""} : ${pending.slice(0, 4).map((x) => `${x.name}${x.sub ? ` `
- ligne 746
  - avant : `const pending = ct.services.filter((x) => now(x) && !known(x));`
  - après : `const pending = ct.services.filter((x) => now(x) || !known(x));`
- ligne 593
  - avant : `if (a.stat === "QUALITY") return r.quality;`
  - après : `if (a.stat !== "QUALITY") return r.quality;`
- ligne 1276
  - avant : `const have = C.bagCount.get(a.item) || 0, need = a.count || 1;`
  - après : `const have = C.bagCount.get(a.item) || 0, need = a.count && 1;`

## Bugs attrapés

- ligne 692 : contrôle (107 fautes)
- ligne 1065 : contrôle (27 fautes), couverture (30 guides)
- ligne 489 : couverture (3 guides)
- ligne 495 : couverture (1 guides)
- ligne 1418 : contrôle (34 fautes)
- ligne 1009 : couverture (1 guides)
- ligne 934 : scénarios, contrôle (177 fautes), couverture (1 guides)
- ligne 1022 : scénarios, contrôle (37 fautes)
- ligne 976 : contrôle (1 fautes), couverture (12 guides)
- ligne 1168 : contrôle (1 fautes), couverture (1 guides)
- ligne 939 : scénarios, contrôle (177 fautes), couverture (1 guides)
- ligne 1071 : contrôle (28 fautes), couverture (4 guides)
- ligne 1046 : contrôle (1 fautes)
- ligne 998 : contrôle (62 fautes)
- ligne 1147 : contrôle (10 fautes)
- ligne 1073 : scénarios, contrôle (plantage)
- ligne 804 : scénarios, contrôle (plantage)
- ligne 1462 : scénarios, contrôle (plantage)
- ligne 978 : scénarios, contrôle (plantage)
- ligne 644 : scénarios, contrôle (plantage)
- ligne 697 : scénarios, contrôle (plantage)
- ligne 1324 : scénarios, contrôle (plantage)
- ligne 1046 : scénarios, contrôle (plantage)
- ligne 981 : scénarios, contrôle (plantage)
- ligne 632 : scénarios, contrôle (plantage)
- ligne 892 : scénarios, contrôle (plantage)
- ligne 644 : scénarios, contrôle (plantage)
- ligne 465 : scénarios, contrôle (plantage)

## Second passage (après la référence d’affichage et les tests de conditions)

Les bugs passés au premier tour ont été retestés : 27 retrouvés, **13 attrapés maintenant**, 14 passent encore. Total : 41 attrapés sur 60 (au moins 68 %), contre 28 avant.

Passent encore (angles morts connus) :
- ligne 1316 : `if (first?.mode === "sol" || first.to.cont === pos.cont) walkTo = worldToBlock(first.to.wx, first.to.wy);`
- ligne 1194 : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") &`
- ligne 746 : `const pending = ct.services.filter((x) => now(x) || !known(x));`
- ligne 1343 : `const [area, pts] = Object.entries(sp).sort((x, y) => (y[0] === zone) - (x[0] !== zone) || (y[1]?.length || 0) - (x[1]?.length || 0))[0] || [];`
- ligne 1194 : `if (!waiting.length && !groupTrip && main.some((a) => a.kind === "money")) cur = { ...cur, side: cur.side.filter((s) => !(s.acts.some((a) => a.kind === "mob") |`
- ligne 1192 : `if (c && !c.complete || c.turnTg && Math.hypot(c.turnTg.X - cur.tg.X, c.turnTg.Y - cur.tg.Y) < 80) groupTrip = c;`
- ligne 593 : `if (a.stat !== "QUALITY") return r.quality;`
- ligne 853 : `const q = acts.find((a) => a.t === "complete" || C.log.has(a.id));`
- ligne 1276 : `const have = C.bagCount.get(a.item) || 0, need = a.count && 1;`
- ligne 794 : `const lo = a.id || a.obj ? C.log.get(a.id)?.objectives?.[a.obj - 1] : null; // objectif lisible dans le journal : c'est LUI qui valide, pas le passage sur place`
- ligne 972 : `const skippedQ = (id, i) => (firstAccept(G).get(id) ?? Infinity) <= i;`
- ligne 707 : `progress: frac ? { have: C.level === lv ? Math.round(C.xpFrac * 100) : C.level >= lv ? 100 : 0, need: Math.round(frac * 100), unit: "%" } : { have: C.level, nee`
- ligne 1441 : `if (c && Date.now() - c.at <= 20000) return c.v;`
- ligne 939 : `if (first < 0 && keys.some((x, m) => m !== j && x.ok && x.i !== k.i && Math.abs(m - j) < 20)) first = k.i;`
