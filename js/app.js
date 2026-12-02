// Starter appen. Hver feature eksponerer én init-funksjon som kalles her.
// Hold denne fila liten – logikken hører hjemme i feature-filene.

const formatKr = (n) => n.toLocaleString("no-NO") + " kr";

document.addEventListener("DOMContentLoaded", () => {
  visBoliger(BOLIGER);      // visualisering.js
  initFiltrering();         // filtrering.js
  initSol();                // sol.js
  initSammenligning();      // sammenligning.js
  initNaerhet();            // naerhet.js
});
