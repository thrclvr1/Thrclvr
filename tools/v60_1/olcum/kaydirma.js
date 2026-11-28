// node tools/v60_1/olcum/kaydirma.js A.html B.html [tur] : kaydırma sırasında kare süreleri (4× yavaş işlemci), dönüşümlü, ortanca
// Her karede sayfa 14 px kaydırılır (120 kare); ölçülen: ortalama kare süresi, 50 ms'yi aşan kare sayısı, yaklaşık FPS.
const {chromium} = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..', '..'), DOS = [process.argv[2], process.argv[3]], TUR = +(process.argv[4] || 4);
(async () => {
  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const b = await chromium.launch(); const S = [{}, {}];
  for (let t = 0; t < TUR; t++) for (const i of (t % 2 ? [1, 0] : [0, 1])) {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    await ctx.addInitScript(() => { if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); localStorage.setItem('dk-lite', '0'); localStorage.setItem('dk-deneyim39', JSON.stringify({son: 'normal', hatirla: true})); localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); localStorage.setItem('dk-gorunum54', JSON.stringify({v: 1, altin: 1})); localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 4}}})); } sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); });
    const p = await ctx.newPage(); await p.goto('http://127.0.0.1:' + st.address().port + '/' + DOS[i]); await p.waitForTimeout(2500);
    await p.evaluate(async () => { V53.Onizleme.baslat(); await new Promise((r) => setTimeout(r, 1500)); });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    for (const [ad, js] of [['pdunya', "go('pdunya')"], ['atlas57', "go('atlas57')"], ['psinif', "go('psinif',{pg:5})"]]) {
      const r = await p.evaluate(async (js) => {
        eval(js); await new Promise((r) => setTimeout(r, 2500)); window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
        const T = []; let son = performance.now();
        await new Promise((ok) => { let n = 0; const f = () => { const s = performance.now(); T.push(s - son); son = s; window.scrollBy(0, 14); if (++n < 120) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
        T.shift(); const ort = T.reduce((a, x) => a + x, 0) / T.length;
        return {ort: +ort.toFixed(1), uzun: T.filter((x) => x > 50).length, fps: Math.round(1000 / ort)};
      }, js);
      for (const k in r) (S[i][ad + '.' + k] = S[i][ad + '.' + k] || []).push(r[k]);
    }
    await ctx.close();
  }
  const med = (L) => { const s = L.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const o = {}; for (const k in S[0]) o[k] = [med(S[0][k]), med(S[1][k])];
  console.log(JSON.stringify({DOS, tur: TUR, ortanca: o}));
  await b.close(); st.close();
})();
