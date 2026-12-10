"use strict";

// Innlogging med e-post og passord (Supabase Auth).
// Testkontoene lages i Supabase under Authentication -> Users.
let bruker = null;

function tegnInnlogging() {
  const boks = document.querySelector("#innlogging");
  if (!boks) return;
  boks.replaceChildren();
  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.className = "btn secondary";
  if (bruker) {
    const navn = document.createElement("span");
    navn.className = "innlogget-som";
    navn.textContent = bruker.email; // textContent, ikke innerHTML: trygt mot XSS
    knapp.dataset.action = "logg-ut";
    knapp.textContent = "Logg ut";
    boks.append(navn, knapp);
  } else {
    knapp.dataset.action = "logg-inn";
    knapp.textContent = "Logg inn";
    boks.append(knapp);
  }
}

// «etterpaa» kjøres når innloggingen er i orden, så man slipper å trykke en gang til.
function visInnlogging(melding = "", etterpaa = null) {
  if (document.querySelector(".login-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "reset-dialog login-dialog";
  dialog.setAttribute("aria-labelledby", "login-title");
  dialog.innerHTML = `<h2 id="login-title">Logg inn</h2>
    <p class="login-melding"></p>
    <form class="login-skjema">
      <label>E-post <input type="email" name="epost" autocomplete="username" required></label>
      <label>Passord <input type="password" name="passord" autocomplete="current-password" required></label>
      <p class="login-feil" role="alert"></p>
      <div class="actions">
        <button type="button" class="btn secondary" data-lukk>Avbryt</button>
        <button type="submit" class="btn">Logg inn</button>
      </div>
    </form>`;
  dialog.querySelector(".login-melding").textContent = melding;
  const skjema = dialog.querySelector("form");
  const feil = dialog.querySelector(".login-feil");

  dialog.querySelector("[data-lukk]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => dialog.remove());

  skjema.addEventListener("submit", async event => {
    event.preventDefault();
    if (!db) {
      feil.textContent = "Innlogging er ikke tilgjengelig akkurat nå. Sjekk nettforbindelsen.";
      return;
    }
    const sendKnapp = skjema.querySelector('[type="submit"]');
    sendKnapp.disabled = true;
    feil.textContent = "";
    const { error } = await db.auth.signInWithPassword({
      email: skjema.epost.value.trim(),
      password: skjema.passord.value
    }).catch(() => ({ error: { status: 0 } }));
    sendKnapp.disabled = false;
    if (error) {
      feil.textContent = error.status === 400
        ? "Feil e-post eller passord. Prøv igjen."
        : "Vi får ikke kontakt med innloggingen. Sjekk nettforbindelsen og prøv igjen.";
      return;
    }
    dialog.close();
    etterpaa?.();
    notify("Du er logget inn.");
  });

  document.body.append(dialog);
  dialog.showModal();
}

async function loggUt() {
  if (db) await db.auth.signOut();
  notify("Du er logget ut.");
}

document.addEventListener("click", event => {
  const knapp = event.target.closest("[data-action]");
  if (!knapp) return;
  if (knapp.dataset.action === "logg-inn") visInnlogging();
  if (knapp.dataset.action === "logg-ut") loggUt();
});

// Kjører når siden lastes og hver gang noen logger inn eller ut.
if (db) {
  db.auth.onAuthStateChange((_hendelse, sesjon) => {
    bruker = sesjon?.user ?? null;
    tegnInnlogging();
  });
} else {
  tegnInnlogging();
}
