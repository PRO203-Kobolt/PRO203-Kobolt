import js from "@eslint/js";
import globals from "globals";

// Filene i js/ lastes som vanlige <script>-filer og deler variabler med hverandre.
// Her står hvilke navn hver fil gjør tilgjengelig for de andre. Lager du et nytt
// felles navn, legg det til under riktig fil. Navnene kan leses, men ikke overskrives.
const fellesNavn = {
  "prosjekter.js": ["PROSJEKTER", "lagBoliger", "hentProsjektdata", "prosjekt", "prosjektId"],
  "supabase.js": ["db"],
  "trygg.js": ["trygg"],
  "auth.js": ["bruker", "visInnlogging"],
  "favoritter.js": ["kanLagreFavoritter", "hentFavoritter", "lagreRangering", "fjernFavoritter", "sendInnValg"],
  "boligfilter.js": ["emptyFilters", "hasActiveFilters", "matches", "minAreas", "priceChoices",
    "readFilters", "readLimit", "roomChoices", "sunChoices"],
  "building.js": ["renderBuildingMap"],
  "scenes.js": ["drawApartmentView"],
  "map.js": ["renderMap"],
  "tilbud.js": ["tilbudHTML", "tilbudPerProsjekt"],
  "detail.js": ["renderDetail"],
  "endflow.js": ["renderCompare", "renderReceipt", "renderReview"],
  "fjordscene.js": ["fjordscene"],
  "boligscene.js": ["boligscene"],
  "app.js": ["apartments", "besparelse", "boligforklaring", "btn", "favoriteActions", "icon", "lookup", "money", "notify",
    "refreshControl", "reorder", "save", "state", "sunName", "visit"]
};
// Hver fil ser de andre filenes navn som skrivebeskyttede. Sine egne navn kan den endre.
const navnFraAndre = egenFil => Object.fromEntries(
  Object.entries(fellesNavn)
    .filter(([fil]) => fil !== egenFil)
    .flatMap(([, navn]) => navn.map(n => [n, "readonly"]))
);

export default [
  { ignores: ["node_modules/", "3d-nettsider/"] },
  js.configs.recommended,
  {
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "script",
      globals: globals.browser
    },
    rules: {
      // Funksjoner øverst i en fil brukes ofte av andre filer, så de regnes ikke som ubrukte.
      "no-unused-vars": ["error", { vars: "local" }],
      // Filen som lager et felles navn, skal få deklarere det.
      "no-redeclare": ["error", { builtinGlobals: false }]
    }
  },
  {
    // Filer som ikke lager felles navn selv, kan lese alle.
    files: ["js/**/*.js"],
    ignores: Object.keys(fellesNavn).map(fil => `js/${fil}`),
    languageOptions: { globals: navnFraAndre(null) }
  },
  ...Object.keys(fellesNavn).map(fil => ({
    files: [`js/${fil}`],
    languageOptions: { globals: navnFraAndre(fil) }
  }))
];
