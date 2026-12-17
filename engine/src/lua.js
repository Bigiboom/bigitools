// Lecteur de données Lua (tables littérales) -> objets JS.
// Couvre les SavedVariables de WoW et les fichiers de données de Questie.
// Ne fait que lire des données : aucune exécution de code Lua.

const WS = new Set([32, 9, 10, 13, 11, 12]);

export class LuaReader {
  // bytes = true : le texte a été lu en latin1 (1 caractère = 1 octet) ; les \ddd
  // deviennent des octets bruts (utile pour les blobs binaires d'Auctionator)
  constructor(src, { bytes = false, env = null } = {}) {
    this.s = src;
    this.i = 0;
    this.bytes = bytes;
    this.env = env; // variables locales déjà lues (« NOM » ou « NOM[n] » dans une table), sinon null
  }

  error(msg) {
    const ctx = this.s.slice(Math.max(0, this.i - 40), this.i + 40).replace(/\n/g, "\\n");
    throw new Error(`${msg} @${this.i} …${ctx}…`);
  }

  // Espaces et commentaires (--, --[[ ]], --[==[ ]==])
  skip() {
    const s = this.s;
    for (;;) {
      while (this.i < s.length && WS.has(s.charCodeAt(this.i))) this.i++;
      if (s.startsWith("--", this.i)) {
        this.i += 2;
        const lvl = this.longBracketLevel();
        if (lvl >= 0) {
          this.readLongString(lvl);
        } else {
          const nl = s.indexOf("\n", this.i);
          this.i = nl < 0 ? s.length : nl + 1;
        }
        continue;
      }
      return;
    }
  }

  // Si on est sur [[ ou [==[ : renvoie le niveau, sinon -1 (sans avancer)
  longBracketLevel() {
    const s = this.s;
    if (s[this.i] !== "[") return -1;
    let j = this.i + 1;
    let lvl = 0;
    while (s[j] === "=") { lvl++; j++; }
    return s[j] === "[" ? lvl : -1;
  }

  readLongString(lvl) {
    const s = this.s;
    const open = 2 + lvl;
    const close = "]" + "=".repeat(lvl) + "]";
    const start = this.i + open;
    const end = s.indexOf(close, start);
    if (end < 0) this.error("chaîne longue non fermée");
    this.i = end + close.length;
    let str = s.slice(start, end);
    if (str.startsWith("\r\n")) str = str.slice(2);
    else if (str.startsWith("\n")) str = str.slice(1);
    return str;
  }

  readQuoted() {
    const s = this.s;
    const q = s[this.i++];
    let out = "";
    let chunkStart = this.i;
    for (;;) {
      const c = s[this.i];
      if (c === undefined) this.error("chaîne non fermée");
      if (c === q) { out += s.slice(chunkStart, this.i); this.i++; return out; }
      if (c === "\\") {
        out += s.slice(chunkStart, this.i);
        this.i++;
        const e = s[this.i++];
        switch (e) {
          case "n": out += "\n"; break;
          case "t": out += "\t"; break;
          case "r": out += "\r"; break;
          case "a": out += "\x07"; break;
          case "b": out += "\b"; break;
          case "f": out += "\f"; break;
          case "v": out += "\v"; break;
          case "\\": out += "\\"; break;
          case '"': out += '"'; break;
          case "'": out += "'"; break;
          case "\n": out += "\n"; break;
          case "\r": out += "\n"; if (s[this.i] === "\n") this.i++; break;
          default:
            if (e >= "0" && e <= "9") {
              // \ddd : octets décimaux (UTF-8 découpé possible) -> on rassemble les octets
              let num = e;
              while (num.length < 3 && s[this.i] >= "0" && s[this.i] <= "9") num += s[this.i++];
              const bytes = [Number(num)];
              while (s[this.i] === "\\" && /[0-9]/.test(s[this.i + 1] || "")) {
                let j = this.i + 1, n2 = "";
                while (n2.length < 3 && s[j] >= "0" && s[j] <= "9") n2 += s[j++];
                bytes.push(Number(n2));
                this.i = j;
              }
              out += this.bytes ? String.fromCharCode(...bytes) : Buffer.from(bytes).toString("utf8");
            } else {
              out += e;
            }
        }
        chunkStart = this.i;
        continue;
      }
      this.i++;
    }
  }

  readNumber() {
    const s = this.s;
    const m = /^-?(0[xX][0-9a-fA-F]+|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)/.exec(s.slice(this.i, this.i + 64));
    if (!m) this.error("nombre invalide");
    this.i += m[0].length;
    return Number(m[0]);
  }

  readName() {
    const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(this.s.slice(this.i, this.i + 256));
    if (!m) this.error("nom attendu");
    this.i += m[0].length;
    return m[0];
  }

  readValue() {
    this.skip();
    const s = this.s;
    const c = s[this.i];
    if (c === "{") return this.readTable();
    if (c === '"' || c === "'") return this.readQuoted();
    if (c === "[") {
      const lvl = this.longBracketLevel();
      if (lvl >= 0) return this.readLongString(lvl);
    }
    if (c === "-" || c === "." || (c >= "0" && c <= "9")) return this.readNumber();
    const name = this.readName();
    if (name === "nil") return null;
    if (name === "true") return true;
    if (name === "false") return false;
    // loadstring([[return {...}]]) : on lit le contenu comme une expression
    if (name === "loadstring" || name === "load") {
      this.skip();
      if (s[this.i] !== "(") this.error("( attendu");
      this.i++;
      const inner = this.readValue();
      this.skip();
      if (s[this.i] === ")") this.i++;
      const sub = new LuaReader(String(inner).replace(/^\s*return\s+/, ""));
      return sub.readValue();
    }
    if (this.env && Object.hasOwn(this.env, name)) {
      let v = this.env[name];
      for (;;) { // NOM[1][2]…
        this.skip();
        if (s[this.i] !== "[") break;
        this.i++;
        const k = this.readValue();
        this.skip();
        if (s[this.i] === "]") this.i++;
        v = Array.isArray(v) && typeof k === "number" ? v[k - 1] : v?.[k];
      }
      return v;
    }
    this.error(`valeur inattendue « ${name} »`);
  }

  // Table : renvoie un tableau JS si purement séquentielle 1..n, sinon un objet
  readTable() {
    const s = this.s;
    this.i++; // {
    const arr = [];
    const obj = {};
    let hasKeys = false;
    for (;;) {
      this.skip();
      if (s[this.i] === "}") { this.i++; break; }
      let key;
      if (s[this.i] === "[" && this.longBracketLevel() < 0) {
        this.i++;
        key = this.readValue();
        this.skip();
        if (s[this.i] !== "]") this.error("] attendu");
        this.i++;
        this.skip();
        if (s[this.i] !== "=") this.error("= attendu");
        this.i++;
        const v = this.readValue();
        if (v !== null) { obj[key] = v; hasKeys = true; }
      } else {
        const save = this.i;
        const m = /^[A-Za-z_][A-Za-z0-9_]*\s*=(?!=)/.exec(s.slice(this.i, this.i + 300));
        if (m) {
          key = this.readName();
          this.skip();
          this.i++; // =
          const v = this.readValue();
          if (v !== null) { obj[key] = v; hasKeys = true; }
        } else {
          this.i = save;
          arr.push(this.readValue());
        }
      }
      this.skip();
      if (s[this.i] === "," || s[this.i] === ";") this.i++;
    }
    if (!hasKeys) return arr;
    // Mélange : les éléments positionnels deviennent les clés 1..n
    arr.forEach((v, idx) => { if (v !== null && obj[idx + 1] === undefined) obj[idx + 1] = v; });
    return obj;
  }
}

// Fichier de SavedVariables : suite de « NOM = valeur »
export function parseSavedVariables(src, opts) {
  const r = new LuaReader(src, opts);
  const out = {};
  for (;;) {
    r.skip();
    if (r.i >= src.length) break;
    const name = r.readName();
    r.skip();
    if (src[r.i] !== "=") r.error("= attendu après " + name);
    r.i++;
    out[name] = r.readValue();
  }
  return out;
}

// Cherche « préfixe = valeur » dans un fichier Lua quelconque et lit la valeur
export function extractAssignment(src, lhs) {
  const re = new RegExp(lhs.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*=\\s*");
  const m = re.exec(src);
  if (!m) return undefined;
  const r = new LuaReader(src);
  r.i = m.index + m[0].length;
  return r.readValue();
}

// Objectifs d'une quête Questie : [créatures, objets au sol, objets, réputation].
// La base les a sous deux formes : tableau (index 0..3) ou objet à clés « 1 »..« 4 » (table Lua à trous) ; listes internes idem.
export function questObjectives(v) {
  const at = (i) => (Array.isArray(v) ? v[i] : v && typeof v === "object" ? v[i + 1] ?? v[String(i + 1)] : null);
  return [asList(at(0)), asList(at(1)), asList(at(2)), at(3) ?? null];
}

// Petit utilitaire : tableau JS ou objet indexé 1..n -> tableau
export function asList(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") {
    return Object.keys(v).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => v[k]);
  }
  return [];
}
