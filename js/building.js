(function () {
  "use strict";

  const width = 640;
  const height = 400;
  const left = 92;
  const bay = 108;
  const story = 40;
  const right = left + 4 * bay;
  const base = 339;

  function installStyles() {
    if (document.getElementById("eier-building-map-css")) return;
    const sheet = document.createElement("style");
    sheet.id = "eier-building-map-css";
    sheet.textContent = `
      .eier-building-map { position:relative; width:100%; aspect-ratio:640/400; isolation:isolate; overflow:hidden; border-radius:inherit; background:#e2e9e8; }
      .eier-building-map > canvas { display:block; width:100%; height:100%; pointer-events:none; }
      .eier-building-map .eier-unit-hit { position:absolute; padding:0; margin:0; border-radius:1px; min-height:0; min-width:0; background:transparent; border:2px solid transparent; cursor:pointer; box-sizing:border-box; box-shadow:none; color:#fff; font:650 clamp(9px,1.2vw,12px)/1.1 var(--body, sans-serif); }
      .eier-building-map .eier-unit-hit:hover, .eier-building-map .eier-unit-hit:focus-visible { z-index:2; background:rgba(185,211,217,.22); border-color:#183343; outline:2px solid #f7f6f2; outline-offset:-4px; }
      .eier-building-map .eier-unit-badge { position:absolute; right:3%; bottom:9%; color:#fff; background:#183343; border:1px solid #d5e3e6; border-radius:1px; padding:.12em .4em; white-space:nowrap; line-height:1.2; }
      .eier-building-map .eier-unit-hit:focus-visible .eier-unit-badge, .eier-building-map .eier-unit-hit:hover .eier-unit-badge { color:#132f40; background:#d4e3e5; border-color:#183343; }
    `;
    document.head.append(sheet);
  }

  function drawElevation(canvas, locations, matchingIds, floors) {
    const top = base - floors * story;
    // Render at a constant high intrinsic resolution. Button coordinates share
    // this drawing's view box so browser zoom and responsive scaling stay aligned.
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = width * 3;
    canvas.height = height * 3;
    ctx.scale(3, 3);

    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function poly(points, fill) {
      ctx.beginPath();
      points.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    function line(x1,y1,x2,y2,color,lineWidth = 1) {
      ctx.beginPath();
      ctx.moveTo(x1,y1);
      ctx.lineTo(x2,y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    function ellipse(x,y,rx,ry,color) {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);
      ctx.fillStyle=color;
      ctx.fill();
    }
    function tree(x,y,size,light,dark) {
      rect(x-size*.045,y-size*.52,size*.09,size*.55,"#776955");
      for (const [dx,dy,rx,ry] of [[-.18,-.58,.24,.33],[.14,-.69,.24,.31],[0,-.97,.22,.27],[.26,-.52,.17,.24],[-.05,-.46,.24,.23]]) {
        ellipse(x+dx*size,y+dy*size,rx*size,ry*size,dark);
      }
      for (const [dx,dy,rx,ry] of [[-.22,-.7,.17,.23],[-.04,-1.01,.15,.19],[.11,-.79,.13,.20]]) {
        ellipse(x+dx*size,y+dy*size,rx*size,ry*size,light);
      }
      line(x,y-size*.23,x-size*.18,y-size*.66,"#65715e",size*.022);
      line(x,y-size*.33,x+size*.15,y-size*.71,"#65715e",size*.02);
    }

    const sky = ctx.createLinearGradient(0,0,0,height);
    sky.addColorStop(0,"#d8e4e8");
    sky.addColorStop(.72,"#eeede5");
    sky.addColorStop(1,"#f3f1e9");
    rect(0,0,width,height,sky);
    poly([[0,219],[31,215],[74,195],[117,201],[192,182],[260,206],[327,197],[381,214],[444,190],[485,202],[537,176],[562,180],[595,167],[640,176],[640,320],[0,320]],"#c4d2d2");
    poly([[0,239],[54,223],[103,232],[170,211],[260,243],[363,238],[442,227],[486,235],[540,213],[603,215],[640,207],[640,318],[0,318]],"#afc2c2");
    rect(0,269,width,56,prosjekt.id === "parkhagen" ? "#a5b699" : "#acbfc1");
    for(let i=0;i<52 && prosjekt.id !== "parkhagen";i++) {
      const x=(i*83)%width;
      const y=278+(i*17)%42;
      line(x,y,x+8+i%22,y,"rgba(245,244,225,.50)",.8);
    }
    // Context blocks from the opposite side of the quay.
    for(const [x,y,w,h] of [[-10,235,39,34],[28,245,25,24],[543,247,23,20],[567,238,33,30],[608,245,37,24]]) {
      rect(x,y,w,h,"#b2beb0");
      rect(x-1,y-1,w+2,2,"#a8b4a7");
      for(let a=x+4;a<x+w-2;a+=7) for(let b=y+4;b<y+h-2;b+=8) rect(a,b,3,4,"#96aa9f");
    }
    poly([[0,324],[90,312],[364,314],[640,327],[640,400],[0,400]],"#d8d6bd");
    poly([[0,350],[150,328],[492,327],[640,346],[640,357],[502,348],[198,342],[0,367]],"#e9e2d0");
    poly([[78,345],[520,331],[578,347],[123,359]],"rgba(82,86,65,.16)");
    rect(left-4,base+1,right-left+9,8,"#b1a58e");
    rect(left-8,base+8,right-left+16,3,"#d0c6b2");

    // Side elevation, roof parapet, and shallow projecting balconies.
    const depthX=23, depthY=-12;
    poly([[right,top],[right+depthX,top+depthY],[right+depthX,base+depthY],[right,base]],"#9d8b75");
    for(let floor=0;floor<floors;floor++){
      const y=top+floor*story;
      poly([[right+6,y+8],[right+16,y+3],[right+16,y+21],[right+6,y+26]],"#677775");
      line(right,y+story-2,right+depthX,y+story-2+depthY,"#716c5e",1.2);
    }
    poly([[left-4,top],[left+depthX-2,top+depthY],[right+depthX+2,top+depthY],[right+4,top]],"#c4b9a0");
    poly([[left+28,top-8],[left+42,top-15],[left+103,top-15],[left+90,top-8]],"#8d978a");
    rect(left+28,top-8,62,4,"#a0a38e");
    rect(left-4,top-1,right-left+8,4,"#887d68");
    rect(left,top+2,right-left,base-top-2,"#bc9275");

    function drawUnit(floor,slot) {
      const x = left + slot*bay, y = base - floor*story;
      const apartment = locations.get(floor+":"+slot);
      const active = apartment && matchingIds.has(String(apartment.id));
      const timber = prosjekt.id === "parkhagen" || (prosjekt.id === "fjordtunet" && (slot===1 || slot===2));
      rect(x+1,y+3,bay-2,story-4,timber ? "#bb9e78" : prosjekt.id === "teglverket" ? "#a26953" : "#b4866b");
      if(timber) {
        for(let t=2;t<bay;t+=3) line(x+t,y+4,x+t,y+story-3,"rgba(96,81,62,.29)",.6);
      } else {
        for(let row=0;row<7;row++) {
          let cy=y+6+row*4.5;
          line(x+1,cy,x+bay-1,cy,"rgba(224,188,156,.57)",.6);
          for(let col=0;col<bay-3;col+=12) {
            const cx=x+2+col+(row%2)*5;
            if(cx<x+bay-2) line(cx,cy,cx,cy+4,"rgba(222,183,151,.65)",.55);
          }
        }
      }
      // Behind each rail a glazed opening reveals the tone of the sky.
      const wx=x+12, wy=y+7, ww=bay-28, wh=26;
      rect(wx-2,wy-2,ww+4,wh+3,"#666c61");
      const glass=ctx.createLinearGradient(0,wy,0,wy+wh);
      glass.addColorStop(0,active?"#b6d4db":"#b1c1c1");
      glass.addColorStop(1,active?"#7899a7":"#899a9e");
      rect(wx,wy,ww,wh,glass);
      poly([[wx+3,wy+1],[wx+34,wy+1],[wx+16,wy+wh-1],[wx+2,wy+wh-1]],"rgba(252,248,218,.20)");
      rect(wx+2,wy+2,4,wh-3,"rgba(233,226,198,.56)");
      rect(wx+ww*.43,wy,1.4,wh,"#606e63");
      rect(wx+ww*.72,wy,1.3,wh,"#606e63");
      if((floor+2*slot)%3===0) {
        rect(wx+8,wy+wh-9,13,4,"#9e8c72");
        rect(wx+9,wy+wh-5,1,5,"#797767");
        rect(wx+19,wy+wh-5,1,5,"#797767");
      }
      const plant=(floor+slot)%3!==1;
      if(plant) {
        let px=x+bay-15,py=y+story-8;
        rect(px-5,py-4,9,6,"#9a745c");
        ellipse(px-2,py-6,5,3,"#75846a");
        ellipse(px+1,py-8,3,4,"#768e70");
      }
      rect(x+4,y+story-10,bay-8,8,"rgba(201,213,196,.28)");
      for(let rail=6;rail<=bay-8;rail+=10) line(x+rail,y+story-12,x+rail,y+story-3,"#747c70",.8);
      line(x+4,y+story-12,x+bay-4,y+story-12,"#657367",1.45);
      rect(x,y+story-2,bay,2,"#9d9783");
      rect(x+1,y+2,bay-1,2,"rgba(74,65,48,.14)");
      if(!active) rect(x+1,y+3,bay-2,story-5,"rgba(236,232,220,.6)");
      else {
        ctx.strokeStyle="#254955";
        ctx.lineWidth=1.8;
        ctx.strokeRect(x+2,y+3.3,bay-4,story-6.5);
      }
    }
    for(let floor=1;floor<=floors;floor++) for(let slot=0;slot<4;slot++) drawUnit(floor,slot);
    for(let slot=0;slot<=4;slot++) {
      const x=left+slot*bay;
      rect(x-1,top+3,2.5,base-top-5,"#a19783");
    }
    for(let floor=1;floor<=floors;floor++) {
      const y=base-floor*story+story/2+4;
      ctx.font="600 11px Arial, sans-serif";
      ctx.textAlign="right";
      ctx.fillStyle="#405466";
      ctx.fillText(String(floor),left-15,y);
      line(left-12,y-4,left-4,y-4,"#8b9c9d",.8);
    }
    tree(35,341,41,"#a4b292","#8a9e83");
    tree(59,348,23,"#a4b28a","#83987c");
    tree(586,340,47,"#9da877","#7e906f");
    tree(563,345,24,"#a7b08a","#849674");
    for (const [x,y,w] of [[10,369,34],[225,364,28],[467,358,22],[604,355,26]]) {
      ellipse(x,y,w,2.2,"rgba(138,146,112,.20)");
    }
  }

  window.renderBuildingMap = function (container, apartments, matches, onSelect) {
    installStyles();
    const map = document.createElement("div");
    map.className = "eier-building-map";
    map.setAttribute("role","group");
    map.setAttribute("aria-label","Bygningskart. Velg en av de markerte boligene.");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    map.append(canvas);
    const locations = new Map(apartments.map(unit => [unit.floor+":"+unit.slot,unit]));
    const matchingIds = new Set(matches.map(String));
    const floors = Math.max(...apartments.map(unit => unit.floor));
    drawElevation(canvas, locations, matchingIds, floors);
    for (let floor=floors; floor>=1; floor--) {
      for (let slot=0; slot<4; slot++) {
        const unit=locations.get(floor+":"+slot);
        if (!unit || !matchingIds.has(String(unit.id))) continue;
        const button=document.createElement("button");
        button.type="button";
        button.className="eier-unit-hit";
        button.dataset.apartment=String(unit.id);
               const saved = state.favorites.includes(unit.id);
        button.setAttribute("aria-label", "Vis bolig " + unit.id + ", " + floor + ". etasje" + (saved ? ", i favoritter" : ""));
        button.style.left=(left+slot*bay)/width*100+"%";
        button.style.top=(base-floor*story)/height*100+"%";
        button.style.width=bay/width*100+"%";
        button.style.height=story/height*100+"%";
        const label=document.createElement("span");
        label.className="eier-unit-badge";
                label.textContent = saved ? "♥ " + unit.id : unit.id;
        button.append(label);
        button.addEventListener("click",()=>onSelect(unit.id));
        map.append(button);
      }
    }
    container.replaceChildren(map);
  };
})();
