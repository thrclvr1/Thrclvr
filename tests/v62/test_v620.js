// V62.0 testleri (depo kökünden): node tests/v62/test_v620.js — ekran görüntüleri docs/V62.0_ekran/.
// Tarayıcı otomasyonu (yerel http, başsız Chromium, telefon görünümü, Europe/Istanbul). Cihaz saati clock.setFixedTime ile;
// “internet saati” test sunucusunun Date başlığıyla (SAAT.t; null = başlık yok = çevrimdışı gibi) benzetilir.
// Gerçek telefon, Android ağ saati köprüsü ve gerçek takvim günleri burada DENENEMEZ.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.0.html', F0 = 'surumler/din-kulturu-platformu-v61.0.html';
const SH = path.join(ROOT, 'docs', 'V62.0_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 600) : '')); };
const G = (n) => new Date(Date.UTC(2026, 11, 1) + (n - 1) * 864e5).toISOString().slice(0, 10);
const T = (n, saat) => new Date(G(n) + 'T' + (saat || '10:00:00') + '+03:00').getTime();
const SAAT = {t: null};

(async () => {
  const h1 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h0 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !x.includes('v62.0'));
  const java = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/tr/dkab/platform/MainActivity.java'), 'utf8');
  ok('A1 sürüm V62.0, index.html aynı; bütün veri/müzik/görsel/tema blokları V61.0 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok; Android köprüsünde “zaman” (ağ saati + Date başlığı)',
    /V31\.VER="V62\.0"/.test(h1) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h0)) === JSON.stringify(seeds(h1)) && degisen.length === 0 && !/@gmail\.com/.test(h1) && !h1.includes('030792')
    && /"zaman"\.equals\(tur\)/.test(java) && /currentNetworkTimeClock/.test(java), {degisen});

  const st = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); r.sendDate = false;
    if (SAAT.t !== null) r.setHeader('Date', new Date(SAAT.t).toUTCString());
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).pipe(r);
  }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const URL0 = 'http://127.0.0.1:' + st.address().port + '/' + F;
  const b = await chromium.launch();
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, dpr: 1, t: T(1), net: true, ed: false, ls: {}, sessiz: true}, o || {});
    SAAT.t = o.net ? (o.netT || o.t) : null;
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, deviceScaleFactor: o.dpr, colorScheme: 'dark', timezoneId: 'Europe/Istanbul'});
    await ctx.route('https://**/*', (r) => r.abort());
    await ctx.clock.setFixedTime(new Date(o.t));
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); localStorage.setItem('dk-lite', '1'); localStorage.setItem('dk-deneyim39', JSON.stringify({son: 'normal', hatirla: true})); localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); localStorage.setItem('dk-gorunum54', JSON.stringify({v: 1, altin: 1})); localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 5}}})); for (const k in o.ls) localStorage.setItem(k, o.ls[k]); }
      if (o.ed) { sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); }
      if (o.sessiz) { const iv2 = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv2); } }, 5); }
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message));
    await p.goto(URL0); await p.waitForTimeout(2300);
    return {p, ctx};
  };
  // uygulamayı kapatıp aç: cihaz saati t; internet saati net (false = yok)
  const ac = async (p, t, net) => { SAAT.t = net === false ? null : (typeof net === 'number' ? net : t); await p.clock.setFixedTime(new Date(t)); await p.reload(); await p.waitForTimeout(1900); };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518').forEach((x) => x.remove()); document.documentElement.classList.remove('yk518-kilit'); });
  const ozet = (p) => p.evaluate(() => { const r = V61.Yolculuk.rec(), o = V61.Yolculuk.ozet(r); return {gunler: r.gunler, bekleyen: r.bekleyen, kapali: r.kapali, silinen: r.silinen, zg: r.zg, toplam: o.toplam, seri: o.seri, hak: r.altin.hak, kazan: r.altin.kazan, palet: Object.keys(r.sahip.palet), guvenli: V62.Zaman.guvenli(), kart: (document.querySelector('#app .ay61') || {}).innerText || ''}; });
  const sahipHepsi = (p, haric) => p.evaluate((haric) => { const Y = V61.Yolculuk, r = Y.rec(); V61.KATALOG.filter((x) => !(haric || []).includes(x.id)).forEach((x) => { r.sahip[x.tur][x.id] = '2026-12-01'; }); Y.yaz(r); V62.uygula(); }, haric || []);

  /* ---------- G: görseller ---------- */
  {
    const {p, ctx} = await cihaz({dpr: 3, w: 420});
    const r = await p.evaluate(() => {
      const Gs = V62.Gorsel, o = {};
      o.tanim = !!document.querySelector('#g62-tanim linearGradient#g62-au') && document.querySelectorAll('#g62-tanim linearGradient, #g62-tanim radialGradient').length;
      const av = V61.KATALOG.filter((x) => x.tur === 'avatar');
      o.avatar = av.length; o.kat = [...new Set(av.map((x) => x.kat))].sort(); o.katSay = Object.fromEntries(Gs.KAT.map(([k]) => [k, av.filter((x) => x.kat === k).length]));
      o.avBoy = Math.max(...av.map((x) => Gs.avatar(x.id, 64).length));
      o.avAcik = av.every((x) => x.ack && x.ack.length > 10);
      const yapi = (s) => s.replace(/"[^"]*"/g, '').replace(/\d+(\.\d+)?/g, '').replace(/\s+/g, '');
      const cv = Object.keys(Gs.CV); o.cerceve = cv.length; o.cerceveFarkli = new Set(cv.map((k) => yapi(Gs.CV[k].arka() + Gs.CV[k].on()))).size;
      const md = V61.KATALOG.filter((x) => x.tur === 'rozet'); o.madalya = md.length; o.madalyaFarkli = new Set(md.map((x) => yapi(Gs.MD[x.id].g()))).size;
      o.metal = [...new Set(md.map((x) => Gs.MD[x.id].m))].sort();
      o.isimlik = Object.keys(Gs.ISIMLIK).length; o.unvan = Object.keys(Gs.UNVAN).length;
      o.raster = /<image|data:image\/(png|jpe?g|webp)/i.test(document.getElementById('g62-tanim').outerHTML + av.map((x) => Gs.avatar(x.id, 64)).join(''));
      document.body.innerHTML = '<div id=t style="display:flex;flex-wrap:wrap;gap:6px;padding:10px;background:#15161a;width:400px"></div>'; Gs.tanim();
      document.getElementById('t').innerHTML = av.map((x) => Gs.avatar(x.id, 60)).join('') + Object.keys(Gs.CV).map((k) => Gs.profil('dag', k, 92)).join('') + md.map((x) => Gs.madalya(x.id, 72, '')).join('') + md.slice(0, 4).map((x) => Gs.madalya(x.id, 72, 'kilit')).join('') + Object.keys(Gs.ISIMLIK).map((k) => Gs.isimlik(k, 'Ayşe Yılmaz')).join('') + Object.keys(Gs.UNVAN).map((k) => Gs.unvan(k)).join('');
      return o;
    });
    await p.screenshot({path: path.join(SH, 'g01-gorsel-set.png'), fullPage: true});
    ok('G1 Avatarlar yeniden çizildi: 13 avatar, 4 kategori (Bilgi ve eğitim 3, Geometrik 3, Doğa ve keşif 5, Özel ve nadir 2), her birinin açıklaması var; metal/emaye geçişleri ortak tanımlarda (resim dosyası yok); bir avatar en çok ~4 KB SVG',
      r.avatar === 13 && r.kat.join() === 'bilgi,doga,geo,nadir' && r.katSay.bilgi === 3 && r.katSay.geo === 3 && r.katSay.doga === 5 && r.katSay.nadir === 2 && r.avAcik && r.tanim >= 20 && !r.raster && r.avBoy < 4500, r);
    ok('G2 Profil çerçeveleri birbirinden yapıca farklı (7/7 farklı çizim, yalnız renk değişimi değil); rozetler 10 farklı madalya biçimi, bronz/gümüş/altın/platin yüzeyler; 4 isimlik, 5 unvan',
      r.cerceve === 7 && r.cerceveFarkli === 7 && r.madalya === 10 && r.madalyaFarkli === 10 && ['ag', 'au', 'cu', 'pt'].every((m) => r.metal.includes(m)) && r.isimlik === 4 && r.unvan === 5, r);
    await ctx.close();
  }

  /* ---------- K: koleksiyon, büyük önizleme, profil başlığı ---------- */
  let ana = null;
  {
    const {p, ctx} = await cihaz({dpr: 2});
    await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      go('profil46'); await bk(1000);
      const k = document.getElementById('kol61'); o.sekme = [...k.querySelectorAll('.ko62-t button')].map((b) => b.textContent);
      o.kat = {};
      for (const [s] of V62.Koleksiyon.SEKME) { V62.Koleksiyon.sekme(s); await bk(120); const q = document.getElementById('kol61'); o.kat[s] = {on: q.querySelectorAll('.ko62-k.on, .ko62-c.acik, .ko62-c.hazir').length, kilit: q.querySelectorAll('.ko62-k.kilit, .ko62-c.kilit').length, kosul: [...q.querySelectorAll('.ko62-k.kilit small, .ko62-c.kilit small')].every((x) => x.textContent.trim().length > 3)}; }
      V62.Koleksiyon.sekme('avatar'); await bk(150);
      // kilitli avatar: büyük önizleme, kullan düğmesi yok, koşul yazıyor
      V62.Koleksiyon.onizle('avatar', 'kristal'); await bk(300);
      const sh = document.querySelector('.v-ov'); o.kilitOn = {svg: !!sh.querySelector('.ko62-ob svg.pf62'), boy: Math.round(sh.querySelector('.ko62-ob svg').getBoundingClientRect().width), kosul: /30 gün art arda/.test(sh.innerText), dugme: !!sh.querySelector('.ko62-on button.p'), aciklama: /kristal/i.test(sh.innerText)};
      o.secilemez = V62.sec('avatar', 'kristal') === false && V61.Yolculuk.rec().secili.avatar === 'kitap';
      try { while (UI._stack.length) UI.close(); } catch (e) {} await bk(300);
      // kazanılmış avatar: kullan
      V62.Koleksiyon.onizle('avatar', 'kalem'); await bk(300); document.querySelector('.v-ov .ko62-on button.p').click(); await bk(400);
      o.kalem = V61.Yolculuk.rec().secili.avatar;
      o.baslik = {pf: !!document.querySelector('.pr49-av.av62w svg.pf62'), isim: !!document.querySelector('.pr62-ad .is62'), unvan: (document.querySelector('.pr62-ad .un62') || {}).textContent};
      return o;
    });
    await p.evaluate(() => { document.getElementById('kol61').scrollIntoView({block: 'start'}); }); await p.waitForTimeout(250);
    await p.screenshot({path: path.join(SH, 'k01-koleksiyon-avatarlar.png')});
    ok('K1 Koleksiyon 7 kategori (Avatarlarım, Çerçevelerim, Rozetlerim, Renk koleksiyonum, İsimliklerim, Unvanlarım, Sandıklarım); her kategoride kazanılan ve kilitli öğeler, kilitlilerin koşulu yazıyor',
      r.sekme.join() === 'Avatarlarım,Çerçevelerim,Rozetlerim,Renk koleksiyonum,İsimliklerim,Unvanlarım,Sandıklarım' && Object.entries(r.kat).every(([k, v]) => v.kilit > 0 && v.kosul) && r.kat.avatar.on === 2 && r.kat.rozet.on === 1, r.kat);
    ok('K2 Ödüle dokununca büyük önizleme açılır (≥200 px, açıklama, durum); kilitli ödül öğrenciye kullandırılmaz (düğme yok, seçim reddedilir); kazanılmış avatar seçilir ve profil başlığında çerçevesiyle, isimlik ve unvanla görünür',
      r.kilitOn.svg && r.kilitOn.boy >= 200 && r.kilitOn.kosul && !r.kilitOn.dugme && r.kilitOn.aciklama && r.secilemez && r.kalem === 'kalem' && r.baslik.pf && r.baslik.isim && r.baslik.unvan === 'Bilgi Yolcusu', r);
    for (const [s, ad] of [['cerceve', 'k02-cerceveler'], ['rozet', 'k03-rozetler'], ['palet', 'k04-renkler'], ['isimlik', 'k05-isimlikler'], ['unvan', 'k06-unvanlar']]) {
      await p.evaluate(async (s) => { V62.Koleksiyon.sekme(s); await new Promise((r) => setTimeout(r, 200)); document.getElementById('kol61').scrollIntoView({block: 'start'}); }, s);
      await p.waitForTimeout(200); await p.screenshot({path: path.join(SH, ad + '.png')});
    }
    await p.evaluate(async () => { V62.Koleksiyon.onizle('rozet', 'altin-yolcu'); await new Promise((r) => setTimeout(r, 400)); });
    await p.screenshot({path: path.join(SH, 'k07-onizleme-rozet-kilitli.png')});
    ana = {p, ctx};
  }

  /* ---------- P: paletler üç modda ---------- */
  {
    const {p} = ana; await kapat(p);
    const kilit = await p.evaluate(() => { const o = {}; for (const m of ['elmas', 'altin', 'ogretmen']) { V62.paletSec(m, 'p61-bronz'); } const s = V61.Yolculuk.rec().secili; o.s = [s.palet, s.paletE || '', s.paletO || '']; o.attr = document.documentElement.getAttribute('data-p62e'); return o; });
    ok('P1 Öğrenci kazanmadığı paleti hiçbir modda seçemez (Bronz: Elmas/Altın/Öğretmen seçimleri boş kalır)', kilit.s.join('|') === '||' && !kilit.attr, kilit);
    await sahipHepsi(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {}, d = document.documentElement, v = (k, el) => getComputedStyle(el || document.body).getPropertyValue(k).trim().toLowerCase();
      try { while (UI._stack.length) UI.close(); } catch (e) {}
      // Elmas
      V50.Mod.gec('elmas'); await bk(300); go('home'); await bk(500);
      o.elmas = {};
      for (const m of ['gece', 'gunduz']) { V47.Ayar.elmasSec(m === 'gece' ? 'koyu' : 'acik'); await bk(250); o.elmas[m] = {};
        for (const k of ['p61-zumrut', 'p61-bordo']) { V62.paletSec('elmas', k); await bk(250); const B = V61.Palet.BAZ[k][m]; o.elmas[m][k] = {bg: v('--bg') === B[0].toLowerCase(), pri: v('--pri') === B[7].toLowerCase(), kart: v('--surface') === B[1].toLowerCase(), attr: d.getAttribute('data-p62e') + '/' + d.getAttribute('data-p62m'), cz: !!document.querySelector('nav.bnav > i.cz61')}; } }
      V62.paletSec('elmas', ''); await bk(200); o.elmasAsil = !d.hasAttribute('data-p62e') && v('--pri') !== '';
      V62.paletSec('elmas', 'p61-gece'); await bk(200);
      // Öğretmen
      V50.Mod.gec('ogretmen'); await bk(1200); try { while (UI._stack.length) UI.close(); } catch (e) {}
      o.ogr = {};
      for (const m of ['gece', 'gunduz']) { V54.Tema.mod('ogretmen', m); await bk(250); o.ogr[m] = {};
        for (const k of ['p61-inci', 'p61-zumrut']) { V62.paletSec('ogretmen', k); await bk(300); const B = V61.Palet.BAZ[k][m]; o.ogr[m][k] = {bg: v('--t37-bg') === B[0].toLowerCase(), card: v('--t37-card') === B[1].toLowerCase(), attr: d.getAttribute('data-tema54o') + '/' + d.getAttribute('data-tema54om'), kz: (() => { const el = document.querySelector('.ogw-c.c-kaz'); return !el || v('--kz59-line', el) !== ''; })(), cz: !!document.querySelector('.og-tabs > i.cz61')}; } }
      o.ogrAsilTema = V54.Tema.oku().ogretmen;
      document.querySelectorAll('.toast, .v-toast, #toast').forEach((x) => x.remove());
      return o;
    });
    const ee = Object.values(r.elmas).every((m) => Object.values(m).every((x) => x.bg && x.pri && x.kart && x.cz)), oo = Object.values(r.ogr).every((m) => Object.values(m).every((x) => x.bg && x.card && x.kz));
    ok('P2 Elmas modunda kazanılmış palet uygulanır: gece ve gündüzde arka plan, kartlar, vurgu (menü/düğme/sekme) paletin Elmas karşılığından; asıl Elmas renklerine dönülebilir; sekme çizgisi Elmas alt menüsünde', ee && r.elmasAsil && r.elmas.gece['p61-zumrut'].attr === 'p61-zumrut/gece' && r.elmas.gunduz['p61-bordo'].attr === 'p61-bordo/gunduz', r.elmas);
    ok('P3 Öğretmen modunda kazanılmış palet uygulanır: gündüz/gece öğretmen renkleri ve kazanım kartı paletin öğretmen karşılığından; öğretmenin asıl teması (kayıt) değişmez; sekme çizgisi öğretmen sekmelerinde', oo && r.ogrAsilTema === 'altin' && r.ogr.gece['p61-inci'].attr === 'p61-inci/gece' && r.ogr.gunduz['p61-zumrut'].attr === 'p61-zumrut/gunduz' && Object.values(r.ogr).every((m) => Object.values(m).every((x) => x.cz)), r.ogr);
    await p.screenshot({path: path.join(SH, 'p02-ogretmen-zumrut-gunduz.png')});
    // Altın (bu öğrencinin Altın hakkı yok; editör değil) — Altın paleti V61 testleriyle; burada seçimin kaydı ve kalıcılık
    await p.evaluate(() => { V62.paletSec('altin', 'p61-bordo'); V50.Mod.gec('elmas'); });
    await ac(p, T(1, '11:00:00'));
    const kal = await p.evaluate(async () => { const s = V61.Yolculuk.rec().secili, d = document.documentElement; go('home'); await new Promise((r) => setTimeout(r, 400)); return {s: [s.palet, s.paletE, s.paletO], e: d.getAttribute('data-p62e'), o: d.getAttribute('data-tema54o'), av: s.avatar}; });
    ok('P4 Uygulama kapatılıp açılınca seçimler korunur: Altın=Bordo, Elmas=Gece, Öğretmen=Zümrüt, avatar=Kalem; Elmas ve öğretmen paletleri yeniden uygulanır', kal.s.join() === 'p61-bordo,p61-gece,p61-zumrut' && kal.e === 'p61-gece' && kal.o === 'p61-zumrut' && kal.av === 'kalem', kal);
    await p.screenshot({path: path.join(SH, 'p01-elmas-gece-paleti.png')});
  }

  /* ---------- E: editör önizlemesi ---------- */
  {
    const {p, ctx} = await cihaz({ed: true, dpr: 2, t: T(1)});
    await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {}, d = document.documentElement;
      const ozet = () => { const x = V61.Yolculuk.rec(); return JSON.stringify([x.sahip, x.secili, x.altin, x.sandik, x.gunler]); };   // gezilen bölümler (kesif) gerçek kullanımdır, önizleme değil
      const once = ozet(); o.sahipOnce = Object.values(V61.Yolculuk.rec().sahip).reduce((s, v) => s + Object.keys(v).length, 0);
      go('editor'); await bk(500); V38.edGo({k: 'onz62', cid: '', mode: ''}); await bk(600);
      const stu = document.querySelector('.st62'); o.studyo = {avatar: stu.querySelectorAll('.st62-av svg.av62').length, cerceve: stu.querySelectorAll('.st62-cv svg.pf62').length, madalya: stu.querySelectorAll('.st62-rz svg.md62').length, palet: stu.querySelectorAll('.st62-p').length, dugme: stu.querySelectorAll('.st62-pd button').length};
      document.querySelector('.st62-db button.p').click(); await bk(300); o.acik = V62.Onizleme.acik();
      // kilitli ödülleri dene
      V62.sec('avatar', 'kristal'); V62.sec('cerceve', 'zumrut'); V62.sec('isimlik', 'murekkep'); V62.sec('unvan', 'altin-zihin'); V62.sec('vitrin', 'koleksiyoncu');
      V62.paletSec('elmas', 'p61-bronz'); V62.paletSec('ogretmen', 'p61-bordo'); V62.paletSec('altin', 'p61-gece');
      go('profil46'); await bk(900); try { while (UI._stack.length) UI.close(); } catch (e) {}
      o.uygulandi = {e: d.getAttribute('data-p62e'), o: d.getAttribute('data-tema54o'), a: V61.Palet.aktif(), av: V62.secili().avatar, baslikKristal: (document.querySelector('.pr49-av.av62w') || {}).innerHTML.includes('#g62-pt') , serit: !!document.getElementById('onz62b'), kolOnz: !!document.querySelector('.ko62-onz')};
      // stüdyodan Altın gece ve Öğretmen gündüz
      V62.Studyo.dene('altin', 'p61-zumrut', 'gece'); await bk(1500); try { while (UI._stack.length) UI.close(); } catch (e) {}
      o.altin = {on: V39.on, tema: d.getAttribute('data-tema54a'), pt: d.getAttribute('data-pt43')};
      V62.Studyo.dene('ogretmen', 'p61-inci', 'gunduz'); await bk(1500); try { while (UI._stack.length) UI.close(); } catch (e) {}
      o.ogr = {mod: V50.Mod.aktif(), tema: d.getAttribute('data-tema54o'), om: d.getAttribute('data-tema54om')};
      V62.Studyo.dene('elmas', 'p61-obsidyen', 'gunduz'); await bk(900);
      o.elm = {mod: V50.Mod.aktif(), e: d.getAttribute('data-p62e'), m: d.getAttribute('data-p62m')};
      o.kayitAyni = ozet() === once;
      V62.Onizleme.bitir(); await bk(300);
      o.bitti = {acik: V62.Onizleme.acik(), e: d.getAttribute('data-p62e'), av: V62.secili().avatar, kayitAyni: ozet() === once, sahipSonra: Object.values(V61.Yolculuk.rec().sahip).reduce((s, v) => s + Object.keys(v).length, 0)};
      return o;
    });
    ok('E1 Editör Tasarım Önizleme stüdyosu: 13 avatar, 7 çerçeve, 10 rozet (kazanılmış + kilitli görünüm), 6 palet × Elmas/Altın/Öğretmen × gündüz/gece (36 düğme)',
      r.studyo.avatar === 13 && r.studyo.cerceve === 7 && r.studyo.madalya === 20 && r.studyo.palet === 6 && r.studyo.dugme === 36, r.studyo);
    ok('E2 Önizlemede kilitli ödüller denenir: Kristal avatar, Zümrüt çerçeve, Mürekkep isimlik, Altın Zihin unvanı ve paletler üç modda uygulanır; Altın gece, Öğretmen gündüz, Elmas gündüz görünümüne tek dokunuşla geçilir',
      r.acik && r.uygulandi.e === 'p61-bronz' && r.uygulandi.o === 'p61-bordo' && r.uygulandi.av === 'kristal' && r.uygulandi.baslikKristal && r.uygulandi.serit && r.uygulandi.kolOnz && r.altin.on === true && r.altin.tema === 'p61-zumrut' && r.altin.pt === 'gece' && r.ogr.mod === 'ogretmen' && r.ogr.tema === 'p61-inci' && r.ogr.om === 'gunduz' && r.elm.e === 'p61-obsidyen' && r.elm.m === 'gunduz', r);
    ok('E3 Önizleme gerçek ödül kayıtlarını DEĞİŞTİRMEZ (kazanılmış ödüller, seçimler, Altın hakkı, sandıklar ve günler aynı; dk-odul61’e önizleme seçimi yazılmaz); bitirince gerçek seçimler geri gelir', r.kayitAyni && r.bitti.kayitAyni && !r.bitti.acik && !r.bitti.e && r.bitti.av === 'kitap' && r.bitti.sahipSonra === r.sahipOnce, r.bitti);
    const r2 = await p.evaluate(async () => { const d = document.documentElement; V62.Onizleme.baslat(); V38.edLogout(); await new Promise((r) => setTimeout(r, 300)); const a = V62.Onizleme.acik(); sessionStorage.setItem('dk-onizleme62', JSON.stringify({v: 1, secili: {avatar: 'kristal', palet: 'p61-bronz', paletE: 'p61-bronz'}})); V62.uygula(); return {cikis: a, sahte: V62.Onizleme.acik(), e: d.getAttribute('data-p62e'), av: V62.secili().avatar, sahip: V62.sahip('avatar', 'kristal')}; });
    ok('E4 Önizleme yalnız editör oturumunda: editör çıkışında kapanır; öğrenci tarayıcıya önizleme kaydı koysa bile kilitli ödül açılmaz', !r2.cikis && !r2.sahte && !r2.e && r2.av === 'kitap' && !r2.sahip, r2);
    await ctx.close();
  }
  {   // stüdyo ekran görüntüleri
    const {p, ctx} = await cihaz({ed: true, dpr: 2});
    await kapat(p);
    await p.evaluate(async () => { go('editor'); await new Promise((r) => setTimeout(r, 400)); V38.edGo({k: 'onz62', cid: '', mode: ''}); await new Promise((r) => setTimeout(r, 600)); window.scrollTo(0, 0); });
    await p.screenshot({path: path.join(SH, 'e01-studyo.png'), fullPage: true});
    await ctx.close();
  }

  /* ---------- Z: güvenilir zaman ---------- */
  {
    // Z1: cihaz saati 5 gün ileri, internet saati doğru
    const {p, ctx} = await cihaz({t: T(6), netT: T(1)});
    const a = await ozet(p);
    ok('Z1 İnternet saati varken cihaz saati ileri alınsa da gün internet saatine göre sayılır (cihaz 6 Aralık, internet 1 Aralık → 1 Aralık); kartta uyarı', a.guvenli && a.gunler.join() === G(1) && a.zg === G(1) && /internet saatinden farklı/.test(a.kart), a);
    // aynı cihaz: art arda ileri alma, internet yok → 3 günden fazlası beklemede
    for (let n = 2; n <= 8; n++) await ac(p, T(n), false);
    const b8 = await ozet(p);
    ok('Z2 İnternet saati yokken günler “bekleyen” olarak kaydedilir; ödüle yalnız son doğrulanan günden sonraki 3 gün geçici sayılır (1 + 3 = 4), kalanı beklemede ve kartta yazar', !b8.guvenli && b8.gunler.join() === G(1) && b8.bekleyen.length === 7 && b8.toplam === 4 && /bekleyen 4 giriş/.test(b8.kart), {toplam: b8.toplam, bekleyen: b8.bekleyen.length, kart: b8.kart.slice(0, 160)});
    // internet saati gelir: gerçek gün 3 Aralık → 4–8 ileri tarihli günler silinir
    await ac(p, T(8), T(3));
    const c = await ozet(p);
    ok('Z3 İnternet saati gelince ileri tarihli bekleyen günler silinir (gerçek gün 3 Aralık: 2 ve 3 onaylanır, 4–8 silinir; Z1’deki 6 Aralık ile toplam 6 silinen); sınırsız ilerleme yok', c.guvenli && c.gunler.join() === [G(1), G(2), G(3)].join() && c.bekleyen.length === 0 && c.silinen === 6 && c.toplam === 3 && /6 giriş günü/.test(c.kart), c);
    await ctx.close();
    // Z4: dürüst çevrimdışı kullanıcı: günler gerçekten geçtiyse internet gelince hepsi sayılır
    const d1 = await cihaz({t: T(1)});
    for (let n = 2; n <= 7; n++) await ac(d1.p, T(n), false);
    const once = await ozet(d1.p); await ac(d1.p, T(7, '18:00:00'));
    const sonra = await ozet(d1.p);
    ok('Z4 İnternetsiz geçen gerçek günler kaybolmaz: 7 gün çevrimdışı (geçici sayım 4) → internet saati 7 Aralık’ı doğrulayınca 7 günün hepsi sayılır', once.toplam === 4 && sonra.toplam === 7 && sonra.seri === 7 && sonra.silinen === 0 && sonra.palet.includes('p61-inci'), {once: once.toplam, sonra: sonra.toplam, seri: sonra.seri});
    await d1.ctx.close();
  }

  /* ---------- R: ödül sistemi durdurulduğunda ---------- */
  {
    const {p, ctx} = await cihaz({t: T(1)});
    for (let n = 2; n <= 14; n++) await ac(p, T(n));
    const once = await ozet(p);
    const pol = (ac2) => p.evaluate((ac2) => { const E = V61.Erisim; localStorage.setItem(E.K, JSON.stringify(Object.assign({}, E.pol(), {odulSistemi: ac2, kaynak: undefined, t: Date.now() + 1000}))); V61.surum++; }, ac2);
    await pol(false);
    await ac(p, T(15)); await ac(p, T(16));
    const kapali = await ozet(p);
    await pol(true);
    await ac(p, T(17));
    const acik = await ozet(p);
    await ac(p, T(18)); const r18 = await ozet(p);
    ok('R1 Ödül sistemi durdurulunca girişler kaydedilir ama ödüle sayılmaz: 15–16. günler kapalı; hak ve Altın verilmez; Zümrüt (16. gün) yok', once.toplam === 14 && kapali.kapali.join() === [G(15), G(16)].join() && kapali.toplam === 14 && !kapali.hak && !kapali.kazan && !kapali.palet.includes('p61-zumrut') && kapali.gunler.includes(G(16)), kapali);
    ok('R2 Sistem yeniden açılınca geriye dönük ödül verilmez: 17. gün toplam 15 (kapalı günler sayılmaz), seri kapalı günlerde kesildiği için 1; Zümrüt yok, Altın hakkı yok; önceden kazanılanlar (Obsidyen, İnci) duruyor',
      acik.toplam === 15 && acik.seri === 1 && !acik.hak && !acik.kazan && !acik.palet.includes('p61-zumrut') && acik.palet.includes('p61-inci') && acik.palet.includes('p61-obsidyen') && r18.toplam === 16 && r18.palet.includes('p61-zumrut') && /2 gün ödüle sayılmadı/.test(acik.kart), {acik, r18: r18.toplam});
    await ctx.close();
  }

  /* ---------- Y: V61 ödül kazanma bozulmadı (internet saatiyle) ---------- */
  {
    const {p, ctx} = await cihaz({t: T(1)});
    for (let n = 2; n <= 16; n++) await ac(p, T(n));
    const r = await ozet(p);
    ok('Y1 Gerçek ödül sistemi bozulmadı: 15 gün art arda → hak 15. gün; 16. gün Altın Mod açılır; Zümrüt 16. günde; yeni avatar Yıldız Gülü 7. günde', r.hak === G(15) && r.kazan === G(16) && r.palet.includes('p61-zumrut') && await p.evaluate(() => V61.Yolculuk.sahipMi('avatar', 'yildizgulu') && V61.Yolculuk.sahipMi('avatar', 'altinkapi') && V51.Altin.acikMi()), {hak: r.hak, kazan: r.kazan});
    // Altın'da sekme çizgisi bütün paletlerde
    const cz = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      try { while (UI._stack.length) UI.close(); } catch (e) {}
      V50.Mod.gec('altin'); await bk(1200); try { while (UI._stack.length) UI.close(); } catch (e) {}
      const Y = V61.Yolculuk, rr = Y.rec(); V61.KATALOG.filter((x) => x.tur === 'palet').forEach((x) => { rr.sahip.palet[x.id] = '2026-12-01'; }); Y.yaz(rr);
      go('pders', {pt: 'TPC-5-1-01', ptab: 'anlat'}); await bk(1500);
      for (const k of ['p61-obsidyen', 'p61-inci', 'p61-zumrut', 'p61-gece', 'p61-bordo', 'p61-bronz']) for (const m of ['gece', 'gunduz']) {
        V43.ayarla(m); V62.paletSec('altin', k); await bk(250); V61.Cizgi.guncelle(); await bk(120); document.querySelectorAll('.toast, .v-toast, #toast').forEach((x) => x.remove());
        const bar = document.querySelector('#bn50 > i.cz61'), on = document.querySelector('#bn50 > button.on');
        const q = bar.getBoundingClientRect(), w = on.getBoundingClientRect();
        o[k + '/' + m] = q.left >= w.left - 1 && q.right <= w.right + 1 && getComputedStyle(bar).opacity === '1' && getComputedStyle(document.body).getPropertyValue('--p-gold').trim() !== '';
      }
      return o;
    });
    ok('C1 Altın sekme çizgisi 6 paletin gündüz ve gece görünümünün hepsinde aktif sekmenin altında (12/12); rengi paletin vurgusundan', Object.values(cz).filter(Boolean).length === 12, cz);
    await p.screenshot({path: path.join(SH, 'c01-altin-bronz-gunduz.png')});
    await ctx.close();
  }

  /* ---------- M: ekran boyutları ---------- */
  {
    const tasma = [];
    for (const [w, h] of [[360, 760], [412, 900], [768, 1024]]) {
      const {p, ctx} = await cihaz({w, h, ed: true});
      await kapat(p);
      for (const f of ["go('profil46')", "V62.Koleksiyon.sekme('rozet')", "V62.Koleksiyon.sekme('palet')", "V62.Koleksiyon.onizle('palet','p61-bordo')", "UI.close();go('editor');V38.edGo({k:'onz62',cid:'',mode:''})"]) {
        const x = await p.evaluate(async (f) => { eval(f); await new Promise((r) => setTimeout(r, 700)); return {f, sw: document.documentElement.scrollWidth, w: innerWidth}; }, f);
        if (x.sw > x.w + 1) tasma.push(Object.assign(x, {w}));
      }
      if (w === 360) { await p.evaluate(async () => { UI.close(); go('profil46'); await new Promise((r) => setTimeout(r, 700)); window.scrollTo(0, 0); }); await p.screenshot({path: path.join(SH, 'm01-360-profil.png')}); }
      await ctx.close();
    }
    ok('M1 360, 412 ve 768 px genişlikte yatay taşma yok (Profilim/koleksiyon, rozetler, renkler, palet önizlemesi, editör stüdyosu)', tasma.length === 0, tasma);
  }
  await ana.ctx.close();

  ok('Z9 Sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close(); st.close();
  const g = S.filter((x) => x.ok).length;
  console.log(`\n${g}/${S.length} kontrol geçti`);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify(S, null, 1));
  process.exit(g === S.length ? 0 : 1);
})();
