// Playground of the Consultation v2: the visitor brings their own API key (BYOK).
// Everything that comes from the network is written into the page as text nodes, never as HTML,
// except the JSON view whose every character is escaped by highlightJson (see tests).

import { DOC_PATH, ENTREPRISES_API, ENVIRONMENTS, GEO_API, IGN_TILES, MAX_LOADED } from "./config.js";
import {
  ColorRegistry,
  NATURES_OBJET,
  OUVERTURES,
  QUERY_PARAMS,
  TYPES_ACTEUR,
  aidYear,
  aidsByYear,
  apiErrorMessage,
  buildQuery,
  byCommune,
  communesOf,
  curlCommand,
  departementOfCommune,
  dominantCategory,
  environmentForKey,
  formatEur,
  formatEurShort,
  formatInt,
  grantedAmount,
  escapeHtml,
  highlightJson,
  maskKey,
  opennessStats,
  placeLabel,
  projectYear,
  provenanceOf,
  sumBy,
  themesOf,
  titleCase,
  validateParams,
} from "./lib.js";

// ---------- DOM helpers ----------

const $ = (selector) => document.querySelector(selector);

/** Element builder. Children are nodes or text; `style` goes through the CSSOM (allowed by the CSP). */
function el(tag, attrs, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "style") for (const [p, val] of Object.entries(v)) node.style.setProperty(p, val);
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false || kid === "") continue;
    node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return node;
}
const show = (node, visible) => node.classList.toggle("hidden", !visible);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const spinner = () => el("span", { class: "spin", "aria-hidden": "true" });

/** Storage that never throws (private windows, blocked site data). */
const storage = (area) => ({
  get(k) {
    try {
      return JSON.parse(window[area].getItem(`apc-bac-a-sable:${k}`));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      window[area].setItem(`apc-bac-a-sable:${k}`, JSON.stringify(v));
    } catch {
      /* storage unavailable: the page works without it */
    }
  },
  remove(k) {
    try {
      window[area].removeItem(`apc-bac-a-sable:${k}`);
    } catch {
      /* idem */
    }
  },
});
const local = storage("localStorage"); // public geography only
const tab = storage("sessionStorage"); // the key, only when the visitor asks

// ---------- Session (the key) ----------

const session = { key: null, env: null };

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function callApi(path, signal) {
  if (!session.key) throw new ApiError(401, apiErrorMessage(401));
  const started = performance.now();
  let response;
  try {
    response = await fetch(session.env.base + path, {
      headers: { Authorization: `Bearer ${session.key}`, Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal,
    });
  } catch {
    throw new ApiError(0, apiErrorMessage(0));
  }
  const ms = Math.round(performance.now() - started);
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(" ; ") : body?.message;
    throw new ApiError(response.status, apiErrorMessage(response.status, message));
  }
  return { body, ms };
}

function fillEnvironments() {
  const select = $("#env");
  for (const env of ENVIRONMENTS) select.append(el("option", { value: env.id }, env.label));
}

async function useKey(key, envId, remember) {
  // A known prefix decides: a production key is never sent to staging, nor the reverse.
  const env = environmentForKey(key, ENVIRONMENTS) ?? ENVIRONMENTS.find((e) => e.id === envId) ?? ENVIRONMENTS[0];
  session.key = key;
  session.env = env;
  const publication = await callApi("/consultation/v2/publication"); // validates the key
  if (remember) tab.set("session", { key, env: env.id });
  else tab.remove("session");
  $("#key").value = "";
  $("#env-badge").textContent = env.label;
  $("#key-masked").textContent = `Clé ${maskKey(key)}`;
  $("#doc-link").href = env.base + DOC_PATH;
  renderPublication(publication.body);
  show($("#key-form"), false);
  show($("#key-status"), true);
  renderReq();
}

function forgetKey() {
  session.key = null;
  session.env = null;
  tab.remove("session");
  state.stopAll?.();
  resetResults(); // new generation: responses still in flight are dropped
  // Nothing read with the key survives it: lists of codes, holder names, the open project, the publication counts.
  seenProvenances.clear();
  seenFunders.clear();
  refreshDatalists();
  nameQueue.length = 0;
  names.clear();
  drawerSeq += 1;
  if ($("#drawer").open) $("#drawer").close();
  $("#drawer-title").textContent = "";
  $("#drawer-meta").replaceChildren();
  $("#drawer-body").replaceChildren();
  $("#pub").replaceChildren();
  renderAll();
  $("#env").disabled = false;
  show($("#key-status"), false);
  show($("#key-form"), true);
  show($("#results"), false);
  show($("#intro"), true);
  hideError();
  renderReq();
  $("#key").focus();
}

function renderPublication(pub) {
  const box = $("#pub");
  box.replaceChildren();
  if (!pub) return;
  const date = pub.publieLe ? new Date(pub.publieLe) : null;
  if (date && !Number.isNaN(date.getTime())) {
    const time = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    box.append(el("span", null, "Données publiées le ", el("b", null, `${date.toLocaleDateString("fr-FR")} à ${time}`)));
  }
  if (pub.schemaCommun) box.append(el("span", null, "schéma commun ", el("b", null, `v${pub.schemaCommun}`)));
  const counts = pub.comptes;
  if (counts?.projets_operationnels != null) {
    box.append(
      el(
        "span",
        null,
        el("b", null, formatInt(counts.projets_operationnels)),
        " projets · ",
        el("b", null, formatInt(counts.financements ?? 0)),
        " financements",
      ),
    );
  }
  if (pub.empreinte) box.append(el("span", { class: "muted mono", title: "Empreinte de la publication" }, `#${String(pub.empreinte).slice(0, 8)}`));
}

// ---------- Results state ----------

const state = {
  params: {},
  projects: [],
  nextCursor: null,
  last: null,
  publication: null,
  loading: false,
  stopAll: null,
  view: "carte",
  communeFilter: null,
  metric: "count",
  shown: 120,
};
const seenProvenances = new Set();
const seenFunders = new Set();
const colors = new ColorRegistry(7);
// Generation of the results: bumped by every new query and by « Oublier la clé ». A response of an older generation is
// dropped, so a page still in flight never mixes into another query or into another key's view.
let generation = 0;
let inFlight = null; // AbortController of the current generation

function resetResults() {
  generation += 1;
  inFlight?.abort();
  inFlight = new AbortController();
  Object.assign(state, {
    params: {},
    projects: [],
    nextCursor: null,
    last: null,
    publication: null,
    loading: false,
    communeFilter: null,
    shown: 120,
  });
  colors.reset();
  layer?.clearLayers();
  // A « Tout charger » of the previous generation ends on its own (its loop checks the generation); its controls are reset here.
  state.stopAll = null;
  $("#all").textContent = "Tout charger";
  syncButtons();
}

// ---------- Geography (geo.api.gouv.fr, public, without the key) ----------

const communes = new Map(); // INSEE code → { nom, lat, lon }
const departementsLoaded = new Map(); // code → Promise

function loadDepartement(code) {
  if (departementsLoaded.has(code)) return departementsLoaded.get(code);
  const cached = local.get(`communes-${code}`);
  if (Array.isArray(cached)) {
    for (const [insee, nom, lat, lon] of cached) communes.set(insee, { nom, lat, lon });
    departementsLoaded.set(code, Promise.resolve());
    return departementsLoaded.get(code);
  }
  const promise = fetch(`${GEO_API}/departements/${encodeURIComponent(code)}/communes?fields=nom,code,centre&format=json`, { referrerPolicy: "no-referrer" })
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => {
      const compact = [];
      for (const c of list) {
        if (!c.centre?.coordinates) continue;
        const [lon, lat] = c.centre.coordinates;
        communes.set(c.code, { nom: c.nom, lat, lon });
        compact.push([c.code, c.nom, lat, lon]);
      }
      local.set(`communes-${code}`, compact);
    })
    .catch(() => {});
  departementsLoaded.set(code, promise);
  return promise;
}

async function prepareGeography(projects) {
  const codes = new Set();
  for (const p of projects) for (const c of communesOf(p)) codes.add(departementOfCommune(c));
  await Promise.all([...codes].map(loadDepartement));
}

const communeName = (code) => communes.get(code)?.nom ?? null;

async function fillTerritories() {
  const fill = async (path, select) => {
    let list = local.get(path);
    if (!Array.isArray(list)) {
      try {
        const r = await fetch(`${GEO_API}/${path}?fields=nom,code`, { referrerPolicy: "no-referrer" });
        list = r.ok ? (await r.json()).map((x) => [x.code, x.nom]) : [];
        if (list.length) local.set(path, list);
      } catch {
        list = [];
      }
    }
    for (const [code, nom] of list) select.append(el("option", { value: code }, `${code} · ${nom}`));
  };
  await Promise.all([fill("departements", $("#f-departement")), fill("regions", $("#f-region"))]);
}

// ---------- Holder names (API Recherche d'entreprises, public, without the key) ----------

const names = new Map(); // SIREN → name, or null while unknown
const nameQueue = [];
let namesRunning = false;

function wantName(siren) {
  if (!siren || !/^\d{9}$/.test(siren) || names.has(siren)) return;
  names.set(siren, null);
  nameQueue.push(siren);
  if (!namesRunning) runNames();
}

async function runNames() {
  namesRunning = true;
  while (nameQueue.length) {
    const siren = nameQueue.shift();
    try {
      const r = await fetch(`${ENTREPRISES_API}/search?q=${siren}&per_page=1`, { referrerPolicy: "no-referrer" });
      if (r.status === 429) {
        nameQueue.unshift(siren);
        await sleep(1500);
        continue;
      }
      const data = r.ok ? await r.json() : null;
      const hit = (data?.results ?? []).find((x) => x.siren === siren);
      if (hit?.nom_complet) {
        const name = titleCase(hit.nom_complet);
        names.set(siren, name);
        for (const node of document.querySelectorAll(`[data-siren="${siren}"]`)) node.textContent = name;
      }
    } catch {
      /* name stays unknown: the SIREN is displayed */
    }
    await sleep(180);
  }
  namesRunning = false;
}

function holderLabel(p) {
  if (!p.porteurSiren) return p.porteurTypeActeur === "Personne physique" ? "Personne physique (anonymisée)" : "Porteur non renseigné";
  return names.get(p.porteurSiren) ?? `SIREN ${p.porteurSiren}`;
}
const holderNode = (p) => el("span", { "data-siren": p.porteurSiren ?? "" }, holderLabel(p));

// ---------- Form ----------

function fillForm() {
  for (const t of TYPES_ACTEUR) $("#f-typeActeur").append(el("option", { value: t }, t));
  for (const n of NATURES_OBJET) $("#f-natureObjet").append(el("option", { value: n }, n));
}

function readForm() {
  const params = {};
  for (const k of QUERY_PARAMS) {
    const v = $(`#f-${k}`).value.trim();
    if (v) params[k] = v;
  }
  return params;
}

function clearForm() {
  for (const k of QUERY_PARAMS) $(`#f-${k}`).value = k === "limit" ? "200" : "";
  $("#f-search").value = "";
  renderReq();
}

function refreshDatalists() {
  const fill = (list, values) => {
    list.replaceChildren(...[...values].sort((a, b) => a.localeCompare(b, "fr")).map((v) => el("option", { value: v })));
  };
  fill($("#provenances"), seenProvenances);
  fill($("#financeurs"), seenFunders);
}

function renderReq() {
  const params = readForm();
  const base = session.env?.base ?? ENVIRONMENTS[0].base;
  const query = buildQuery(params);
  const pre = $("#req");
  pre.replaceChildren(
    el("span", { class: "verb" }, "GET"),
    " ",
    el("span", { class: "host" }, base.replace(/^https?:\/\//, "")),
    "/consultation/v2/projets",
  );
  query
    .slice(1)
    .split("&")
    .filter(Boolean)
    .forEach((pair, i) => {
      const [k, v] = pair.split("=").map(decodeURIComponent);
      pre.append(`\n  ${i ? "&" : "?"}`, el("span", { class: "k" }, k), "=", el("span", { class: "v" }, v));
    });
  pre.append("\n", el("span", { class: "cmt" }, `Authorization: Bearer ${session.key ? maskKey(session.key) : "<votre clé>"}`));
}

// ---------- Collectivity search (API Recherche d'entreprises) ----------

let searchTimer = null;
let searchSeq = 0;

function closeSuggest() {
  searchSeq += 1; // a search still pending must not reopen the list
  show($("#suggest"), false);
  $("#f-search").setAttribute("aria-expanded", "false");
}

async function searchCollectivite(q) {
  const box = $("#suggest");
  if (q.length < 3) return closeSuggest();
  const seq = ++searchSeq;
  try {
    const url = `${ENTREPRISES_API}/search?q=${encodeURIComponent(q)}&est_collectivite_territoriale=true&per_page=6`;
    const r = await fetch(url, { referrerPolicy: "no-referrer" });
    const data = r.ok ? await r.json() : null;
    if (seq !== searchSeq) return; // a later search answered first
    const results = data?.results ?? [];
    box.replaceChildren(
      ...results.map((x) =>
        el(
          "li",
          { role: "presentation" },
          el(
            "button",
            { type: "button", role: "option", onclick: () => pickCollectivite(x), onkeydown: suggestKeys },
            el("span", null, titleCase(x.nom_complet)),
            el("small", null, `SIREN ${x.siren}${x.siege?.libelle_commune ? ` · ${x.siege.libelle_commune}` : ""}`),
          ),
        ),
      ),
    );
    show(box, results.length > 0);
    $("#f-search").setAttribute("aria-expanded", String(results.length > 0));
    $("#suggest-status").textContent = results.length
      ? `${results.length} collectivité${results.length > 1 ? "s" : ""} trouvée${results.length > 1 ? "s" : ""}, flèche bas pour les parcourir`
      : "Aucune collectivité trouvée";
  } catch {
    closeSuggest();
  }
}

function suggestKeys(e) {
  const options = [...document.querySelectorAll("#suggest button")];
  const i = options.indexOf(e.currentTarget);
  if (e.key === "ArrowDown") options[Math.min(i + 1, options.length - 1)]?.focus();
  else if (e.key === "ArrowUp") (i > 0 ? options[i - 1] : $("#f-search")).focus();
  else if (e.key === "Escape") {
    closeSuggest();
    $("#f-search").focus();
  } else return;
  e.preventDefault();
}

function pickCollectivite(x) {
  const target = document.querySelector('input[name="sirenTarget"]:checked').value;
  $("#f-porteurSiren").value = "";
  $("#f-collectiviteResponsableSiren").value = "";
  $(`#f-${target}`).value = x.siren;
  const name = titleCase(x.nom_complet);
  $("#f-search").value = name;
  names.set(x.siren, name);
  closeSuggest();
  renderReq();
  runQuery();
}

// ---------- Queries ----------

function showError(message) {
  $("#err-text").textContent = message;
  show($("#err"), true);
}
function hideError() {
  show($("#err"), false);
}
function setStatus(...parts) {
  $("#status").replaceChildren(...parts.flat().filter((x) => x != null).map((x) => (x instanceof Node ? x : document.createTextNode(String(x)))));
}

async function runQuery() {
  if (!session.key) {
    $("#key-error").textContent = "Collez d'abord une clé d'API.";
    show($("#key-error"), true);
    $("#key").focus();
    return;
  }
  const params = readForm();
  const errors = validateParams(params);
  if (errors.length) return showError(errors.join(" "));
  state.stopAll?.();
  resetResults();
  state.params = params;
  renderAll(); // the previous results disappear before the first page arrives
  show($("#intro"), false);
  show($("#results"), true);
  await loadPage();
}

async function loadPage(cursor) {
  const mine = generation;
  state.loading = true;
  hideError();
  setStatus(spinner(), "Appel en cours…");
  syncButtons();
  try {
    const { body, ms } = await callApi(`/consultation/v2/projets${buildQuery(state.params, cursor ? { cursor } : {})}`, inFlight.signal);
    if (mine !== generation) return; // another query, or the key was forgotten, meanwhile
    const publication = JSON.stringify(body.publication ?? null);
    if (cursor && state.publication !== null && publication !== state.publication) {
      state.nextCursor = null;
      throw new ApiError(409, "Les données ont été republiées pendant le parcours : relancer la requête.");
    }
    state.publication = publication;
    state.last = body;
    state.projects.push(...body.data);
    state.nextCursor = body.nextCursor ?? null;
    colors.assignAll(sumBy(body.data, provenanceOf).map((r) => r.key));
    for (const p of body.data) {
      seenProvenances.add(provenanceOf(p));
      for (const f of p.financements ?? []) if (f.financeur) seenFunders.add(f.financeur);
    }
    refreshDatalists();
    await prepareGeography(body.data);
    if (mine !== generation) return;
    setStatus(
      el("b", null, formatInt(body.data.length)),
      " projets reçus en ",
      el("b", null, `${formatInt(ms)} ms`),
      state.nextCursor ? " · d'autres pages suivent" : " · fin des résultats",
    );
  } catch (e) {
    if (mine !== generation) return;
    showError(e.message);
    setStatus("");
    if (e.status === 401) tab.remove("session"); // a refused key is not kept
  }
  state.loading = false;
  syncButtons();
  renderAll();
}

// The API allows 50 requests per minute and per IP address: one page every 1.3 s at most, whatever the page size.
const PAGE_INTERVAL_MS = 1300;

async function loadAll() {
  const mine = generation;
  let stopped = false;
  state.stopAll = () => {
    stopped = true;
  };
  $("#all").textContent = "Arrêter";
  syncButtons();
  while (state.nextCursor && state.projects.length < MAX_LOADED && !stopped && mine === generation) {
    const started = Date.now();
    await loadPage(state.nextCursor);
    if (!$("#err").classList.contains("hidden")) break;
    await sleep(Math.max(0, PAGE_INTERVAL_MS - (Date.now() - started)));
  }
  if (mine !== generation) return; // a new query took over; its own controls are already set
  state.stopAll = null;
  $("#all").textContent = "Tout charger";
  syncButtons();
}

function syncButtons() {
  $("#next").disabled = state.loading || !state.nextCursor || !!state.stopAll;
  $("#all").disabled = !state.stopAll && (state.loading || !state.nextCursor || state.projects.length >= MAX_LOADED);
  $("#run").disabled = state.loading;
}

// ---------- Rendering ----------

function renderAll() {
  renderKpis();
  renderMap();
  renderCards();
  renderCharts();
  renderJson();
}

const categoryClass = (provenance) => {
  const slot = colors.slotOf(provenance);
  return slot >= 0 ? `cat-${slot}` : "cat-other";
};
const dot = (provenance, label = provenance) => el("span", { class: `dot ${categoryClass(provenance)}` }, el("i", { "aria-hidden": "true" }), label);

const OUVERTURE_BADGE = { ouvert: "fr-badge--success", public_sans_licence: "fr-badge--info", interne: "fr-badge--warning" };
const ouvertureBadge = (o) =>
  el("span", { class: `fr-badge fr-badge--sm fr-badge--no-icon ${OUVERTURE_BADGE[o] ?? ""}` }, OUVERTURES[o] ?? o ?? "ouverture inconnue");

const yearRange = (years) => {
  if (!years.length) return "—";
  const [min, max] = [Math.min(...years), Math.max(...years)];
  return min === max ? String(min) : `${min}-${max}`;
};

function renderKpis() {
  const ps = state.projects;
  const amount = ps.reduce((s, p) => s + grantedAmount(p), 0);
  const sources = new Set(ps.map(provenanceOf));
  const years = ps.map(projectYear).filter(Boolean);
  const o = opennessStats(ps);
  const kpi = (value, label, extra) => el("div", { class: "kpi" }, el("b", null, value), el("span", null, label), extra);
  const bar = el(
    "div",
    { class: "ouv-bar", "aria-hidden": "true" },
    ["ouvert", "public_sans_licence", "interne", "autre"]
      .filter((k) => o[k])
      .map((k) => el("i", { class: `o-${k}`, title: `${OUVERTURES[k] ?? "autre"} : ${formatInt(o[k])}`, style: { width: `${((100 * o[k]) / (o.total || 1)).toFixed(1)}%` } })),
  );
  $("#kpis").replaceChildren(
    kpi(`${formatInt(ps.length)}${state.nextCursor ? "+" : ""}`, "projets chargés"),
    kpi(formatEurShort(amount), "d'aides attribuées, refus exclus"),
    kpi(formatInt(sources.size), sources.size > 1 ? "sources différentes" : "source"),
    kpi(yearRange(years), "années des aides"),
    kpi(
      o.publicShare == null ? "—" : `${Math.round(100 * o.publicShare)} %`,
      `ouverts ou publics (${formatInt(o.ouvert + o.public_sans_licence)}), internes : ${formatInt(o.interne)}`,
      bar,
    ),
  );
}

// Map
let map = null;
let layer = null;

function ensureMap() {
  if (map || typeof window.L === "undefined") return;
  map = window.L.map("map", { scrollWheelZoom: true, zoomControl: false }).setView([46.6, 2.4], 6);
  window.L.control.zoom({ zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(map);
  window.L.tileLayer(IGN_TILES, { maxZoom: 18, attribution: "Plan IGN · Géoplateforme" }).addTo(map);
  layer = window.L.layerGroup().addTo(map);
}

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function renderMap() {
  ensureMap();
  if (!map) {
    $("#map-note").textContent = "La bibliothèque de carte n'a pas pu se charger.";
    return;
  }
  layer.clearLayers();
  const { communes: agg, withoutCommune } = byCommune(state.projects, provenanceOf);
  const points = [];
  const legend = new Set();
  let placed = 0;
  for (const [code, a] of agg) {
    const g = communes.get(code);
    if (!g) continue;
    placed += 1;
    const main = dominantCategory(a.categories);
    const slot = colors.slotOf(main);
    legend.add(slot >= 0 ? main : "autres");
    const marker = window.L.circleMarker([g.lat, g.lon], {
      radius: 5 + 3.2 * Math.sqrt(a.count),
      color: cssVar("--background-default-grey") || "#fff",
      weight: 1.5,
      fillColor: cssVar(slot >= 0 ? `--c${slot}` : "--c-other"),
      fillOpacity: 0.85,
    });
    const tip = el(
      "div",
      null,
      el("b", null, g.nom),
      el("br"),
      `${formatInt(a.count)} projet${a.count > 1 ? "s" : ""} · ${formatEurShort(a.amount)}`,
      [...a.categories].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, n]) => [el("br"), `${k} : ${formatInt(n)}`]),
    );
    marker.bindTooltip(tip, { direction: "top" });
    marker.on("click", () => {
      state.communeFilter = { code, nom: g.nom };
      state.shown = 120;
      renderCards();
      selectView("liste");
    });
    marker.addTo(layer);
    points.push([g.lat, g.lon]);
  }
  if (points.length) map.fitBounds(points, { padding: [40, 40], maxZoom: 12 });
  const legendBox = $("#map-legend");
  legendBox.replaceChildren(
    el("b", null, "Source dominante"),
    ...[...legend].map((k) => (k === "autres" ? el("span", { class: "dot cat-other" }, el("i", { "aria-hidden": "true" }), "autres sources") : dot(k))),
    el("span", { class: "muted" }, "Taille : nombre de projets"),
  );
  show(legendBox, legend.size > 0);
  $("#map-note").textContent = state.projects.length
    ? `${formatInt(placed)} communes sur la carte. ${
        withoutCommune ? `${formatInt(withoutCommune)} projets sans commune d'implantation (lieu au département, ou non renseigné) n'y figurent pas. ` : ""
      }Cliquer sur un cercle affiche ses projets.`
    : "";
  setTimeout(() => map.invalidateSize(), 50);
}

// Cards
function renderCards() {
  const filter = state.communeFilter;
  const chip = $("#filter-chip");
  chip.replaceChildren();
  if (filter) {
    chip.append(
      el(
        "button",
        {
          type: "button",
          class: "fr-tag fr-tag--sm chip-filter",
          onclick: () => {
            state.communeFilter = null;
            renderCards();
          },
        },
        `Commune : ${filter.nom} (retirer le filtre)`,
      ),
    );
  }
  const list = filter ? state.projects.filter((p) => communesOf(p).includes(filter.code)) : state.projects;
  const box = $("#cards");
  if (!list.length) {
    box.replaceChildren(el("p", { class: "empty" }, state.last ? "Aucun projet lisible avec cette clé pour cette requête." : "Composez une requête."));
    return;
  }
  const sorted = [...list].sort((a, b) => grantedAmount(b) - grantedAmount(a));
  const shown = sorted.slice(0, state.shown);
  for (const p of shown) wantName(p.porteurSiren); // names are asked only for the holders on screen
  const nodes = shown.map(card);
  if (sorted.length > state.shown) {
    nodes.push(
      el(
        "button",
        {
          class: "fr-btn fr-btn--secondary fr-btn--sm more",
          type: "button",
          onclick: () => {
            state.shown += 200;
            renderCards();
          },
        },
        `Afficher ${formatInt(Math.min(200, sorted.length - state.shown))} projets de plus`,
      ),
    );
  }
  box.replaceChildren(...nodes);
}

function card(p) {
  const provenance = provenanceOf(p);
  const f = (p.financements ?? [])[0];
  const amount = grantedAmount(p);
  const year = projectYear(p);
  const tags = [f?.programme, f?.dispositif, f?.statut, ...themesOf(p).slice(0, 2).map((l) => l.code)].filter(Boolean);
  return el(
    "button",
    { class: "card", type: "button", onclick: () => openProject(p) },
    el("span", { class: "card__top" }, el("span", { class: "card__src" }, dot(provenance)), ouvertureBadge(p.ouverture)),
    el("span", { class: "card__title" }, p.nom || "(sans titre)"),
    el(
      "span",
      { class: "card__meta" },
      el("span", null, holderNode(p), p.porteurTypeActeur ? ` · ${p.porteurTypeActeur}` : ""),
      el("span", null, placeLabel(p, communeName)),
    ),
    el("span", { class: "card__money" }, amount ? formatEur(amount) : "Montant non renseigné", year ? el("span", null, ` · ${year}`) : ""),
    tags.length ? el("span", { class: "tags" }, tags.map((t) => el("span", { class: "fr-tag fr-tag--sm", title: t }, t))) : "",
  );
}

// Charts
function hbars(rows, format, withCategory = false) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return el(
    "ul",
    { class: "hbars" },
    rows.map((r) =>
      el(
        "li",
        { class: "hb" },
        el("span", { class: "lab", title: r.key }, withCategory ? dot(r.key) : r.key),
        el("span", { class: "tr", "aria-hidden": "true" }, el("i", { class: withCategory ? `cat ${categoryClass(r.key)}` : "", style: { width: `${((100 * r.value) / max).toFixed(2)}%` } })),
        el("span", { class: "val" }, format(r.value)),
      ),
    ),
  );
}

function renderCharts() {
  const ps = state.projects;
  const box = $("#charts");
  if (!ps.length) {
    box.replaceChildren(el("p", { class: "panel empty" }, "Les graphiques portent sur les projets chargés."));
    return;
  }
  const byAmount = state.metric === "amount";
  const value = byAmount ? grantedAmount : () => 1;
  const format = byAmount ? formatEurShort : formatInt;
  const unit = byAmount ? "Aides attribuées, refus exclus" : "Nombre de projets";

  const switcher = el(
    "fieldset",
    { class: "fr-segmented fr-segmented--sm metric-switch" },
    el("legend", { class: "fr-segmented__legend fr-sr-only" }, "Mesure"),
    el(
      "div",
      { class: "fr-segmented__elements" },
      [
        ["count", "Nombre"],
        ["amount", "Montant"],
      ].map(([v, label]) =>
        el(
          "div",
          { class: "fr-segmented__element" },
          el("input", {
            type: "radio",
            name: "metric",
            id: `m-${v}`,
            value: v,
            checked: state.metric === v,
            onchange: () => {
              state.metric = v;
              renderCharts();
              $(`#m-${v}`)?.focus();
            },
          }),
          el("label", { class: "fr-label", for: `m-${v}` }, label),
        ),
      ),
    ),
  );

  const years = aidsByYear(ps, byAmount ? "amount" : "count");
  const yMax = Math.max(...years.map((y) => y.value), 1);
  const yearsChart = years.length
    ? [
        el(
          "ul",
          { class: "vbars", "aria-label": "Aides par année" },
          years.map((y) =>
            el(
              "li",
              { class: "vb", title: `${y.year} : ${format(y.value)}` },
              el("span", { class: "v" }, format(y.value)),
              el("i", { "aria-hidden": "true", style: { height: `${((100 * y.value) / yMax).toFixed(1)}%` } }),
            ),
          ),
        ),
        el("div", { class: "vlabels", "aria-hidden": "true" }, years.map((y) => el("span", null, String(y.year)))),
      ]
    : el("p", { class: "muted" }, "Aucune date d'aide.");

  const themes = sumBy(ps, (p) => themesOf(p).map((l) => l.code), value).slice(0, 12);
  const panel = (title, sub, content) => el("section", { class: "panel chart" }, el("h3", null, title), el("p", { class: "sub" }, sub), content);

  box.replaceChildren(
    el("div", { class: "chart__head", style: { "grid-column": "1 / -1" } }, el("p", { class: "muted" }, "Sur les projets chargés (pas sur toute la base)."), switcher),
    panel("Par source", `${unit} · couleur : source`, hbars(sumBy(ps, provenanceOf, value), format, true)),
    panel("Par année de décision", `${byAmount ? "Montant attribué" : "Nombre d'aides"} par année de décision, à défaut de programmation`, yearsChart),
    panel("Thématiques", "Classification automatique (confiance d'au moins 0,8)", themes.length ? hbars(themes, format) : el("p", { class: "muted" }, "Pas de thématique.")),
    panel("Type de porteur", unit, hbars(sumBy(ps, (p) => p.porteurTypeActeur || "Non renseigné", value).slice(0, 10), format)),
  );
}

// JSON
function renderJson() {
  const pre = $("#json");
  if (!state.last) {
    pre.textContent = "// La réponse brute de l'API s'affichera ici.";
    return;
  }
  const view = { ...state.last, data: state.last.data.slice(0, 5) };
  const head = `// Dernière page : ${state.last.data.length} projets. Affichage des 5 premiers.\n`;
  pre.innerHTML = `<span class="j-null">${escapeHtml(head)}</span>${highlightJson(JSON.stringify(view, null, 2))}`;
}

// ---------- Project dialog ----------

let drawerSeq = 0;
const section = (title, ...kids) => el("section", null, el("h3", null, title), ...kids);
const kv = (rows) => el("dl", { class: "kv" }, rows.map(([k, v]) => [el("dt", null, k), el("dd", null, v)]));
const restrictedBlock = (entries) =>
  el(
    "div",
    { class: "restricted" },
    el("p", null, "Instruction · réservé aux services de l'État"),
    kv(entries.map(([k, v]) => [k, typeof v === "object" ? JSON.stringify(v) : String(v)])),
  );
const filled = (obj) => Object.entries(obj ?? {}).filter(([, v]) => v != null && v !== "");

async function openProject(p) {
  const dialog = $("#drawer");
  const seq = ++drawerSeq;
  const provenance = provenanceOf(p);
  $("#drawer-meta").replaceChildren(dot(provenance), ouvertureBadge(p.ouverture), p.natureObjet ? el("span", { class: "fr-tag fr-tag--sm" }, p.natureObjet) : "");
  $("#drawer-title").textContent = p.nom || "(sans titre)";
  const body = $("#drawer-body");
  body.replaceChildren(el("p", { class: "status" }, spinner(), `GET /consultation/v2/projets/${p.id}`));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;

  let full = p;
  let ms = null;
  let error = null;
  try {
    const r = await callApi(`/consultation/v2/projets/${encodeURIComponent(p.id)}`);
    full = r.body;
    ms = r.ms;
  } catch (e) {
    error = e.message;
  }
  if (seq !== drawerSeq) return; // another project was opened meanwhile
  wantName(full.porteurSiren);

  const nodes = [
    el(
      "pre",
      { class: "req" },
      el("span", { class: "verb" }, "GET"),
      " /consultation/v2/projets/",
      el("span", { class: "v" }, full.id),
      ms != null ? el("span", { class: "cmt" }, `   ${ms} ms`) : "",
    ),
  ];
  if (error) nodes.push(el("div", { class: "fr-alert fr-alert--warning fr-alert--sm" }, el("p", null, `${error} Version de la liste affichée.`)));
  if (full.description) nodes.push(section("Description", el("p", { class: "desc" }, full.description)));
  nodes.push(
    section(
      "Porteur et lieu",
      kv([
        ["Porteur", holderNode(full)],
        ["SIREN, SIRET", [full.porteurSiren, full.porteurSiret].filter(Boolean).join(" · ") || "—"],
        ["Type d'acteur", full.porteurTypeActeur || "—"],
        ["Catégorie juridique", full.porteurCategorieJuridique || "—"],
        ["Collectivité responsable", full.collectiviteResponsableSiren || "—"],
        ["Implantation", `${placeLabel(full, communeName)}${(full.implantation ?? []).length ? ` (${full.implantation.join(", ")})` : ""}`],
        ["Budget prévisionnel HT", full.budgetPrevisionnelHT != null ? formatEur(full.budgetPrevisionnelHT) : "—"],
        ["Dates prévues", [full.dateDebutPrevue, full.dateFinPrevue].filter(Boolean).join(" au ") || "—"],
        ["Numéro de projet", full.numeroProjet || "—"],
      ]),
    ),
  );
  if (filled(full.instruction).length) nodes.push(restrictedBlock(filled(full.instruction)));

  const fins = full.financements ?? [];
  if (fins.length) {
    const rows = fins.map((f) =>
      el(
        "tr",
        null,
        el("td", null, el("b", null, f.financeur || "—"), el("br"), el("span", { class: "muted" }, [f.programme, f.dispositif].filter(Boolean).join(" · "))),
        el("td", null, f.statut || "—"),
        el("td", { class: "d" }, f.dateDecision || (aidYear(f) ?? "—")),
        el("td", { class: "r" }, f.montantAttribue != null ? formatEur(f.montantAttribue) : "—"),
        el("td", { class: "r" }, f.montantPaye != null ? formatEur(f.montantPaye) : "—"),
      ),
    );
    nodes.push(
      section(
        `Financements (${fins.length})`,
        el(
          "div",
          { class: "fin-wrap" },
          el(
            "table",
            { class: "fin" },
            el("thead", null, el("tr", null, el("th", null, "Financeur et dispositif"), el("th", null, "Statut"), el("th", null, "Décision"), el("th", { class: "r" }, "Attribué"), el("th", { class: "r" }, "Payé"))),
            el("tbody", null, rows),
          ),
        ),
      ),
    );
    const instructed = fins.flatMap((f) => filled(f.instruction));
    if (instructed.length) nodes.push(restrictedBlock(instructed));
  }

  const labels = (full.labels ?? []).filter((l) => l.code);
  if (labels.length) {
    nodes.push(
      section(
        "Classification automatique",
        el(
          "div",
          { class: "hbars" },
          labels.map((l) =>
            el(
              "div",
              { class: "conf" },
              el("span", null, el("span", { class: "muted" }, `${l.nomenclature ?? ""} · `), l.code),
              el("span", { class: "bar", "aria-hidden": "true" }, el("i", { style: { width: `${Math.round(100 * (l.confiance ?? 0))}%` } })),
              el("span", { class: "pct num" }, l.confiance != null ? `${Math.round(100 * l.confiance)} %` : ""),
            ),
          ),
        ),
      ),
    );
  }
  const provenances = full.provenances ?? [];
  if (provenances.length) {
    nodes.push(
      section(
        "Provenances",
        el("span", { class: "tags" }, provenances.map((v) => el("span", { class: "fr-tag fr-tag--sm" }, filled(v).map(([, x]) => (typeof x === "object" ? JSON.stringify(x) : x)).join(" · ")))),
      ),
    );
  }
  const programmes = full.participations ?? [];
  if (programmes.length) {
    nodes.push(section("Programmes", el("span", { class: "tags" }, programmes.map((v) => el("span", { class: "fr-tag fr-tag--sm" }, [v.programme, v.millesime].filter(Boolean).join(" "))))));
  }
  const plans = (full.plans ?? []).length;
  const fiches = (full.fiches ?? []).length;
  nodes.push(section("Plans et fiches action", el("p", { class: "muted" }, `${plans} lien${plans > 1 ? "s" : ""} vers un plan · ${fiches} lien${fiches > 1 ? "s" : ""} vers une fiche action`)));
  const pre = el("pre", { class: "json" });
  pre.innerHTML = highlightJson(JSON.stringify(full, null, 2));
  nodes.push(section("Réponse JSON", pre));
  body.replaceChildren(...nodes);
}

function setupDrawer() {
  const dialog = $("#drawer");
  $("#drawer-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return; // a click inside the panel
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dialog.close(); // a click on the backdrop
  });
}

// ---------- Views ----------

function selectView(view) {
  state.view = view;
  for (const v of ["carte", "liste", "synthese", "json"]) {
    show($(`#view-${v}`), v === view);
    $(`#v-${v}`).checked = v === view;
  }
  if (view === "carte" && map) setTimeout(() => map.invalidateSize(), 30);
}

// ---------- Boot ----------

function boot() {
  fillEnvironments();
  fillForm();
  fillTerritories();
  setupDrawer();
  clearForm();

  $("#key").addEventListener("input", (e) => {
    // A known prefix fixes the environment; the choice stays open only for a key without one.
    const env = environmentForKey(e.target.value, ENVIRONMENTS);
    if (env) $("#env").value = env.id;
    $("#env").disabled = Boolean(env);
    show($("#key-error"), false);
  });
  $("#key-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = $("#key").value.trim();
    if (!key) return;
    $("#key-submit").disabled = true;
    show($("#key-error"), false);
    try {
      await useKey(key, $("#env").value, $("#remember").checked);
    } catch (err) {
      session.key = null;
      session.env = null;
      $("#key-error").textContent = err.message;
      show($("#key-error"), true);
    }
    $("#key-submit").disabled = false;
  });
  $("#forget").addEventListener("click", forgetKey);

  $("#builder").addEventListener("submit", (e) => {
    e.preventDefault();
    runQuery();
  });
  $("#builder").addEventListener("input", renderReq);
  $("#builder").addEventListener("change", renderReq);
  $("#reset").addEventListener("click", clearForm);
  $("#next").addEventListener("click", () => loadPage(state.nextCursor));
  $("#all").addEventListener("click", () => (state.stopAll ? state.stopAll() : loadAll()));
  $("#copy-curl").addEventListener("click", async (e) => {
    const text = curlCommand(session.env?.base ?? ENVIRONMENTS[0].base, readForm());
    const button = e.currentTarget;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Commande copiée";
      setTimeout(() => (button.textContent = "Copier la commande curl"), 1600);
    } catch {
      $("#copy-note").textContent = text; // clipboard refused: the command is shown to copy by hand
    }
  });
  for (const input of document.querySelectorAll('input[name="vue"]')) input.addEventListener("change", () => selectView(input.value));

  $("#f-search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => searchCollectivite(e.target.value.trim()), 250);
  });
  $("#f-search").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      document.querySelector("#suggest button")?.focus();
      e.preventDefault();
    } else if (e.key === "Escape") closeSuggest();
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) closeSuggest();
  });
  // Pressing an option must not take the focus from the field: Safari and Firefox on macOS do not focus a clicked button, so the field would
  // lose it to nothing, the list would close on focusout and the click would never reach the option.
  $("#suggest").addEventListener("mousedown", (e) => e.preventDefault());
  $(".search-wrap").addEventListener("focusout", (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) closeSuggest(); // focus left the field and its list
  });
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => setTimeout(renderMap, 0));

  selectView("carte");
  syncButtons();
  renderReq();

  const saved = tab.get("session");
  if (saved?.key) {
    useKey(saved.key, saved.env, true).catch((err) => {
      session.key = null;
      session.env = null;
      tab.remove("session");
      $("#key-error").textContent = err.message;
      show($("#key-error"), true);
    });
  }
}

boot();
