const filtre = document.querySelector("#filtre");
const makspris = document.querySelector("#makspris");
const minsteareal = document.querySelector("#minsteareal");
const boligliste = document.querySelector("#boligliste");
const statusfelt = document.querySelector("#status");
const kroner = new Intl.NumberFormat("nb-NO");

function visBoliger(boliger) {
    boligliste.replaceChildren();
    if (!makspris.validity.valid) {
        statusfelt.textContent = "Skriv inn et helt beløp på 0 kr eller mer.";
        return;
    }
    if (!minsteareal.validity.valid) {
        statusfelt.textContent = "Skriv inn et areal på 0 m² eller mer.";
        return;
    }

    const grense = makspris.value === "" ? Infinity : makspris.valueAsNumber;
    const areal = minsteareal.value === "" ? 0 : minsteareal.valueAsNumber;
    const treff = boliger.filter(bolig => bolig.pris <= grense && bolig.arealM2 >= areal);
    statusfelt.textContent = treff.length ? `${treff.length} av ${boliger.length} boliger` : "Ingen boliger passer til filtrene.";
    for (const bolig of treff) {
        const rad = document.createElement("li");
        rad.textContent = `${bolig.id} · ${bolig.arealM2} m² · ${kroner.format(bolig.pris)} kr`;
        boligliste.append(rad);
    }
}

async function hentBoliger() {
    try {
        const svar = await fetch("data/boliger.json");
        if (!svar.ok) throw new Error("Kunne ikke hente boligdata");
        const boliger = await svar.json();
        visBoliger(boliger);
        filtre.disabled = false;
        filtre.addEventListener("input", () => visBoliger(boliger));
    } catch {
        statusfelt.textContent = location.protocol === "file:"
            ? "Åpne siden med en lokal webserver. Se README for oppstart."
            : "Kunne ikke laste boligene. Prøv å laste siden på nytt.";
    }
}

hentBoliger();
