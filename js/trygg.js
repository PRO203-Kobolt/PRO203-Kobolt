"use strict";

// Gjør tekst trygg å sette inn i HTML, så den aldri kan bli kjørt som kode (XSS).
// Bruk trygg() på all tekst fra data når du lager HTML med innerHTML.
function trygg(verdi) {
  return String(verdi ?? "").replace(/[&<>"']/g, tegn => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[tegn]);
}
