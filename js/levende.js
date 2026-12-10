"use strict";

// Gjør bildet øverst på forsiden levende: vann, skyer, dis, trær, fugler og lys som slås av og på.
// Alt tegnes oppå det samme bildet. Uten WebGL, eller når brukeren vil ha mindre bevegelse, står bildet stille som før.
(() => {
  const topp = document.querySelector(".topp"), bilde = topp?.querySelector("picture img");
  if (!bilde) return;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)");
  // Hvor ting står i de to bildene, som andel av bredde og høyde: kantene på de fire boligene i bredden,
  // toppen av øverste etasje, høyden på én etasje, og linjen bygget speiles i.
  const BILDER = {
    stor: {kol: [.4144, .4565, .5025, .547, .5925], etasje: [.6135, .0334], speil: .883, vann: .888, vegg: [.4062, .5942], forhold: 2560 / 1428},
    mobil: {kol: [.2304, .371, .5, .6325, .7696], etasje: [.6165, .0332], speil: .8814, vann: .889, vegg: [.2285, .7745], forhold: 950 / 1532}
  };
  const VERT = `#version 300 es
in vec2 p; out vec2 s; void main(){ s = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0,1); }`;
  const FRAG = `#version 300 es
precision highp float;
in vec2 s; out vec4 ut;
uniform sampler2D foto;
uniform vec4 utsnitt;   // hvor i bildet skjermen begynner, og hvor mye av bildet som vises
uniform float tid, kol[5], forhold, speil, vannlinje;
uniform vec2 etasje, vegg;
float tall(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float stoy(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(tall(i), tall(i+vec2(1,0)), f.x), mix(tall(i+vec2(0,1)), tall(i+vec2(1,1)), f.x), f.y); }
float sky(vec2 p){ float v = 0., a = .5; for (int i=0;i<5;i++){ v += a*stoy(p); p = p*2.03+vec2(17.,9.); a *= .5; } return v; }
// Hvor mye lyset i én bolig er endret nå: over 0 er slått på, under 0 er slått av. Hver bolig har sin egen rytme.
float lysNaa(vec2 rute){
  float t = tall(rute+3.1), fase = fract(tid/(26.+t*22.)+tall(rute+8.7));
  return smoothstep(.45,.47,fase)*smoothstep(.97,.95,fase);
}
// Er boligen mørk i bildet? Ser på glasset tre steder.
float mork(float k, float r){
  int i = int(k); float v = 0.;
  for (int n=0;n<3;n++){ vec3 g = texture(foto, vec2(mix(kol[i],kol[i+1],.35+.17*float(n)), etasje.x+(r+.45)*etasje.y)).rgb; v = max(v, g.r-g.b); }
  return step(v, .12);
}
vec3 vinduer(vec3 c, vec2 q){
  if (q.x < kol[0] || q.x > kol[4]) return c;
  float r = (q.y-etasje.x)/etasje.y; if (r < 0. || r >= 7.) return c;
  float k = q.x<kol[1]?0.:q.x<kol[2]?1.:q.x<kol[3]?2.:3., inne = fract(r);
  float glass = smoothstep(.2,.28,inne)*smoothstep(.86,.78,inne);
  float varm = smoothstep(.08,.3,c.r-c.b);
  float paa = lysNaa(vec2(k, floor(r)));
  float lum = dot(c, vec3(.3,.59,.11));
  vec3 slukket = vec3(lum)*vec3(.20,.29,.42);
  c = mix(c, slukket, varm*glass*paa*.9*step(.45, tall(vec2(k, floor(r))+1.7)));
  // Et vindu som tennes, låner bildet av en bolig der lyset allerede er på.
  int ki = int(k); float fx = (q.x-kol[ki])/(kol[ki+1]-kol[ki]);
  bool en = tall(vec2(k, floor(r))+6.1) < .5; int fra = en ? 2 : 1; float rad = en ? 4. : 1.;
  vec3 tent = texture(foto, vec2(mix(kol[fra], kol[fra+1], fx), etasje.x+(rad+inne)*etasje.y)).rgb;
  float tennes = paa*mork(k, floor(r))*step(tall(vec2(k, floor(r))+5.3), .6)*smoothstep(.09,.14,fx)*smoothstep(.95,.9,fx)*smoothstep(.1,.2,inne)*smoothstep(.98,.9,inne);
  return mix(c, tent*(.8+.3*tall(vec2(k, floor(r))+2.2)), tennes);
}
float strek(vec2 p, vec2 a, vec2 b){ vec2 d = b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
// En liten flokk fugler som flyr over himmelen og kommer tilbake etter en stund.
float fugler(vec2 q){
  float ut = 0., runde = floor(tid/34.), t = fract(tid/34.)*1.9;
  for (int i=0;i<7;i++){
    float f = float(i);
    vec2 m = vec2(-.12+t-abs(f-3.)*.022-.01*tall(vec2(f,runde)), .50+.05*sin(runde*2.1)+(f-3.)*.014-.035*t+.004*sin(tid*.9+f));
    vec2 d = (q-m)*vec2(forhold,1.)/(.0052+.0016*tall(vec2(f,2.)));
    if (dot(d,d) > 9.) continue;
    float slag = sin(tid*(6.5+tall(vec2(f,4.))*1.5)+f*2.)*.75, v = min(strek(d, vec2(0), vec2(-1.1,-.25-slag)), strek(d, vec2(0), vec2(1.1,-.25-slag)));
    ut = max(ut, smoothstep(.26,.08,v));
  }
  return ut;
}
void main(){
  vec2 q = utsnitt.xy + s*utsnitt.zw;
  float ute = max(vegg.x-q.x, q.x-vegg.y)*forhold, bygg = smoothstep(.0015, 0., ute);
  // Vannet: små bølger som blir større nærmest oss.
  float aapent = smoothstep(.862,.9,q.x)*step(1.2,forhold)*smoothstep(.828,.85,q.y)*smoothstep(vannlinje+.02,vannlinje,q.y);
  float vann = smoothstep(vannlinje, vannlinje+.018, q.y), dyp = clamp((q.y-vannlinje)/(1.-vannlinje),0.,1.);
  float b = sin(q.y*(300.-130.*dyp)+tid*2.1+3.*stoy(vec2(q.x*14.,q.y*60.-tid*.5)))+.7*sin(q.y*170.-tid*1.4+q.x*30.);
  q.x += (vann*mix(.0004,.0026,dyp)+aapent*.0012)*b/forhold;
  q.y += vann*mix(.0003,.0016,dyp)*sin(q.x*60.*forhold+tid*1.2+q.y*200.);
  // Trærne svaier mest i toppen. Bygget står stille.
  float tre = smoothstep(.835,.68,q.y)*smoothstep(.6,.66,q.y)*smoothstep(.004,.05,ute);
  q.x += tre*(.0022*sin(tid*.9+q.x*9.)+.0009*sin(tid*2.3+q.x*31.+q.y*20.))/forhold;
  q = clamp(q, .0005, .9995);
  vec3 c = texture(foto, q).rgb;
  // Lys som slås av og på, også i speilbildet.
  c = vinduer(c, q);
  if (q.y > vannlinje) c = mix(c, vinduer(c, vec2(q.x, 2.*speil-q.y)), .75);
  // Himmelen: skyer som driver, dis over åsene og fugler. Trær og bygg er mørke, så de blir liggende foran.
  float lum = dot(c, vec3(.3,.59,.11)), fri = smoothstep(.24,.42,lum)*(1.-bygg*smoothstep(.597,.604,q.y));
  vec2 h = vec2(q.x*forhold, q.y);
  float skyer = smoothstep(.46,.82, sky(vec2(h.x*1.7-tid*.022, h.y*6.5+sky(h*3.-tid*.012)*.9)));
  skyer *= smoothstep(.02,.35,q.y)*smoothstep(.70,.56,q.y)*fri;
  vec3 skyfarge = mix(vec3(.93,.86,.90), vec3(1.,.80,.70), smoothstep(.3,.9,q.x)*smoothstep(.2,.6,q.y));
  c = mix(c, skyfarge, skyer*.5);
  float dis = sky(vec2(h.x*2.4-tid*.035, h.y*9.+tid*.01));
  dis = smoothstep(.35,.8,dis)*smoothstep(.68,.755,q.y)*smoothstep(.835,.78,q.y)*(1.-bygg)*smoothstep(.16,.34,lum);
  c = mix(c, vec3(.74,.80,.88), dis*.42);
  c = mix(c, vec3(.13,.17,.24), fugler(q)*fri*.85);
  // Lyktene langs kaien og glimt i vannet.
  float lampe = smoothstep(.3,.6,c.r-c.b)*smoothstep(.835,.845,q.y)*(1.-vann);
  c *= 1.+lampe*.22*sin(tid*3.1+q.x*80.+.8*sin(tid*7.3+q.x*50.));
  float glimt = pow(stoy(vec2(h.x*150., q.y*520.-tid*1.6)+tid*.35),9.)*vann*smoothstep(.35,.7,lum);
  c += glimt*vec3(1.,.82,.66)*.4;
  c += (tall(gl_FragCoord.xy+fract(tid))-.5)/200.;
  ut = vec4(c,1.);
}`;

  const lerret = document.createElement("canvas");
  lerret.setAttribute("aria-hidden", "true");
  const gl = lerret.getContext("webgl2", {antialias: false, alpha: false, powerPreference: "low-power"});
  if (!gl) return;
  let u, oppsett = null, kilde = "", klar = false, synlig = true, ramme = 0, tid = 0, forrige = 0, stoppet = rolig.matches;

  function program() {
    const p = gl.createProgram();
    for (const [type, kode] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const del = gl.createShader(type);
      gl.shaderSource(del, kode);
      gl.compileShader(del);
      gl.attachShader(p, del);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "Fikk ikke laget grafikken");
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const sted = gl.getAttribLocation(p, "p");
    gl.enableVertexAttribArray(sted);
    gl.vertexAttribPointer(sted, 2, gl.FLOAT, false, 0, 0);
    u = navn => gl.getUniformLocation(p, navn);
  }
  // Mobil og PC har hvert sitt bilde. Vi bruker det nettleseren har valgt.
  function last() {
    if (!bilde.naturalWidth || bilde.currentSrc === kilde) return;
    kilde = bilde.currentSrc;
    oppsett = kilde.includes("topp-mobil") ? BILDER.mobil : BILDER.stor;
    gl.bindTexture(gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D) ?? gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bilde);
    for (const [navn, verdi] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + navn], gl[verdi]);
    gl.uniform1fv(u("kol"), oppsett.kol);
    gl.uniform2fv(u("etasje"), oppsett.etasje);
    gl.uniform2fv(u("vegg"), oppsett.vegg);
    gl.uniform1f(u("forhold"), oppsett.forhold);
    gl.uniform1f(u("speil"), oppsett.speil);
    gl.uniform1f(u("vannlinje"), oppsett.vann);
    storrelse();
    klar = true;
  }
  function storrelse() {
    const b = topp.clientWidth, h = topp.clientHeight, tetthet = Math.min(devicePixelRatio || 1, 1.5, 1920 / b);
    lerret.width = Math.round(b * tetthet);
    lerret.height = Math.round(h * tetthet);
    gl.viewport(0, 0, lerret.width, lerret.height);
  }
  function tegn(naa) {
    ramme = 0;
    const dt = Math.min(.05, (naa - forrige) / 1000);
    forrige = naa;
    tid += dt;
    // Bildet fyller flaten og står fast nederst, som object-fit: cover. Kameraet går sakte litt inn og ut.
    const skjerm = lerret.width / lerret.height, zoom = 1 + .02 * (1 - Math.cos(tid * .16));
    const bredde = Math.min(1, skjerm / oppsett.forhold) / zoom, hoyde = Math.min(1, oppsett.forhold / skjerm) / zoom;
    gl.uniform4f(u("utsnitt"), .5 - bredde / 2, 1 - hoyde, bredde, hoyde);
    gl.uniform1f(u("tid"), tid);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    lerret.classList.add("vis");
    start();
  }
  function start() {
    if (!ramme && klar && synlig && !stoppet && !document.hidden) ramme = requestAnimationFrame(tegn);
  }

  // Knappen som stopper bevegelsen. Noen blir forstyrret av ting som rører på seg.
  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.className = "topp-pause";
  function visKnapp() {
    knapp.setAttribute("aria-label", stoppet ? "Start bevegelsen i bildet" : "Stopp bevegelsen i bildet");
    knapp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${stoppet ? "M8 5v14l11-7z" : "M7 5h4v14H7zm6 0h4v14h-4z"}"/></svg>`;
  }
  knapp.addEventListener("click", () => { stoppet = !stoppet; visKnapp(); start(); });

  try { program(); last(); } catch (feil) { console.warn("Bildet på forsiden står stille:", feil); return; }
  bilde.parentElement.append(lerret);
  topp.append(knapp);
  visKnapp();
  bilde.addEventListener("load", () => { try { last(); start(); } catch { slutt(); } });
  new ResizeObserver(() => { if (klar) { storrelse(); start(); } }).observe(topp);
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; start(); }).observe(topp);
  document.addEventListener("visibilitychange", start);
  rolig.addEventListener("change", () => { stoppet = rolig.matches; visKnapp(); start(); });
  lerret.addEventListener("webglcontextlost", slutt);
  // Går noe galt, tas lerretet bort, og det vanlige bildet under vises.
  function slutt() { klar = false; stoppet = true; lerret.remove(); knapp.remove(); }
  start();
})();
