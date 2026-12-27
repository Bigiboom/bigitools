// BigiTools : processus principal (fenêtre, service de données, Claude, cache d'icônes).
const { app, BrowserWindow, ipcMain, protocol, net, shell, nativeImage, desktopCapturer, clipboard, dialog, systemPreferences } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { spawn } = require("node:child_process");
const readline = require("node:readline");

// Dossier du projet (moteur, agent, savoir) : noté dans root.json (installation de dev), sinon retrouvé en remontant depuis
// l'exe ou depuis ce fichier (archive GitHub : l'exe est dans app\dist\BigiTools-…\, le projet trois dossiers plus haut)
const ROOT = (() => {
  const ok = (d) => !!d && fs.existsSync(path.join(d, "engine", "src", "service.js"));
  try { const r = JSON.parse(fs.readFileSync(path.join(__dirname, "root.json"), "utf8")).root; if (ok(r)) return r; } catch { /* absent */ }
  if (process.resourcesPath && ok(path.join(process.resourcesPath, "payload"))) return path.join(process.resourcesPath, "payload"); // installeur
  for (const start of [path.dirname(process.execPath), __dirname]) {
    let d = start;
    for (let i = 0; i < 7; i++) { if (ok(d)) return d; d = path.dirname(d); }
  }
  return path.resolve(__dirname, "..");
})();
const ENGINE = path.join(ROOT, "engine", "src");
// Interface lue depuis le projet si présent : une modif de l'interface s'applique au prochain lancement, sans reconstruire l'exe
const APP_DIR = fs.existsSync(path.join(ROOT, "app", "renderer", "index.html")) ? path.join(ROOT, "app") : __dirname;
const AGENT_DIR = path.join(ROOT, "agent");
// Tests : BIGITOOLS_USERDATA=<dossier> isole conversations et réglages (ne jamais tester sur ceux du joueur)
if (process.env.BIGITOOLS_USERDATA) app.setPath("userData", process.env.BIGITOOLS_USERDATA);
// une seule fenêtre par dossier de réglages : deux instances écraseraient leurs conversations et écriraient deux fois dans le jeu
if (!app.requestSingleInstanceLock()) { app.exit(0); return; }
let relance = false; // icône cliquée pendant la fermeture : l'app repart une fois arrêtée
app.on("second-instance", () => { if (app.isQuitting) relance = true; if (!win || win.isDestroyed()) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });
const USER = app.getPath("userData");
const ICON_CACHE = path.join(USER, "icons");
const CONV_FILE = path.join(USER, "conversations.json");
const SETTINGS_FILE = path.join(USER, "settings.json");
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
// écrit à côté puis renomme : jamais de fichier tronqué, même disque plein. Renommage refusé un instant (antivirus) : une dizaine d'essais,
// puis l'erreur, et l'original reste. Même règle que engine/src/files.js.
function saveFile(f, data) {
  const tmp = `${f}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    for (let i = 0; ; i++) try { fs.renameSync(tmp, f); return; } catch (e) { if (i >= 10 || !/^(EPERM|EACCES|EBUSY)$/.test(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40); }
  } catch (e) { try { fs.rmSync(tmp, { force: true }); } catch { /* fichier provisoire occupé */ } throw e; }
}
const writeJSON = (f, v) => saveFile(f, JSON.stringify(v, null, 1));
// Enregistrement demandé par l'interface : un échec (disque plein, dossier protégé) est affiché, l'app continue avec la valeur en mémoire.
const disque = (e) => (e?.code === "ENOSPC" ? "Disque plein : libérer de la place, puis réessayer." : `Écriture refusée (${e?.code || e?.message || e}).`);
let ditA = 0;
function enregistre(f, v) {
  try { writeJSON(f, v); return true; }
  catch (e) { console.error("[disque]", e); if (Date.now() - ditA > 60e3) { ditA = Date.now(); send("app:disque", disque(e)); } return false; }
}
const hasFile = (f) => { try { return fs.statSync(f).size > 0; } catch { return false; } }; // un fichier vide compte comme absent
// copie de secours, relue si le fichier principal est illisible
const readSafe = (f, d) => readJSON(f, null) || readJSON(f + ".bak", d);
const backup = (f) => { try { if (readJSON(f, null)) saveFile(f + ".bak", fs.readFileSync(f)); } catch { /* disque plein : la copie précédente reste */ } };
let settings = { model: "", ...readSafe(SETTINGS_FILE, {}) };
backup(SETTINGS_FILE);

// Dossier du jeu (…\World of Warcraft\_forever_) : variable d'environnement, sinon choix fait à l'installation, sinon
// emplacements habituels. Vide : l'assistant de premier lancement le demande.
// Seulement Forever : .flavor.info le dit (wowf). Sans ce fichier, un dossier d'une autre version (_retail_, _classic_…) est refusé.
const isWowDir = (d) => {
  if (!d) return false;
  let f = "";
  try { f = fs.readFileSync(path.join(d, ".flavor.info"), "utf8").trim(); } catch { /* absent */ }
  return f ? /\bwowf\b/i.test(f) : fs.existsSync(path.join(d, "Interface", "AddOns")) && !/^_(?!forever).+_$/i.test(path.basename(d));
};
// Dossiers où Battle.net a installé WoW, quel que soit le disque (le registre, lui, peut désigner un autre client).
function wowBattleNet() {
  try {
    const t = fs.readFileSync(process.platform === "darwin" ? "/Users/Shared/Battle.net/Agent/product.db" : path.join(process.env.ProgramData || "C:/ProgramData", "Battle.net", "Agent", "product.db"), "utf8");
    return [...new Set(t.match(process.platform === "darwin" ? /\/[^\0-\x1f]*?World of Warcraft/g : /[A-Za-z]:[\\/][^\0-\x1f:]*?World of Warcraft/g) || [])].map((d) => `${d}/_forever_`);
  } catch { return []; } // Battle.net absent
}
const WOW_CANDIDATES = [...(process.env.BIGITOOLS_USERDATA ? [] : wowBattleNet()), ...(process.platform === "darwin"
  ? ["/Applications/World of Warcraft/_forever_", path.join(os.homedir(), "Applications", "World of Warcraft", "_forever_")]
  : ["C:/Program Files (x86)/World of Warcraft/_forever_", "C:/Program Files/World of Warcraft/_forever_",
    ...["C", "D", "E", "F"].flatMap((l) => [`${l}:/World of Warcraft/_forever_`, `${l}:/Games/World of Warcraft/_forever_`, `${l}:/Jeux/World of Warcraft/_forever_`])])];
const WOW_DIR = process.env.BIGITOOLS_WOW_DIR || (isWowDir(settings.wowDir) ? settings.wowDir : WOW_CANDIDATES.find(isWowDir)) || "";
// Données (base du jeu, persos, carte, sons) : le dossier data du projet s'il est déjà rempli (installation existante),
// sinon le dossier utilisateur de l'app (installation d'un autre joueur, dossier du programme pas forcément modifiable)
const DATA = process.env.BIGITOOLS_DATA || (fs.existsSync(path.join(ROOT, "data", "game.db")) ? path.join(ROOT, "data") : path.join(USER, "data"));
process.env.BIGITOOLS_DATA = DATA; // transmis au service moteur et au serveur MCP
if (WOW_DIR) process.env.BIGITOOLS_WOW_DIR = WOW_DIR;
const ASSET_DIR = path.join(USER, "assets"); // polices et textures extraites du jeu du joueur (jamais distribuées)
const SCREENS_DIR = process.env.BIGITOOLS_USERDATA ? path.join(USER, "screens") : path.join(DATA, "screens"); // copies des screens envoyés à Claude
for (const d of [DATA, ICON_CACHE, SCREENS_DIR]) try { fs.mkdirSync(d, { recursive: true }); } catch (e) { console.error("[disque]", e); } // la fenêtre s'ouvre quand même

let win;

const MAC_BINS = ["/opt/homebrew/bin", "/usr/local/bin"];
// Le moteur tourne avec le Node.js intégré à l'appli (Electron en mode Node) : rien à installer pour le joueur.
const NODE = process.execPath;
const NODE_ENV = { ELECTRON_RUN_AS_NODE: "1" };
// Claude Code : programme natif d'abord ; installé par npm sous Windows, « claude.cmd » n'est pas lançable sans shell : sa vraie cible l'est.
// Cherché à chaque fois tant qu'il est absent : l'installer ne demande pas de relancer l'app.
let claudeFound = null;
// Mac : une app ouverte depuis le Finder ne reçoit pas les dossiers du Terminal. Ceux de nvm sont cherchés ici, le plus récent d'abord.
function nodesNvm() {
  const d = path.join(os.homedir(), ".nvm", "versions", "node");
  try { return process.platform === "win32" ? [] : fs.readdirSync(d).sort((a, b) => b.localeCompare(a, "en", { numeric: true })).map((v) => path.join(d, v, "bin")); } catch { return []; }
}
function claudeCmd() {
  if (claudeFound && fs.existsSync(claudeFound.file)) return claudeFound;
  claudeFound = null;
  const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };
  const dirs = [path.join(os.homedir(), ".local", "bin"), ...MAC_BINS, ...nodesNvm(), ...(process.env.PATH || "").split(path.delimiter)].filter(Boolean);
  if (process.platform !== "win32") { const f = dirs.map((d) => path.join(d, "claude")).find(isFile); return (claudeFound = f ? { file: f, exe: f, pre: [], env: { PATH: [...new Set([path.dirname(f), ...dirs])].join(path.delimiter) } } : null); }
  if (process.env.APPDATA) dirs.push(path.join(process.env.APPDATA, "npm"));
  for (const d of dirs) { const f = path.join(d, "claude.exe"); if (isFile(f)) return (claudeFound = { file: f, exe: f, pre: [], env: {} }); }
  for (const d of dirs) {
    if (!isFile(path.join(d, "claude.cmd"))) continue;
    const pkg = path.join(d, "node_modules", "@anthropic-ai", "claude-code");
    const exe = path.join(pkg, "bin", "claude.exe"), js = path.join(pkg, "cli.js");
    if (isFile(exe)) return (claudeFound = { file: exe, exe, pre: [], env: {} });
    if (isFile(js)) return (claudeFound = { file: js, exe: NODE, pre: [js], env: NODE_ENV });
  }
  return null;
}
// Configuration MCP du Conseiller, écrite avec les vrais chemins de cette installation : au lancement, puis vérifiée avant chaque question
const MCP_FILE = path.join(USER, "mcp.json");
// perso affiché dans l'app : lu par les outils de l'assistant quand il ne précise pas le perso
const SHOWN_FILE = path.join(USER, "shown-char.json");
const MCP = { mcpServers: { bigitools: { command: NODE, args: ["--no-warnings", path.join(ENGINE, "mcp.js")],
  env: { ...NODE_ENV, BIGITOOLS_DATA: DATA, BIGITOOLS_SHOWN: SHOWN_FILE, ...(WOW_DIR ? { BIGITOOLS_WOW_DIR: WOW_DIR } : {}) } } } };
// null si le fichier est en place, sinon la raison : seul le Conseiller en dépend, l'app s'ouvre sans lui
function mcpPret() {
  try { if (JSON.stringify(readJSON(MCP_FILE, null)) !== JSON.stringify(MCP)) writeJSON(MCP_FILE, MCP); return null; }
  catch (e) { console.error("[disque]", e); return `Conseiller indisponible. ${disque(e)}`; }
}
mcpPret();

// ---------------------------------------------------------------- service de données (node système)
let svc = null, svcSeq = 0, svcFails = 0, svcTicks = 0, svcPause = false;
const pending = new Map();
let waiting = []; // demandes faites pendant que le moteur redémarre : envoyées dès qu'il est relancé
const failAll = (msg) => { for (const { reject } of pending.values()) reject(new Error(msg)); pending.clear(); waiting = []; };
function startService() {
  if (svcPause || svc) return; // en pause pendant un remplacement du dossier AddOns
  const born = Date.now(), c = claudeCmd();
  let ended = false, lastErr = "";
  const proc = svc = spawn(NODE, ["--no-warnings", path.join(ENGINE, "service.js")], { cwd: fs.existsSync(ENGINE) ? ENGINE : ROOT, windowsHide: true,
    env: { ...process.env, ...NODE_ENV, BIGITOOLS_HOTFIX: settings.hotfixAuto === false ? "0" : "1", ...(c && !c.pre.length ? { ...c.env, BIGITOOLS_CLAUDE: c.exe } : {}) } });
  svcTicks = 0;
  const end = (code) => {
    if (ended) return;
    ended = true;
    if (svc === proc) svc = null;
    const late = new Set(waiting.map((l) => l.id)); // jamais envoyées : elles attendent le moteur suivant
    for (const [id, { reject }] of pending) if (!late.has(id)) { pending.delete(id); reject(new Error("Moteur redémarré : réessayer.")); }
    if (app.isQuitting || svcPause) return;
    console.error("[service] arrêt", code);
    svcFails = Date.now() - born > 60000 ? 0 : svcFails + 1; // redémarrage voulu (base reconstruite) ou panne isolée : relance immédiate
    if (svcFails >= 3) { failAll("Moteur arrêté."); send("svc:event", { event: "down", data: { fails: svcFails, error: lastErr.slice(-400) } }); }
    setTimeout(startService, Math.min(60000, 1500 * 2 ** Math.max(0, svcFails - 1)));
  };
  proc.on("error", (e) => { lastErr = String(e.message || e); end(-1); });
  proc.stdin.on("error", () => {}); // moteur arrêté pendant l'écriture : « exit » s'occupe des demandes
  readline.createInterface({ input: svc.stdout }).on("line", (line) => {
    let m;
    try { m = JSON.parse(line); } catch { return; }
    svcTicks = 0;
    if (m.id !== undefined && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error)) : resolve(m.result);
    } else if (m.event) {
      if (m.event === "ready") addonsCycle();
      send("svc:event", m);
    }
  });
  proc.stderr.on("data", (d) => { lastErr = (lastErr + d).slice(-2000); console.error("[service]", String(d)); });
  proc.on("exit", end);
  const late = waiting;
  waiting = [];
  for (const l of late) proc.stdin.write(l.line);
}
// Arrête le moteur et rend de quoi le relancer. Les demandes faites entre-temps attendent.
async function pauseService() {
  svcPause = true;
  const p = svc, relance = () => {
    svcPause = false; svcFails = 0;
    if (app.isQuitting) return;
    if (!svc) return startService();
    const l = waiting; waiting = []; // pause refusée : le moteur continue, les demandes gardées repartent
    for (const x of l) svc.stdin.write(x.line);
  };
  try { if (p && p.exitCode === null) await require("./pause-moteur.js")(p, (m, a) => call(m, a, true)); } catch (e) { relance(); throw e; }
  return relance;
}
function call(method, params, direct = false) { // direct : envoyé même en pause
  return new Promise((resolve, reject) => {
    const id = ++svcSeq, line = JSON.stringify({ id, method, params }) + "\n";
    pending.set(id, { resolve, reject });
    if (svc?.stdin.writable && svc.exitCode === null && (direct || !svcPause)) svc.stdin.write(line);
    else if (svcFails >= 3) { pending.delete(id); reject(new Error("Moteur arrêté.")); }
    else waiting.push({ id, line });
  });
}
// Moteur figé (calcul sans fin) : relancé après 4 min sans une seule réponse. Compté en passages, pas en heure : la mise en veille ne compte pas.
setInterval(() => {
  if (!svc || app.isQuitting) return;
  if (++svcTicks > 8) { console.error("[service] sans réponse : relancé"); svcTicks = 0; svc.kill(); return; }
  call("ping", {}, true).catch(() => {});
}, 30000).unref();
ipcMain.handle("svc:call", (_, method, params) => call(method, params));

// ---------------------------------------------------------------- addons : vérification au démarrage puis toutes les 6 h, sans IA
let addonsTimer = null;
function addonsCycle(reessai = false) {
  clearTimeout(addonsTimer);
  addonsTimer = setTimeout(addonsCycle, 6 * 3600e3);
  call("addonsCycle", { auto: !!settings.addonsAuto, reessai }).then((r) => {
    if (r?.reporte) { clearTimeout(addonsTimer); addonsTimer = setTimeout(addonsCycle, 30 * 60e3, true); } // jeu ouvert : nouvel essai dans une demi-heure
  }).catch((e) => console.error("[addons]", e.message));
}

// ---------------------------------------------------------------- Claude (abonnement, via Claude Code)
// Un processus Claude par canal (Conseiller, console Addons), gardé ouvert entre les messages :
// pas de redémarrage ni de rechargement des outils à chaque question. Il est relancé si on change
// de conversation ou de mode, et préparé à l'avance (prewarm) dès qu'une question commence à être tapée. Fermé quand il ne sert plus.
// --setting-sources "" : n'applique pas les réglages et consignes globales de Claude Code du joueur
// (elles poussaient à chercher sur le web) ; le prompt de BigiTools reprend ce qui sert.
const MODES = {
  rapide: { model: "sonnet", effort: "low" },
  // Modèle des Réglages, sinon Opus. Avant la v0.5 : « celui de Claude Code », mais --setting-sources "" ignore le réglage
  // global du joueur et Claude Code retombait sur Sonnet. Approfondi tournait donc sur Sonnet sans que personne le voie.
  approfondi: { model: "opus", effort: null },
};
// Mode Auto : Jev (TypeSafe) trie chaque question en ~150 ms. Question factuelle -> Rapide, demande de conseil -> Approfondi.
// Dans le doute (Rapide à moins de 80 %), Approfondi. Sans clé, sans réseau ou au-delà de 1,5 s : tri par mots-clés.
const ROUTE_CRITERIA = {
  rapide: "Demande d'une info précise à trouver dans ses données ou celles du jeu : un prix, un lieu, un PNJ, une quête, un vol, un objet, une info de son perso (or, sacs, pierre de foyer), installer ou trouver un addon, une salutation ou un remerciement. Ce n'est PAS une question sur les sorts, les talents, les buffs ou la façon de jouer une classe.",
  approfondi: "Demande de conseil ou de jugement qui exige de peser sa situation : quoi faire ensuite, où monter de niveau ou farmer, quel build ou quels talents, quelle spé, quel équipement viser, est-ce rentable, est-ce que son plan est bon, comparer des options, ou remettre en cause une réponse précédente de l’assistant (« tu sors ça d’où », « c’est faux », « pourquoi tu ne me conseilles pas… »). Aussi toute question sur le fonctionnement du jeu ou d'une classe : sorts, talents, buffs et débuffs, totems, postures, rotation, comment jouer une spé, ce que fait un sort, si un effet existe dans Forever (« y a-t-il un buff de vitesse d'attaque ? »).",
};
// sans clé Jev : mots-clés (conseil, jugement, et depuis la 0.13.9 les questions sur les sorts, buffs et la façon de jouer une classe)
const ROUTE_WORDS = /conseil|je fais quoi|je fait quoi|que faire|quoi faire|meilleur|build|talent|sp[ée]\b|stuff|upgrade|rentable|farm|leveling|lvling|monter|vaut le coup|j'ai raison|pourquoi|tu sors|faux|compar|plut[ôo]t|optimi|strat|\bsorts?\b|spell|buff|debuff|rotation|\bcycle\b|totem|posture|aura\b|comment (on |je )?jou|\bjouer\b|vitesse d.attaque|attack ?speed|h[âa]te|haste|bouclier|\bproc\b|cumul|stack|m[ée]canique|classe/i;
async function routeMode(question) {
  const fallback = (why) => ({ mode: ROUTE_WORDS.test(question) ? "approfondi" : "rapide", by: `mots-clés (${why})` });
  const key = process.env.TYPESAFE_API_KEY;
  if (!key || !question) return fallback("pas de clé");
  try {
    const r = await fetch("https://api.typesafe.ai/v1/systemone", {
      method: "POST", signal: AbortSignal.timeout(1500),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "jev-latest", state: { message: question.slice(0, 1500) }, questions: { mode: { type: "choice",
        instructions: "Un joueur de World of Warcraft pose `message` à son assistant de jeu. Choisis le niveau de réflexion nécessaire pour bien répondre.",
        criteria: ROUTE_CRITERIA } } }),
    });
    const a = (await r.json())?.answers?.mode;
    if (!a?.choice) return fallback(`réponse Jev ${r.status}`);
    const p = a.probabilities?.[a.choice] ?? 0;
    // Rapide seulement si Jev en est sûr : une erreur vers Approfondi coûte quelques secondes, l’inverse une mauvaise réponse
    return { mode: a.choice === "rapide" && p >= 0.8 ? "rapide" : "approfondi", by: `Jev ${Math.round(p * 100)} % ${a.choice}` };
  } catch (e) {
    return fallback(e.name === "TimeoutError" ? "Jev trop lent" : "Jev injoignable");
  }
}

const pool = {}; // canal -> { proc, session, mode, busy, stderr, idleTimer }
const send = (ch, data) => { if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) win.webContents.send(ch, data); };

const WEB_DOMAINS = ["wowhead.com", "*.wowhead.com", "icy-veins.com", "*.icy-veins.com", "method.gg", "*.method.gg", "warcraft.wiki.gg",
  "warcrafttavern.com", "*.warcrafttavern.com", "curseforge.com", "*.curseforge.com", "github.com", "*.github.com", "raw.githubusercontent.com",
  "blizzard.com", "*.blizzard.com", "tradeskillmaster.com", "*.tradeskillmaster.com"];
// le choix des Réglages ne vaut que pour Approfondi ; changé en cours de route, la conversation reprend avec le nouveau modèle
function modelOf(mode) { const m = MODES[mode] || MODES.approfondi; return m === MODES.approfondi ? settings.model || m.model : m.model; }
function claudeArgs(sessionId, mode) {
  const m = MODES[mode] || MODES.approfondi;
  const args = ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--include-partial-messages",
    "--setting-sources", "", "--disable-slash-commands",
    "--mcp-config", MCP_FILE, "--strict-mcp-config",
    // WebFetch limité aux sites de jeu : le Conseiller lit des textes écrits par d'autres joueurs (MP, courrier, pages web) ;
    // une consigne cachée dedans ne doit pas pouvoir envoyer les données du joueur vers un site quelconque.
    // En mode -p, une adresse hors liste est refusée sans question.
    "--tools", "WebSearch,WebFetch", "--allowedTools", ["mcp__bigitools__*", "WebSearch", ...WEB_DOMAINS.map((d) => `WebFetch(domain:${d})`)].join(","),
    "--append-system-prompt-file", path.join(AGENT_DIR, "bigitools-prompt.md")];
  if (sessionId) args.push("--resume", sessionId);
  const model = modelOf(mode);
  if (model) args.push("--model", model);
  if (m.effort) args.push("--effort", m.effort);
  return args;
}

function restWorker(ch, w, minutes) {
  clearTimeout(w.idleTimer);
  w.idleTimer = setTimeout(() => { if (pool[ch] === w && !w.busy) killWorker(ch); }, minutes * 60e3);
}
function killWorker(ch) {
  const w = pool[ch];
  if (!w) return;
  delete pool[ch];
  clearTimeout(w.idleTimer);
  try { w.proc.kill(); } catch { /* déjà arrêté */ }
}

const PERDUE = /No conversation found/i;
function worker(ch, sessionId, mode) {
  const w = pool[ch];
  if (w && !w.busy && w.mode === mode && w.model === modelOf(mode) && w.session === (sessionId || null)) return w;
  killWorker(ch);
  const c = claudeCmd();
  if (!c) return null;
  const proc = spawn(c.exe, [...c.pre, ...claudeArgs(sessionId, mode)], { cwd: AGENT_DIR, windowsHide: true, env: { ...process.env, ...c.env } });
  proc.stdin.on("error", () => {}); // Claude arrêté pendant l'envoi : « exit » prévient l'interface
  const nw = { proc, session: sessionId || null, mode, model: modelOf(mode), busy: false, stderr: "", ctx: 0 };
  pool[ch] = nw;
  readline.createInterface({ input: proc.stdout }).on("line", (line) => {
    if (pool[ch] !== nw) return;
    let m;
    try { m = JSON.parse(line); } catch { return; }
    if (m.type === "system" && m.subtype === "init") { nw.session = m.session_id; send("chat:session", { sessionId: m.session_id, model: m.model }); }
    else if (m.type === "stream_event") {
      const e = m.event;
      if (e?.type === "content_block_delta" && e.delta?.type === "text_delta") send("chat:delta", { text: e.delta.text });
      else if (e?.type === "content_block_start" && e.content_block?.type === "tool_use") send("chat:tool", { name: e.content_block.name, phase: "start" });
      else if (e?.type === "message_start") send("chat:turn", {});
    } else if (m.type === "assistant") {
      const u = m.message?.usage;
      if (u) nw.ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      for (const c of m.message?.content || []) {
        if (c.type === "tool_use") send("chat:tool", { name: c.name, input: c.input, phase: "input" });
      }
    } else if (m.type === "result") {
      const attendue = nw.busy; // sans question en cours : simple préchauffage, la question suivante rouvrira la conversation
      if (!attendue) { if (m.is_error) killWorker(ch); return; } // rien à annoncer : une autre conversation peut être en cours
      nw.busy = false;
      nw.session = m.session_id || nw.session;
      // Claude Code efface ses conversations après 30 jours : l'interface renvoie le message dans une conversation neuve.
      if (m.is_error && sessionId && PERDUE.test([...(m.errors || []), m.result, nw.stderr].join(" "))) { killWorker(ch); return send("chat:perdue", { ch }); }
      if (win && !win.isFocused()) win.flashFrame(true); // réponse prête : la barre des tâches clignote, rien ne s'affiche par-dessus le jeu
      send("chat:done", { result: m.result, sessionId: m.session_id, cost: m.total_cost_usd, isError: m.is_error, erreur: m.is_error ? String((m.errors || [])[0] || "").slice(0, 300) : null,
        durationMs: m.duration_ms, turns: m.num_turns, contextTokens: nw.ctx });
      send("chat:exit", { code: 0, stderr: "" }); // fin du tour : le processus reste ouvert pour la suite
      restWorker(ch, nw, 30);
    }
  });
  proc.stderr.on("data", (d) => { nw.stderr = (nw.stderr + String(d)).slice(-3000); });
  proc.on("exit", (code) => {
    const wasBusy = nw.busy;
    if (pool[ch] === nw) delete pool[ch];
    if (wasBusy && code) return void setTimeout(() => { // le texte d'erreur finit d'arriver
      if (pool[ch]?.busy) return; // autre question partie entre-temps
      if (sessionId && PERDUE.test(nw.stderr)) send("chat:perdue", { ch }); else send("chat:exit", { code, stderr: nw.stderr.slice(-1500) });
    }, 200);
    if (wasBusy) send("chat:exit", { code: code ?? 0, stderr: code ? nw.stderr.slice(-1500) : "" });
  });
  proc.on("error", (err) => {
    if (pool[ch] === nw) delete pool[ch];
    if (nw.busy) send("chat:exit", { code: -1, stderr: String(err.message) });
  });
  return nw;
}

ipcMain.handle("chat:prewarm", (_, { ch = "main", sessionId, mode = "approfondi" } = {}) => {
  const w = pool[ch];
  if (w?.busy || mcpPret()) return false;
  // en Auto : le processus déjà ouvert sur cette conversation est gardé, quel que soit son mode ; sinon Rapide, le cas le plus courant
  const nw = worker(ch, sessionId, mode !== "auto" ? mode : w && w.session === (sessionId || null) ? w.mode : "rapide");
  if (nw && nw !== w) restWorker(ch, nw, 10);
  return !!nw;
});

let sending = false, stops = 0;
ipcMain.handle("chat:send", async (_, { ch = "main", prompt, sessionId, context, screen, screens, mode = "approfondi", question, charKey }) => {
  if (sending || Object.values(pool).some((w) => w.busy)) return { error: "Une réponse est déjà en cours." };
  const sansMcp = mcpPret();
  if (sansMcp) return { error: sansMcp };
  if (charKey !== undefined) { // les outils du Conseiller lisent ce fichier : sans lui, la réponse porterait sur le personnage d'avant. null : pas encore enregistré
    const vu = charKey ? { key: charKey } : { key: null, aucun: true };
    try { writeJSON(SHOWN_FILE, { ...vu, t: Date.now() }); }
    catch (e) { const s = readJSON(SHOWN_FILE, {}); if (s?.key !== vu.key || !!s?.aucun !== !!vu.aucun) return { error: `Question non envoyée, le personnage affiché n'a pas pu être enregistré. ${disque(e)}` }; }
  }
  let route = null;
  const stop0 = stops;
  if (mode === "auto") {
    sending = true;
    try { route = await routeMode(question || prompt); } finally { sending = false; }
    if (stops !== stop0) return { error: "Arrêté." }; // arrêt demandé pendant le tri
    mode = route.mode;
    send("chat:route", route);
  }
  const full = context ? `[Contexte app : ${context}]\n\n${prompt}` : prompt;
  // screen = screen du bouton en jeu ; screens = images collées ou glissées dans la conversation (même dossier)
  const images = [screen, ...(Array.isArray(screens) ? screens.slice(0, 6) : [])].filter(Boolean).flatMap((n) => screenImages(n) || []);
  const content = [...images.map((b) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: b.toString("base64") } })),
    { type: "text", text: full }];
  const w = worker(ch, sessionId, mode);
  if (!w) return { error: "Claude Code introuvable. Installation : Réglages > Vérifier l'installation." };
  w.busy = true;
  clearTimeout(w.idleTimer);
  w.proc.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content } }) + "\n");
  return { ok: true };
});
ipcMain.handle("chat:stop", () => { // nombre de réponses coupées ; la sortie du processus prévient l'interface
  let n = 0;
  stops++;
  for (const [ch, w] of Object.entries(pool)) if (w.busy) { killWorker(ch); n++; }
  return n;
});

let convBak = 0;
ipcMain.handle("conv:load", () => readSafe(CONV_FILE, { current: null, list: [] }));
ipcMain.handle("conv:save", (_, data) => {
  if (Date.now() - convBak > 10 * 60e3) { convBak = Date.now(); backup(CONV_FILE); }
  return enregistre(CONV_FILE, data);
});
ipcMain.handle("settings:get", () => settings);
ipcMain.handle("settings:set", (_, s) => {
  const turnedOn = s.addonsAuto && !settings.addonsAuto;
  settings = { ...settings, ...s };
  enregistre(SETTINGS_FILE, settings);
  if (turnedOn) addonsCycle();
  return settings;
});
ipcMain.handle("open:external", (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
ipcMain.handle("win:action", (_, a) => {
  if (a === "min") win.minimize();
  else if (a === "max") win.isMaximized() ? win.unmaximize() : win.maximize();
  else if (a === "close") win.close();
  else if (a === "top") { win.setAlwaysOnTop(!win.isAlwaysOnTop()); return win.isAlwaysOnTop(); }
  return null;
});

// ---------------------------------------------------------------- screens pris avec le bouton BigiTools en jeu
// L'addon affiche une bande en bas de l'écran le temps d'une image : marqueur de couleur (magenta, cyan, jaune, magenta)
// + position, orientation, quête suivie, cible. L'app surveille le dossier Screenshots et ne garde que les screens marqués.
function findMarker(img) {
  const { width: w, height: h } = img.getSize();
  if (w < 300 || h < 200) return null;
  const bmp = img.toBitmap(); // BGRA
  const cls = (x, y) => {
    const i = (y * w + x) * 4, b = bmp[i], g = bmp[i + 1], r = bmp[i + 2];
    const hi = (v) => v > 150, lo = (v) => v < 100;
    if (hi(r) && lo(g) && hi(b)) return "M";
    if (lo(r) && hi(g) && hi(b)) return "C";
    if (hi(r) && hi(g) && lo(b)) return "Y";
    return ".";
  };
  for (let k = 2; k < Math.min(60, h); k += 2) {
    const y = h - 1 - k;
    const runs = []; // [couleur, longueur, début]
    for (let x = 0; x < Math.min(w, 500); x++) {
      const c = cls(x, y);
      if (runs.length && runs[runs.length - 1][0] === c) runs[runs.length - 1][1]++; else runs.push([c, 1, x]);
    }
    const big = runs.filter(([, n]) => n >= 4);
    for (let i = 0; i + 3 < big.length; i++) {
      if (big[i][0] + big[i + 1][0] + big[i + 2][0] + big[i + 3][0] === "MCYM") {
        const last = big[i + 3];
        return { block: (big[i + 1][1] + big[i + 2][1]) / 2, y, x0: big[i][2], xEnd: last[2] + last[1], bmp, w, h, cls };
      }
    }
  }
  return null;
}

// Code-barres de la bande (voir Screen.lua) : 84 cases noir/blanc entre la fin du marqueur et le carré jaune de fin.
// Renvoie les données en direct (carte, position, orientation, niveau, quête suivie) ou null si illisible.
const BAR_FIELDS = [["version", 4], ["mapID", 16], ["x", 10], ["y", 10], ["facing", 4], ["level", 7], ["questID", 20],
  ["questComplete", 1], ["hasQuestion", 1], ["reserved", 3], ["checksum", 8]];
function decodeBar(mk) {
  if (!mk) return null;
  const { bmp, w, y, xEnd, cls } = mk;
  // Début du carré jaune de fin
  let x1 = -1, run = 0;
  for (let x = xEnd + 4; x < w; x++) {
    if (cls(x, y) === "Y") { if (++run >= 4) { x1 = x - run + 1; break; } } else run = 0;
  }
  if (x1 < 0) return null;
  const cell = (x1 - xEnd) / 84;
  if (cell < 3) return null;
  const lum = (x, yy) => { const i = (yy * w + x) * 4; return (bmp[i] + bmp[i + 1] + bmp[i + 2]) / 3; };
  const bits = [];
  for (let i = 0; i < 84; i++) {
    const cx = Math.round(xEnd + (i + 0.5) * cell);
    let sum = 0, n = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { sum += lum(cx + dx, y + dy); n++; }
    bits.push(sum / n > 128 ? 1 : 0);
  }
  const out = {};
  let p = 0, total = 0;
  for (const [name, n] of BAR_FIELDS) {
    let v = 0;
    for (let k = 0; k < n; k++) v = v * 2 + bits[p++];
    out[name] = v;
    if (name !== "checksum") total += v;
  }
  if (out.version !== 1 || total % 256 !== out.checksum) return null;
  return { mapID: out.mapID || null, x: out.x === 1023 ? null : out.x / 10, y: out.y === 1023 ? null : out.y / 10,
    facing: out.facing === 15 ? null : out.facing, level: out.level, questID: out.questID || null,
    questComplete: !!out.questComplete, hasQuestion: !!out.hasQuestion };
}

// Image entière (réduite à 1568 px de large, la taille que Claude lit) + la bande d'infos en pleine résolution
function screenImages(name) {
  const file = path.join(SCREENS_DIR, path.basename(name));
  const img = nativeImage.createFromPath(file);
  if (img.isEmpty()) return null;
  const { width: w, height: h } = img.getSize();
  const full = w > 1568 ? img.resize({ width: 1568, quality: "best" }) : img;
  const out = [full.toJPEG(88)];
  const mk = findMarker(img);
  if (mk) {
    const u = (mk.block + 1) / 16; // pixels par unité d'interface (le JPEG rogne ~1 px au bord des carrés)
    const sh = Math.min(h, Math.ceil(202 * u)), sw = Math.min(w, Math.ceil(1160 * u));
    out.push(img.crop({ x: 0, y: h - sh, width: sw, height: sh }).toJPEG(92));
  }
  return out;
}

const SHOT_DIR = path.join(WOW_DIR, "Screenshots");
const seenShots = new Set();
let shotsReady = false;
function scanShots() {
  let files = [];
  try { files = fs.readdirSync(SHOT_DIR).filter((f) => /\.(jpe?g|png|tga)$/i.test(f)); } catch { /* dossier pas encore créé par le jeu */ }
  if (!shotsReady) { files.forEach((f) => seenShots.add(f)); shotsReady = true; return; } // les anciens screens sont ignorés
  for (const f of files) {
    if (seenShots.has(f)) continue;
    seenShots.add(f);
    handleShot(f);
  }
}
async function handleShot(f) {
  const src = path.join(SHOT_DIR, f);
  // Le jeu écrit le fichier en plusieurs fois : on attend que la taille ne bouge plus
  let size = -1;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 300));
    let s2 = -1;
    try { s2 = fs.statSync(src).size; } catch { return; }
    if (s2 > 0 && s2 === size) break;
    size = s2;
  }
  if (/\.tga$/i.test(f)) { send("screen:format"); return; } // format que l'app ne sait pas lire
  const img = nativeImage.createFromPath(src);
  const mk = img.isEmpty() ? null : findMarker(img);
  if (!mk) return; // screen ordinaire : on n'y touche pas
  const facts = decodeBar(mk);
  const name = `${Date.now()}-${f.replace(/\.[^.]+$/, "")}.jpg`;
  try { fs.mkdirSync(SCREENS_DIR, { recursive: true }); fs.writeFileSync(path.join(SCREENS_DIR, name), img.toJPEG(90)); }
  catch { send("screen:plein"); return; } // disque plein : le joueur est prévenu
  pruneScreens();
  send("screen:new", { name, original: f, at: Date.now(), facts });
}
// On ne garde que les 120 derniers (screens du bouton + images collées)
function pruneScreens() {
  const all = fs.readdirSync(SCREENS_DIR).filter((x) => x.endsWith(".jpg")).sort();
  for (const old of all.slice(0, Math.max(0, all.length - 120))) { try { fs.unlinkSync(path.join(SCREENS_DIR, old)); } catch { /* ignoré */ } }
}
// Image collée (Ctrl+V) ou glissée dans une conversation : l'interface l'envoie déjà en JPEG, on vérifie et on range
ipcMain.handle("img:save", (_, bytes) => {
  const buf = Buffer.from(bytes || []);
  if (!buf.length || buf.length > 25e6) return { error: "Image vide ou trop lourde." };
  const img = nativeImage.createFromBuffer(buf);
  if (img.isEmpty()) return { error: "Format d'image illisible." };
  fs.mkdirSync(SCREENS_DIR, { recursive: true });
  const name = `${Date.now()}-colle-${Math.random().toString(36).slice(2, 7)}.jpg`;
  fs.writeFileSync(path.join(SCREENS_DIR, name), img.toJPEG(90));
  pruneScreens();
  return { name };
});
function startShotWatch() {
  scanShots();
  setInterval(scanShots, 1000);
}

// ---------------------------------------------------------------- perso en 3D (onglet Personnage) via wow.export
// wow.export (MIT, copie dans vendor\wow.export) lit les fichiers du jeu installé. Il tourne dans un <webview>.
const WEX_DIR = path.join(ROOT, "vendor", "wow.export");
function char3dInfo() {
  const index = path.join(WEX_DIR, "src", "index.html");
  if (!fs.existsSync(index)) return { error: "Module 3D absent (vendor\\wow.export)." };
  // Le dossier du jeu (_forever_) dit quelle version c'est : .flavor.info, 2e ligne (wowf pour Forever)
  let product = null;
  try { product = fs.readFileSync(path.join(WOW_DIR, ".flavor.info"), "utf8").split(/\r?\n/)[1]?.trim() || null; } catch { /* absent */ }
  if (!product) return { error: `Version du jeu introuvable (${path.join(WOW_DIR, ".flavor.info")}).` };
  const data = path.join(USER, "wowexport");
  const src = `${require("node:url").pathToFileURL(index).href}?data=${encodeURIComponent(data)}`;
  return { src, installPath: path.dirname(WOW_DIR).replace(/\\/g, "/"), product };
}
ipcMain.handle("char3d:info", () => char3dInfo());

// ---------------------------------------------------------------- icônes WoW en cache local : wowicon://large/inv_sword_39
protocol.registerSchemesAsPrivileged([{ scheme: "wowicon", privileges: { standard: true, secure: true, supportFetchAPI: true } },
  { scheme: "wowmodel", privileges: { standard: true, secure: true, supportFetchAPI: true } },
  { scheme: "screen", privileges: { standard: true, secure: true, supportFetchAPI: true } },
  { scheme: "terrain", privileges: { standard: true, secure: true, supportFetchAPI: true } },
  { scheme: "wowsound", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
  { scheme: "btasset", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

// ---------------------------------------------------------------- carte en relief : terrain://c<continent>/<niveau>/<x>_<y>.jpg
// La logique est dans engine\terrain.mjs (hors de l'exe : elle se corrige sans reconstruire l'app).
let terrain = null;
async function startTerrain() {
  try {
    terrain = await import(require("node:url").pathToFileURL(path.join(ROOT, "engine", "terrain.mjs")).href);
    terrain.init({ nativeImage, dataDir: DATA, onEvent: send });
    // Les tuiles se lisent dans les fichiers du jeu installé, avec le moteur de wow.export (comme la vue 3D)
    const info = char3dInfo();
    if (info.src && terrain.useGameFiles) terrain.useGameFiles({ BrowserWindow, src: info.src, shim: path.join(WEX_DIR, "bigitools-shim.js"), installPath: info.installPath, product: info.product });
  } catch (e) { console.error("[terrain]", e); terrain = null; }
  protocol.handle("terrain", (req) => {
    const u = new URL(req.url);
    const [L, file] = u.pathname.replace(/^\//, "").split("/");
    const [x, y] = String(file || "").replace(".jpg", "").split("_").map(Number);
    const f = terrain?.tilePath(Number(u.hostname.replace(/^c/, "")), Number(L), x, y); // hôte « c1 » : un hôte numérique serait lu comme une adresse IP
    if (!f) return new Response("", { status: 404 });
    return new Response(fs.readFileSync(f), { headers: { "content-type": "image/jpeg", "cache-control": "no-cache" } });
  });
}
// ---------------------------------------------------------------- voix de notification : wowsound://s/<FileDataID>
// Seulement les sons du catalogue engine\data\sounds.json ; lus une fois dans les fichiers du jeu, puis gardés dans data\sounds.
const SOUND_DIR = path.join(DATA, "sounds");
let soundJob = null;
function soundCatalog() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "data", "sounds.json"), "utf8")).groups.flatMap((g) => g.sounds.map((s) => s.id)); }
  catch { return []; }
}
function ensureSounds() {
  if (soundJob) return soundJob;
  soundJob = (async () => {
    fs.mkdirSync(SOUND_DIR, { recursive: true });
    const missing = soundCatalog().filter((id) => !hasFile(path.join(SOUND_DIR, `${id}.ogg`)));
    if (!missing.length || !terrain?.gameFiles) return;
    const bufs = await terrain.gameFiles(missing);
    bufs.forEach((b, i) => { if (b?.length) saveFile(path.join(SOUND_DIR, `${missing[i]}.ogg`), b); });
  })().catch((e) => console.error("[sons]", e)).finally(() => { soundJob = null; });
  return soundJob;
}
// ---------------------------------------------------------------- grottes : images lues dans le jeu installé (une fois), puis
// le moteur prépare toutes les cartes de grottes en arrière-plan : un clic sur une grotte s'affiche tout de suite
async function ensureCaveFiles() {
  try {
    const { dir, ids } = await call("caveFiles");
    fs.mkdirSync(dir, { recursive: true });
    const missing = ids.filter((id) => !hasFile(path.join(dir, `${id}.blp`)));
    if (missing.length && terrain?.gameFiles) {
      for (let i = 0; i < missing.length; i += 400) { // par lots : une fenêtre cachée de lecture par lot
        const part = missing.slice(i, i + 400);
        const bufs = await terrain.gameFiles(part);
        bufs.forEach((b, k) => { if (b?.length) saveFile(path.join(dir, `${part[k]}.blp`), b); });
      }
    }
    await call("cavesPrebuild");
  } catch (e) { console.error("[grottes]", e); }
}
function registerSoundProtocol() {
  protocol.handle("wowsound", async (req) => {
    const id = Number(new URL(req.url).pathname.replace(/\D/g, ""));
    if (!id || !soundCatalog().includes(id)) return new Response("", { status: 404 });
    const f = path.join(SOUND_DIR, `${id}.ogg`);
    if (!hasFile(f)) await ensureSounds();
    if (!hasFile(f)) return new Response("", { status: 404 });
    return new Response(fs.readFileSync(f), { headers: { "content-type": "audio/ogg", "cache-control": "max-age=31536000" } });
  });
}
// ---------------------------------------------------------------- liaison en direct avec le jeu (bande de pixels de l'addon)
// L'interface capture la fenêtre du jeu (identifiant fourni ici) et décode la bande ; l'état est recopié dans
// data\live.json pour le moteur et le serveur MCP (trajets depuis la vraie position). Aucune IA, aucun envoi au jeu.
// Presse-papiers écrit par le processus principal : marche même quand la fenêtre est en arrière-plan (jeu au premier plan).
// Seulement les commandes de l'addon (/bt …), rien d'autre.
ipcMain.handle("clip:game", (_, text) => {
  if (typeof text !== "string" || !/^\/bt [^\r\n]{1,250}$/.test(text)) return false;
  for (let i = 0; i < 3; i++) { clipboard.writeText(text); if (clipboard.readText() === text) return true; } // relu : tenu par un autre programme, l'écriture échoue sans erreur
  return false;
});
// Mac : lire l'écran du jeu demande une autorisation. La première lecture la fait demander par le système, une fois par lancement.
let ecranDemande = false;
ipcMain.handle("live:source", async () => {
  const refus = () => process.platform === "darwin" && systemPreferences.getMediaAccessStatus("screen") !== "granted";
  if (ecranDemande && refus()) return { refus: true };
  ecranDemande = true;
  const list = await desktopCapturer.getSources({ types: ["window"], thumbnailSize: { width: 0, height: 0 } }).catch(() => []);
  const w = list.find((s) => /^World of Warcraft$/i.test(s.name)); // titre exact : une page web sur le jeu le contient aussi
  return w ? { id: w.id, name: w.name } : refus() ? { refus: true } : null;
});
ipcMain.handle("live:autorise", () => shell.openExternal("x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture"));
let liveTimer = null, liveLast = null;
ipcMain.handle("live:state", (_, st) => {
  liveLast = st;
  if (!liveTimer) liveTimer = setTimeout(() => {
    liveTimer = null;
    try { fs.writeFileSync(path.join(DATA, "live.json"), JSON.stringify({ ...liveLast, savedAt: Date.now() })); } catch { /* disque plein ou verrouillé : prochain essai */ }
  }, 1500);
  return true;
});
ipcMain.handle("terrain:status", () => terrain?.status() ?? null);
// L'onglet Carte s'ouvre : on lance le téléchargement (une fois), en commençant là où regarde le joueur
ipcMain.handle("terrain:focus", (_, f) => { if (!terrain) return null; terrain.setFocus(f); terrain.start(); return terrain.status(); });

function registerScreenProtocol() {
  protocol.handle("screen", (req) => {
    const name = path.basename(decodeURIComponent(new URL(req.url).pathname)).replace(/[^\w.-]/g, "");
    const file = path.join(SCREENS_DIR, name);
    if (!name.endsWith(".jpg") || !fs.existsSync(file)) return new Response("", { status: 404 });
    return new Response(fs.readFileSync(file), { headers: { "content-type": "image/jpeg" } });
  });
}

function registerIconProtocol() {
  // rendu d'un modèle de PNJ (vignette Wowhead, en cache local comme les icônes) : wowmodel://npc/10038 (péon), portrait du guide
  protocol.handle("wowmodel", async (req) => {
    const u = new URL(req.url);
    const id = Number(u.pathname.replace(/^\//, "")) || 0;
    if (u.hostname !== "npc" || !id) return new Response("", { status: 404 });
    const file = path.join(ICON_CACHE, `model-npc-${id}.png`);
    if (!hasFile(file)) {
      try {
        const res = await net.fetch(`https://wow.zamimg.com/modelviewer/classic/webthumbs/npc/${id & 255}/${id}.png`, { signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw new Error(String(res.status));
        saveFile(file, Buffer.from(await res.arrayBuffer()));
      } catch { return new Response("", { status: 404 }); }
    }
    return new Response(fs.readFileSync(file), { headers: { "content-type": "image/png", "cache-control": "max-age=31536000" } });
  });
  protocol.handle("wowicon", async (req) => {
    const u = new URL(req.url);
    const size = ["small", "medium", "large"].includes(u.hostname) ? u.hostname : "large";
    const name = u.pathname.replace(/^\//, "").replace(/[^a-z0-9_\-]/gi, "").toLowerCase() || "inv_misc_questionmark";
    const file = path.join(ICON_CACHE, `${size}-${name}.jpg`);
    if (!hasFile(file)) {
      try {
        const res = await net.fetch(`https://wow.zamimg.com/images/wow/icons/${size}/${name}.jpg`, { signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw new Error(String(res.status));
        saveFile(file, Buffer.from(await res.arrayBuffer()));
      } catch { // icône inconnue ou hors ligne : point d'interrogation, depuis le cache si possible
        const q = path.join(ICON_CACHE, `${size}-inv_misc_questionmark.jpg`);
        if (hasFile(q)) return new Response(fs.readFileSync(q), { headers: { "content-type": "image/jpeg", "cache-control": "no-store" } });
        return net.fetch(`https://wow.zamimg.com/images/wow/icons/${size}/inv_misc_questionmark.jpg`, { signal: AbortSignal.timeout(15000) }).catch(() => new Response("", { status: 404 }));
      }
    }
    return new Response(fs.readFileSync(file), { headers: { "content-type": "image/jpeg", "cache-control": "max-age=31536000" } });
  });
}

// ---------------------------------------------------------------- fenêtre
function createWindow() {
  const iconPath = path.join(__dirname, "build", "icon.png");
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700, frame: false, backgroundColor: "#07070a",
    title: "BigiTools", icon: fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath) : undefined,
    webPreferences: { preload: path.join(APP_DIR, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true,
      backgroundThrottling: false }, // la liaison en direct doit tourner même cachée derrière le jeu
  });
  // Fenêtre fermée = programme fermé : les fenêtres cachées qui lisent les fichiers du jeu le garderaient en vie sans rien à l'écran
  win.on("closed", () => { win = null; app.quit(); });
  // état de la fenêtre : l'interface ne dessine rien quand elle est réduite, et moins souvent derrière le jeu
  const winState = () => send("win:state", { min: win.isMinimized(), focus: win.isFocused() });
  for (const ev of ["minimize", "restore", "focus", "blur", "show"]) win.on(ev, winState);
  win.webContents.on("did-finish-load", winState);
  // Seul <webview> autorisé : wow.export (vue 3D du perso). Il a besoin de Node (lecture des fichiers du jeu) ;
  // tout autre contenu est refusé.
  win.webContents.on("will-attach-webview", (e, prefs, params) => {
    const info = char3dInfo();
    if (!info.src || !params.src.startsWith(info.src.split("?")[0])) { e.preventDefault(); return; }
    delete prefs.preloadURL;
    prefs.preload = path.join(WEX_DIR, "bigitools-shim.js");
    Object.assign(prefs, { nodeIntegration: true, contextIsolation: false, sandbox: false, webSecurity: false });
  });
  win.loadFile(path.join(APP_DIR, "renderer", "index.html"));
  // Images du jeu ajoutées par une mise à jour : extraites sans rien demander
  win.webContents.once("did-finish-load", () => setTimeout(extractNewAssets, Number(process.env.BIGITOOLS_ASSETS_DELAY || 45000)));
  // Vérification visuelle : BIGITOOLS_SNAPSHOT=fichier.png [BIGITOOLS_VIEW=quests] capture la fenêtre puis quitte
  if (process.env.BIGITOOLS_SNAPSHOT) {
    win.webContents.once("did-finish-load", () => setTimeout(async () => {
      // Plusieurs questions à la suite : séparées par « || »
      for (const q of (process.env.BIGITOOLS_PROMPT || "").split("||").filter(Boolean)) {
        await win.webContents.executeJavaScript(`document.querySelector('#prompt').value = ${JSON.stringify(q.trim())}; document.querySelector('#send').click();`);
        await new Promise((r) => setTimeout(r, Number(process.env.BIGITOOLS_WAIT || 60000)));
      }
      if (process.env.BIGITOOLS_VIEW) {
        await win.webContents.executeJavaScript(`document.querySelector('#tabs [data-view="${process.env.BIGITOOLS_VIEW}"]').click()`);
        await new Promise((r) => setTimeout(r, Number(process.env.BIGITOOLS_WAIT || 4000)));
      }
      // tests : script à lancer avant la capture (clics, etc.), étapes séparées par « ||| » avec une pause entre chacune
      for (const js of (process.env.BIGITOOLS_JS || "").split("|||").filter(Boolean)) {
        await win.webContents.executeJavaScript(js).catch((e) => console.log("BIGITOOLS_JS", e.message));
        await new Promise((r) => setTimeout(r, Number(process.env.BIGITOOLS_WAIT || 4000)));
      }
      const img = await win.webContents.capturePage();
      fs.writeFileSync(process.env.BIGITOOLS_SNAPSHOT, img.toPNG());
      app.quit();
    }, Number(process.env.BIGITOOLS_DELAY || 6000)));
  }
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file://")) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
}

// La vue 3D ne peut ni ouvrir de fenêtre ni changer de page
app.on("web-contents-created", (_, wc) => {
  if (wc.getType() !== "webview") return;
  wc.setWindowOpenHandler(() => ({ action: "deny" }));
  wc.on("will-navigate", (e) => e.preventDefault());
});

// Fenêtre couverte par le jeu : Windows la signale « cachée » et Chromium la ralentit (minuteries, vidéo). Désactivé pour la
// liaison en direct ; le coût reste faible (une petite zone d'image lue 4 fois par seconde).
app.commandLine.appendSwitch("disable-features", "CalculateNativeWinOcclusion");
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch("disable-renderer-backgrounding");
// Défilement fluide forcé : Chromium le coupe quand les animations de Windows sont désactivées (cas du joueur), d'où un défilement par crans.
app.commandLine.appendSwitch("enable-smooth-scrolling");
app.setAppUserModelId("BigiTools");
app.whenReady().then(() => {
  registerAssetProtocol();
  registerIconProtocol();
  registerScreenProtocol();
  startTerrain();
  registerSoundProtocol();
  remetAddon(WOW_DIR); // avant le moteur : il écrit dans le dossier de l'addon
  startService();
  createWindow();
  startShotWatch();
  startAppUpdates();
  const bugRetry = () => bugFlush().catch((e) => console.error("[rapport de bug] en attente :", e.message || e));
  setTimeout(bugRetry, 20000); setInterval(bugRetry, 30 * 60e3); // rapports écrits sans connexion
  // grottes : une minute après le démarrage (le jeu et la fenêtre d'abord) ; pas pendant les tests, sauf demande
  if (!process.env.BIGITOOLS_USERDATA || process.env.BIGITOOLS_CAVES_TEST) setTimeout(ensureCaveFiles, process.env.BIGITOOLS_CAVES_TEST ? 3000 : 60000);
});

// ---------------------------------------------------------------- mises à jour de BigiTools
// Installé par l'installeur : téléchargement en fond (electron-updater, versions publiées sur GitHub), installation au redémarrage.
// Archive ou dossier de développement : on prévient seulement (jamais de remplacement de fichiers dans un dossier de projet).
const RELEASES = { owner: "Bigiboom", repo: "bigitools" };
const INSTALLED = app.isPackaged && !!process.resourcesPath && ROOT === path.join(process.resourcesPath, "payload");
const currentVersion = () => { if (INSTALLED) return app.getVersion(); try { return JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version; } catch { return app.getVersion(); } };
const newer = (a, b) => { const p = (v) => String(v).replace(/^v/, "").split(".").map(Number); const [x, y] = [p(a), p(b)]; for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
let appUpdate = null; // dernier état envoyé à l'interface
let appUpdateCheck = null; // vérification à la demande (panneau « État de BigiTools »)
function sendUpdate(u) { appUpdate = u; send("app:update", u); }
// Résultat d'une vérification : une mise à jour déjà trouvée ou en téléchargement n'est jamais effacée par lui
function verifie(u) { if (!appUpdate || ["uptodate", "error"].includes(appUpdate.state)) sendUpdate(u); return u; }
const panne = (e) => ({ state: "error", error: /fetch failed|ENOTFOUND|EAI_AGAIN|ECONN|ERR_(INTERNET|NAME|NETWORK|CONNECTION|PROXY)|timeout/i.test(`${e?.name} ${e?.code} ${e?.message}`) ? "réseau injoignable" : String(e?.message || e).slice(0, 200) });
function startAppUpdates() {
  if (process.env.BIGITOOLS_USERDATA && !process.env.BIGITOOLS_UPDATE_TEST) return; // tests : pas de réseau ni d'installation, sauf test de mise à jour explicite
  if (INSTALLED && process.platform === "win32") { // Mac : pas de signature Apple, donc pas d'installation automatique ; notification plus bas
    let au;
    try { au = require("electron-updater").autoUpdater; } catch { return; }
    au.autoDownload = true; au.autoInstallOnAppQuit = !process.env.BIGITOOLS_UPDATE_TEST; // test : on télécharge, on n'installe jamais
    au.on("update-available", (i) => sendUpdate({ state: "downloading", version: i.version }));
    au.on("download-progress", (p) => sendUpdate({ state: "downloading", version: appUpdate?.version, percent: Math.round(p.percent) }));
    au.on("update-downloaded", (i) => sendUpdate({ state: "ready", version: i.version, notes: typeof i.releaseNotes === "string" ? i.releaseNotes : null }));
    au.on("error", (e) => { if (appUpdate?.state === "downloading") sendUpdate({ state: "error", version: appUpdate.version, error: String(e?.message || e).slice(0, 200) }); });
    appUpdateCheck = async () => {
      const r = await au.checkForUpdates().catch((e) => ({ error: e }));
      if (r?.error) return verifie(panne(r.error));
      const v = r?.updateInfo?.version;
      if (!v || !newer(v, currentVersion())) verifie({ state: "uptodate", version: currentVersion() });
      return appUpdate || { state: "uptodate", version: currentVersion() };
    };
    setTimeout(appUpdateCheck, 30000); setInterval(appUpdateCheck, 6 * 3600 * 1000);
    return;
  }
  appUpdateCheck = async () => {
    try {
      const r = await fetch(`https://api.github.com/repos/${RELEASES.owner}/${RELEASES.repo}/releases/latest`, { signal: AbortSignal.timeout(15000), headers: { "User-Agent": "bigitools-app", Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(`GitHub a répondu ${r.status}`);
      const j = await r.json();
      if (!j?.tag_name) throw new Error("réponse de GitHub illisible");
      if (newer(j.tag_name, currentVersion())) sendUpdate({ state: "available", version: String(j.tag_name).replace(/^v/, ""), url: j.html_url, notes: String(j.body || "").slice(0, 1500) });
      else verifie({ state: "uptodate", version: currentVersion() });
      return appUpdate;
    } catch (e) { return verifie(panne(e)); }
  };
  setTimeout(appUpdateCheck, 30000); setInterval(appUpdateCheck, 6 * 3600 * 1000);
}
ipcMain.handle("app:update:get", () => appUpdate);
ipcMain.handle("app:update:check", async () => (appUpdateCheck ? appUpdateCheck() : { state: "dev", version: currentVersion() })); // exe de développement : pas de mise à jour
ipcMain.handle("app:version", () => ({ version: currentVersion(), installed: INSTALLED }));
ipcMain.handle("app:update:install", async () => {
  if (bigiui.occupe()) { send("bigiui:info", { type: "refus" }); return false; } // redémarrer couperait le remplacement des addons
  if (!INSTALLED || process.platform !== "win32" || appUpdate?.state !== "ready") return false;
  app.isQuitting = true;
  await finMoteur(); // un remplacement d'addon en cours va au bout avant l'installation
  require("electron-updater").autoUpdater.quitAndInstall(true, true); // electron-updater 6 : (silencieux, relancer après) ; fermeture, installation, relance
  return true;
});
// Le moteur se ferme seul dès que son entrée est fermée, après l'écriture en cours : l'arrêter d'un coup pourrait laisser un addon à moitié copié.
// Forcé au bout de quinze secondes, ou tout de suite s'il ne répondait déjà plus.
function finMoteur() {
  const p = svc;
  if (!p || p.exitCode !== null || p.signalCode) return Promise.resolve();
  return new Promise((ok) => {
    const t = setTimeout(() => { p.kill(); ok(); }, svcTicks > 2 ? 0 : 15000);
    p.once("exit", () => { clearTimeout(t); ok(); });
    p.stdin.end();
  });
}
let moteurFini = false;
app.on("before-quit", (e) => {
  if (bigiui.occupe()) return;
  app.isQuitting = true;
  for (const ch of Object.keys(pool)) killWorker(ch);
  if (moteurFini || !svc) return;
  e.preventDefault();
  finMoteur().then(() => { moteurFini = true; if (relance) app.relaunch(); app.quit(); });
});
app.on("window-all-closed", () => app.quit());
// une erreur isolée est notée sans fermer l'app ; avant l'ouverture de la fenêtre, elle est affichée
let opened = false;
app.whenReady().then(() => { opened = !!win; });
process.on("uncaughtException", (e) => {
  console.error("[principal]", e);
  if (!opened && !app.isQuitting) { dialog.showErrorBox("BigiTools", `Démarrage impossible : ${e?.message || e}`); app.exit(1); }
});

// ---------------------------------------------------------------- polices et textures du jeu : btasset://a/<fonts|ui>/<fichier>
// Extraites du jeu du joueur dans <userData>\assets (premier lancement) ; en dev, repli sur app\renderer\assets.
function registerAssetProtocol() {
  protocol.handle("btasset", (req) => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, "");
    const inside = (base) => { const p = path.resolve(base, rel); return p.startsWith(path.resolve(base) + path.sep) ? p : null; };
    const f = [inside(ASSET_DIR), inside(path.join(APP_DIR, "renderer", "assets"))].find((p) => p && fs.existsSync(p));
    if (!f) return new Response("", { status: 404 });
    const type = /\.ttf$/i.test(f) ? "font/ttf" : /\.png$/i.test(f) ? "image/png" : "application/octet-stream";
    return new Response(fs.readFileSync(f), { headers: { "content-type": type, "access-control-allow-origin": "*", "cache-control": "max-age=31536000" } });
  });
}

// ---------------------------------------------------------------- assistant de premier lancement
// Chaque étape est vérifiable et rejouable : dossier du jeu, Claude Code, addon, polices/textures, base du jeu.
let assetsMod = null;
const loadAssetsMod = async () => (assetsMod ||= await import(require("node:url").pathToFileURL(path.join(ROOT, "engine", "assets.mjs")).href));
async function extractNewAssets() {
  if (!settings.setupDone || !terrain?.gameFiles) return; // premier lancement : c'est l'assistant qui s'en charge
  try {
    const A = await loadAssetsMod();
    if (!A.missingAssets(ASSET_DIR).length) return;
    const r = await A.extractAssets(ASSET_DIR, terrain.gameFiles);
    if (r.failed.length) console.error("[images du jeu] non extraites :", r.failed.join(", "));
    if (r.written) send("assets:updated", r);
  } catch (e) { console.error("[images du jeu]", e); }
}
// version de Claude Code, sans bloquer la fenêtre ; gardée 10 min
let claudeVer = null; // { file, at, p }
function claudeVersion() {
  const c = claudeCmd();
  if (!c) return Promise.resolve(null);
  if (claudeVer?.file === c.file && Date.now() - claudeVer.at < 10 * 60e3) return claudeVer.p;
  const p = new Promise((ok) => require("node:child_process").execFile(c.exe, [...c.pre, "--version"], { timeout: 15000, windowsHide: true, env: { ...process.env, ...c.env } },
    (e, out) => { if (e) claudeVer = null; ok(e ? null : String(out).trim()); }));
  claudeVer = { file: c.file, at: Date.now(), p };
  return p;
}
const tocVersion = (f) => { try { return /## Version:\s*(\S+)/.exec(fs.readFileSync(f, "utf8"))?.[1] || null; } catch { return null; } };
ipcMain.handle("setup:status", async () => {
  const nodeV = `v${process.versions.node} (intégré)`, nodeOk = true; // plus de Node.js à installer
  const claudeV = await claudeVersion();
  if (!bigiui.occupe()) remetAddon(WOW_DIR);
  const addonSrc = tocVersion(path.join(ROOT, "addon", "BigiTools", "BigiTools.toc"));
  const addonDst = WOW_DIR ? tocVersion(path.join(WOW_DIR, "Interface", "AddOns", "BigiTools", "BigiTools.toc")) : null;
  let missing = null;
  try { missing = (await loadAssetsMod()).missingAssets(ASSET_DIR).filter((m) => !fs.existsSync(path.join(APP_DIR, "renderer", "assets", m.kind === "font" ? "fonts" : "ui", m.kind === "font" ? m.name : m.name + ".png"))).length; } catch { /* module absent */ }
  return {
    platform: process.platform, wowDir: WOW_DIR, wowOk: isWowDir(WOW_DIR),
    node: nodeV, nodeOk, claude: claudeV, claudeOk: !!claudeV,
    addon: { have: addonDst, want: addonSrc, ok: !!addonDst && addonDst === addonSrc, coupe: !addonDst && !!WOW_DIR && fs.existsSync(path.join(WOW_DIR, "Interface", ".BigiTools.remplace")) },
    assetsMissing: missing, gameDb: baseLa(), data: DATA, done: !!settings.setupDone,
  };
});
const baseLa = () => { try { return fs.statSync(path.join(DATA, "game.db")).size > 1e6; } catch { return false; } }; // fichier vide après une coupure : pas une base
ipcMain.handle("setup:chooseWow", async () => {
  const r = await dialog.showOpenDialog(win, { title: "Dossier de World of Warcraft (ou son sous-dossier _forever_)", properties: ["openDirectory"] });
  if (r.canceled || !r.filePaths[0]) return { ok: false };
  let d = r.filePaths[0];
  // dossier World of Warcraft, ou une autre version (_retail_…) : le _forever_ de la même installation
  if (!isWowDir(d)) d = [path.join(d, "_forever_"), path.join(path.dirname(d), "_forever_")].find(isWowDir) || d;
  if (!isWowDir(d)) return { ok: false, error: "Dossier de WoW Forever non reconnu. Choisir …\\World of Warcraft\\_forever_ (les autres versions du jeu, _retail_ ou _classic_, ne conviennent pas)." };
  if (bigiui.occupe()) return { ok: false, error: "Remplacement des addons en cours : changer de dossier une fois terminé." }; // app.exit ne passe pas par before-quit
  const avant = settings.wowDir;
  settings.wowDir = d.replace(/\\/g, "/");
  try { writeJSON(SETTINGS_FILE, settings); } catch (e) { settings.wowDir = avant; return { ok: false, error: `Choix non enregistré. ${disque(e)}` }; }
  const repart = () => { if (bigiui.occupe()) return setTimeout(repart, 500); app.relaunch(); app.exit(0); };
  setTimeout(repart, 300); // tout repart avec le bon dossier
  return { ok: true, wowDir: settings.wowDir };
});
// Remplacement de l'addon coupé entre ses deux renommages : l'ancien est remis au lancement. L'addon serait sinon absent, sans que rien ne le dise.
function remetAddon(dossier) {
  const ici = (...p) => path.join(dossier, "Interface", ...p);
  try { if (dossier && fs.existsSync(ici("AddOns")) && !fs.existsSync(ici("AddOns", "BigiTools")) && fs.existsSync(ici(".BigiTools.remplace"))) { fs.renameSync(ici(".BigiTools.remplace"), ici("AddOns", "BigiTools")); return true; } }
  catch (e) { console.error("[addon] remise en place", e); }
  return false;
}
ipcMain.handle("setup:installAddon", async () => {
  if (!isWowDir(WOW_DIR)) return { ok: false, error: "Dossier du jeu inconnu." };
  const dst = path.join(WOW_DIR, "Interface", "AddOns", "BigiTools");
  // Préparé à côté, puis échangé : une coupure ou un fichier bloqué ne laisse jamais un addon à moitié copié.
  const base = path.join(WOW_DIR, "Interface"), neuf = path.join(base, ".BigiTools.installation"), ancien = path.join(base, ".BigiTools.remplace");
  if (bigiui.occupe()) return { ok: false, error: "Remplacement des addons en cours : réessayer une fois terminé." };
  try {
    if (!fs.existsSync(dst) && fs.existsSync(ancien)) fs.renameSync(ancien, dst); // échange coupé la fois d'avant
    const keep = new Set(["Needs.lua", "Reminder.lua", "ItemTips.lua", "Plan.lua"].filter((f) => fs.existsSync(path.join(dst, f)))); // écrits par l'app : on garde ceux du jeu
    for (const d of [neuf, ancien]) fs.rmSync(d, { recursive: true, force: true });
    fs.cpSync(path.join(ROOT, "addon", "BigiTools"), neuf, { recursive: true });
    for (const f of keep) fs.copyFileSync(path.join(dst, f), path.join(neuf, f));
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (fs.existsSync(dst)) fs.renameSync(dst, ancien);
    try { fs.renameSync(neuf, dst); } catch (e) { if (fs.existsSync(ancien)) fs.renameSync(ancien, dst); throw e; }
    try { fs.rmSync(ancien, { recursive: true, force: true }); } catch { /* retiré la prochaine fois */ }
  } catch (e) {
    try { fs.rmSync(neuf, { recursive: true, force: true }); } catch { /* retiré la prochaine fois */ }
    return { ok: false, error: `Installation de l'addon impossible (${e.code || e.message}). Fermer le jeu, puis réessayer.` };
  }
  return { ok: true, version: tocVersion(path.join(dst, "BigiTools.toc")) };
});
ipcMain.handle("setup:assets", async () => {
  if (!terrain?.gameFiles) return { ok: false, error: "Lecture des fichiers du jeu indisponible (dossier du jeu ou module wow.export manquant)." };
  try { const r = await (await loadAssetsMod()).extractAssets(ASSET_DIR, terrain.gameFiles); return { ok: !r.failed.length, ...r }; }
  catch (e) { return { ok: false, error: String(e.message || e) }; }
});
ipcMain.handle("setup:buildDb", async () => {
  try { await call("rebuildGame", {}); return { ok: true }; } catch (e) { return { ok: false, error: String(e.message || e) }; }
});
// ---------------------------------------------------------------- signaler un bug
// Le rapport part vers un petit relais (relais\worker.js) qui le range dans un dépôt GitHub privé : aucun compte pour le joueur.
// Il est d'abord écrit dans <userData>\bugs\attente : sans connexion, il repart tout seul (au lancement, puis toutes les 30 min).
const BUG_RELAY = process.env.BIGITOOLS_RELAY || (process.env.BIGITOOLS_USERDATA ? null : "https://rapports.bigitools.workers.dev/rapport"); // tests : jamais le vrai relais
const BUG_QUEUE = path.join(USER, "bugs", "attente");
let bugFlushing = Promise.resolve();
// dernier filtre avant l'envoi ou la copie d'un rapport : dossier et nom du compte Windows, même écrits autrement que prévu
function bugScrub(text) {
  let s = String(text ?? "");
  const home = os.homedir();
  for (const h of new Set([home.replace(/\\/g, "\\\\"), home, home.replace(/\\/g, "/")])) if (h.length > 3) s = s.replaceAll(h, "%USERPROFILE%");
  let user = "";
  try { user = os.userInfo().username; } catch { /* compte sans nom */ }
  if (user.length >= 3) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu"), "<compte>");
  return s;
}
async function bugFlushNow() {
  let files = [];
  try { files = fs.readdirSync(BUG_QUEUE).filter((f) => f.endsWith(".json")); } catch { return; } // rien en attente
  let last = null;
  for (const f of files) {
    const file = path.join(BUG_QUEUE, f), r = readJSON(file, null);
    if (!r) { fs.renameSync(file, file + ".illisible"); continue; }
    if (!BUG_RELAY) throw new Error("relais non configuré");
    if (!r.retry) writeJSON(file, { ...r, retry: true }); // si la réponse se perd, le relais vérifiera qu'il n'a pas déjà le rapport
    const res = await net.fetch(BUG_RELAY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(r), signal: AbortSignal.timeout(25000) });
    if (res.ok) { fs.rmSync(file, { force: true }); continue; }
    const msg = `relais : ${res.status} ${(await res.text()).slice(0, 200)}`;
    if (res.status === 400 || res.status === 413) { console.error("[rapport de bug] refusé,", msg); fs.renameSync(file, file + ".refuse"); continue; } // ne passera jamais : gardé, plus renvoyé
    last = new Error(msg);
    if (res.status < 500) throw last; // trop d'envois : on s'arrête là
  }
  if (last) throw last; // refus propre à un rapport : les autres sont partis
}
const bugFlush = () => (bugFlushing = bugFlushing.catch(() => {}).then(bugFlushNow)); // un seul envoi à la fois
ipcMain.handle("bug:send", async (_, { title, body, withShot } = {}) => {
  const id = require("node:crypto").randomUUID(), file = path.join(BUG_QUEUE, `${id}.json`);
  try {
    let shot = null;
    if (withShot && bugShot) { const { width } = bugShot.img.getSize(); shot = (width > 1600 ? bugShot.img.resize({ width: 1600 }) : bugShot.img).toJPEG(75).toString("base64"); }
    fs.mkdirSync(BUG_QUEUE, { recursive: true });
    writeJSON(file, { id, title: bugScrub(title).slice(0, 200), body: bugScrub(body).slice(0, 60000), shot });
  } catch (e) { return { ok: false, error: String(e.message || e) }; }
  try { await bugFlush(); } catch (e) { console.error("[rapport de bug] en attente :", e.message || e); }
  if (fs.existsSync(file + ".refuse")) return { ok: false, error: "Rapport refusé par le serveur." };
  return { ok: true, queued: fs.existsSync(file) };
});
let bugShot = null;
ipcMain.handle("bug:capture", async () => { // l'interface a masqué les pseudos juste avant (renderer\masque.js)
  bugShot = null; // jamais la capture d'un rapport précédent
  try {
    // capturePage peut rendre une image d'avant le masque (page lourde) : on n'accepte que celle où son repère magenta est visible
    const masked = (im) => { const { width, height } = im.getSize(); if (width < 50 || height < 8) return false; const b = im.crop({ x: 43, y: 3, width: 1, height: 1 }).toBitmap(); return b[0] > 180 && b[1] < 110 && b[2] > 180; };
    let img = null;
    for (let i = 0; i < 25 && !img; i++) { const im = await win.webContents.capturePage(); if (masked(im)) img = im; else await new Promise((r) => setTimeout(r, 80)); }
    if (!img) return { ok: false, error: "Masquage des pseudos non terminé." };
    const dir = path.join(USER, "bugs"); fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `bug-${new Date().toISOString().replace(/[:.]/g, "-")}.png`);
    fs.writeFileSync(file, img.toPNG());
    const shots = fs.readdirSync(dir).filter((f) => /^bug-.*\.png$/.test(f)).sort(); // les 10 dernières captures
    for (const old of shots.slice(0, -10)) fs.rmSync(path.join(dir, old), { force: true });
    bugShot = { img, file };
    return { ok: true, masked: true, thumb: `data:image/jpeg;base64,${img.resize({ width: 1000 }).toJPEG(70).toString("base64")}` };
  } catch (e) { return { ok: false, error: String(e.message || e) }; }
});
ipcMain.handle("bug:info", () => ({ version: currentVersion(), installed: INSTALLED, platform: process.platform, os: require("node:os").release(), arch: process.arch, electron: process.versions.electron }));
ipcMain.handle("bug:apercu", (_, text) => bugScrub(text || "")); // texte exact que « copier » mettra dans le presse-papiers
ipcMain.handle("bug:copy", (_, text) => { clipboard.writeText(bugScrub(text || "")); return true; });
ipcMain.handle("bug:showShot", () => { if (bugShot) shell.showItemInFolder(bugShot.file); return !!bugShot; });
// ---------------------------------------------------------------- BigiTools + BigiUI en un geste (écran renderer\bigiui.js)
const bigiui = require("./bigiui-ipc.js")({ app, ipcMain, shell, root: ROOT, wowDir: WOW_DIR, candidats: process.env.BIGITOOLS_USERDATA ? [] : WOW_CANDIDATES, send: (...a) => send(...a), pause: pauseService }); // tests : seulement le dossier donné
ipcMain.handle("setup:done", () => { settings.setupDone = true; return enregistre(SETTINGS_FILE, settings); });
ipcMain.handle("setup:open", (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return true; });
