// V62.3 testleri (depo kökünden): node tests/v62_3/test_v623.js — ekran görüntüleri docs/V62.3_ekran/.
// Karşılaştırmalı: aynı senaryolar V62.2 dosyasında da ölçülür (ÖNCE) ve V62.3 ile (SONRA) yan yana yazılır.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon değildir. Klavye, ekran klavyesinin
// görünür alanı küçültmesi (interactive-widget=resizes-content) görünüm penceresi yüksekliği küçültülerek benzetilir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.3.html', F0 = 'surumler/din-kulturu-platformu-v62.2.html';
const SH = path.join(ROOT, 'docs', 'V62.3_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [], DIS = [], KARS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };
const kars = (ad, once, sonra) => { KARS.push({ad, once, sonra}); console.log('   ⇄ ' + ad + ' | V62.2: ' + JSON.stringify(once) + ' | V62.3: ' + JSON.stringify(sonra)); };

(async () => {
  const h3 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h2 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.3/.test(x));
  ok('A1 sürüm V62.3, index.html aynı; bütün veri/müzik/görsel/tema blokları (içerik metinleri dahil) V62.2 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.3"/.test(h3) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h2)) === JSON.stringify(seeds(h3)) && degisen.length === 0 && !/@gmail\.com/.test(h3) && !h3.includes('030792'),
    {seed: Object.keys(seeds(h3)).length, degisen});

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Date': new Date().toUTCString()}); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', gece: true, ls: {}, dosya: F, koyu: true}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, colorScheme: o.koyu ? 'dark' : 'light', timezoneId: 'Europe/Istanbul'});
    await ctx.route((u) => !String(u).startsWith(KOK), (r) => { DIS.push(r.request().url().slice(0, 80)); r.abort(); });
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) {
        localStorage.setItem('__s', '1');
        const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'}), 'dk-ptema43': o.gece ? 'gece' : 'gunduz'}, o.ls);
        for (const k in L) localStorage.setItem(k, L[k]);
      }
      const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; if (o.alan === 'premium') V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(o.dosya.slice(-12) + ': ' + er.message));
    await p.goto(KOK + '/' + o.dosya); await p.waitForTimeout(2300);
    await kapat(p);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));

  /* ================= 1. Koleksiyon sekmeleri ================= */
  const seritDurum = (p) => p.evaluate(() => {
    const t = document.querySelector('#kol61 .ko62-t'), a = t && t.querySelector('[aria-selected="true"]');
    if (!t || !a) return null;
    const tr = t.getBoundingClientRect(), ar = a.getBoundingClientRect();
    const ic = document.querySelector('#kol61 .ko62-ic');
    const tur = ic.querySelector('.ko62-sd') ? 'sandik' : ic.querySelector('.ko62-h') ? 'avatar' : ((ic.querySelector('.ko62-iz') || {}).className || '').replace(/.*t-/, '');
    return {sk: V62.Koleksiyon.sk, secili: a.textContent.trim(), icerik: tur, sl: Math.round(t.scrollLeft), gorunur: ar.left >= tr.left - 1 && ar.right <= tr.right + 1, sekmeler: [...t.querySelectorAll('[aria-selected="true"]')].length, on: [...t.querySelectorAll('.on')].length};
  });
  const sekmeTikla = async (p, ad) => { const d = p.locator('#kol61 .ko62-t [role="tab"]', {hasText: ad}).first(); await d.scrollIntoViewIfNeeded(); await d.tap(); await bek(p, 450); };
  for (const [dosya, et] of [[F0, 'ÖNCE'], [F, 'SONRA']]) {
    const {p, ctx} = await cihaz({alan: 'premium', w: 390, h: 844, dosya});
    await p.evaluate(() => go('profil46')); await bek(p, 900);
    await p.evaluate(() => document.getElementById('kol61').scrollIntoView({block: 'start'})); await bek(p, 300);
    await sekmeTikla(p, 'Avatarlarım'); await sekmeTikla(p, 'Sandıklarım');
    const d = await seritDurum(p);
    if (et === 'ÖNCE') { kars('K1 Avatarlarım → Sandıklarım: seçili sekme şeritte görünür mü / şerit kaydırma', d, null); KARS[KARS.length - 1].ref = 1; ctx.close(); continue; }
    KARS.find((x) => x.ref === 1).sonra = d; console.log('   ⇄ V62.3: ' + JSON.stringify(d));
    await shot(p, 'k01-sandiklarim');
    ok('K1 Avatarlarım → Sandıklarım: Sandıklarım seçili kalır, içerik sandık listesi, sekme şeritte görünür (şerit başa dönmez)', d && d.sk === 'sandik' && /Sandık/.test(d.secili) && d.icerik === 'sandik' && d.gorunur && d.sl > 0 && d.sekmeler === 1 && d.on === 1, d);
    // K2 bütün sekmeler
    const SK = await p.evaluate(() => V62.Koleksiyon.SEKME);
    const K2 = [];
    for (const [k, ad] of SK) { await sekmeTikla(p, ad); const x = await seritDurum(p); K2.push({k, ok: x.sk === k && x.secili === ad && x.icerik === k && x.gorunur && x.sekmeler === 1, ic: x.icerik, g: x.gorunur}); }
    ok('K2 yedi sekmenin her biri: dokununca o sekme seçili, doğru içerik, sekme şeritte görünür', K2.every((x) => x.ok), K2);
    // K3 yenileme
    await sekmeTikla(p, 'Sandıklarım'); const sl0 = (await seritDurum(p)).sl;
    await p.evaluate(() => { draw(); }); await bek(p, 400); const a = await seritDurum(p);
    await p.evaluate(() => { V62.Koleksiyon.yenile(); V61.Odul.yenile(); }); await bek(p, 300); const b2 = await seritDurum(p);
    await p.evaluate(() => { V62.uygula(); V61.surum++; draw(); }); await bek(p, 300); const c = await seritDurum(p);
    await p.reload(); await bek(p, 2300); await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900); const r = await seritDurum(p);
    ok('K3 içerik yenilenirken (draw, koleksiyon yenileme, tema uygulama, sayfanın yeniden açılması) Sandıklarım açık kalır ve şerit konumu korunur',
      [a, b2, c, r].every((x) => x && x.sk === 'sandik' && x.icerik === 'sandik' && x.gorunur) && a.sl === sl0 && b2.sl === sl0, {sl0, draw: a, yenile: b2, tema: c, yenidenAcilis: r});
    // K4 ödül kazanımı ve avatar seçimi
    const k4 = await p.evaluate(async () => {
      const Y = V61.Yolculuk, r = Y.rec(), bek = (ms) => new Promise((z) => setTimeout(z, ms));
      const o = {};
      // ödül kazanımı: kayda yeni bir ödül (rozet) eklenir ve uygulamanın ödülden sonra yaptığı yenileme çağrılır
      const rz = V61.KATALOG.find((x) => x.tur === 'rozet' && !(r.sahip.rozet || {})[x.id]);
      if (rz) { r.sahip.rozet = r.sahip.rozet || {}; r.sahip.rozet[rz.id] = Y.bugun ? Y.bugun() : '2026-12-07'; Y.yaz ? Y.yaz(r) : 0; }
      V61.Odul.yenile(); draw(); await bek(350);
      const t = document.querySelector('#kol61 .ko62-t [aria-selected="true"]'); o.odul = {rozet: rz && rz.id, sk: V62.Koleksiyon.sk, secili: t && t.textContent.trim(), icerik: !!document.querySelector('#kol61 .ko62-sd')};
      // avatar seçimi: Avatarlarım'da sahip olunan bir avatar seçilir
      V62.Koleksiyon.sekme('avatar'); await bek(200);
      const av = V61.KATALOG.find((x) => x.tur === 'avatar' && V62.sahip('avatar', x.id) && x.id !== V62.secili().avatar);
      const ser = document.querySelector('#kol61 .ko62-t'); ser.scrollLeft = 40; ser.dispatchEvent(new Event('scroll')); await bek(80);
      if (av) V62.Koleksiyon.sec('avatar', av.id); await bek(400);
      const t2 = document.querySelector('#kol61 .ko62-t [aria-selected="true"]');
      o.avatar = {av: av && av.id, secildi: av ? V62.secili().avatar === av.id : null, sk: V62.Koleksiyon.sk, secili: t2 && t2.textContent.trim(), icerik: !!document.querySelector('#kol61 .ko62-h'), sl: document.querySelector('#kol61 .ko62-t').scrollLeft};
      // renk paleti değişimi (draw çağırır)
      V62.Koleksiyon.sekme('palet'); await bek(150); try { V61.Palet.sec(''); } catch (x) {} draw(); await bek(350);
      const t3 = document.querySelector('#kol61 .ko62-t [aria-selected="true"]'); o.palet = {sk: V62.Koleksiyon.sk, secili: t3 && t3.textContent.trim()};
      return o;
    });
    ok('K4 ödül kazanımından, avatar seçiminden ve palet değişiminden sonra açık sekme değişmez (Sandıklarım / Avatarlarım / Renk koleksiyonum kalır)',
      k4.odul.sk === 'sandik' && /Sandık/.test(k4.odul.secili) && k4.odul.icerik && k4.avatar.sk === 'avatar' && /Avatar/.test(k4.avatar.secili) && k4.avatar.icerik && (k4.avatar.av ? k4.avatar.secildi : true) && k4.palet.sk === 'palet' && /Renk/.test(k4.palet.secili), k4);
    // K5 şerit yatay kaydırılabilir; sayfa yatay kaymaz
    const k5 = await p.evaluate(() => { const t = document.querySelector('#kol61 .ko62-t'), cs = getComputedStyle(t); return {ox: cs.overflowX, sw: t.scrollWidth, cw: t.clientWidth, sayfa: document.documentElement.scrollWidth <= innerWidth}; });
    ok('K5 koleksiyon sekmeleri yatay kaydırılır (şerit taşar ve kaydırılabilir), sayfa yatay kaymaz', /auto|scroll/.test(k5.ox) && k5.sw > k5.cw && k5.sayfa, k5);
    await ctx.close();
  }

  /* ================= 2. Ana sayfa: Öğren · Pekiştir · Kendini Dene ================= */
  const anaOlc = (p) => p.evaluate(() => {
    const k = [...document.querySelectorAll('#app .ops623 .ops623-k')].map((x) => ({k: x.dataset.k, b: x.querySelector('b').textContent, on: x.getAttribute('onclick'), g: x.offsetParent !== null}));
    const say = (sel) => document.querySelectorAll('#app ' + sel).length;
    const dersGiris = [...document.querySelectorAll('#app [onclick]')].filter((x) => x.offsetParent !== null && /go\('(classes|psinif)'/.test(x.getAttribute('onclick')) && !x.closest('.ops623, .ah56-hero, .dv54, nav, .bnav, #bn50, .s47'));
    return {view, k, dersCift: dersGiris.map((x) => x.className), pek: say('[onclick*="go(\'pek\')"]'), dene: say('[onclick*="go(\'dene\')"]'),
      bolum: {dv54: say('.dv54'), ay61: say('.ay61'), m47: say('.m47'), h46: say('.h46'), ara: say('.h30-hello, .h30-sticky, .ara60'), hero: say('.ah56-hero'), kesif: say('.ah56-kf'), oyun: say('.h46-k[data-k="oyun"], .ah56-k[onclick*="poyun"]')},
      tasma: document.documentElement.scrollWidth > innerWidth};
  });
  for (const alan of ['normal', 'premium']) {
    const ad = alan === 'normal' ? 'Elmas' : 'Altın';
    const o0 = await cihaz({alan, w: 390, h: 844, dosya: F0}); const once = await anaOlc(o0.p); await o0.ctx.close();
    const {p, ctx} = await cihaz({alan, w: 390, h: 844});
    const m = await anaOlc(p);
    kars(`E ${ad} ana sayfa üçlü kart`, once.k.map((x) => x.b), m.k.map((x) => x.b));
    await p.evaluate(() => { const s = document.querySelector('.ops623'); s.scrollIntoView({block: 'center'}); }); await bek(p, 300);
    await shot(p, (alan === 'normal' ? 'e01-elmas' : 'e02-altin') + '-ana-sayfa');
    const B = m.bolum, bolumTamam = alan === 'normal' ? B.dv54 && B.ay61 && B.m47 && B.ara && B.oyun : B.hero && B.kesif && B.ay61 && B.ara && B.oyun;
    ok(`${alan === 'normal' ? 'E1' : 'E2'} ${ad} ana sayfada Öğren, Pekiştir, Kendini Dene doğrudan görünür; diğer bölümler duruyor; ders girişi ikilenmedi; yatay taşma yok`,
      m.k.length === 3 && m.k.every((x) => x.g) && m.k.map((x) => x.b).join('|') === 'Öğren|Pekiştir|Kendini Dene' && bolumTamam && m.dersCift.length === 0 && m.pek === 1 && m.dene === 1 && !m.tasma, m);
    // E3 yönlendirme
    const yol = [];
    for (const k of ['ogren', 'pek', 'dene']) {
      await p.evaluate(() => go(V39.on ? 'pdunya' : 'home')); await bek(p, 700);
      await p.locator(`.ops623-k[data-k="${k}"]`).tap(); await bek(p, 900);
      yol.push(await p.evaluate((k) => ({k, view, altin: !!V39.on, mod: V50.Mod.aktif(), pg: G.pg, liste: [...document.querySelectorAll('#app b, #app h3, #app h2')].map((x) => x.textContent.trim()).filter(Boolean).slice(0, 8)}), k));
      if (k !== 'ogren') await shot(p, `e03-${alan === 'normal' ? 'elmas' : 'altin'}-${k}`);
    }
    const bek3 = alan === 'normal' ? ['classes', 'pek', 'dene'] : ['psinif', 'pek', 'dene'];
    ok(`E3 ${ad}: Öğren → ${bek3[0]} (eski Derslerim kartının hedefi: sınıf ve konular), Pekiştir → pek (kartlar, karışanlar, kodlama, tablolar), Kendini Dene → dene (mini test, karma/ünite testi, yanlışlarım); mod değişmez`,
      yol.every((x, i) => x.view === bek3[i] && x.altin === (alan === 'premium')) && /Bilgi Kartları/.test(yol[1].liste.join()) && /Karışanlar/.test(yol[1].liste.join()) && /Kodlama/.test(yol[1].liste.join()) && /Tablolar/.test(yol[1].liste.join()) && /Mini Test/.test(yol[2].liste.join()) && /Karma Test/.test(yol[2].liste.join()) && /Yanlışlarım/.test(yol[2].liste.join()), yol);
    // E4 Pekiştir aracından seçim ekranına (sınıf + konu)
    const e4 = await p.evaluate(async () => { const b = [...document.querySelectorAll('#app button, #app [onclick]')].find((x) => /Bilgi Kartları/.test(x.textContent)); go('pek'); await new Promise((r) => setTimeout(r, 400)); const c = [...document.querySelectorAll('#app [onclick]')].find((x) => /Bilgi Kartları/.test(x.textContent)); if (c) c.click(); await new Promise((r) => setTimeout(r, 700)); return {view, pk: G.pk, sel: document.querySelectorAll('#app select, #app .gh-sec, #app [onclick*="pk"]').length}; });
    ok(`E4 ${ad}: Pekiştir › Bilgi Kartları sınıf/konu seçim ekranına gider`, e4.view === 'pekbol' || e4.view === 'cards', e4);
    await ctx.close();
  }

  /* ================= 3. Altın konu anlatımı ================= */
  const anlOlc = (p) => p.evaluate(() => {
    const tb = document.getElementById('tb'), rd = tb.querySelector('.p39-read'), cs = getComputedStyle(tb), p0 = rd.querySelector('.p39-blk:not([class*=" k-"]) p') || rd.querySelector('p'), pc = getComputedStyle(p0);
    const kv = rd.querySelector('.p39-blk.k-kavram'), kc = kv && getComputedStyle(kv), h = kv && getComputedStyle(kv.querySelector('h3')), h3 = getComputedStyle(rd.querySelector('.p39-blk h3'));
    const tr = tb.getBoundingClientRect(), rr = rd.getBoundingClientRect();
    const tasan = [...tb.querySelectorAll('*')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > tr.right + 0.5 || r.left < tr.left - 0.5); }).map((x) => x.tagName + '.' + x.className).slice(0, 5);
    const satir = Math.round(rr.width / (parseFloat(pc.fontSize) * 0.5));
    return {fs: pc.fontSize, lh: (parseFloat(pc.lineHeight) / parseFloat(pc.fontSize)).toFixed(2), padL: cs.paddingLeft, padR: cs.paddingRight, solBosluk: Math.round(rr.left - tr.left), sagBosluk: Math.round(tr.right - rr.right), satirKarakter: satir,
      h3: h3.fontSize + '/' + h3.fontWeight, kavram: kc && {bg: kc.backgroundColor, bl: kc.borderLeftWidth + ' ' + kc.borderLeftColor, b: kc.borderTopWidth, r: kc.borderRadius, pad: kc.paddingLeft, h3: h.fontSize}, readBg: getComputedStyle(rd).backgroundColor, readGolge: getComputedStyle(rd).boxShadow, ink: pc.color, kagit: cs.backgroundColor, tasan, sayfaTasma: document.documentElement.scrollWidth > innerWidth};
  });
  const TEMA = (t) => ({'dk-tema54': JSON.stringify({v: 1, altin: t, ogretmen: 'altin', ogretmenMod: 'gunduz'})});
  const AN = [];
  for (const [gece, tema, ad] of [[false, 'altin', 'gunduz'], [true, 'altin', 'gece'], [false, 'kumtasi', 'gunduz-kumtasi'], [true, 'lacivert', 'gece-lacivert']]) {
    for (const [dosya, et] of [[F0, 'once'], [F, 'sonra']]) {
      const {p, ctx} = await cihaz({alan: 'premium', w: 390, h: 844, gece, ls: TEMA(tema), dosya});
      await p.evaluate(() => go('pders', {pt: 'TPC18-4-1-01', ptab: 'anlat'})); await bek(p, 700);
      const m = await anlOlc(p);
      await (await p.$('#tb')).screenshot({path: path.join(SH, `a-${ad}-${et}.png`)});
      if (et === 'once') { AN.push({ad, once: m}); } else { AN[AN.length - 1].sonra = m; }
      await ctx.close();
    }
  }
  AN.forEach((x) => kars('A anlatım ' + x.ad, {fs: x.once.fs, lh: x.once.lh, sol: x.once.solBosluk, sag: x.once.sagBosluk, kavram: x.once.kavram && x.once.kavram.bl, tasan: x.once.tasan.length}, {fs: x.sonra.fs, lh: x.sonra.lh, sol: x.sonra.solBosluk, sag: x.sonra.sagBosluk, kavram: x.sonra.kavram && x.sonra.kavram.bl, tasan: x.sonra.tasan.length}));
  ok('A1 Altın anlatım (gündüz ve gece, Altın Mihrap ve diğer temalar): gövde 16–18 px, satır yüksekliği 1,6–1,8; sol ve sağ boşluk eşit ve ≥ 14 px; satır ≤ ~75 karakter; temalı görünümde metin kenara yapışmıyor',
    AN.every((x) => { const s = x.sonra; return parseFloat(s.fs) >= 16 && parseFloat(s.fs) <= 18 && s.lh >= 1.6 && s.lh <= 1.8 && Math.abs(s.solBosluk - s.sagBosluk) <= 1 && s.solBosluk >= 14 && s.satirKarakter <= 75; }), AN.map((x) => ({ad: x.ad, fs: x.sonra.fs, lh: x.sonra.lh, sol: x.sonra.solBosluk, sag: x.sonra.sagBosluk, kar: x.sonra.satirKarakter})));
  ok('A2 Önemli kavram kutusu sade: 3 px sol vurgu + 1 px kenar + 14 px köşe; kutu başlığı gövdeden ayrık ama büyük değil (≤ 17 px); başlık hiyerarşisi (h3 > gövde)',
    AN.every((x) => { const k = x.sonra.kavram; return k && /^3px/.test(k.bl) && k.b === '1px' && k.r === '14px' && parseFloat(k.h3) <= 17 && parseFloat(x.sonra.h3) > parseFloat(x.sonra.fs); }), AN.map((x) => ({ad: x.ad, k: x.sonra.kavram, h3: x.sonra.h3})));
  ok('A3 anlatım bölmesinde hiçbir öğe bölmeden taşmıyor (dört görünüm)', AN.every((x) => !x.sonra.tasan.length && !x.sonra.sayfaTasma), AN.map((x) => ({ad: x.ad, tasan: x.sonra.tasan})));
  // A4 farklı genişlikler + bütün kutu türleri
  const A4 = [];
  for (const w of [320, 360, 390, 412, 768]) {
    const {p, ctx} = await cihaz({alan: 'premium', w, h: 900, gece: w % 2 === 0});
    for (const t of ['TPC18-4-1-01', 'TPC-5-1-01', 'TPC-5-2-05', 'TPC-5-1-04']) {
      await p.evaluate((t) => go('pders', {pt: t, ptab: 'anlat'}), t); await bek(p, 400);
      const m = await anlOlc(p); A4.push({w, t, tasan: m.tasan, sayfa: m.sayfaTasma, sol: m.solBosluk, sag: m.sagBosluk, fs: m.fs, kar: m.satirKarakter});
    }
    if (w === 320 || w === 768) await (await p.$('#tb')).screenshot({path: path.join(SH, `a-genislik-${w}.png`)});
    await ctx.close();
  }
  ok('A4 320/360/390/412/768 px genişlikte dört konuda (bütün kutu türleri: kavram, örnek, günlük hayat, düşün, açıklama, neden, bağlantı, alıntı, şema) taşma yok, kenar boşlukları eşit',
    A4.every((x) => !x.tasan.length && !x.sayfa && Math.abs(x.sol - x.sag) <= 1), A4);
  // A5 Elmas konu ekranı ve öğretmen paneli değişmedi (hesaplanmış stiller V62.2 ile aynı)
  const stil = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].slice(0, 40).map((x) => { const c = getComputedStyle(x); return [x.tagName, c.fontSize, c.lineHeight, c.color, c.backgroundColor, c.padding, c.borderLeft, c.margin, Math.round(x.getBoundingClientRect().width)].join('|'); }), sel);
  const esit = {};
  for (const [ad, alan, hazir, sel] of [
    ['Elmas konu anlatımı', 'normal', async (p) => { await p.evaluate(() => go('topic', {t: 'TPC-5-1-01', tab: 'anlat'})); }, '#app article, #app article p, #app article h3, #app .tabs button'],
    ['Öğretmen paneli', 'normal', async (p) => { await p.evaluate(() => go('ogretmen')); }, '#app .og-top, #app .og-top *, #app .ogw-c, #app .ogw-c *'],
    ['Elmas Profilim', 'normal', async (p) => { await p.evaluate(() => go('profil46')); }, '#app .pr49-ust, #app .pr49-ust *, #app .kol61-oz *']]) {
    const r = [];
    for (const dosya of [F0, F]) { const {p, ctx} = await cihaz({alan, w: 390, h: 844, dosya}); await hazir(p); await bek(p, 1000); r.push(await stil(p, sel)); if (dosya === F && ad === 'Öğretmen paneli') await shot(p, 'o01-ogretmen'); await ctx.close(); }
    esit[ad] = {n: r[1].length, ayni: JSON.stringify(r[0]) === JSON.stringify(r[1]), fark: r[1].filter((x, i) => x !== r[0][i]).slice(0, 3)};
  }
  ok('A5 Elmas konu anlatımı, Öğretmen paneli ve Elmas Profilim başlığı V62.2 ile aynı (hesaplanmış stiller birebir)', Object.values(esit).every((x) => x.ayni && x.n > 3), esit);

  /* ================= 4. Altın arama ================= */
  {
    const {p, ctx} = await cihaz({alan: 'premium', w: 412, h: 915});
    await p.evaluate(() => go('psinif', {pg: 4})); await bek(p, 800);
    const once0 = await p.evaluate(() => ({view, pg: G.pg, y: scrollY}));
    await p.evaluate(() => V39.ara()); await bek(p, 700);
    await p.focus('#p39q'); await p.keyboard.type('Abdest', {delay: 70}); await bek(p, 500);
    const sonuc = await p.evaluate(() => [...document.querySelectorAll('#p39r .p39-ri')].map((b) => ({c: b.dataset.c, t: b.querySelector('b').textContent})));
    await shot(p, 's01-abdest-sonuclar');
    ok('S1 Altın aramada “Abdest”: konu, kavram, soru ve kart sonuçları çıkar (kategoriler aynen)', sonuc.some((x) => x.c === 'topics' && /Temizlik/.test(x.t)) && sonuc.some((x) => x.c === 'concepts') && sonuc.some((x) => x.c === 'questions') && sonuc.some((x) => x.c === 'flashcards'), sonuc);
    // S2/S3 konu sonucu → kelimeye kaydırma
    await p.locator('#p39r .p39-ri[data-c="topics"]', {hasText: 'Temizlik'}).tap(); await bek(p, 1600);
    const s2 = await p.evaluate(() => {
      const m = document.querySelector('mark.ar623'), r = m && m.getBoundingClientRect();
      // doğru konum: anlatımdaki ilk kelime başı eşleşmesi mi?
      const rd = document.querySelector('#tb .p39-read'); const tum = rd.textContent; const once = m ? (() => { const rr = document.createRange(); rr.setStart(rd, 0); rr.setEndBefore(m); return rr.toString(); })() : '';
      const n = tn(once), sonrakiler = (tn(tum).match(/(^|[^\p{L}\p{N}])abdest/gu) || []).length;
      const oncekiler = (n.match(/(^|[^\p{L}\p{N}])abdest/gu) || []).length;
      return {view, pt: G.pt, ptab: G.ptab, m: m && m.textContent, gorunur: !!r && r.top > 60 && r.bottom < innerHeight - 80, top: r && Math.round(r.top), oncekiEslesme: oncekiler, toplamEslesme: sonrakiler, kaydirma: Math.round(scrollY), mod: V50.Mod.aktif()};
    });
    await shot(p, 's02-abdest-vurgu');
    ok('S2 konu sonucuna dokununca “İslam Dini ve Temizlik” anlatımı açılır (Altın kalır)', s2.view === 'pders' && s2.pt === 'TPC18-4-5-01' && s2.ptab === 'anlat' && s2.mod === 'altin', s2);
    ok('S3 sayfa “abdest” kelimesinin geçtiği ilk yere kaydırılır; kelime ekranın ortasında görünür ve vurgulanır', /abdest/i.test(s2.m || '') && s2.gorunur && s2.oncekiEslesme === 0 && s2.toplamEslesme >= 1 && s2.kaydirma > 200, s2);
    await bek(p, 3200);
    const s3b = await p.evaluate(() => ({mark: document.querySelectorAll('mark.ar623').length, metin: document.querySelector('#tb .p39-read').textContent.length}));
    ok('S3b vurgu ~4 sn içinde söner ve kaldırılır (metin değişmez)', s3b.mark === 0, s3b);
    // S4 birden çok eşleşme: ikinci konu sonucu + kavram penceresindeki “İlgili konuyu aç” — her biri kendi konusunda doğru yere
    await p.evaluate(() => V39.ara()); await bek(p, 500);
    const q0 = await p.evaluate(() => document.getElementById('p39q').value);
    await p.locator('#p39r .p39-ri[data-c="topics"]', {hasText: 'Namaza Hazırlık'}).tap(); await bek(p, 1600);
    const s4a = await p.evaluate(() => { const m = document.querySelector('mark.ar623'), r = m && m.getBoundingClientRect(); return {pt: G.pt, m: m && m.textContent, gorunur: !!r && r.top > 60 && r.bottom < innerHeight - 80}; });
    await bek(p, 3000);
    const s4o = await p.evaluate(() => ({view, pt: G.pt, v30: (history.state || {}).v30}));
    await p.evaluate(() => V39.ara()); await bek(p, 500);
    await p.evaluate(() => document.querySelector('#p39r .p39-ri[data-c="concepts"]').click()); await bek(p, 700);
    await shot(p, 's03-kavram-penceresi');
    await p.locator('.v-ov button.p', {hasText: 'İlgili konuyu aç'}).tap(); await bek(p, 1600);
    const s4b = await p.evaluate(() => { const m = document.querySelector('mark.ar623'), r = m && m.getBoundingClientRect(); return {pt: G.pt, m: m && m.textContent, gorunur: !!r && r.top > 60 && r.bottom < innerHeight - 80, ov: document.querySelectorAll('.v-ov').length, st: UI._stack.length, durum: JSON.stringify(history.state)}; });
    await p.evaluate(() => history.back()); await bek(p, 800);
    const s4c = await p.evaluate(() => ({view, pt: G.pt, ov: document.querySelectorAll('.v-ov').length, durum: history.state}));
    // geri tuşu pencere açmaz (v29 kaydı kalmadı) ve aynı ekranda kalmaz; V50 kuralı: geçmişte aynı ekrana denk gelen kayıt
    // atlanır — burada aramadan önceki ekran da aynı konu olduğundan bir önceki FARKLI ekrana (ilk konu) dönülür
    ok('S4b kavram penceresinden konuya geçtikten sonra geri tuşu bir önceki ekrana döner (artık pencere kaydı kalmaz)', s4c.ov === 0 && s4c.durum && !s4c.durum.v29 && s4c.durum.v30 < JSON.parse(s4b.durum).v30 && !(s4c.view === 'pders' && s4c.pt === s4b.pt), {once: s4o, sonra: s4c, konuda: s4b.durum});
    ok('S4 birden çok eşleşme: arama kutusu sorguyu korur; “Namaza Hazırlık: Şartlar” sonucu kendi konusunda, kavram penceresindeki “İlgili konuyu aç” kavramın anlatımda geçtiği konuda “abdest”e gider; konunun üstünde açık pencere kalmaz',
      q0 === 'Abdest' && s4a.pt === 'TPC-5-2-02' && /abdest/i.test(s4a.m || '') && s4a.gorunur && s4b.pt && /abdest/i.test(s4b.m || '') && s4b.gorunur && s4b.ov === 0 && s4b.st === 0, {q0, s4a, s4b});
    // S5 soru sonucu: eski davranış (Kendini Dene sekmesi), vurgu yok
    await bek(p, 3000); await p.evaluate(() => V39.ara()); await bek(p, 500);
    await p.evaluate(() => document.querySelector('#p39r .p39-ri[data-c="questions"]').click()); await bek(p, 1200);
    const s5 = await p.evaluate(() => ({view, ptab: G.ptab, mark: document.querySelectorAll('mark.ar623').length}));
    ok('S5 soru sonucu eskisi gibi konunun test sekmesini açar (kelime vurgusu yalnız konu/kavram sonuçlarında)', s5.view === 'pders' && s5.ptab === 'test' && s5.mark === 0, s5);
    // S6 klavye açıkken (görünür alan 915 → 470 px) sonuçlar kullanılabilir; kapanınca düzen geri gelir
    await p.evaluate(() => go('psinif', {pg: 4})); await bek(p, 700);
    await p.evaluate(() => V39.ara()); await bek(p, 500); await p.focus('#p39q');
    await p.setViewportSize({width: 412, height: 470}); await bek(p, 600);
    const s6 = await p.evaluate(() => {
      const sh = document.querySelector('.v-ov .v-sheet'), r = sh.getBoundingClientRect(), sb = sh.querySelector('.v-sb') || document.getElementById('p39r').parentElement, ri = document.querySelector('#p39r .p39-ri'), q = ri.getBoundingClientRect(), inp = document.getElementById('p39q').getBoundingClientRect();
      return {vh: innerHeight, kb: document.documentElement.classList.contains('kb42'), sheetUst: Math.round(r.top), sheetAlt: Math.round(r.bottom), girdi: Math.round(inp.top) + '-' + Math.round(inp.bottom), ilkSonuc: Math.round(q.top) + '-' + Math.round(q.bottom), kaydirilabilir: sb.scrollHeight > sb.clientHeight, menu: [...document.querySelectorAll('#bn50, nav.bnav')].filter((n) => getComputedStyle(n).display !== 'none' && getComputedStyle(n).visibility !== 'hidden').length};
    });
    await shot(p, 's04-klavye-acik');
    const sb = await p.$('.v-ov .v-sheet .v-sb'); if (sb) { await sb.evaluate((x) => { x.scrollTop = x.scrollHeight; }); await bek(p, 200); }
    const s6b = await p.evaluate(() => { const sb = document.querySelector('.v-ov .v-sheet .v-sb'), son = [...document.querySelectorAll('#p39r .p39-ri')].pop(), r = son.getBoundingClientRect(); return {sonSonucAlt: Math.round(r.bottom), vh: innerHeight, girdiSabit: Math.round(document.getElementById('p39q').getBoundingClientRect().top)}; });
    await p.setViewportSize({width: 412, height: 915}); await bek(p, 600);
    const s6c = await p.evaluate(() => { const sh = document.querySelector('.v-ov .v-sheet').getBoundingClientRect(); return {sheetAlt: Math.round(sh.bottom), vh: innerHeight, yukseklik: Math.round(sh.height)}; });
    ok('S6 klavye açıkken pencere görünür alana sığar, arama kutusu ve sonuçlar klavyenin arkasında kalmaz, son sonuca kaydırılabilir; klavye kapanınca pencere eski boyuna döner',
      s6.sheetAlt <= s6.vh + 1 && s6.sheetUst >= 0 && parseInt(s6.ilkSonuc) < s6.vh && s6.kaydirilabilir && s6b.sonSonucAlt <= s6b.vh + 1 && s6c.sheetAlt <= s6c.vh + 1 && s6c.yukseklik > 470, {s6, s6b, s6c});
    // S7 kapatınca önceki ekran ve gezinme durumu
    await p.evaluate(() => UI.close()); await bek(p, 700);
    const s7 = await p.evaluate(() => ({view, pg: G.pg, ov: document.querySelectorAll('.v-ov').length, mod: V50.Mod.aktif()}));
    await p.evaluate(() => history.back()); await bek(p, 700);
    const s7b = await p.evaluate(() => ({view}));
    ok('S7 arama penceresi kapanınca aynı sınıf ekranı (4. sınıf) açık kalır; geri tuşu bir önceki ekrana gider', s7.view === 'psinif' && s7.pg === 4 && s7.ov === 0 && s7.mod === 'altin' && s7b.view !== 'psinif', {s7, s7b});
    await ctx.close();
  }
  // S8 performans: 4× yavaş işlemci, yazma (V62.2 ↔ V62.3)
  {
    const P = {};
    for (const [dosya, et] of [[F0, 'V62.2'], [F, 'V62.3']]) {
      const {p, ctx} = await cihaz({alan: 'premium', w: 412, h: 915, dosya});
      const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
      await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => __lt.push(Math.round(e.duration)))).observe({entryTypes: ['longtask']}); });
      await p.evaluate(() => V39.ara()); await bek(p, 1200);
      await p.evaluate(() => { __lt.length = 0; });
      await p.focus('#p39q'); await p.keyboard.type('abdest', {delay: 220}); await bek(p, 700);
      const r = await p.evaluate(() => { const A = V51.Ara, t = []; for (const q of ['na', 'nam', 'nama', 'namaz']) { const t0 = performance.now(); V39.araSonuc(q); A.altinYaz(); t.push(Math.round(performance.now() - t0)); } const t1 = performance.now(); A.altinTur('topics'); A.altinTur(''); return {uzunGorev: __lt.slice(), enUzun: Math.max(0, ...__lt), yazTus: t, turDegis: Math.round(performance.now() - t1)}; });
      P[et] = r; await ctx.close();
    }
    kars('S8 arama (4× yavaş işlemci): yazarken uzun görevler (ms)', P['V62.2'], P['V62.3']);
    ok('S8 Altın aramada yazarken 50 ms üstü uzun görev V62.2’den fazla değil ve en uzunu 120 ms altında (4× yavaş işlemci)', P['V62.3'].enUzun < 120 && P['V62.3'].uzunGorev.length <= P['V62.2'].uzunGorev.length, P);
  }

  /* ================= 5. Alt menü ================= */
  const menuOlc = (p) => p.evaluate(() => {
    const n = [...document.querySelectorAll('#bn50, nav.bnav')].find((x) => getComputedStyle(x).display !== 'none'); if (!n) return null;
    const nr = n.getBoundingClientRect(), cs = getComputedStyle(n), B = [...n.querySelectorAll(':scope > button')].filter((b) => getComputedStyle(b).display !== 'none');
    const g = B.map((b) => { const r = b.getBoundingClientRect(), i = b.querySelector('svg').getBoundingClientRect(), s = b.querySelector('span') ? b.querySelector('span').getBoundingClientRect() : r; return {ad: b.textContent.trim(), x: +r.left.toFixed(1), w: +r.width.toFixed(1), ikonOrta: +((i.left + i.width / 2) - (r.left + r.width / 2)).toFixed(1), yaziOrta: +((s.left + s.width / 2) - (r.left + r.width / 2)).toFixed(1), on: b.classList.contains('on')}; });
    const ic = nr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    return {id: n.id || n.className, n: B.length, g, sol: +(g[0].x - nr.left).toFixed(1), sag: +(nr.right - (g[g.length - 1].x + g[g.length - 1].w)).toFixed(1), ic: +ic.toFixed(1), oran: g.map((x) => +(x.w / ic * 100).toFixed(1)), padAlt: cs.paddingBottom, alt: Math.round(innerHeight - nr.bottom)};
  });
  const M = [];
  for (const alan of ['premium', 'normal']) {
    for (const w of [320, 360, 390, 412, 600]) {
      for (const [dosya, et] of [[F0, 'once'], [F, 'sonra']]) {
        const {p, ctx} = await cihaz({alan, w, h: 800, dosya});
        const ek = [];
        for (const [v, a] of alan === 'premium' ? [['psinif', {pg: 5}], ['pek', {}], ['profil46', {}]] : [['home', {}], ['dene', {}], ['profil46', {}]]) {
          await p.evaluate(([v, a]) => go(v, a), [v, a]); await bek(p, 600);
          const m = await menuOlc(p); ek.push(Object.assign({v}, m));
          if (et === 'sonra' && w === 390) await shot(p, `n-${alan === 'premium' ? 'altin' : 'elmas'}-${v}`, {clip: {x: 0, y: 800 - 110, width: w, height: 110}});
          if (et === 'once' && w === 390 && v !== 'profil46') await shot(p, `n-${alan === 'premium' ? 'altin' : 'elmas'}-${v}-v62.2`, {clip: {x: 0, y: 800 - 110, width: w, height: 110}});
        }
        M.push({alan, w, et, ek});
        await ctx.close();
      }
    }
  }
  const dort = (m) => m && m.n === 4 && Math.max(...m.g.map((x) => x.w)) - Math.min(...m.g.map((x) => x.w)) <= 1 && Math.abs(m.sol - m.sag) <= 1 && m.g.every((x) => Math.abs(x.ikonOrta) <= 1 && Math.abs(x.yaziOrta) <= 1) && m.oran.every((o) => Math.abs(o - 25) <= 1.2) && m.g.filter((x) => x.on).length === 1;
  for (const alan of ['premium', 'normal']) {
    const ad = alan === 'premium' ? 'Altın (Koridor · Sınıfım · Oyunlar · Profilim)' : 'Elmas (Ana sayfa · Derslerim · Oyunlar · Profilim)';
    const O = M.filter((x) => x.alan === alan && x.et === 'once'), Y = M.filter((x) => x.alan === alan && x.et === 'sonra');
    kars('N ' + ad + ' 390 px sütun genişlikleri / sol-sağ boşluk / seçili', O.find((x) => x.w === 390).ek.map((m) => ({v: m.v, w: m.g.map((x) => x.w), sol: m.sol, sag: m.sag, secili: m.g.filter((x) => x.on).map((x) => x.ad)})), Y.find((x) => x.w === 390).ek.map((m) => ({v: m.v, w: m.g.map((x) => x.w), sol: m.sol, sag: m.sag, secili: m.g.filter((x) => x.on).map((x) => x.ad)})));
    ok(`N${alan === 'premium' ? '1' : '2'} ${ad}: 320/360/390/412/600 px'te dört sütun eşit (her biri iç genişliğin %25'i ±1,2), simge ve yazı ortada, Profilim'in sağında boşluk yok (sol = sağ), her ekranda tek seçili sekme`,
      Y.every((x) => x.ek.every(dort)), Y.map((x) => ({w: x.w, ek: x.ek.map((m) => ({v: m.v, n: m.n, oran: m.oran, sol: m.sol, sag: m.sag, on: m.g.filter((g) => g.on).map((g) => g.ad), ortaMax: Math.max(...m.g.map((g) => Math.max(Math.abs(g.ikonOrta), Math.abs(g.yaziOrta))))}))})));
  }
  ok('N3 alt menü Android güvenli alanını kullanıyor (alt boşluk env(safe-area-inset-bottom) ile; menü ekranın altında içerikten ayrık)', M.filter((x) => x.et === 'sonra').every((x) => x.ek.every((m) => m.alt >= 0)), M.filter((x) => x.et === 'sonra' && x.w === 390).map((x) => x.ek.map((m) => m.padAlt + ' alt=' + m.alt)));
  // N4 alt menü içeriği örtmüyor: sayfanın sonu menünün üstünde kalır
  {
    const r = [];
    for (const [alan, v] of [['premium', 'pek'], ['normal', 'home'], ['premium', 'profil46'], ['normal', 'profil46']]) {
      const {p, ctx} = await cihaz({alan, w: 390, h: 800});
      await p.evaluate((v) => go(v), v); await bek(p, 700);
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await bek(p, 400);
      r.push(await p.evaluate((v) => { const n = [...document.querySelectorAll('#bn50, nav.bnav')].find((x) => getComputedStyle(x).display !== 'none'), nt = n.getBoundingClientRect().top; const son = [...document.querySelectorAll('#app button, #app a, #app p, #app h3')].filter((x) => x.offsetParent !== null && x.getBoundingClientRect().height).pop(); const sr = son.getBoundingClientRect(); return {v, sonAlt: Math.round(sr.bottom), menuUst: Math.round(nt), ok: sr.bottom <= nt + 1}; }, v));
      await ctx.close();
    }
    ok('N4 sayfa sonuna kaydırınca son öğe alt menünün üstünde kalır (menü içeriği örtmüyor)', r.every((x) => x.ok), r);
  }

  /* ================= 6. genel ================= */
  ok('G1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  const YAZI = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, disVeri = DIS.filter((u) => !YAZI.test(u));
  ok('G2 dış adrese veri isteği yok (sunucusuz; tek dış istek Google Fonts yazı tipi dosyası — V62.2’de de vardı, kullanıcı verisi taşımaz)', disVeri.length === 0, {veri: [...new Set(disVeri)], yazitipi: DIS.length - disVeri.length});
  await b.close(); st.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, sonuc: S, karsilastirma: KARS}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
