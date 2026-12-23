// Parcours d'un nouveau joueur sur l'app construite (win-unpacked), à faire avant chaque version : assistant, BigiUI, chaque onglet,
// relief et personnage en 3D. À la différence de l'essai de GitHub, il lit les vrais fichiers du jeu.
// Usage : node app/outils/parcours-neuf.mjs <dossier d'essai> <BigiTools.exe>
// Dossier d'essai : u et d vides, b, i, u/settings.json avec {"live": false}, et « World of Warcraft » contenant une copie de .build.info,
// une jonction Data vers celle du jeu, et _forever_ avec .flavor.info, un Wow.exe vide, des addons et un WTF copiés. Jamais le vrai dossier.
// Images dans i\\. Réussi : aucune ligne ERREUR ni DÉLAI, relief complet après l'onglet Carte, aucun « n'a pas démarré » dans app.log.
import fs from "node:fs"; import { spawn } from "node:child_process";
const X = process.argv[2], exe = process.argv[3], t0 = Date.now(), L = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4), ...a), dors = (n) => new Promise((r) => setTimeout(r, n));
const p = spawn(exe, ["--remote-debugging-port=9377"], { env: { ...process.env, BIGITOOLS_USERDATA: X + "/u", BIGITOOLS_DATA: X + "/d", BIGITOOLS_WOW_DIR: X + "/World of Warcraft/_forever_", BIGITOOLS_BACKUPS: X + "/b", BIGITOOLS_CAVES_TEST: "1" }, stdio: ["ignore", fs.openSync(X + "/app.log", "a"), fs.openSync(X + "/app.log", "a")] });
let c; for (let i = 0; i < 60 && !c; i++) { await dors(500); try { c = (await (await fetch("http://127.0.0.1:9377/json")).json()).find((x) => /app\.asar\/renderer\/index\.html/.test(x.url)); } catch {} }
const ws = new WebSocket(c.webSocketDebuggerUrl), att = new Map(); let n = 0; await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) return att.get(d.id)?.(d.result || d); if (d.method === "Runtime.exceptionThrown") L("ERREUR", (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 300)); if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") L("console", d.params.args.map((a) => a.value || a.description).join(" ").slice(0, 300)); if (d.method === "Log.entryAdded" && d.params.entry.level === "error") L("journal", d.params.entry.text.slice(0, 160), (d.params.entry.url || "").slice(0, 140)); };
const cmd = (method, params = {}) => new Promise((r) => { const id = ++n; att.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (e) => { const r = await cmd("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); return r.result?.value ?? r.exceptionDetails?.exception?.description; };
const photo = async (nom) => { const r = await cmd("Page.captureScreenshot", { format: "jpeg", quality: 70 }); fs.writeFileSync(`${X}/i/${nom}.jpg`, Buffer.from(r.data, "base64")); };
for (const d of ["Runtime", "Log", "Page"]) await cmd(d + ".enable");
const att_ = async (e, s) => { for (let i = 0; i < s; i++) { if (await js(`!!(${e})`)) return true; await dors(1000); } L("DÉLAI", e.slice(0, 80)); return false; };
await dors(4000); L("assistant visible", await js(`!document.querySelector("#setup").hidden`)); await photo("00-assistant");
if (process.argv[4] !== "suite") {
  js(`document.querySelector("#setup-all").click()`); await att_(`document.querySelector(".bu [data-a=installer], .bu [data-a=installe]")`, 40); await photo("01-recap"); L("boutons", await js(`[...document.querySelectorAll(".bu button")].map(b=>b.dataset.a+":"+b.textContent.trim()).join(" | ")`));
  await js(`[...document.querySelectorAll(".bu button")].find(b=>/^Installer/.test(b.textContent.trim()))?.click()`); await att_(`document.querySelector(".bu-fin")`, 90); await photo("02-installe"); L("fin", await js(`document.querySelector(".bu-fin")?.innerText.slice(0,200)`));
  await js(`[...document.querySelectorAll(".bu button")].filter(b=>/Fermer|Continuer|Terminer|OK/.test(b.textContent)).pop()?.click()`);
  await att_(`!document.querySelector("#setup-all").disabled`, 240); await photo("03-pret"); L("assistant fini", (await js(`document.querySelector("#setup").innerText`))?.replace(/\n+/g, " / ").slice(0, 900));
  await js(`document.querySelector("#setup-ok").click()`);
}
await dors(4000);
for (const v of ["character", "quests", "access", "map", "inventory", "ah", "whispers", "addons", "guide", "chat", "settings"]) {
  await js(`document.querySelector('[data-view="${v}"]')?.click()`); await dors(v === "map" ? 60000 : v === "character" ? 30000 : 5000); await photo("1-" + v);
  L(v, (await js(`(document.querySelector("#view-${v}")||[...document.querySelectorAll(".view")].find(e=>!e.hidden&&e.offsetParent)||{innerText:"?"}).innerText.replace(/\\n+/g," / ").slice(0,220)`)), "| relief", await js(`window.bigitools.terrain.status().then(s=>s&&s.ready+"/"+s.total)`));
}
await js(`document.querySelector('[data-view="character"]').click()`); await dors(8000); await photo("2-character");
await js(`[...document.querySelectorAll("button")].find(b=>/Afficher en 3D/.test(b.textContent)&&b.offsetParent)?.click()`); await dors(70000); await photo("3-perso3d"); L("3D", await js(`document.querySelector("#char3d")?.innerText+" | "+document.querySelectorAll("webview").length`), "relief", await js(`window.bigitools.terrain.status().then(s=>s&&s.ready+"/"+s.total)`));
L("images", await js(`[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.offsetParent).map(i=>i.src.slice(0,90)).slice(0,8).join(" , ")||"toutes chargées"`));
ws.close(); p.kill(); process.exit(0);
