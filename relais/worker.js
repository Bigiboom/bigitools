// Relais des rapports de bug de BigiTools : reçoit un rapport de l'app et crée une issue dans un dépôt GitHub privé.
// Le joueur n'a besoin d'aucun compte. La clé GitHub (secret GITHUB_TOKEN, limitée à ce seul dépôt) reste ici, jamais dans l'app.
// L'adresse IP sert au frein anti-spam et n'est ni gardée ni transmise.
const REPO = "Bigiboom/bigitools-bugs";
const MAX = 2_000_000; // octets, capture comprise
const rep = (status, o) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
const sansMention = (s) => s.replace(/@/g, "@\u200b"); // un rapport ne doit notifier personne sur GitHub

export function verifier(r) {
  if (!r || typeof r !== "object") return "rapport illisible";
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(r.id || "")) return "identifiant invalide";
  if (typeof r.title !== "string" || !r.title.trim() || r.title.length > 200) return "titre invalide";
  if (typeof r.body !== "string" || !r.body.trim() || r.body.length > 60000) return "texte invalide";
  if (r.shot != null && (typeof r.shot !== "string" || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(r.shot))) return "capture invalide"; // JPEG en base64
  return null;
}

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== "/rapport") return rep(404, { error: "inconnu" });
    if (req.method !== "POST") return rep(405, { error: "POST seulement" });
    if (Number(req.headers.get("content-length") || 0) > MAX) return rep(413, { error: "rapport trop gros" });
    const ip = req.headers.get("cf-connecting-ip") || "?";
    if (!(await env.PAR_JOUEUR.limit({ key: ip })).success || !(await env.TOTAL.limit({ key: "tous" })).success) return rep(429, { error: "trop de rapports, réessaie plus tard" });
    const brut = await req.text();
    if (brut.length > MAX) return rep(413, { error: "rapport trop gros" });
    let r; try { r = JSON.parse(brut); } catch { return rep(400, { error: "rapport illisible" }); }
    const err = verifier(r);
    if (err) return rep(400, { error: err });
    const gh = (chemin, method = "GET", body) => fetch(`https://api.github.com/repos/${REPO}/${chemin}`, { method, body: body && JSON.stringify(body),
      headers: { authorization: `Bearer ${String(env.GITHUB_TOKEN || "").trim()}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "bigitools-relais" } });
    const marque = `rapport ${r.id}`;
    if (r.retry) { // renvoi après une coupure : le premier envoi a peut-être abouti
      const l = await gh("issues?state=all&per_page=50");
      if (l.ok && (await l.json()).some((i) => (i.body || "").includes(marque))) return rep(200, { ok: true, deja: true });
    }
    let capture = "";
    if (r.shot) {
      const f = `captures/${r.id}.jpg`;
      const c = await gh(`contents/${f}`, "PUT", { message: `Capture ${r.id}`, content: r.shot });
      capture = c.ok || c.status === 422 ? `\n\n### Capture\n\n![capture](https://github.com/${REPO}/blob/main/${f}?raw=true)` : `\n\n(capture non enregistrée : GitHub ${c.status})`;
    }
    const i = await gh("issues", "POST", { title: sansMention(r.title), body: `${sansMention(r.body)}${capture}\n\n<sub>${marque}</sub>` });
    if (!i.ok) { console.error("GitHub", i.status, (await i.text()).slice(0, 300)); return rep(502, { error: `GitHub ${i.status}` }); }
    return rep(201, { ok: true, n: (await i.json()).number });
  },
};
