// Pure helpers of the playground: no DOM, no network. Tested with `node --test`.

/** Query parameters of GET /consultation/v2/projets, in the order the request is displayed. */
export const QUERY_PARAMS = [
  "porteurSiren",
  "collectiviteResponsableSiren",
  "departement",
  "region",
  "provenance",
  "financeur",
  "annee",
  "typeActeur",
  "natureObjet",
  "limit",
];

/** Values of schema v1 (public specification) offered in the form. */
export const TYPES_ACTEUR = [
  "Commune",
  "EPCI",
  "Syndicat",
  "Département",
  "Région",
  "Autre collectivité",
  "Établissement public local",
  "Autre acteur public",
  "SEM ou SPL",
  "Association",
  "Entreprise",
  "Personne physique",
  "Autre",
];
export const NATURES_OBJET = [
  "Projet",
  "Diagnostic",
  "Intention",
  "Moyens humains",
  "Fonctionnement",
  "Médiation",
  "Dispositif",
  "Tâche",
  "Indicateur",
  "Agrégat",
  "Indéterminé",
];
export const OUVERTURES = {
  ouvert: "ouvert",
  public_sans_licence: "public sans licence",
  interne: "interne",
};

// ---------- API key ----------

/** The environment whose key prefix the key carries, or null. */
export function environmentForKey(key, environments) {
  const k = String(key ?? "").trim();
  return environments.find((e) => e.keyPrefix && k.startsWith(e.keyPrefix)) ?? null;
}

/** The key as it may be displayed: its prefix and its last 4 characters. */
export function maskKey(key) {
  const k = String(key ?? "").trim();
  const prefix = k.match(/^ck_[a-z]+_/)?.[0] ?? "";
  const tail = k.length - prefix.length >= 12 ? k.slice(-4) : "";
  return `${prefix}••••${tail}`;
}

// ---------- Query ----------

/** "?a=1&b=2" from the parameters, in QUERY_PARAMS order, then the cursor; "" when empty. */
export function buildQuery(params, extra = {}) {
  const all = { ...params, ...extra };
  const parts = [];
  for (const k of [...QUERY_PARAMS, "cursor"]) {
    const v = all[k] == null ? "" : String(all[k]).trim();
    if (v !== "") parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  }
  return parts.length ? `?${parts.join("&")}` : "";
}

/** Errors the API would return for these parameters, checked before the call. */
export function validateParams(p) {
  const errors = [];
  if (p.departement && p.region) {
    errors.push("Choisir un département ou une région, pas les deux : l'API refuse la combinaison.");
  }
  for (const k of ["porteurSiren", "collectiviteResponsableSiren"]) {
    if (p[k] && !/^\d{9}$/.test(p[k])) errors.push(`${k} : 9 chiffres attendus.`);
  }
  if (p.annee && !/^\d{4}$/.test(p.annee)) errors.push("annee : 4 chiffres attendus.");
  return errors;
}

/** curl command for the request; the key is never written, `$CLE_API` stands for it. */
export function curlCommand(base, params) {
  return `curl -s "${base}/consultation/v2/projets${buildQuery(params)}" \\\n  -H "Authorization: Bearer $CLE_API"`;
}

/** Message shown for an API error status. */
export function apiErrorMessage(status, apiMessage) {
  switch (status) {
    case 0:
      return "L'API ne répond pas : réseau coupé, ou adresse bloquée par le navigateur.";
    case 401:
      return "Clé refusée (401) : clé inconnue, révoquée, ou d'un autre environnement.";
    case 403:
      return "Cette clé n'a pas accès à la consultation (403).";
    case 404:
      return "Projet introuvable, ou pas ouvert à cette clé (404).";
    case 429:
      return "Limite atteinte : 50 requêtes par minute et par adresse IP. Réessayer dans une minute.";
    case 503:
      return "La consultation v2 n'est pas disponible dans cet environnement (503).";
    default:
      return apiMessage ? `Erreur ${status} : ${apiMessage}` : `Erreur ${status}.`;
  }
}

// ---------- Formatting ----------

const nf = new Intl.NumberFormat("fr-FR");
const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export const formatInt = (n) => nf.format(n);
export const formatEur = (v) => (v == null ? "—" : eur.format(v));

export function formatEurShort(v) {
  if (v == null) return "—";
  const short = (x, digits) => x.toLocaleString("fr-FR", { maximumFractionDigits: digits });
  if (Math.abs(v) >= 1e9) return `${short(v / 1e9, 1)} Md€`;
  if (Math.abs(v) >= 1e6) return `${short(v / 1e6, 1)} M€`;
  if (Math.abs(v) >= 1e3) return `${short(v / 1e3, 0)} k€`;
  return eur.format(v);
}

/** "COMMUNE DE SAINT-JEAN" → "Commune de Saint-Jean". A name with lower case letters is left as is. */
export function titleCase(s) {
  if (!s || s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .replace(/(^|[\s'’(-])(\p{Ll})/gu, (_, sep, letter) => sep + letter.toUpperCase())
    .replace(/(?<=\s)(De|Du|Des|Et)(?=\s)/g, (w) => w.toLowerCase());
}

// ---------- Projects ----------

/** Code of the first provenance of a project. */
export const provenanceOf = (p) => p?.provenances?.[0]?.provenance ?? "inconnue";

const yearOk = (y) => (Number.isInteger(y) && y >= 1990 && y <= 2035 ? y : null);

/** Year of an aid: the decision year, else the programming year. */
export function aidYear(f) {
  if (f?.dateDecision) return yearOk(Number(String(f.dateDecision).slice(0, 4)));
  return yearOk(f?.anneeProgrammation ?? null);
}

/** Latest aid year of a project, else the year it was to start. */
export function projectYear(p) {
  const years = (p?.financements ?? []).map(aidYear).filter(Boolean);
  if (years.length) return Math.max(...years);
  return p?.dateDebutPrevue ? yearOk(Number(String(p.dateDebutPrevue).slice(0, 4))) : null;
}

/** Sum of the amounts granted to a project, refused aids excluded. */
export function grantedAmount(p) {
  let sum = 0;
  for (const f of p?.financements ?? []) {
    if (f.statut !== "Refusé" && typeof f.montantAttribue === "number") sum += f.montantAttribue;
  }
  return sum;
}

/** INSEE codes of the implantation communes (`COM-<code>`). */
export const communesOf = (p) =>
  (p?.implantation ?? []).filter((c) => c.startsWith("COM-")).map((c) => c.slice(4));

/** Department code of a commune INSEE code (3 characters overseas). */
export const departementOfCommune = (code) => (code.startsWith("97") ? code.slice(0, 3) : code.slice(0, 2));

/** Readable implantation, with commune names when known. */
export function placeLabel(p, communeName = () => null) {
  const imp = p?.implantation ?? [];
  if (!imp.length) return "Lieu non renseigné";
  const names = imp.slice(0, 3).map((c) => {
    if (c.startsWith("COM-")) return communeName(c.slice(4)) ?? c.slice(4);
    if (c.startsWith("DEP-")) return `Département ${c.slice(4)}`;
    if (c.startsWith("REG-")) return `Région ${c.slice(4)}`;
    return c;
  });
  return names.join(", ") + (imp.length > 3 ? ` et ${imp.length - 3} autres` : "");
}

/** Thematic labels of a project above a confidence threshold, most confident first. */
export function themesOf(p, minConfidence = 0.8) {
  const seen = new Set();
  return (p?.labels ?? [])
    .filter((l) => l.code && l.nomenclature?.startsWith("Thématique") && (l.confiance ?? 1) >= minConfidence)
    .sort((a, b) => (b.confiance ?? 0) - (a.confiance ?? 0))
    .filter((l) => (seen.has(l.code) ? false : seen.add(l.code)));
}

// ---------- Aggregates ----------

/** Rows {key, value} summed by key, largest first. */
export function sumBy(items, keyOf, valueOf = () => 1) {
  const m = new Map();
  for (const x of items) {
    const keys = [keyOf(x)].flat();
    for (const k of keys) m.set(k, (m.get(k) ?? 0) + valueOf(x));
  }
  return [...m].map(([key, value]) => ({ key, value })).sort((a, b) => b.value - a.value);
}

/** Aids by year: count, or amount granted (refused excluded). The last `keep` years. */
export function aidsByYear(projects, metric = "count", keep = 12) {
  const m = new Map();
  for (const p of projects) {
    for (const f of p.financements ?? []) {
      const y = aidYear(f);
      if (!y) continue;
      const v = metric === "count" ? 1 : f.statut !== "Refusé" ? (f.montantAttribue ?? 0) : 0;
      m.set(y, (m.get(y) ?? 0) + v);
    }
  }
  return [...m]
    .sort((a, b) => a[0] - b[0])
    .slice(-keep)
    .map(([year, value]) => ({ year, value }));
}

/** Count of projects by `ouverture`, and the share readable by any key (ouvert + public sans licence). */
export function opennessStats(projects) {
  const stats = { ouvert: 0, public_sans_licence: 0, interne: 0, autre: 0, total: projects.length };
  for (const p of projects) {
    if (p.ouverture in OUVERTURES) stats[p.ouverture] += 1;
    else stats.autre += 1;
  }
  stats.publicShare = stats.total ? (stats.ouvert + stats.public_sans_licence) / stats.total : null;
  return stats;
}

/**
 * Projects by implantation commune: count, amount (split evenly between the communes of a
 * project) and count by category (`categoryOf`, the provenance by default).
 */
export function byCommune(projects, categoryOf = provenanceOf) {
  const communes = new Map();
  let withoutCommune = 0;
  for (const p of projects) {
    const codes = communesOf(p);
    if (!codes.length) {
      withoutCommune += 1;
      continue;
    }
    const amount = grantedAmount(p) / codes.length;
    const cat = categoryOf(p);
    for (const code of codes) {
      const c = communes.get(code) ?? { code, count: 0, amount: 0, categories: new Map() };
      c.count += 1;
      c.amount += amount;
      c.categories.set(cat, (c.categories.get(cat) ?? 0) + 1);
      communes.set(code, c);
    }
  }
  return { communes, withoutCommune };
}

/** Category with the most projects in a commune aggregate (ties: first seen). */
export function dominantCategory(categories) {
  let best = null;
  let max = -1;
  for (const [k, n] of categories) {
    if (n > max) {
      best = k;
      max = n;
    }
  }
  return best;
}

/**
 * Stable colour slots for categories: a category keeps its slot for as long as the registry
 * lives (colour follows the entity, never its rank). Slots run out: later categories get -1 ("autres").
 */
export class ColorRegistry {
  constructor(slots) {
    this.slots = slots;
    this.assigned = new Map();
  }
  slotOf(key) {
    if (this.assigned.has(key)) return this.assigned.get(key);
    const slot = this.assigned.size < this.slots ? this.assigned.size : -1;
    if (slot >= 0) this.assigned.set(key, slot);
    return slot;
  }
  /** Assign free slots to these keys, in the given order (most frequent first). */
  assignAll(keys) {
    for (const k of keys) this.slotOf(k);
  }
  reset() {
    this.assigned.clear();
  }
}

// ---------- JSON display ----------

export const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** JSON text → HTML with syntax colouring. Every character of the input is escaped first. */
export function highlightJson(json) {
  return escapeHtml(json).replace(
    /(&quot;(?:\\.|[^&\\]|&(?!quot;))*&quot;)(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,
    (m, str, colon, bool) => {
      if (str) return colon ? `<span class="j-k">${str}</span>${colon}` : `<span class="j-s">${str}</span>`;
      if (bool) return `<span class="j-b">${m}</span>`;
      if (m === "null") return `<span class="j-null">null</span>`;
      return `<span class="j-n">${m}</span>`;
    },
  );
}
