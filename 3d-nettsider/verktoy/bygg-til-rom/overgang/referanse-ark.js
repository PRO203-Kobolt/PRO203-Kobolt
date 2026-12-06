// Viser bilder fra referansefilmen på et ark. Lim inn i konsollen på siden der filmen spilles av.
// await ark([3.2,3.5,3.75,3.95])  -> 2 x 2 store bilder med tid. Ta skjermbilde. Bruk .1 sekund mellom bildene der det går fort.
// UTSNITT er hvilken del av høyden som vises (0-1), for filmer av en skjerm.
window.ark = async (tider, UTSNITT = [0, 1]) => {
  const v = document.querySelector('video'); v.muted = true; v.pause();
  document.getElementById('ark')?.remove();
  const c = Object.assign(document.createElement('canvas'), {id: 'ark', width: 1200, height: 1000});
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;width:1200px;height:1000px;background:#000';
  document.body.append(c); const x = c.getContext('2d'); x.font = 'bold 40px sans-serif'; x.fillStyle = '#f00';
  for (const [i, t] of tider.entries()) {
    v.currentTime = t;
    await new Promise(r => { v.addEventListener('seeked', r, {once: true}); setTimeout(r, 1500); });
    await new Promise(r => setTimeout(r, 110));
    const X = i % 2 * 600, Y = (i >> 1) * 500, H = v.videoHeight;
    x.drawImage(v, 0, H * UTSNITT[0], v.videoWidth, H * (UTSNITT[1] - UTSNITT[0]), X, Y, 600, 500); x.fillText(t.toFixed(2), X + 6, Y + 40);
  }
};
