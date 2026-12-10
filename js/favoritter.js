"use strict";

// Lagrer og henter favoritter, rangering og innsending i tabellen valg i Supabase.
// Bruker db fra supabase.js og bruker fra auth.js.
// En bolig angis med prosjekt-id og kode (f.eks. "fjordtunet" og "2B"), siden samme
// kode kan finnes i flere prosjekter. app.js gjør om sine bolignumre til kode.
// Uten nett (db er null) eller uten innlogget bruker brukes ikke databasen,
// og appen lagrer favorittene i sessionStorage som før.

const favorittBoligIder = new Map(); // "prosjekt|kode" -> boliger.id

function kanLagreFavoritter() {
  return Boolean(db && bruker);
}

// Slår opp boliger.id for kodene i ett prosjekt. Svarer i samme rekkefølge som kodene.
async function boligIderFor(prosjektId, koder) {
  const mangler = koder.filter(kode => !favorittBoligIder.has(prosjektId + "|" + kode));
  if (mangler.length) {
    const { data, error } = await db.from("boliger")
      .select("id, kode")
      .eq("prosjekt_id", prosjektId)
      .in("kode", mangler);
    if (error) throw error;
    data.forEach(rad => favorittBoligIder.set(prosjektId + "|" + rad.kode, rad.id));
  }
  return koder.map(kode => {
    const id = favorittBoligIder.get(prosjektId + "|" + kode);
    if (id === undefined) throw new Error(`Fant ikke bolig ${kode} i ${prosjektId}.`);
    return id;
  });
}

// Brukerens rader i prosjektet, sortert etter rangering og så når de ble lagt til.
// Svarer med [{kode, rangering, innsendt}].
async function hentFavoritter(prosjektId) {
  const { data, error } = await db.from("valg")
    .select("bolig_id, rangering, innsendt, opprettet, boliger(kode)")
    .eq("bruker_id", bruker.id)
    .eq("prosjekt_id", prosjektId)
    .order("rangering", { ascending: true, nullsFirst: false })
    .order("opprettet", { ascending: true })
    .abortSignal(AbortSignal.timeout(5000));
  if (error) throw error;
  return data.map(rad => {
    favorittBoligIder.set(prosjektId + "|" + rad.boliger.kode, rad.bolig_id);
    return { kode: rad.boliger.kode, rangering: rad.rangering, innsendt: rad.innsendt };
  });
}

// Lagrer hele rekkefølgen: første kode får rangering 1 osv. Rader som mangler, blir laget.
// Rangering er unik per bruker og prosjekt. Først nullstilles rangeringen på brukerens
// andre rader i SAMME prosjekt, så de ikke kolliderer. Andre prosjekter røres ikke.
// Så lagres hele rekkefølgen i én upsert. Regelen sjekkes når setningen er ferdig,
// så det går fint å bytte plass på to boliger. prosjekt_id fylles ut av databasen.
async function lagreRangering(prosjektId, koder) {
  if (!koder.length) return;
  const boligIder = await boligIderFor(prosjektId, koder.slice(0, 3));
  const nullstill = await db.from("valg")
    .update({ rangering: null })
    .eq("bruker_id", bruker.id)
    .eq("prosjekt_id", prosjektId)
    .not("bolig_id", "in", `(${boligIder.join(",")})`)
    .not("rangering", "is", null);
  if (nullstill.error) throw nullstill.error;
  const rader = boligIder.map((boligId, i) => ({ bruker_id: bruker.id, bolig_id: boligId, rangering: i + 1 }));
  const { error } = await db.from("valg").upsert(rader, { onConflict: "bruker_id,bolig_id" });
  if (error) throw error;
}

async function fjernFavoritter(prosjektId, koder) {
  if (!koder.length) return;
  const boligIder = await boligIderFor(prosjektId, koder);
  const { error } = await db.from("valg").delete().eq("bruker_id", bruker.id).in("bolig_id", boligIder);
  if (error) throw error;
}

// Setter innsendt til nå på brukerens rader for disse boligene.
// Upsert, så raden lages hvis en tidligere lagring feilet.
async function sendInnValg(prosjektId, koder) {
  const boligIder = await boligIderFor(prosjektId, koder);
  const innsendt = new Date().toISOString();
  const rader = boligIder.map(boligId => ({ bruker_id: bruker.id, bolig_id: boligId, innsendt }));
  const { error } = await db.from("valg").upsert(rader, { onConflict: "bruker_id,bolig_id" });
  if (error) throw error;
}
