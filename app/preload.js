const { contextBridge, ipcRenderer } = require("electron");

const on = (ch) => (fn) => {
  const h = (_, d) => fn(d);
  ipcRenderer.on(ch, h);
  return () => ipcRenderer.removeListener(ch, h);
};

contextBridge.exposeInMainWorld("bigitools", {
  call: (method, params) => ipcRenderer.invoke("svc:call", method, params),
  onService: on("svc:event"),
  chat: {
    send: (p) => ipcRenderer.invoke("chat:send", p),
    prewarm: (p) => ipcRenderer.invoke("chat:prewarm", p),
    stop: () => ipcRenderer.invoke("chat:stop"),
    onSession: on("chat:session"), onDelta: on("chat:delta"), onTool: on("chat:tool"), onTurn: on("chat:turn"), onRoute: on("chat:route"),
    onDone: on("chat:done"), onExit: on("chat:exit"), onPerdue: on("chat:perdue"),
  },
  conv: { load: () => ipcRenderer.invoke("conv:load"), save: (d) => ipcRenderer.invoke("conv:save", d) },
  settings: { get: () => ipcRenderer.invoke("settings:get"), set: (s) => ipcRenderer.invoke("settings:set", s) },
  openExternal: (url) => ipcRenderer.invoke("open:external", url),
  win: (a) => ipcRenderer.invoke("win:action", a), onWinState: on("win:state"),
  onScreen: on("screen:new"),
  onScreenFormat: on("screen:format"),
  onScreenPlein: on("screen:plein"),
  saveImage: (bytes) => ipcRenderer.invoke("img:save", bytes),
  char3d: { info: () => ipcRenderer.invoke("char3d:info") },
  live: { source: () => ipcRenderer.invoke("live:source"), autorise: () => ipcRenderer.invoke("live:autorise"), state: (s) => ipcRenderer.invoke("live:state", s) },
  clipGame: (text) => ipcRenderer.invoke("clip:game", text),
  appUpdate: { get: () => ipcRenderer.invoke("app:update:get"), install: () => ipcRenderer.invoke("app:update:install"), on: on("app:update"),
    check: () => ipcRenderer.invoke("app:update:check"), version: () => ipcRenderer.invoke("app:version") },
  bug: { capture: () => ipcRenderer.invoke("bug:capture"), info: () => ipcRenderer.invoke("bug:info"), send: (r) => ipcRenderer.invoke("bug:send", r),
    copy: (t) => ipcRenderer.invoke("bug:copy", t), apercu: (t) => ipcRenderer.invoke("bug:apercu", t), showShot: () => ipcRenderer.invoke("bug:showShot") },
  onAssets: on("assets:updated"), onDisque: on("app:disque"),
  setup: { status: () => ipcRenderer.invoke("setup:status"), chooseWow: () => ipcRenderer.invoke("setup:chooseWow"), installAddon: () => ipcRenderer.invoke("setup:installAddon"),
    assets: () => ipcRenderer.invoke("setup:assets"), buildDb: () => ipcRenderer.invoke("setup:buildDb"), done: () => ipcRenderer.invoke("setup:done"), open: (u) => ipcRenderer.invoke("setup:open", u) },
  bigiui: { clients: () => ipcRenderer.invoke("bigiui:clients"), etat: () => ipcRenderer.invoke("bigiui:etat"), plan: (dir) => ipcRenderer.invoke("bigiui:plan", { dir }), ouvert: (dir) => ipcRenderer.invoke("bigiui:ouvert", { dir }),
    installe: (dir) => ipcRenderer.invoke("bigiui:installe", { dir }), anciens: (dir) => ipcRenderer.invoke("bigiui:anciens", { dir }), reprend: (dir, cles) => ipcRenderer.invoke("bigiui:reprend", { dir, cles }), revient: (dir, reglages) => ipcRenderer.invoke("bigiui:revient", { dir, reglages }), maj: (dir) => ipcRenderer.invoke("bigiui:maj", { dir }),
    montre: (dir, dossier) => ipcRenderer.invoke("bigiui:montre", { dir, dossier }), onAvance: on("bigiui:avance"), onInfo: on("bigiui:info") },
  terrain: { status: () => ipcRenderer.invoke("terrain:status"), focus: (f) => ipcRenderer.invoke("terrain:focus", f), onTiles: on("terrain:tiles"), onStatus: on("terrain:status") },
});
