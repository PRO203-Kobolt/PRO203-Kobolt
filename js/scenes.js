/* Project illustration for the sunlight slider. All times and views are illustrative. */
(() => {
  "use strict";

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const rgb = (a, b, t) => {
    const channel = index => Math.round(mix(a[index], b[index], clamp(t, 0, 1)));
    return `rgb(${channel(0)},${channel(1)},${channel(2)})`;
  };

  function randomFrom(seed) {
    let n = seed >>> 0;
    return () => {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }

  function drawApartmentView(canvas, apartment = {}, hour = 16) {
    if (!canvas) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    const ratio = clamp(window.devicePixelRatio || 1, 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const floor = clamp(Number(apartment.floor) || 1, 1, 16);
    const time = clamp(Number(hour) || 12, 8, 20);
    const t = (time - 8) / 12;
    const facing = apartment.sun || "day";
    const sunPeak = facing === "morning" ? 9 : facing === "evening" ? 18 : 14;
    const direct = clamp(1 - Math.abs(time - sunPeak) / 5, 0, 1);
    const late = clamp((time - 14) / 6, 0, 1);
    const warm = Math.max(late, 0.38 * clamp((11 - time) / 3, 0, 1));
    const seed = Array.from(String(apartment.previousId || apartment.id || "A")).reduce((v, c) => Math.imul(v, 31) + c.charCodeAt(0), 5);
    const random = randomFrom(seed);
    const shift = (random() - 0.5) * 80;

    // Preserve perspective as the page switches between wide and narrow layouts.
    const sceneWidth = 1000;
    const sceneHeight = 550;
    const scale = Math.max(pixelWidth / sceneWidth, pixelHeight / sceneHeight);
    ctx.setTransform(scale, 0, 0, scale, (pixelWidth - sceneWidth * scale) / 2, (pixelHeight - sceneHeight * scale) / 2);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    function polygon(points, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fill();
    }
    function line(x, y, xx, yy, color, weight = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(xx, yy);
      ctx.stroke();
    }
    function ellipse(x, y, rx, ry, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
      ctx.fill();
    }

    const horizon = 259 - floor * 3.5;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon + 18);
    sky.addColorStop(0, rgb([105, 155, 176], [127, 151, 164], warm));
    sky.addColorStop(0.57, rgb([178, 202, 203], [217, 192, 170], warm));
    sky.addColorStop(1, rgb([237, 228, 202], [255, 210, 151], warm));
    rect(0, 0, 1000, 550, sky);
    const sunX = (facing === "morning" ? 420 : facing === "evening" ? 9 : 225) + t * 650 + shift;
    const sunY = horizon - 134 - Math.sin(t * Math.PI) * 121 + late * 94;
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 200);
    glow.addColorStop(0, `rgba(255,237,180,${0.43 * direct})`);
    glow.addColorStop(1, "rgba(255,224,169,0)");
    rect(0, 0, 1000, 550, glow);
    if (direct > 0.14) ellipse(sunX, sunY, 13, 13, `rgba(255,247,210,${Math.min(1, direct + .17)})`);

    const skyRandom = randomFrom(375);
    for (let i = 0; i < 19; i++) {
      const x = skyRandom() * 1050;
      const y = 49 + skyRandom() * 95;
      const span = 24 + skyRandom() * 82;
      ctx.fillStyle = "rgba(250,244,223,0.17)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 0.3 * span, y - 4, x + 0.7 * span, y - 4, x + span, y - 2);
      ctx.bezierCurveTo(x + span * 0.65, y - 1, x + span * 0.3, y + 1, x, y);
      ctx.fill();
    }
    function ridge(base, amplitude, phase, color) {
      const points = [[-25, 550]];
      for (let x = -25; x <= 1025; x += 6) {
        const y = base + amplitude * (0.6 * Math.sin((x + phase) / 132)
          + 0.34 * Math.sin((x + phase) / 68) + 0.06 * Math.sin(x / 8));
        points.push([x, y]);
      }
      points.push([1025, 550]);
      polygon(points, color);
    }
    ridge(horizon - 35, 30, 60 + shift, rgb([150, 176, 177], [183, 172, 157], warm));
    ridge(horizon - 13, 21, 230 + shift, rgb([127, 157, 155], [153, 154, 138], warm));
    if (prosjekt.id === "parkhagen") {
      ridge(horizon + 5, 14, shift, rgb([126, 150, 115], [151, 160, 118], warm));
    } else {
      const water = ctx.createLinearGradient(0, horizon, 0, horizon + 55);
      water.addColorStop(0, rgb([176, 197, 191], [217, 191, 154], warm));
      water.addColorStop(1, rgb([127, 158, 153], [166, 163, 140], warm));
      rect(0, horizon + 5, 1000, 65, water);
      for (let i = 0; i < 95; i++) {
        const x = skyRandom() * 1000, y = horizon + 8 + skyRandom() * 25;
        line(x, y, x + skyRandom() * 22 + 2, y, "rgba(245,235,206,.32)", .8);
      }
    }
    ridge(horizon + 39, 13, shift, rgb([119, 143, 126], [148, 145, 113], warm));
    rect(0, 363, 1000, 200, rgb([146, 151, 127], [156, 145, 111], warm));

    const treeRandom = randomFrom(93);
    function tree(x, y, size, distant = false) {
      const leaves = treeRandom();
      const base = rgb([72 + leaves * 20, 103 + leaves * 14, 88], [99 + leaves * 26, 108 + leaves * 17, 74], warm);
      const light = rgb([110 + leaves * 25, 135 + leaves * 16, 101], [151 + leaves * 20, 146 + leaves * 9, 89], warm + direct * .24);
      line(x, y - 1, x + 1, y - size * .78, distant ? "#687a69" : "#686554", Math.max(1, size * .055));
      for (let j = 0; j < 13; j++) {
        const angle = treeRandom() * Math.PI * 2, radius = treeRandom() * size * .25;
        const cx = x + Math.cos(angle) * radius;
        const cy = y - size * .68 + Math.sin(angle) * radius * 1.22;
        const lobe = size * (.13 + treeRandom() * .15);
        ellipse(cx, cy, lobe, lobe * 1.18, j > 8 ? light : base);
      }
    }
    for (let x = -10; x < 1020; x += 11) {
      tree(x, horizon + 45 + 4 * Math.sin(x / 42), 13 + treeRandom() * 17, true);
    }

    const buildings = [
      { x: -60, width: 195, floors: 5, bottom: 368, palette: 0 },
      { x: 129, width: 119, floors: 3, bottom: 336, palette: 1 },
      { x: 258, width: 153, floors: 4, bottom: 352, palette: 2 },
      { x: 448, width: 134, floors: 3, bottom: 339, palette: 1 },
      { x: 609, width: 141, floors: 4, bottom: 361, palette: 0 },
      { x: 821, width: 211, floors: 5, bottom: 382, palette: 2 },
    ];
    const paints = [[203, 185, 155], [169, 125, 100], [214, 202, 183]];
    function building(item) {
      const x = item.x + shift;
      const w = item.width;
      const bottom = item.bottom + floor * 5.2;
      const row = 15.4 + w / 83;
      const top = bottom - item.floors * row - 7;
      const dx = w * .23;
      const slope = 0.024 * w;
      const dy = -8 - floor * .75;
      const paint = paints[item.palette];
      const shade = rgb(paint.map(c => c * .74), paint.map(c => c * .86), direct);
      const face = rgb(paint.map(c => c * .94), paint.map((c, i) => i < 2 ? Math.min(245, c * 1.09) : c * .96), direct);
      polygon([[x, top], [x + w, top + slope], [x + w, bottom + slope], [x, bottom]], face);
      polygon([[x + w, top + slope], [x + w + dx, top + slope + dy], [x + w + dx, bottom + slope + dy], [x + w, bottom + slope]], shade);
      polygon([[x, top], [x + dx, top + dy], [x + w + dx, top + slope + dy], [x + w, top + slope]], "#9e9c89");
      line(x + dx, top + dy - 1, x + w + dx, top + dy + slope - 1, "#d8d3bd", 2.4);
      line(x, top, x + w, top + slope, "#ece4d0", 2);
      const columns = Math.round(w / 21);
      const col = w / columns;
      for (let f = 0; f < item.floors; f++) {
        const y = top + 6 + row * f;
        for (let c = 0; c < columns; c++) {
          const wx = x + (c + .22) * col;
          const wy = y + ((c + .22) / columns) * slope;
          const lit = ((c * 3 + f * 5 + item.palette) % 9) < 2;
          const window = lit ? rgb([151, 160, 146], [235, 191, 123], warm) : "#667e7d";
          rect(wx - .7, wy - .7, col * .55 + 1.4, row * .55 + 1.4, shade);
          rect(wx, wy, col * .55, row * .55, window);
          rect(wx + 1, wy + .5, 1.5, row * .49, "rgba(221,225,200,.44)");
          if ((c + 1) % 3 === 0) {
            line(wx - 2, wy + row * .42, wx + col * .65, wy + row * .42, "#8d8f7e", 1.2);
            rect(wx - 2, wy + row * .56, col * .68, 1.8, "#d6ccaf");
          }
        }
        for (let c = 0; c < 2; c++) {
          const fraction = .18 + c * .43;
          const sx = x + w + dx * fraction, sy = y + slope + dy * fraction;
          polygon([[sx, sy], [sx + dx * .2, sy + dy * .2], [sx + dx * .2, sy + dy * .2 + row * .5], [sx, sy + row * .5]], "#566e6c");
        }
      }
    }
    buildings.forEach(building);
    const groundY = 381 + floor * 5;
    polygon([[27, 535], [557, groundY - 20], [633, groundY - 13], [190, 550]], "#c9c2a6");
    polygon([[477, groundY + 14], [942, groundY - 15], [1000, groundY + 3], [501, groundY + 25]], "#c9c2a6");
    for (let i = 0; i < 19; i++) {
      const x = i * 57 + treeRandom() * 20 + shift;
      const y = groundY - 7 + treeRandom() * 45;
      if (x < 400 || x > 515 || i % 3 === 0) tree(x, y, 25 + treeRandom() * 44);
    }

    if (apartment.balcony === false) {
      // Interior glazing and a deep oak sill for units without an outdoor deck.
      const timber = rgb([161, 142, 115], [222, 186, 126], direct);
      const timberEdge = rgb([116, 100, 82], [166, 134, 91], direct);
      polygon([[0, 458], [1000, 458], [1000, 493], [0, 510]], timber);
      polygon([[0, 510], [1000, 493], [1000, 506], [0, 523]], timberEdge);
      polygon([[0, 523], [1000, 506], [1000, 550], [0, 550]], "#d8d0bc");
      for (let k = 0; k < 5; k++) {
        const y = 466 + k * 6;
        line(0, y, 1000, y - k * 2, "rgba(118,90,63,.16)", 0.9);
      }
      rect(0, 0, 14, 458, "#64645a");
      rect(986, 0, 14, 458, "#64645a");
      rect(0, 0, 1000, 11, "#64645a");
      rect(14, 11, 972, 3, "#b5ae98");
      rect(704, 12, 9, 443, "#555b53");
      rect(710, 12, 3, 443, "#b4b2a1");
      rect(13, 453, 974, 6, "#73776b");
      line(13, 452, 986, 452, "#c9c8b6", 1.6);
      polygon([[704, 459], [713, 459], [713 + (500 - sunX) * .10, 498], [703 + (500 - sunX) * .10, 498]],
        `rgba(86,77,62,${.09 + .18 * direct})`);
      return;
    }

    // A shaded balcony slab and transparent balustrade fix the viewer's position.
    polygon([[0, 480], [177, 470], [1000, 476], [1000, 550], [0, 550]], rgb([157, 149, 129], [219, 193, 145], direct));
    for (let i = -8; i < 11; i++) {
      line(500 + i * 75, 474, 500 + i * 116, 550, "rgba(91,84,70,.32)", 1.2);
    }
    const railY = 378;
    polygon([[0, railY + 19], [183, railY], [1000, railY + 3], [1000, 477], [183, 470], [0, 480]], "rgba(166,195,190,.16)");
    [0, 183, 380, 585, 788, 992].forEach((x, i) => {
      const y = i === 0 ? railY + 19 : railY + (i - 1) * .8;
      const base = i === 0 ? 480 : 470 + (i - 1) * 1.7;
      const shadow = (sunX - 500) * -.46;
      if (direct > .06) {
        polygon([[x - 2, base], [x + 3, base], [x + shadow + 10, 550], [x + shadow, 550]], `rgba(81,79,62,${.18 * direct})`);
      }
      line(x, y, x, base, "#555f59", 3.8);
      line(x - .8, y, x - .8, base, "rgba(218,217,192,.75)", .9);
    });
    line(-2, railY + 19, 183, railY, "#465550", 5.8);
    line(183, railY, 1002, railY + 3.3, "#465550", 5.8);
    line(183, railY - 2, 1002, railY + .9, "#b4b9a9", 1.6);
  }

  window.drawApartmentView = drawApartmentView;
})();
