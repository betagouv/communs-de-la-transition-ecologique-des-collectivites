// Environments the playground can call. The key prefix selects the environment automatically.
// Adding an environment also means adding its origin to `connect-src` in the CSP of index.html.
export const ENVIRONMENTS = [
  {
    id: "production",
    label: "Production",
    base: "https://api.collectivites.beta.gouv.fr",
    keyPrefix: "ck_prod_",
  },
  {
    id: "recette",
    label: "Recette",
    base: "https://staging.api.collectivites.beta.gouv.fr",
    keyPrefix: "ck_stg_",
  },
];

// Public documentation of the Consultation API, relative to the API base.
export const DOC_PATH = "/api/consultation";

// Public services called without the key (see README, "What leaves the browser").
export const GEO_API = "https://geo.api.gouv.fr";
export const ENTREPRISES_API = "https://recherche-entreprises.api.gouv.fr";
export const IGN_TILES =
  "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2" +
  "&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";

// Upper bound of "Tout charger": the API allows 50 requests per minute and per IP address.
export const MAX_LOADED = 5000;
