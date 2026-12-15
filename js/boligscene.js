"use strict";

// Innsiden av leilighetene. Alle boligene i et prosjekt viser foreløpig den samme toromsleiligheten. Kameraet flyr gjennom fasaden, boligen
// lander som en hvit modell og får fargene sine, og man kan fly inn i hvert rom. Brukes av app.js i steg 3.
const boligscene = (() => {
  const FORAN = .9; // Filmen inn i boligen står stille så lenge først, så den allerede går jevnt når den tar over.
  const FORM = 1.75; // Alle bilder og filmer vises i samme format, så de ligger nøyaktig oppå hverandre.
  // Hvert prosjekt har sin egen mappe med de samme filnavnene. Planløsningen er lik, så rompunktene er felles.
  // Helling: hvor mange grader fasaden heller på bildet øverst, og hvor mye det endrer seg ned til bunnen.
  const TURER = {
    fjordtunet: {mappe: "assets/bolig/", helling: [3.85, 6.55], utsikt: "fjorden"},
    parkhagen: {mappe: "assets/bolig-parkhagen/", helling: [1.64, 3.01], utsikt: "hagen"},
    teglverket: {mappe: "assets/bolig-teglverket/", helling: [8.28, 9.76], utsikt: "elva"}
  };
  const TUR = TURER[prosjekt.id], MAPPE = TUR?.mappe;
  const ROM = {
    stue: {navn: "Stue og kjøkken", punkt: [.318, .5], alt: `Stue med åpen kjøkkenløsning og store vinduer mot ${TUR?.utsikt}`},
    sove: {navn: "Soverom", punkt: [.458, .365], alt: "Soverom med dobbeltseng og utgang til verandaen"},
    bad: {navn: "Bad", punkt: [.386, .232], alt: "Flislagt bad med dusj og servant"},
    veranda: {navn: "Veranda", punkt: [.502, .588], alt: `Veranda med sofa, spiseplass og utsikt over ${TUR?.utsikt}`}
  };
  // Når solen står inn i boligen: begynner, full, slutter å være full, borte. Til slutt hvilket bilde som brukes.
  const SOL = {morning: [6, 7, 10, 12, "M"], day: [10.5, 12, 14, 15.5, "D"], evening: [14, 15.5, 17, 18.5, "E"]};
  // De samme fire tidene i alle prosjektene. Om kvelden er det mørkt ute, og ingen boliger har sol.
  const TIDER = [[8, "Morgen"], [13, "Midt på dagen"], [17, "Ettermiddag"], [20, "Kveld"]];
  const solNaa = (bolig, tid) => tid >= SOL[bolig.sun][1] && tid <= SOL[bolig.sun][2];
  const lystekst = (sted, sol) => sted === "bad" ? "Uten vindu" : sol ? "Sol inn nå" : "Ikke sol nå";
  const rolig = matchMedia("(prefers-reduced-motion: reduce)");
  const klem = (v, a, b) => Math.min(b, Math.max(a, v));
  const mykt = (fra, til, fart, dt) => fra + (til - fra) * (1 - Math.exp(-fart * dt));
  const glatt = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  const vent = ms => new Promise(ok => setTimeout(ok, ms));

  let scene = null, start = null, aapning = null, naerbilde = null, stillbilder = [];
  // Åpningsfilmen hentes når noen velger en bolig på forsiden, så den er klar når de trykker seg inn.
  function varm() {
    if (aapning) return aapning;
    aapning = document.createElement("video");
    Object.assign(aapning, {muted: true, playsInline: true, preload: "auto", src: MAPPE + "film/inn.mp4"});
    aapning.setAttribute("aria-hidden", "true");
    // Spilles så vidt i gang én gang, så den starter uten rykk når kameraet er framme.
    aapning.play().then(() => { aapning.pause(); aapning.currentTime = 0; }).catch(() => {});
    naerbilde = new Image();
    naerbilde.src = MAPPE + "lukket.webp";
    naerbilde.decode().catch(() => {});
    stillbilder = ["hus-hvit", "hus-N", "hus-K"].map(b => Object.assign(new Image(), {src: `${MAPPE}${b}.webp`}));
    stillbilder.forEach(b => b.decode().catch(() => {}));
    return aapning;
  }
  const passer = bolig => Boolean(bolig && TUR);

  function html(bolig) {
    const steder = {hus: {alt: `Bolig ${trygg(bolig.id)} sett ovenfra uten tak`}, ...ROM};
    const bilder = Object.entries(steder).map(([sted, {alt}]) => {
      const lag = sted === "bad" ? ["K"] : ["N", SOL[bolig.sun][4], "K"];
      return `<div class="bs-sted" data-sted="${sted}" role="img" aria-label="${alt}">${lag.map((l, i) =>
        `<img data-lag="${"nsk"[i]}" data-src="${MAPPE}${sted}-${l}.webp" alt="">`).join("")}${sted === "hus" ? `<img class="bs-hvit" data-src="${MAPPE}hus-hvit.webp" alt="">` : ""}</div>`;
    }).join("");
    const [, fra, til] = SOL[bolig.sun], pst = t => (klem(t, 8, 20) - 8) / 12 * 100;
    return `<section class="bs" aria-labelledby="bs-tittel">
      <div class="bs-scene">
        <div class="bs-boks">
          ${bilder}
        </div>
        <div class="bs-boks bs-filmer"></div>
        <div class="bs-toning morgen"></div><div class="bs-toning ettermiddag"></div><div class="bs-toning natt"></div>
        <div class="bs-boks bs-punktboks">
          <div class="bs-punkter">${Object.entries(ROM).map(([id, r]) =>
            `<button type="button" class="bs-punkt" data-rom="${id}" style="left:${r.punkt[0] * 100}%;top:${r.punkt[1] * 100}%"><i></i><span>${r.navn}</span></button>`).join("")}</div>
        </div>
        <p class="bs-etasje" aria-hidden="true">${trygg(bolig.floor)}. etasje</p>
        <div class="bs-skygge"></div>
      </div>
      <button type="button" class="bs-ut">${icon("left")}<span></span></button>
      <aside class="bs-kort">
        <span class="ef-lys bs-lys-naa"></span>
        <h1 id="bs-tittel"><span class="skjult">Bolig </span>${trygg(bolig.id)}</h1>
        <p class="bs-fakta">${trygg(bolig.rooms)} rom, ${trygg(bolig.area)} m², ${trygg(bolig.floor)}. etasje</p>
        <p class="bs-mer">${sunName(bolig.sun)}. Utsikt mot ${trygg(bolig.view.toLowerCase())}.</p>
        ${boligforklaring(bolig, "bs-mer")}
        <p class="bs-pris">${money(bolig.price)}</p>
        ${besparelse(bolig, "bs-spar")}
        ${bolig.rooms > 2 ? `<p class="bs-eksempel">Bildene viser en toromsleilighet som eksempel.</p>` : ""}
        <div class="bs-gjor"></div>
        <details class="bs-naer"><summary>I nærheten</summary><ul>${tilbudPerProsjekt[prosjekt.id].map(s =>
          `<li><span>${trygg(s.navn)}</span><span>${trygg(s.minutter)} min</span></li>`).join("")}</ul></details>
      </aside>
      <div class="bs-bunn">
        <div class="bs-faner" role="group" aria-label="Velg rom">
          <button type="button" data-rom="hus">Hele boligen</button>
          ${Object.entries(ROM).map(([id, r]) => `<button type="button" data-rom="${id}">${r.navn}</button>`).join("")}
        </div>
        <div class="bs-sol">
          <input type="range" min="8" max="20" step="0.1" aria-label="Tid på dagen" style="--fra:${pst(fra)}%;--til:${pst(til)}%">
          <div class="bs-tider">${TIDER.map(([t, navn]) => `<button type="button" data-tid="${t}" style="left:${pst(t)}%">${navn}</button>`).join("")}</div>
        </div>
      </div>
    </section>`;
  }

  function monter(rot, bolig, opphav) {
    const $ = v => rot.querySelector(v), $$ = v => [...rot.querySelectorAll(v)];
    const flate = $(".bs-scene"), boks = $(".bs-boks"), filmer = $(".bs-filmer"), punktboks = $(".bs-punktboks"), skyver = $(".bs-sol input");
    const avbryt = new AbortController(), paa = {signal: avbryt.signal};
    const mus = [0, 0], musMaal = [0, 0], film = new Map();
    const syn = {k: 1, x: 0, y: 0};
    let sted = "hus", modus = "inn", opptatt = true, stopp = false, hoppOver = null, reise = null, forrige = 0, romAndel = 0, flytur = false;
    let tid = klem(state.hour, 8, 20), tidMaal = tid, W = 0, H = 0, bw = 0, bh = 0, dra = null;

    // ---------- kamera ----------
    function plass(m) {
      const smal = W < 900;
      if (m !== "hus" && m !== "land") return {k: m === "inn" ? 1.08 : 1.035, x: 0, y: 0};
      const [x0, x1, y0, y1] = [.1, .645, .11, .845];
      // På mobil dekker åpningen hele skjermen, men boligen lander der den skal stå etterpå.
      const bunn = rot.classList.contains("intro") ? Math.max(360, H * .58) : H;
      const felt = smal ? [10, W - 10, 70, bunn - 12] : m === "land" ? [W * .18, W * .82, 70, H - 106] : [Math.max(24, W * .03), W - 340 - W * .035, 84, H - 112];
      const k = Math.min(1.2, (felt[1] - felt[0]) / ((x1 - x0) * bw), (felt[3] - felt[2]) / ((y1 - y0) * bh));
      return {k,
        x: (felt[0] + felt[1]) / 2 - W / 2 - ((x0 + x1) / 2 - .5) * bw * k,
        y: (felt[2] + felt[3]) / 2 - H / 2 - ((y0 + y1) / 2 - .5) * bh * k};
    }
    function gaaTil(m, ms, kurve = glatt) {
      modus = m;
      if (rolig.matches || !ms) { reise = null; Object.assign(syn, plass(m)); }
      else reise = {fra: {...syn}, t0: performance.now(), ms, kurve};
    }
    function storrelse() {
      W = flate.clientWidth; H = flate.clientHeight;
      bw = Math.max(W, H * FORM); bh = bw / FORM;
      for (const b of [boks, filmer, punktboks]) Object.assign(b.style, {width: bw + "px", height: bh + "px", marginLeft: -bw / 2 + "px", marginTop: -bh / 2 + "px"});
      if (!reise) Object.assign(syn, plass(modus));
    }
    function tegn(naa) {
      if (stopp) return;
      requestAnimationFrame(tegn);
      const dt = Math.min(.05, (naa - forrige) / 1000 || .016);
      forrige = naa;
      if (reise) {
        const t = klem((naa - reise.t0) / reise.ms, 0, 1), e = reise.kurve(t), maal = plass(modus);
        for (const a of ["k", "x", "y"]) syn[a] = reise.fra[a] + (maal[a] - reise.fra[a]) * e;
        if (t === 1) reise = null;
      }
      const fri = flytur || rot.classList.contains("flyr") || rolig.matches ? 0 : 1;
      for (const a of [0, 1]) mus[a] = mykt(mus[a], musMaal[a] * fri, 4, dt);
      romAndel = mykt(romAndel, modus === "rom" ? 1 : 0, 3.5, dt);
      // I rommene kan man se seg rundt. Hele boligen vipper litt med musen.
      const px = -mus[0] * Math.max(0, (bw * syn.k - W) / 2 - 1) * romAndel, py = -mus[1] * Math.max(0, (bh * syn.k - H) / 2 - 1) * romAndel;
      const v = 1 - romAndel;
      // Rompunktene skaleres tilbake, så de er like store å trykke på uansett hvor liten boligen er.
      const motskala = (1 / syn.k).toFixed(3);
      if (motskala !== punktboks.dataset.motskala) { punktboks.dataset.motskala = motskala; punktboks.style.setProperty("--motskala", motskala); }
      punktboks.style.transform = filmer.style.transform = boks.style.transform = `translate(${(syn.x + px).toFixed(2)}px,${(syn.y + py).toFixed(2)}px) scale(${syn.k.toFixed(5)}) perspective(1500px) rotateY(${(mus[0] * 4 * v).toFixed(3)}deg) rotateX(${(-mus[1] * 3 * v).toFixed(3)}deg)`;
      if (Math.abs(tidMaal - tid) > .004) { tid = rolig.matches ? tidMaal : mykt(tid, tidMaal, 4.5, dt); visTid(); }
    }

    // ---------- sol ----------
    function visTid() {
      const [a, b, c, d] = SOL[bolig.sun], s = klem(Math.min((tid - a) / (b - a), (d - tid) / (d - c)), 0, 1), k = klem((tid - 17.5) / 1.5, 0, 1);
      const myk = v => v * v * (3 - 2 * v);
      rot.style.setProperty("--s", myk(s).toFixed(3));
      rot.style.setProperty("--k", myk(k).toFixed(3));
      rot.style.setProperty("--morgen", (klem((11 - tid) / 2, 0, 1) * (1 - myk(s))).toFixed(3));
      rot.style.setProperty("--ettermiddag", (klem(tid - 14.5, 0, 1) * (1 - myk(s)) * (1 - myk(k))).toFixed(3));
      rot.classList.toggle("natt", k > .5 && !rot.classList.contains("intro"));
      lysNaa();
      if (document.activeElement !== skyver || Math.abs(skyver.value - tidMaal) > .06) skyver.value = tid;
      const naermest = TIDER.reduce((x, y) => Math.abs(y[0] - tidMaal) < Math.abs(x[0] - tidMaal) ? y : x);
      $$("[data-tid]").forEach(x => x.setAttribute("aria-pressed", Number(x.dataset.tid) === naermest[0]));
      skyver.setAttribute("aria-valuetext", `Klokken ${Math.round(tidMaal)}${s > .3 ? ", sol inn i boligen" : ""}`);
    }
    function lysNaa() {
      const merke = $(".bs-lys-naa"), sol = sted !== "bad" && solNaa(bolig, tidMaal), tekst = lystekst(sted, sol);
      if (merke.textContent !== tekst) merke.textContent = tekst;
      merke.classList.toggle("sol", sol);
      document.body.classList.toggle("bs-lys", !rot.classList.contains("i-rom") && !rot.classList.contains("natt"));
    }
    function settTid(t) { tidMaal = klem(Number(t), 8, 20); state.hour = Math.round(tidMaal); save(); visTid(); }

    // ---------- bilder og film ----------
    function last(s) { $$(`[data-sted=${s}] img[data-src]`).forEach(i => { i.src = i.dataset.src; i.removeAttribute("data-src"); }); }
    const klart = s => { last(s); return Promise.all($$(`[data-sted=${s}] img`).map(i => i.decode().catch(() => {}))); };
    const bilde = s => $$(".bs-sted").forEach(e => e.classList.toggle("vis", e.dataset.sted === s));
    function vis(s, farger = true) {
      sted = s;
      $$(".bs-faner button").forEach(b => {
        b.setAttribute("aria-pressed", b.dataset.rom === s);
        if (b.dataset.rom === s) b.parentElement.scrollTo({left: b.offsetLeft - 40, behavior: "smooth"});
      });
      if (farger) tema(s);
    }
    // Lyst rundt hele boligen, mørkt glass i rommene.
    function tema(s) {
      rot.classList.toggle("i-rom", s !== "hus");
      rot.classList.toggle("i-bad", s === "bad");
      lysNaa();
      $(".bs-ut span").textContent = s === "hus" ? "Tilbake til bygget" : "Hele boligen";
    }
    function hentFilm(navn) {
      if (film.has(navn)) return film.get(navn);
      const v = document.createElement("video");
      Object.assign(v, {muted: true, playsInline: true, preload: "auto", src: `${MAPPE}film/${navn}.mp4`});
      v.setAttribute("aria-hidden", "true");
      filmer.append(v); film.set(navn, v);
      return v;
    }
    // Spiller en film oppå bildene. «steg» er ting som skal skje underveis: [tid i ms, funksjon]. Negativ tid regnes fra slutten.
    async function spill(v, steg) {
      let ferdig;
      const slutt = new Promise(ok => ferdig = ok), klokker = [];
      v.onended = v.onerror = ferdig;
      hoppOver = ferdig;
      try {
        if (v.paused) v.currentTime = 0;
        await Promise.race([v.play(), vent(4000).then(() => { throw new Error("Filmen startet ikke"); })]);
        await new Promise(ok => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(ok) : setTimeout(ok, 60));
        v.classList.add("vis");
        for (const [t, f] of steg) klokker.push(setTimeout(() => stopp || f(), t < 0 ? v.duration * 1000 + t : t));
        await Promise.race([slutt, vent(v.duration * 1000 + 2500)]);
      } catch { /* Uten film går vi rett til bildet. */ }
      klokker.forEach(clearTimeout);
      hoppOver = null;
    }
    function fjernFilm(v) {
      v.classList.add("bort");
      setTimeout(() => { v.classList.remove("vis", "bort"); v.pause(); }, 420);
    }
    function varmFarge(v, navn) {
      // Dagslysfilmene får samme varme farge som bildene når ettermiddagssolen står inn. Den lyse bakgrunnen rundt boligen skal ikke farges.
      v.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel());
      if (navn[0] !== "d" || SOL[bolig.sun][4] !== "E" || tid < 15 || tid > 18) return;
      const varm = "sepia(.5) saturate(1.75) hue-rotate(-12deg) brightness(.98)", av = "sepia(0) saturate(1) hue-rotate(0deg) brightness(1)";
      v.animate(navn.endsWith("ut") ? [{filter: varm}, {filter: varm, offset: .2}, {filter: av, offset: .5}, {filter: av}] : [{filter: av}, {filter: av, offset: .4}, {filter: varm, offset: .65}, {filter: varm}], {duration: v.duration * 1000 || 2500, fill: "forwards"});
    }
    const lys = () => tidMaal > 18.2 ? "k" : "d";
    function forbered() {
      if (stopp) return;
      // Ett rom om gangen, så siden aldri hakker.
      Object.keys(ROM).forEach((r, i) => setTimeout(() => {
        if (stopp || opptatt) return;
        last(r);
        if (sted === "hus") hentFilm(`${lys()}-${r}`);
      }, i * 160));
      if (sted !== "hus") hentFilm(`${lys()}-${sted}-ut`);
    }
    function klarForValg(ja) { opptatt = !ja; rot.classList.toggle("klar", ja); if (ja) setTimeout(forbered, 500); }

    async function gaa(s) {
      if (opptatt || s === sted) return;
      const fra = sted, fly = !rolig.matches && (fra === "hus" || s === "hus");
      klarForValg(false);
      await klart(s);
      if (stopp) return;
      if (fly) {
        gaaTil(s === "hus" ? "hus" : "rom", s === "hus" ? 1900 : 1300);
        rot.classList.add("flyr");
        const navn = s === "hus" ? `${lys()}-${fra}-ut` : `${lys()}-${s}`, v = hentFilm(navn);
        varmFarge(v, navn);
        // Fargene på knappene og kortet byttes når den lyse bakgrunnen er ute av eller inne i bildet.
        const inne = (s === "hus" ? fra : s) === "bad" ? .72 : .38;
        vis(s, false);
        await spill(v, [[340, () => bilde(s)], [(s === "hus" ? .95 - inne : inne) * (v.duration || 2.7) * 1000, () => tema(s)]]);
        if (stopp) return;
        vis(s); bilde(s); fjernFilm(v);
        rot.classList.remove("flyr");
      } else {
        // Fra rom til rom, eller når brukeren har bedt om mindre bevegelse.
        vis(s); bilde(s); gaaTil(s === "hus" ? "hus" : "rom", 0);
        await vent(rolig.matches ? 60 : 450);
      }
      if (!stopp) klarForValg(true);
    }

    // ---------- åpning ----------
    // Hvor fasaden står i filmen etter s sekunder. Samme tall som i _arbeid/overgang/bygg.py.
    function fasade(s, p, forhold) {
      const e = klem(s / .4, 0, 1), b = 1.62 * Math.exp(.42 * (1 - (1 - e) ** 2)) * bw * p.k;
      return {b, y: H / 2 - bh * p.k / 2 + (1.22 * (.28 * e + .72 * e ** 1.9) - .02) * bh * p.k + b * forhold / 2};
    }
    async function aapne() {
      vis("hus"); last("hus"); visTid();
      if (!opphav || rolig.matches) {
        opphav?.forside?.fjern();
        bilde("hus"); gaaTil("hus", 0);
        await klart("hus");
        return klarForValg(true);
      }
      flytur = true;
      gaaTil("inn", 0);
      const {forside, felt} = opphav, v = varm(), loft = document.createElement("div"), p = plass("inn");
      v.classList.remove("vis", "bort");
      v.pause(); v.currentTime = 0;
      filmer.append(v);
      const bilder = klart("hus"), slutt = new Promise(ok => v.onended = v.onerror = ok);
      const linje = document.createElement("div");
      const inni = () => v.currentTime - FORAN;
      if (forside && felt) {
        // Kameraet flyr rett mot etasjen i økende fart. På vei inn tar et skarpt nærbilde over for bygget.
        forside.rot.classList.add("bs-bak"); forside.rot.inert = true; flate.prepend(forside.rot);
        await naerbilde.decode().catch(() => {});
        if (stopp) return;
        const forhold = naerbilde.naturalHeight / naerbilde.naturalWidth || .38, b1 = fasade(0, p, forhold).b;
        loft.className = "bs-loft";
        loft.append(naerbilde, document.createElement("i"));
        Object.assign(loft.style, {width: b1 + "px", height: b1 * forhold + "px", left: -b1 / 2 + "px", top: -b1 * forhold / 2 + "px"});
        linje.className = "bs-linje"; linje.ariaHidden = "true"; linje.innerHTML = "<p><b>1</b> etasje</p>";
        flate.append(loft, linje);
        const teller = linje.querySelector("b");
        const b0 = felt.width, x0 = felt.x + felt.width / 2, y0 = felt.y + felt.height / 2, tid0 = performance.now(), TID = 860;
        v.play().catch(() => {});
        // Fasaden heller på bildet. Nærbildet følger hellingen og rettes opp på vei inn.
        const helling = TUR.helling[0] - TUR.helling[1] * (prosjekt.etasjer + .5 - bolig.floor) / prosjekt.etasjer;
        await new Promise(ok => {
          const steg = naa => {
            const gaatt = naa - tid0, t = klem(gaatt / TID, 0, 1), g = .26 * t + .74 * t ** 2.2, f = 1 - (1 - g) ** 2;
            // Nærbildet følger filmen til den vises, så skjøten ikke synes.
            const m = fasade(inni(), p, forhold);
            const b = b0 * (m.b / b0) ** g, x = x0 + (W / 2 - x0) * f, y = y0 + (m.y - y0) * f, s = klem((b / b0 - 1.15) / 1.9, 0, 1);
            forside.styr(bolig.id, x, y, b * .965);
            loft.style.transform = `translate(${x}px,${y}px) scale(${b / b1}) rotate(${(helling * (1 - glatt(klem((t - .5) / .5, 0, 1)))).toFixed(3)}deg)`;
            loft.style.opacity = s * s * (3 - 2 * s);
            linje.style.transform = `translateY(${y - b * forhold * .44}px)`;
            linje.style.opacity = Math.min(1, t / .12) * klem((.86 - t) / .2, 0, 1);
            const n = String(Math.max(1, Math.round(bolig.floor * Math.min(1, t / .5))));
            if (teller.textContent !== n) teller.textContent = n;
            (t < 1 || inni() < .012 && gaatt < TID + 1500) && !stopp ? requestAnimationFrame(steg) : ok();
          };
          steg(tid0);
        });
      } else { v.currentTime = FORAN; v.play().catch(() => {}); }
      if (stopp) return;
      // Gjennom fasaden, opp og rundt. Kameraet trekker seg tilbake i én bevegelse og stopper sammen med filmen.
      v.classList.add("vis");
      rot.classList.add("gjennom"); forside?.stans();
      const bremse = t => 1 - (1 - t) ** 3 * (1 + 3 * t);
      setTimeout(() => stopp || gaaTil("land", 1050, bremse), Math.max(0, 380 - inni() * 1000));
      await Promise.all([bilder, Promise.race([slutt, vent(3000)])]);
      if (stopp) return;
      // Boligen har landet som en hvit modell. Den står helt stille et øyeblikk før fargene og kortet kommer.
      bilde("hus"); rot.classList.add("landet");
      loft.remove(); linje.remove(); forside?.fjern(); forside?.rot.remove();
      rot.offsetWidth; // Stillbildet må ligge helt klart under før filmen tones bort.
      v.classList.add("bort");
      setTimeout(() => v.remove(), 400);
      await Promise.race([vent(750), new Promise(ok => hoppOver = ok)]);
      hoppOver = null;
      if (stopp) return;
      flytur = false;
      rot.classList.remove("intro", "landet", "gjennom");
      visTid();
      if (W < 900) { modus = "hus"; storrelse(); }
      requestAnimationFrame(() => requestAnimationFrame(() => stopp || modus !== "land" || gaaTil("hus", 1100)));
      document.body.classList.remove("bs-intro");
      klarForValg(true);
    }

    // ---------- styring ----------
    rot.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") {
        if (dra) musMaal[0] = klem(dra.m - (e.clientX - dra.x) / W * 2.2, -1, 1);
        return;
      }
      musMaal[0] = e.clientX / innerWidth * 2 - 1; musMaal[1] = e.clientY / innerHeight * 2 - 1;
    }, paa);
    flate.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" && modus === "rom") dra = {x: e.clientX, m: musMaal[0]};
      if (flytur || modus === "hus" && opptatt) hoppOver?.();
    }, paa);
    for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => dra = null, paa);
    rot.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") musMaal[0] = musMaal[1] = 0; }, paa);
    rot.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.rom) { if (matchMedia("(hover: none)").matches) musMaal[0] = 0; gaa(b.dataset.rom); }
      else if (b.dataset.tid) { settTid(b.dataset.tid); forbered(); }
      else if (b.classList.contains("bs-ut")) sted === "hus" ? visit(1) : gaa("hus");
    }, paa);
    skyver.addEventListener("input", () => settTid(skyver.value), paa);
    skyver.addEventListener("change", forbered, paa);
    addEventListener("keydown", e => { if (e.key === "Escape" && !document.querySelector("dialog[open]") && sted !== "hus") gaa("hus"); }, paa);
    new ResizeObserver((_, o) => stopp ? o.disconnect() : storrelse()).observe(flate);

    function oppdater() {
      const lagret = state.favorites.includes(bolig.id), n = state.favorites.length;
      $(".bs-gjor").innerHTML = lagret
        ? `<button type="button" class="fs-btn" data-action="${n > 1 ? "compare" : "rank"}">${n > 1 ? `Sammenlign ${n} favoritter` : "Gå videre med " + trygg(bolig.id)}</button>
          <button type="button" class="fs-heart on" data-action="favorite" data-id="${trygg(bolig.id)}" aria-pressed="true" aria-label="Fjern fra favoritter">${icon("heart")}</button>`
        : `<button type="button" class="fs-btn" data-action="favorite" data-id="${trygg(bolig.id)}">Legg til i favoritter</button>`;
    }

    storrelse(); oppdater(); requestAnimationFrame(tegn); aapne();
    return {
      rot, id: bolig.id, oppdater,
      fjern() { stopp = true; avbryt.abort(); document.body.classList.remove("bs-lys", "bs-intro"); opphav?.forside?.fjern(); film.forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); }); }
    };
  }

  return {
    passer, varm,
    // Kalles rett før forsiden byttes ut, så boligen kan løftes ut derfra.
    loft(bolig) { start = passer(bolig) ? {id: bolig.id, felt: fjordscene.felt(bolig.id), forside: fjordscene.overlat()} : null; },
    vis(main, bolig) {
      document.body.classList.add("fs-on");
      if (scene?.rot.isConnected && scene.id === bolig.id) return scene.oppdater();
      scene?.fjern();
      const opphav = start?.id === bolig.id ? start : null;
      start = null;
      main.innerHTML = html(bolig);
      if (opphav && !rolig.matches) { main.querySelector(".bs").classList.add("intro"); document.body.classList.add("bs-intro"); }
      scene = monter(main.querySelector(".bs"), bolig, opphav);
    },
    skjul() { scene?.fjern(); scene = null; },
    // Til sammenligningen: hvilke valg som finnes, og riktig bilde av en bolig på et sted og en tid.
    valg: () => ({rom: [["hus", "Hele boligen"], ...Object.entries(ROM).map(([id, r]) => [id, r.navn])], tider: TIDER}),
    bilde(bolig, sted, tid) {
      if (!passer(bolig)) return {src: prosjekt.bilde, alt: prosjekt.bildeAlt, sted: "bygg", lys: "", sol: false};
      const sol = sted !== "bad" && solNaa(bolig, tid), morkt = tid >= 20 || sted === "bad";
      return {
        src: `${MAPPE}${sted}-${morkt ? "K" : sol ? SOL[bolig.sun][4] : "N"}.webp`, sted, sol,
        alt: sted === "hus" ? `Bolig ${bolig.id} sett ovenfra uten tak` : ROM[sted].alt,
        lys: lystekst(sted, sol),
        toning: sted === "bad" || sol ? "" : tid >= 20 ? (sted === "hus" ? "natt" : "natt-rom") : tid < 12 ? "morgen" : tid >= 15 ? "ettermiddag" : ""
      };
    }
  };
})();
