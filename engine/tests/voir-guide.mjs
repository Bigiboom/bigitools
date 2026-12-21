// Outil : ce que le guide affiche à un perso des fixtures. node tests/voir-guide.mjs Testeur-Alpha ps-50-60-mount-hyjal
import { loadChars, cleanup } from "./env.mjs";
const [key = "Testeur-Alpha", gid = "ps-50-60-mount-hyjal"] = process.argv.slice(2);
await loadChars();
const TR = await import("../src/travel.js"), GUIDES = await import("../src/guides.js");
const w = TR.playerWorld(key);
GUIDES.guideStart({ key, guide: gid });
const st = await GUIDES.guideState({ key, pos: w && { cont: w.cont, bx: 32 - w.wy / 533.33333, by: 32 - w.wx / 533.33333 }, noRoute: false });
console.log(JSON.stringify({ etape: st.step, total: st.total, faites: st.doneCount, a_faire: st.lines?.map((l) => l.text), pourquoi: st.why, notes: st.notes, trajet: st.travel || st.route?.totalText, carte: st.target?.uimap }, null, 1));
await cleanup();
