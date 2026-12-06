// Google Play mağaza ekran görüntüleri (V62.1): node tools/v62_1/play/magaza.js → docs/play/ekran/*.png (1080×1920, 9:16)
// Gerçek uygulama ekranları; Misafir kullanıcı, 5. sınıf. Ödül koleksiyonunda örnek ilerleme (20 gün) gösterilir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const F = 'surumler/din-kulturu-platformu-v62.1.html';
const OUT = path.join(ROOT, 'docs', 'play', 'ekran'); fs.mkdirSync(OUT, {recursive: true});
const gun = (n) => { const d = new Date(Date.UTC(2026, 11, 6) - n * 864e5); return d.toISOString().slice(0, 10); };
(async () => {
  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const U = 'http://127.0.0.1:' + st.address().port + '/' + F;
  const gunler = Array.from({length: 20}, (_, i) => gun(19 - i));
  const odul = {v: 1, aktif: 'misafir', h: {misafir: {gunler, sahip: {rozet: {'ilk-adim': gunler[0], istikrar: gunler[6], 'altin-yolcu': gunler[14], kasif: gunler[9]}, avatar: {kitap: gunler[0], kalem: gunler[4], dag: gunler[12]}, cerceve: {yalin: gunler[0], altin: gunler[14]}, palet: {'p61-obsidyen': gunler[7]}}, altin: {hak: gunler[14], kazan: gunler[15]}, secili: {avatar: 'dag', cerceve: 'altin'}}}};
  const b = await chromium.launch();
  const ekran = async (ad, fn, o) => {
    o = Object.assign({koyu: true, alan: 'normal'}, o || {});
    const ctx = await b.newContext({viewport: {width: 360, height: 640}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: o.koyu ? 'dark' : 'light', timezoneId: 'Europe/Istanbul'});
    await ctx.route('https://**/*', (r) => r.abort());
    await ctx.addInitScript(([odul, o]) => {
      if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1');
      const L = {'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5, takma: 'Elif'}}}), 'dk-odul61': JSON.stringify(odul), 'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})};
      for (const k in L) localStorage.setItem(k, L[k]);
      const iv = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv); } }, 5);
    }, [odul, o]);
    const p = await ctx.newPage(); const hata = []; p.on('pageerror', (e) => hata.push(e.message));
    await p.goto(U); await p.waitForTimeout(2500);
    await p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); });
    await p.evaluate(fn); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll('.v-toast, #toast, .toast').forEach((x) => x.remove()));
    await p.screenshot({path: path.join(OUT, ad + '.png')});
    console.log(ad, hata.length ? 'HATA ' + hata.join(' | ') : 'tamam');
    await ctx.close();
  };
  await ekran('01-ana-sayfa', async () => { go('home'); });
  await ekran('02-sinif', async () => { go('grade', {g: 5}); });
  await ekran('03-konu', async () => { go('topic', {t: 'TPC-5-1-01'}); await new Promise((r) => setTimeout(r, 600)); window.scrollTo(0, 260); });
  await ekran('04-kendini-dene', async () => { go('topic', {t: 'TPC-5-1-01'}); await new Promise((r) => setTimeout(r, 600)); const b = [...document.querySelectorAll('.seg46 button, .seg46 a')].find((x) => /Kendini Dene/.test(x.textContent)); if (b) b.click(); await new Promise((r) => setTimeout(r, 600)); window.scrollTo(0, 200); });
  await ekran('05-oyunlar', async () => { go('games'); });
  await ekran('06-koleksiyon', async () => { go('profil46'); await new Promise((r) => setTimeout(r, 800)); const k = document.getElementById('kol61'); if (k) k.scrollIntoView({block: 'start'}); window.scrollBy(0, -10); });
  await ekran('07-sureler-dualar', async () => { go('sd'); });
  await ekran('08-altin-alan', async () => { V50.Mod.gec('altin'); }, {alan: 'premium'});
  await b.close(); st.close();
})();
