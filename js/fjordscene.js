"use strict";

// Forsiden til prosjektene: invitasjon og boligkart i samme bilde.
// Brukes av app.js. Scenen leser boliger, filtre og favoritter derfra. Bygningen er beskrevet i prosjekter.js.
const fjordscene = (() => {
  const BILDE = 2752 / 1536;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)");
  const mykt = (fra, til, fart, dt) => fra + (til - fra) * (1 - Math.exp(-fart * dt));

  // ---------- fra bilde til fasade og tilbake ----------
  function homografi(fra, til) {
    const m = [];
    fra.forEach(([x, y], i) => {
      const [u, v] = til[i];
      m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    });
    for (let i = 0; i < 8; i++) {
      let p = i;
      for (let r = i + 1; r < 8; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r;
      [m[i], m[p]] = [m[p], m[i]];
      for (let r = 0; r < 8; r++) if (r !== i) {
        const f = m[r][i] / m[i][i];
        for (let k = i; k < 9; k++) m[r][k] -= f * m[i][k];
      }
    }
    return [...m.map((rad, i) => rad[8] / rad[i]), 1];
  }
  const bruk = (h, x, y) => {
    const w = h[6] * x + h[7] * y + h[8];
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  };
  // Settes fra prosjektet når scenen vises første gang.
  let KOLONNER, HOYRE, E, tilFasade, tilBilde;
  function klargjor() {
    const {hjorner, kolonner} = prosjekt.bygning;
    E = prosjekt.etasjer;
    KOLONNER = kolonner;
    HOYRE = hjorner[1][0];
    const fasade = [[0, 0], [4, 0], [4, E], [0, E]];
    tilFasade = homografi(hjorner, fasade);
    tilBilde = homografi(fasade, hjorner);
  }

  // ---------- grafikk ----------
  const VERT = `#version 300 es
in vec2 p; out vec2 s; void main(){ s = p*.5+.5; s.y = 1.-s.y; gl_Position = vec4(p,0,1); }`;
  const tall = v => v.toFixed(4);
  const frag = (k = KOLONNER.map(tall), N = E * 4) => `#version 300 es
precision highp float;
in vec2 s; out vec4 ut;
uniform sampler2D farge, lys, data;
uniform vec4 syn, felt; uniform vec2 mus, px; uniform float tid, demp, inn; uniform mat3 H; uniform float paa[${N}];
const float PIV = .47;
float ujevn(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv = syn.xy + s*syn.zw, maal = uv;
  // Dybde: bygget står stille, det bak og foran flytter seg med musen.
  float z = 1.;
  for (int i=0;i<14;i++){ maal = uv + (z-PIV)*mus; if (texture(data, maal).r >= z-.035) break; z -= .0715; }
  vec2 q = clamp(maal, .0005, .9995);
  float vann = texture(data, q).g * smoothstep(.56,.62,q.y);
  float naer = smoothstep(.8,1.,q.y);
  q.x += vann*(sin(q.y*(620.-380.*naer)+tid*1.3)+.6*sin(q.y*240.+q.x*38.-tid*.9))*mix(.00035,.0011,naer);
  q.y += vann*sin(q.x*70.+tid*.8+q.y*160.)*mix(.0002,.0008,naer);
  vec3 c = texture(farge, q).rgb;
  vec3 L = texture(lys, clamp((q-felt.xy)/(felt.zw-felt.xy), 0., 1.)).rgb;
  vec3 f = H*vec3(q,1.); f.xy /= f.z;
  vec2 k = f.xy;
  float kol = k.x<${k[1]}?0.: k.x<${k[2]}?1.: k.x<${k[3]}?2.:3., rad = floor(k.y);
  vec2 w = fwidth(k);
  float maske = 0.;
  if (k.x>-.02 && k.x<4.02 && k.y>=0. && k.y<${tall(E)}) {
    int id = int((${tall(E - 1)}-rad)*4.+kol);
    float a = paa[id];
    // Lyset slår seg på fra gulvet og opp.
    maske = a * smoothstep(1.25-a*1.5, 1.6-a*1.5, fract(k.y)+.35);
    maske *= smoothstep(-.02,.02,k.x)*smoothstep(4.02,3.98,k.x)*smoothstep(.35,.75,texture(data,q).b); // Himmelen ved siden av bygget lyser aldri.
  }
  float graa = dot(c, vec3(.3,.59,.11));
  vec3 rolig = mix(c, vec3(graa)*vec3(.6,.86,1.2), .16)*mix(.84, .52, texture(data,q).b);
  vec3 ferdig = mix(c, rolig, demp*(1.-maske));
  ferdig = mix(ferdig, L*1.08+L*L*.16, maske);
  // Glød og lyslinje rundt boligen som er valgt.
  vec3 gull = vec3(1.,.70,.33);
  for (int i=0;i<${N};i++){
    float a = smoothstep(.62,1.,paa[i]); if (a<.004) continue;
    float r = ${tall(E - 1)}-float(i/4); int ki = i%4;
    vec2 x = ki==0?vec2(0.,${k[1]}):ki==1?vec2(${k[1]},${k[2]}):ki==2?vec2(${k[2]},${k[3]}):vec2(${k[3]},4.);
    vec2 d = vec2(max(max(x.x-k.x, k.x-x.y),0.)*${tall(prosjekt.bygning.forhold)}, max(max(r-k.y, k.y-r-1.),0.));
    float ute = length(d);
    ferdig += gull*a*(.16*exp(-ute*2.6)*step(.0001,ute) + .05*exp(-ute*.85));
    float kant = exp(-pow(abs(k.y-(r+.985))/max(.012,w.y*1.3),2.));
    // Lyslinjen stopper ved kanten av bygget og slukkes når kameraet er tett på.
    kant *= smoothstep(-.02,.02,k.x)*smoothstep(4.02,3.98,k.x)*smoothstep(.16,.28,syn.z);
    ferdig += gull*a*kant*exp(-d.x*2.1)*.9;
    // Speiling i vannet
    float sp = vann*naer*exp(-d.x*1.5)*mix(.35,.9,r/${tall(E - 1)});
    ferdig += (max(L-c,0.)*1.1+gull*.035)*a*sp;
  }
  // Litt mørkere bak tekst og nederst.
  float venstre = smoothstep(.42,.0,s.x)*.26;
  ferdig *= 1.-venstre*smoothstep(1.,.25,abs(s.y-.45)*1.6);
  ferdig *= 1.-.42*smoothstep(.78,1.,s.y)-.22*smoothstep(.16,0.,s.y);
  ferdig *= inn;
  ferdig += (ujevn(gl_FragCoord.xy+fract(tid))-.5)/190.;
  ut = vec4(ferdig,1.);
}`;

  let scene = null;

  const bildeFra = src => new Promise((ok, feil) => {
    const b = new Image();
    b.onload = () => ok(b);
    b.onerror = feil;
    b.src = src;
  });
  let bilder;
  function hentBilder() {
    bilder ??= new Promise((ok, feil) => {
      const s = document.createElement("script");
      s.src = prosjekt.bygning.data;
      s.onload = ok;
      s.onerror = feil;
      document.head.append(s);
    }).then(() => Promise.all(["farge", "lys", "data"].map(n => bildeFra(window[prosjekt.bygning.navn][n]))));
    return bilder;
  }

  function lagGrafikk(canvas, kilder) {
    const gl = canvas.getContext("webgl2", {antialias: false, alpha: false, powerPreference: "high-performance"});
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, kode] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag()]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, kode);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; }
      gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const plass = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(plass);
    gl.vertexAttribPointer(plass, 2, gl.FLOAT, false, 0, 0);
    const u = new Proxy({}, {get: (lager, n) => lager[n] ??= gl.getUniformLocation(program, n)});
    kilder.forEach((bilde, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bilde);
      if (i < 2) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i < 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(u[["farge", "lys", "data"][i]], i);
    });
    gl.uniform4fv(u.felt, window[prosjekt.bygning.navn].lysfelt);
    gl.uniformMatrix3fv(u.H, true, tilFasade);
    return {gl, u};
  }

  // ---------- innhold ----------
  const strek = d => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${d}"/></svg>`;
  const PLUSS = strek("M12 5v14M5 12h14"), MINUS = strek("M5 12h14"), KRYSS = strek("M6 6l12 12M18 6 6 18");
  const valg = (liste, valgt) => liste.map(([v, t]) => `<option value="${trygg(v)}"${v === valgt ? " selected" : ""}>${trygg(t)}</option>`).join("");

  function html() {
    const f = state.filters;
    const knapper = apartments.map(a => `<button type="button" class="fs-unit" data-unit="${trygg(a.id)}" tabindex="-1"></button>`).join("");
    return `<section class="fs" aria-labelledby="fs-tittel">
      <div class="fs-stage">
        <img class="fs-poster" src="${trygg(prosjekt.bilde)}" alt="${trygg(prosjekt.bygning.alt)}">
        <canvas aria-hidden="true"></canvas>
        <div class="fs-units" role="group" aria-label="Leilighetene i bygget. Bruk piltastene for å flytte deg.">${knapper}</div>
        <div class="fs-card" aria-live="polite"></div>
        <div class="fs-zoom" role="group" aria-label="Zoom i bildet">
          <button type="button" data-zoom="inn" aria-label="Zoom inn">${PLUSS}</button>
          <button type="button" data-zoom="ut" aria-label="Zoom ut" disabled>${MINUS}</button>
        </div>
      </div>
      <div class="fs-intro">
        <h1 id="fs-tittel">${trygg(prosjekt.navn)}</h1>
        <p>Nå kan du velge boligen din. ${matchMedia("(hover: none)").matches ? "Trykk på en veranda for å se leiligheten. Knip med to fingre for å zoome." : "Pek på en veranda for å se leiligheten."}</p>
      </div>
      <div class="fs-bar">
        <div class="fs-filters" role="group" aria-label="Filtrer boligene">
          <label><span>Rom</span><select data-filter="rooms">${valg([["all", "Alle"], ...roomChoices().map(r => [r, r + " rom"])], f.rooms)}</select></label>
          <label><span>Makspris</span><select data-filter="price">${valg([["all", "Alle"], ["4500000", "4,5 mill."], ["5000000", "5 mill."], ["6000000", "6 mill."]], f.price)}</select></label>
          <label><span>Størrelse</span><select data-filter="minArea">${valg([["all", "Alle"], ...minAreas.map(m => [m, "Fra " + m + " m²"])], f.minArea)}</select></label>
          <label><span>Sol</span><select data-filter="sun">${valg([["all", "Alle"], ["morning", "Morgen"], ["day", "Midt på dagen"], ["evening", "Ettermiddag"]], f.sun)}</select></label>
          <button type="button" class="fs-clear" data-action="clear-filters" hidden></button>
        </div>
        <div class="fs-next"></div>
      </div>
    </section>`;
  }

  function kort(bolig, valgt) {
    const lagret = state.favorites.includes(bolig.id);
    return `${valgt ? `<button type="button" class="fs-lukk" aria-label="Lukk">${KRYSS}</button>` : ""}<p class="fs-num">${trygg(bolig.id)}</p>
      <p class="fs-meta">${trygg(bolig.rooms)} rom, ${trygg(bolig.area)} m² <span>${sunName(bolig.sun)}</span></p>
      <p class="fs-price">${money(bolig.price)}</p>
      ${boligforklaring(bolig, "fs-meta")}
      ${valgt ? `<div class="fs-do">
        <button type="button" class="fs-btn" data-action="detail" data-id="${trygg(bolig.id)}">Se boligen</button>
        <button type="button" class="fs-heart${lagret ? " on" : ""}" data-action="favorite" data-id="${trygg(bolig.id)}" aria-pressed="${lagret}" aria-label="${lagret ? "Fjern fra" : "Legg til i"} favoritter">${icon("heart")}</button>
      </div>` : ""}`;
  }

  // ---------- scenen ----------
  function monter(rot) {
    const $ = v => rot.querySelector(v);
    const stage = $(".fs-stage"), canvas = $("canvas"), card = $(".fs-card");
    const knapper = [...rot.querySelectorAll(".fs-unit")];
    const avbryt = new AbortController(), paa = {signal: avbryt.signal};
    const lys = new Float32Array(apartments.length), musMaal = [0, 0], mus = [0, 0];
    const syn = {x: 0, y: 0, w: 1, h: 1, zoom: 1.0};
    // Zoom og flytting fra brukeren (mobil). midt er punktet i bildet som står midt på skjermen.
    const MAKS_ZOOM = 3, bruker = {zoom: 1, midt: null};
    let bredde = 0, hoyde = 0, over = null, valgt = null, demp = 0, grafikk = null, start = 0, forrige = 0, vistKort = "", treff = null, stopp = false;

    const indeks = id => (Math.floor(id / 100) - 1) * 4 + id % 100 - 1;
    const aktiv = () => valgt ?? over;
    const midt = id => {
      const i = indeks(id), k = i % 4;
      return bruk(tilBilde, (KOLONNER[k] + KOLONNER[k + 1]) / 2, E - .5 - Math.floor(i / 4));
    };
    const tilSkjerm = ([x, y]) => [(x - syn.x) / syn.w * bredde, (y - syn.y) / syn.h * hoyde];

    function regnSyn() {
      if (syn.styrt) return;
      const form = bredde / hoyde, w = Math.min(1, form / BILDE) * .972 / (syn.zoom * bruker.zoom), h = w * BILDE / form;
      let cx = form < 1.5 ? .605 : .5, cy = .49;
      if (bruker.midt) [cx, cy] = bruker.midt;
      else if (valgt || syn.zoom > 1.001) {
        const [mx, my] = syn.fokus ?? [.6, .5], t = 1 - 1 / syn.zoom;
        cx += (mx - cx) * t; cy += (my - cy) * t;
      }
      syn.w = w; syn.h = h;
      syn.x = Math.min(.986 - w, Math.max(.014, cx - w / 2));
      syn.y = Math.min(.986 - h, Math.max(.014, cy - h / 2));
      if (bruker.midt) bruker.midt = [syn.x + w / 2, syn.y + h / 2];
    }
    // Zoomer rundt punktet (sx, sy) på skjermen, så det samme stedet i bildet blir liggende under fingrene.
    function settZoom(ny, sx = bredde / 2, sy = hoyde / 2) {
      ny = Math.min(MAKS_ZOOM, Math.max(1, ny));
      if (Math.abs(ny - bruker.zoom) < .001) return;
      const ix = syn.x + sx / bredde * syn.w, iy = syn.y + sy / hoyde * syn.h, f = bruker.zoom / ny;
      const w = syn.w * f, h = syn.h * f;
      bruker.zoom = ny > 1.001 ? ny : 1;
      bruker.midt = bruker.zoom > 1 ? [ix - sx / bredde * w + w / 2, iy - sy / hoyde * h + h / 2] : null;
      nyttSyn();
    }
    function panorer(dx, dy) {
      if (!bruker.midt) return;
      bruker.midt = [bruker.midt[0] - dx / bredde * syn.w, bruker.midt[1] - dy / hoyde * syn.h];
      nyttSyn();
    }
    function nyttSyn() {
      regnSyn(); plasserKnapper(); plasserKort();
      stage.classList.toggle("zoomet", bruker.zoom > 1);
      $('[data-zoom="ut"]').disabled = bruker.zoom <= 1;
      $('[data-zoom="inn"]').disabled = bruker.zoom >= MAKS_ZOOM;
    }
    function storrelse() {
      bredde = stage.clientWidth; hoyde = stage.clientHeight;
      const tetthet = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(bredde * tetthet); canvas.height = Math.round(hoyde * tetthet);
      regnSyn(); plasserKnapper(); plasserKort();
    }
    function plasserKnapper() {
      knapper.forEach((b, i) => {
        const k = i % 4, r = E - 1 - Math.floor(i / 4);
        const p = [[k, r], [k + 1, r], [k + 1, r + 1], [k, r + 1]].map(([a, v]) => tilSkjerm(bruk(tilBilde, KOLONNER[a], v)));
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
        Object.assign(b.style, {left: x + "px", top: y + "px", width: Math.max(...xs) - x + "px", height: Math.max(...ys) - y + "px"});
      });
    }
    function plasserKort() {
      const id = aktiv();
      if (!id || bredde < 900) { card.style.transform = ""; return; }
      const [, y] = tilSkjerm(midt(id)), [hx] = tilSkjerm([HOYRE, .5]);
      const h = card.offsetHeight, w = card.offsetWidth;
      const x = Math.min(bredde - w - 20, hx + 30);
      card.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(84, Math.min(hoyde - h - 110, y - 46)))}px)`;
    }
    function visKort() {
      const id = aktiv(), nokkel = id + "|" + valgt + "|" + state.favorites;
      card.classList.toggle("vis", Boolean(id));
      card.classList.toggle("valgt", Boolean(valgt));
      rot.classList.toggle("har-kort", Boolean(valgt));
      if (id && nokkel !== vistKort) { card.innerHTML = kort(lookup(id), Boolean(valgt)); vistKort = nokkel; }
      plasserKort();
    }
    function finn(e) {
      const r = stage.getBoundingClientRect();
      const [u, v] = bruk(tilFasade, syn.x + (e.clientX - r.left) / r.width * syn.w, syn.y + (e.clientY - r.top) / r.height * syn.h);
      if (u < 0 || u >= 4 || v < 0 || v >= E) return null;
      const id = String((E - Math.floor(v)) * 100 + KOLONNER.findIndex((k, i) => u < KOLONNER[i + 1]) + 1);
      return !treff || treff.has(id) ? id : null;
    }
    function settOver(id) { if (id !== over) { over = id; stage.classList.toggle("treffer", Boolean(id)); visKort(); } }
    function velg(id) {
      valgt = id;
      if (id && boligscene.passer(lookup(id))) boligscene.varm();
      if (id) syn.fokus = [bredde < 900 ? midt(id)[0] : HOYRE, midt(id)[1]];
      knapper.forEach(b => b.setAttribute("aria-pressed", b.dataset.unit === id));
      visKort();
    }

    rot.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      musMaal[0] = e.clientX / innerWidth * 2 - 1; musMaal[1] = e.clientY / innerHeight * 2 - 1;
      settOver(e.target.closest(".fs-card, .fs-bar") ? over : finn(e));
    }, paa);
    rot.addEventListener("pointerleave", () => { musMaal[0] = musMaal[1] = 0; settOver(null); }, paa);
    // Knip med to fingre for å zoome. Når bildet er zoomet inn, flytter én finger det.
    const fingre = new Map();
    let knip = null, dro = false, trykkStart = null;
    stage.addEventListener("pointerdown", e => {
      if (e.pointerType !== "touch" || e.target.closest(".fs-card, .fs-zoom")) return;
      fingre.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingre.size === 2) {
        const [a, b] = [...fingre.values()];
        knip = {d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: bruker.zoom};
        dro = true;
      } else if (fingre.size === 1) { dro = false; trykkStart = [e.clientX, e.clientY]; }
    }, paa);
    stage.addEventListener("pointermove", e => {
      const forrigePunkt = fingre.get(e.pointerId);
      if (!forrigePunkt) return;
      fingre.set(e.pointerId, [e.clientX, e.clientY]);
      if (knip && fingre.size >= 2) {
        const [a, b] = [...fingre.values()], r = stage.getBoundingClientRect();
        settZoom(knip.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / knip.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      } else if (bruker.zoom > 1) {
        if (!dro && Math.hypot(e.clientX - trykkStart[0], e.clientY - trykkStart[1]) > 8) dro = true;
        if (dro) panorer(e.clientX - forrigePunkt[0], e.clientY - forrigePunkt[1]);
      }
    }, paa);
    const slipp = e => { fingre.delete(e.pointerId); if (fingre.size < 2) knip = null; };
    stage.addEventListener("pointerup", slipp, paa);
    stage.addEventListener("pointercancel", slipp, paa);

    stage.addEventListener("click", e => {
      const zoom = e.target.closest("[data-zoom]");
      if (zoom) return settZoom(bruker.zoom * (zoom.dataset.zoom === "inn" ? 1.6 : 1 / 1.6));
      if (e.target.closest(".fs-lukk")) return velg(null);
      if (e.target.closest(".fs-card")) return;
      if (dro) { dro = false; return; }
      const id = e.target.dataset.unit ?? finn(e);
      velg(id === valgt ? null : id);
    }, paa);
    addEventListener("keydown", e => { if (e.key === "Escape") velg(null); }, paa);
    $(".fs-units").addEventListener("keydown", e => {
      const steg = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: 4, ArrowDown: -4}[e.key];
      const ny = steg && knapper[knapper.indexOf(e.target) + steg];
      if (!steg) return;
      e.preventDefault();
      if (ny) { knapper.forEach(b => b.tabIndex = -1); ny.tabIndex = 0; ny.focus(); }
    }, paa);
    $(".fs-units").addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) { if (valgt) velg(null); settOver(e.target.dataset.unit); } }, paa);
    new ResizeObserver((_, obs) => stopp ? obs.disconnect() : storrelse()).observe(stage);

    function oppdater() {
      const aktivtFilter = hasActiveFilters(state.filters), liste = matches();
      treff = aktivtFilter ? new Set(liste.map(a => a.id)) : null;
      if (valgt && treff && !treff.has(valgt)) velg(null);
      if (over && treff && !treff.has(over)) over = null;
      rot.querySelectorAll("[data-filter]").forEach(s => s.value = state.filters[s.dataset.filter]);
      const nullstill = $(".fs-clear");
      nullstill.hidden = !aktivtFilter;
      nullstill.textContent = liste.length ? `Vis alle, ${liste.length} passer` : "Ingen passer, vis alle";
      knapper.forEach(b => {
        const a = lookup(b.dataset.unit), fav = state.favorites.includes(a.id);
        b.disabled = Boolean(treff && !treff.has(a.id));
        b.classList.toggle("fav", fav);
        b.setAttribute("aria-label", `Bolig ${a.id}, ${a.rooms} rom, ${a.area} m², ${money(a.price)}${fav ? ", i favoritter" : ""}`);
      });
      const forste = knapper.find(b => b.tabIndex === 0 && !b.disabled) ?? knapper.find(b => !b.disabled);
      knapper.forEach(b => b.tabIndex = b === forste ? 0 : -1);
      const n = state.favorites.length;
      $(".fs-next").innerHTML = n === 0 ? "<p>Velg opptil tre favoritter</p>"
        : n === 1 ? `<button type="button" class="fs-btn" data-action="rank">Gå videre med ${trygg(state.favorites[0])}</button>`
          : `<button type="button" class="fs-btn" data-action="compare">Sammenlign ${n} favoritter</button>`;
      visKort();
    }

    function tegn(naa) {
      if (stopp) return;
      requestAnimationFrame(tegn);
      if (!grafikk || stage.getBoundingClientRect().bottom < 0) return;
      const dt = Math.min(.05, (naa - forrige) / 1000 || .016), t = (naa - start) / 1000, {gl, u} = grafikk;
      forrige = naa;
      const id = aktiv(), intro = rolig.matches ? 9 : t;
      for (let i = 0; i < lys.length; i++) {
        const bolig = apartments[i].id, etg = Math.floor(i / 4), k = i % 4;
        let maal = bolig === id ? 1 : bolig === over ? .6 : treff?.has(bolig) ? .58 : 0;
        // Åpning: lyset går som en bølge gjennom bygget og viser at leilighetene kan velges.
        const b = intro - .7 - etg * .13 - k * .09;
        if (!id && !treff && b > 0 && b < .42) maal = .62;
        lys[i] = mykt(lys[i], maal, maal > lys[i] ? 11 : 5, dt);
      }
      demp = mykt(demp, id ? 1 : treff ? .75 : 0, 6, dt);
      const zoomMaal = valgt && !rolig.matches ? 1.07 : 1;
      const apning = rolig.matches ? 0 : Math.pow(Math.max(0, 1 - t / 2.8), 3) * .1;
      syn.hvile = mykt(syn.hvile ?? 1, zoomMaal, 3.2, dt);
      const ny = syn.hvile + apning;
      if (Math.abs(ny - syn.zoom) > .00005) { syn.zoom = ny; regnSyn(); plasserKnapper(); plasserKort(); }
      for (const a of [0, 1]) mus[a] = mykt(mus[a], rolig.matches ? 0 : musMaal[a], 3.5, dt);
      const driv = rolig.matches ? 0 : 1;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(u.syn, syn.x, syn.y, syn.w, syn.h);
      gl.uniform2f(u.mus, mus[0] * .02 + driv * Math.sin(t * .23) * .003, mus[1] * .009);
      gl.uniform1f(u.tid, driv * t);
      gl.uniform1f(u.demp, demp);
      gl.uniform1f(u.inn, rolig.matches ? 1 : Math.min(1, .25 + t / 1.1));
      gl.uniform1fv(u.paa, lys);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!canvas.classList.contains("klar")) canvas.classList.add("klar");
    }

    storrelse(); oppdater();
    hentBilder().then(kilder => {
      if (stopp) return;
      grafikk = lagGrafikk(canvas, kilder);
      rot.classList.toggle("enkel", !grafikk);
      start = forrige = performance.now();
      requestAnimationFrame(tegn);
    }).catch(() => rot.classList.add("enkel"));

    return {
      rot, oppdater,
      felt(id) {
        const r = knapper.find(b => b.dataset.unit === id).getBoundingClientRect(), s = stage.getBoundingClientRect();
        return {x: r.x - s.x, y: r.y - s.y, width: r.width, height: r.height};
      },
      // Flytter kameraet så boligen får midtpunkt (x, y) og denne bredden på skjermen.
      styr(id, x, y, b) {
        const i = indeks(id), k = i % 4, r = E - 1 - Math.floor(i / 4);
        const p = [[k, r], [k + 1, r], [k + 1, r + 1], [k, r + 1]].map(([a, v]) => bruk(tilBilde, KOLONNER[a], v));
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        syn.styrt = true;
        syn.w = (x1 - x0) * bredde / b; syn.h = syn.w * BILDE * hoyde / bredde;
        syn.x = (x0 + x1) / 2 - x / bredde * syn.w; syn.y = (y0 + y1) / 2 - y / hoyde * syn.h;
      },
      stans() { stopp = true; },
      fjern() { stopp = true; avbryt.abort(); grafikk?.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
    };
  }

  return {
    vis(main) {
      if (scene?.rot.isConnected) return scene.oppdater();
      scene?.fjern();
      if (!E) klargjor();
      main.innerHTML = html();
      document.body.classList.add("fs-on");
      scene = monter(main.querySelector(".fs"));
    },
    felt: id => scene?.rot.isConnected ? scene.felt(id) : null,
    // Gir forsiden videre til boligscenen, som viser den mens boligen løftes ut.
    overlat() { const s = scene; scene = null; return s; },
    skjul() {
      scene?.fjern();
      scene = null;
      document.body.classList.remove("fs-on");
    }
  };
})();
