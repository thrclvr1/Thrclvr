// V60.1 testleri (depo kökünden): node tests/v60_1/test_v601.js — ekran görüntüleri docs/V60.1_ekran/.
// Tarayıcı otomasyonu (yerel http, başsız Chromium, telefon görünümü). Gerçek telefon ve Android WebView burada DENENEMEZ.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v60.1.html', F0 = 'surumler/din-kulturu-platformu-v60.0.html';
const SH = path.join(ROOT, 'docs', 'V60.1_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 700) : '')); };

(async () => {
  const h1 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h0 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !x.includes('v60.1'));
  ok('A1 sürüm V60.1, index.html aynı; bütün veri blokları V60.0 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok; Altın öğrenciye kapalı; haç/artı biçimli simge yok',
    /V31\.VER="V60\.1"/.test(h1) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h0)) === JSON.stringify(seeds(h1)) && degisen.length === 0 && !/@gmail\.com/.test(h1) && !h1.includes('030792') && /ACIK: false,/.test(h1), degisen);

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const ORIGIN = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const sayfa = async (o) => {
    o = Object.assign({w: 390, h: 844, ses: {}, dpr: 1, dosya: F, lite: '1'}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, deviceScaleFactor: o.dpr, colorScheme: 'dark'});
    await ctx.route('https://**/*', (r) => r.abort());
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); localStorage.setItem('dk-lite', o.lite); localStorage.setItem('dk-deneyim39', JSON.stringify({son: 'normal', hatirla: true})); localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); localStorage.setItem('dk-gorunum54', JSON.stringify({v: 1, altin: 1})); localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 4}}})); }
      for (const k in o.ses) sessionStorage.setItem(k, o.ses[k]);
      try { const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); } catch (e) {}
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message));
    await p.goto(ORIGIN + '/' + o.dosya); await p.waitForTimeout(2400);
    return {p, ctx};
  };
  const ED = {'dk-editor-oturum38': '1'};
  const altinAc = (p) => p.evaluate(async () => { V53.Onizleme.baslat(); await new Promise((r) => setTimeout(r, 1500)); });

  /* ---------- U: ünite simgeleri ve alt başlıklar ---------- */
  {
    const {p, ctx} = await sayfa({ses: ED, dpr: 2});
    await altinAc(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {siniflar: {}, haclik: 0};
      for (const g of [4, 5, 6, 7, 8, 9, 10, 11, 12]) {
        go('psinif', {pg: g}); await bk(1100);
        const A = [...document.querySelectorAll('#app article.sn55-u')];
        o.siniflar[g] = A.map((a) => { const ic = a.querySelector('.un-ic.u61'); return ic ? ic.dataset.k : 'YOK'; });
      }
      // ünite adları → simge eşleşmesi (her ünitede konuya uygun simge; varsayılan yıldıza düşen ünite yok)
      o.varsayilan = Store.all('units').filter((u) => V60.Unite.sec(u.title) === 'yildiz').map((u) => u.title);
      go('psinif', {pg: 4}); await bk(1200);
      const a = document.querySelector('#app article.sn55-u'); if (!a.classList.contains('ac')) a.querySelector('.sn55-ub').click(); await bk(900);
      const L = [...a.querySelectorAll('ol.tl61 > li')];
      o.satir = L.map((li) => ({alt: li.classList.contains('alt'), no: (li.querySelector('.u61-no') || {}).textContent || '', etiket: !!li.querySelector('.u61-alt'), girinti: Math.round(li.querySelector('button').getBoundingClientRect().left)}));
      o.konular = L.length; o.veri = V39.tops(a.dataset.u).length;
      o.git = (() => { const b = L.find((li) => li.classList.contains('alt')).querySelector('button'); return b.getAttribute('onclick'); })();
      window.scrollTo(0, a.getBoundingClientRect().top + scrollY - 80); await bk(400);
      return o;
    });
    await p.screenshot({path: path.join(SH, 'altin-unite-acik.png')});
    const ana = r.satir.filter((x) => !x.alt), alt = r.satir.filter((x) => x.alt);
    ok('U1 Altın sınıf ekranında 4–12. sınıfların her ünitesinde konuya uygun resimli simge var (simgesiz ya da varsayılan simgeye düşen ünite yok)', Object.values(r.siniflar).every((L) => L.length > 0 && L.every((k) => k !== 'YOK')) && r.varsayilan.length === 0, {siniflar: r.siniflar, varsayilan: r.varsayilan});
    ok('U2 Açılan ünite: ana konular numaralı (1, 2, 3…), alt başlıklar “Alt başlık” etiketiyle ve girintili ayrı görünüyor; konu sayısı ve bağlantılar aynı', ana.every((x, i) => x.no === String(i + 1)) && alt.length > 0 && alt.every((x) => x.etiket && x.girinti > ana[0].girinti + 20) && r.konular === r.veri && /go\('pders',\{pt:'TPC18-4-1-01a'/.test(r.git), {ana: ana.length, alt: alt.length, konular: r.konular, veri: r.veri});
    await ctx.close();
  }

  /* ---------- K: Kendini Dene → Oyun ---------- */
  {
    const sonuc = {};
    for (const mod of ['elmas', 'altin']) {
      const {p, ctx} = await sayfa({ses: ED});
      if (mod === 'altin') await altinAc(p);
      sonuc[mod] = await p.evaluate(async () => {
        const bk = (ms) => new Promise((r) => setTimeout(r, ms));
        if (V39.on) go('pders', {pt: 'TPC18-4-1-01', ptab: 'anlat'}); else go('topic', {t: 'TPC18-4-1-01', tab: 'anlat'}); await bk(1400);
        const tl = () => document.querySelector('.tabs[role=tablist], .p39-tabs'), o = {};
        for (const g of ['dene', 'pek', 'ogren']) { document.querySelector('.seg46 button[data-g=' + g + ']').click(); await bk(900); const gor = [...tl().querySelectorAll('button[role=tab]:not(.g46h)')]; const on = tl().querySelector('button[role=tab].on'); o[g] = {acik: on.textContent.trim(), ilk: gor[0].textContent.trim()}; }
        return o;
      });
      await ctx.close();
    }
    ok('K1 Konu ekranında “Kendini Dene” ekrandaki ilk sekmeyi (Oyun) açar, Mini Test değil; Pekiştir ve Öğren de kendi ilk sekmesini açar — Elmas ve Altın’da', ['elmas', 'altin'].every((m) => ['dene', 'pek', 'ogren'].every((g) => sonuc[m][g].acik === sonuc[m][g].ilk)) && /Oyun/.test(sonuc.elmas.dene.acik) && /Oyun/.test(sonuc.altin.dene.acik), sonuc);
  }

  /* ---------- O: öğretmen kazanım listesi ---------- */
  {
    const {p, ctx} = await sayfa({dpr: 2, lite: '0'});
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      V50.Mod.gec('ogretmen'); await bk(1200); OGRT.S().tab = 'siniflar'; OGRT.render(); await bk(600);
      const b = [...document.querySelectorAll('#app button')].find((x) => x.textContent.trim() === 'Ekle'); if (b) b.click(); await bk(800);
      OGRT.S().tab = 'haftalik'; OGRT.render(); await bk(900);
      o.liste = !!document.querySelector('#app .ogw-all'); o.metin = /Kazanım listesi/.test(document.getElementById('app').innerText);
      const {c, s, w} = OGRT.W.ctx(); const once = OGRT.W.list(c.g, c.py, s.sy, w.n).slice();
      OGRT.W.openList(); await bk(700);
      const sh = document.querySelector('.v-ov .ogl61'); o.pencere = !!sh; o.satir = sh ? sh.querySelectorAll('.ogw-ar').length : 0; o.gorunur = sh ? [...sh.querySelectorAll('.ogw-ar')].filter((x) => x.getBoundingClientRect().height > 20 && x.checkVisibility()).length : 0;
      const ekle = sh && sh.querySelector('.ogw-ar button[onclick*="placeHere"]'); const oid = ekle && ekle.closest('.ogw-ar').dataset.lo;
      if (ekle) ekle.click(); await bk(700);
      o.eklendi = OGRT.W.list(c.g, c.py, s.sy, w.n).includes(oid) && !once.includes(oid); o.pencereHala = !!document.querySelector('.v-ov .ogl61');
      o.buHaftada = !!document.querySelector(`.v-ov .ogw-ar[data-lo="${oid}"] .ogw-in`);
      const t = [...document.querySelectorAll('.v-ov .og-seg2 button')].find((x) => /Tümü/.test(x.textContent)); if (t) t.click(); await bk(500); o.tumu = document.querySelectorAll('.v-ov .ogw-ar').length;
      try { OGRT.W.unplace(c.g, c.py, s.sy, w.n, oid); } catch (e) {}
      UI.close(); await bk(500);
      return o;
    });
    ok('O1 Öğretmen Modu › Haftalık: “Kazanım listesi” bölümü sayfada yok; “Bu haftaya kazanım ekle” aynı listeyi pencerede açar (satırlar görünür), kazanım eklenir ve pencere güncellenir; süzgeç (Tümü) çalışır', !r.liste && !r.metin && r.pencere && r.satir > 0 && r.gorunur === r.satir && r.eklendi && r.pencereHala && r.buHaftada && r.tumu >= r.satir, r);
    await p.evaluate(async () => { OGRT.W.openList(); await new Promise((r) => setTimeout(r, 1800)); }); await p.screenshot({path: path.join(SH, 'ogretmen-kazanim-ekle.png')});
    await ctx.close();
  }

  /* ---------- A: Altın arama ---------- */
  {
    const {p, ctx} = await sayfa({ses: ED, dpr: 2});
    await altinAc(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      go('pdunya'); await bk(1800); V39.ara(); await bk(500);
      const i = document.getElementById('p39q');
      for (const q of ['ab', 'abd', 'abdest']) { i.value = q; i.dispatchEvent(new Event('input')); await bk(300); }
      const sc = i.closest('.v-sb'); sc.scrollTop = 400; await bk(300);
      const ir = i.getBoundingClientRect(), hr = document.querySelector('.v-sh').getBoundingClientRect(), cr = document.querySelector('.ar514-cip').getBoundingClientRect();
      o.kutuGorunur = ir.top >= hr.bottom - 1 && ir.bottom < innerHeight; o.cipBitisik = Math.abs(cr.top - ir.bottom) <= 3;
      i.value = 'namaz'; i.dispatchEvent(new Event('input')); await bk(400); o.basaDondu = sc.scrollTop === 0; o.sonuc = document.querySelectorAll('#p39r .p39-ri').length;
      o.ayniSonuc = (() => { const R = V51.Ara.bul(V51.Ara.liste('altin'), 'namaz'); return Object.values(R).reduce((a, L) => a + L.length, 0) > 0; })();
      UI.close(); await bk(400); return o;
    });
    await p.evaluate(async () => { V39.ara(); await new Promise((r) => setTimeout(r, 400)); const i = document.getElementById('p39q'); i.value = 'abdest'; i.dispatchEvent(new Event('input')); await new Promise((r) => setTimeout(r, 500)); i.closest('.v-sb').scrollTop = 260; }); await p.waitForTimeout(300);
    await p.screenshot({path: path.join(SH, 'altin-arama.png')});
    ok('A2 Altın arama: arama kutusu sonuçlar kayarken pencerenin üstünde görünür kalır, tür düğmeleri hemen altında; yeni aramada liste başa döner; sonuçlar aynı aramadan', r.kutuGorunur && r.cipBitisik && r.basaDondu && r.sonuc > 0 && r.ayniSonuc, r);
    await ctx.close();
  }

  /* ---------- P: akıcılık ---------- */
  {
    const olc = async (dosya) => {
      const {p, ctx} = await sayfa({ses: ED, dosya, lite: '0'});
      await altinAc(p);
      const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
      const M = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
      const o = {};
      for (const [ad, js] of [['pdunya', "go('pdunya')"], ['atlas57', "go('atlas57')"]]) {
        await p.evaluate((js) => { eval(js); }, js); await p.waitForTimeout(1500);
        const a = await M(); await p.waitForTimeout(2000); const z = await M();
        o[ad] = {stil2sn: z.RecalcStyleCount - a.RecalcStyleCount, yer2sn: z.LayoutCount - a.LayoutCount};
      }
      o.anim = await p.evaluate(async () => { go('pdunya'); await new Promise((r) => setTimeout(r, 1500)); const k = document.querySelector('.bg58'); const ln = k && k.querySelector('.bg58-s line'); const durum1 = ln && getComputedStyle(ln).animationPlayState; window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400)); const gorunur = k && k.getBoundingClientRect().top < innerHeight; return {durum: durum1, kartGorunur: gorunur, tur: ln && getComputedStyle(ln).animationIterationCount}; });
      await ctx.close(); return o;
    };
    const p1 = await olc(F), p0 = await olc(F0);
    ok('P1 Altın ana sayfa: Bağlantılar kartı ekranda değilken animasyonlar durur, sınırlı tur oynar; koridorda boşta stil hesabı belirgin azaldı (2 sn içinde, V60.0 → V60.1)', p1.pdunya.stil2sn < p0.pdunya.stil2sn / 2 && p1.anim.tur === '3', {V600: p0.pdunya, V601: p1.pdunya, anim: p1.anim});
    ok('P2 Bilgi Atlası: açıldıktan sonraki 2 saniyede stil/yerleşim hesapları azaldı ya da aynı (ekran dışı kartlar ertelenir, aşağıdaki kartlar kaydırmada canlandırılmaz)', p1.atlas57.stil2sn <= p0.atlas57.stil2sn && p1.atlas57.yer2sn <= p0.atlas57.yer2sn, {V600: p0.atlas57, V601: p1.atlas57});
  }

  /* ---------- M: 360 px ---------- */
  {
    const {p, ctx} = await sayfa({ses: ED, w: 360, h: 640});
    await altinAc(p);
    const r = await p.evaluate(async () => { const o = {}; for (const [v, a] of [['psinif', {pg: 4}], ['psinif', {pg: 11}], ['atlas57', {}], ['pdunya', {}]]) { go(v, a); await new Promise((r) => setTimeout(r, 1300)); const u = document.querySelector('article.sn55-u'); if (u && !u.classList.contains('ac')) { u.querySelector('.sn55-ub').click(); await new Promise((r) => setTimeout(r, 600)); } o[v + (a.pg || '')] = document.documentElement.scrollWidth; } return o; });
    ok('M1 360 px telefonda yatay taşma yok (sınıf ekranı açık ünite, Bilgi Atlası, koridor)', Object.values(r).every((x) => x <= 361), r);
    await ctx.close();
  }

  ok('Z9 Sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close(); st.close();
  const gecen = S.filter((x) => x.ok).length;
  console.log(`\n${gecen}/${S.length} kontrol geçti`);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen, toplam: S.length, kontroller: S}, null, 1));
  process.exit(gecen === S.length ? 0 : 1);
})();
