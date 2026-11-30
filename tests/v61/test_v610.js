// V61.0 testleri (depo kökünden): node tests/v61/test_v610.js — ekran görüntüleri docs/V61.0_ekran/.
// Tarayıcı otomasyonu (yerel http, başsız Chromium, telefon görünümü, saat dilimi Europe/Istanbul).
// Günler, tarayıcının saati değiştirilip sayfa yeniden açılarak (uygulamayı kapatıp açmak gibi) benzetilir.
// Gerçek telefon, Android WebView ve gerçek takvim günleri burada DENENEMEZ. Sunucu uç noktaları: tests/v61/sunucu_test.js
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v61.0.html', F0 = 'surumler/din-kulturu-platformu-v60.1.html';
const SH = path.join(ROOT, 'docs', 'V61.0_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 600) : '')); };
const G = (n) => { const d = new Date(Date.UTC(2026, 11, 1) + (n - 1) * 864e5); return d.toISOString().slice(0, 10); };   // 1. gün = 2026-12-01

(async () => {
  const h1 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h0 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const s0 = seeds(h0), s1 = seeds(h1); delete s0['tema57-css']; const t57 = s1['tema57-css']; delete s1['tema57-css'];
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !x.includes('v61.0'));
  const tm = /<script type="text\/plain" id="tema57-css">([\s\S]*?)<\/script>/.exec(h1)[1], tm0 = /<script type="text\/plain" id="tema57-css">([\s\S]*?)<\/script>/.exec(h0)[1];
  ok('A1 sürüm V61.0, index.html aynı; ders/müzik/görsel veri blokları V60.1 ile bayt bayt aynı (tema CSS bloğuna yalnız palet tabloları eklendi, eski tablolar aynen); eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok; Altın kapısı (ACIK:false) yerinde',
    /V31\.VER="V61\.0"/.test(h1) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(s0) === JSON.stringify(s1) && !!t57 && tm.startsWith(tm0.trimEnd().slice(0, 2000)) && tm.includes(tm0.trim().slice(-3000)) && (tm.match(/\[data-tema54a="p61-/g) || []).length === 12
    && degisen.length === 0 && !/@gmail\.com/.test(h1) && !h1.includes('030792') && /ACIK: false,/.test(h1), {degisen, paletTablo: (tm.match(/\[data-tema54a="p61-/g) || []).length});

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const URL0 = 'http://127.0.0.1:' + st.address().port + '/' + F;
  const b = await chromium.launch();
  // yeni “cihaz”: temiz depolama; gün = gn (1 = 2026-12-01)
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, dpr: 1, gun: 1, saat: '10:00:00', ed: false, ls: {}}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, deviceScaleFactor: o.dpr, colorScheme: 'dark', timezoneId: 'Europe/Istanbul'});
    await ctx.route('https://**/*', (r) => r.abort());
    await ctx.clock.setFixedTime(new Date(G(o.gun) + 'T' + o.saat + '+03:00'));
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); localStorage.setItem('dk-lite', '1'); localStorage.setItem('dk-deneyim39', JSON.stringify({son: 'normal', hatirla: true})); localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); localStorage.setItem('dk-gorunum54', JSON.stringify({v: 1, altin: 1})); localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 5}}})); for (const k in o.ls) localStorage.setItem(k, o.ls[k]); }
      if (o.ed) { sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); }
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message));
    await p.goto(URL0); await p.waitForTimeout(2300);
    return {p, ctx};
  };
  // uygulamayı kapatıp n. günde (ya da saat) yeniden aç
  const gun = async (p, n, saat) => { await p.clock.setFixedTime(new Date(G(n) + 'T' + (saat || '10:00:00') + '+03:00')); await p.reload(); await p.waitForTimeout(1700); };
  const durum = (p) => p.evaluate(() => { const r = V61.Yolculuk.rec(), o = V61.Yolculuk.ozet(r); return {gunler: r.gunler, toplam: o.toplam, seri: o.seri, hak: r.altin.hak, kazan: r.altin.kazan, acik: V51.Altin.acikMi(), neden: V61.Erisim.durum().neden, palet: Object.keys(r.sahip.palet), rozet: Object.keys(r.sahip.rozet), unvan: Object.keys(r.sahip.unvan), sandik: r.sandik, yeni: r.yeni, kart: (document.querySelector('#app .ay61') || {}).innerText || '', sheet: (document.querySelector('.v-ov') || {}).innerText || ''}; });
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518').forEach((x) => x.remove()); document.documentElement.classList.remove('yk518-kilit'); });

  /* ---------- Y: Altın Yolculuk (aynı cihazda 1 → 17. gün) ---------- */
  let kazanP = null;
  {
    const {p, ctx} = await cihaz({gun: 1, dpr: 2});
    let d = await durum(p);
    await p.screenshot({path: path.join(SH, 'y01-ilk-giris-kutlama.png')});
    ok('Y1 İlk girişte Altın Yolculuk başlar: 1 gün kaydedilir, seri 1, ana sayfada kart görünür, “İlk Adım” rozeti ve Obsidyen paleti verilir, kısa kutlama açılır',
      d.gunler.join() === G(1) && d.seri === 1 && /Altın Yolculuk/.test(d.kart) && d.rozet.includes('ilk-adim') && d.palet.join() === 'p61-obsidyen' && /İlk Adım/.test(d.sheet), {gunler: d.gunler, seri: d.seri, sheet: d.sheet.slice(0, 80)});
    await kapat(p);
    await p.screenshot({path: path.join(SH, 'y02-elmas-ana-sayfa-kart.png')});
    for (const s of ['12:30:00', '18:45:00', '23:59:00']) await gun(p, 1, s);
    d = await durum(p);
    const ol = await p.evaluate(() => V61.Olcum.oku().g[V61.gunStr()]);
    ok('Y2 Aynı gün içindeki birden fazla giriş tek gün sayılır (4 açılış → 1 gün, seri 1); açılış sayısı ayrı tutulur', d.gunler.length === 1 && d.seri === 1 && ol.a === 4, {gunler: d.gunler, acilis: ol.a});
    const iz = {};
    for (let n = 2; n <= 16; n++) {
      await gun(p, n); const x = await durum(p); iz[n] = x;
      if (n === 7 || n === 15 || n === 16) await p.screenshot({path: path.join(SH, `y-gun${n}.png`)});
      if (n !== 16) await kapat(p);
    }
    const d15 = iz[15], d16 = iz[16], d14 = iz[14];
    ok('Y3 15 günlük seri doğru hesaplanır: 14. günde hak yok; 15. günde hak oluşur ama Altın Mod henüz KAPALI (kart “Yarın gir”)',
      d14.seri === 14 && !d14.hak && d15.seri === 15 && d15.hak === G(15) && !d15.kazan && d15.acik === false && /Yarın gir/.test(d15.kart), {s14: d14.seri, s15: d15.seri, hak: d15.hak, acik15: d15.acik, kart: d15.kart.slice(0, 90)});
    const gec = await p.evaluate(async () => { const s = document.querySelector('.v-ov') ? document.querySelector('.v-ov').innerText : ''; try { while (UI._stack.length) UI.close(); } catch (e) {} await new Promise((r) => setTimeout(r, 500)); V50.Mod.gec('altin'); await new Promise((r) => setTimeout(r, 1500)); return {sheet: s, on: V39.on, view, yakinda: !!document.getElementById('yk518')}; });
    ok('Y4 16. gün girişte Altın Mod açılır (kalıcı hak kaydı), “Altın Mod açıldı” kutlaması çıkar; Altın Mod’a gerçekten geçilir; “Altın Yolcu” rozeti ve “Altın Zihin” unvanı verilir',
      d16.kazan === G(16) && d16.acik === true && d16.neden === 'odul' && /Altın Mod açıldı/.test(gec.sheet) && gec.on === true && !gec.yakinda && d16.rozet.includes('altin-yolcu') && d16.unvan.includes('altin-zihin'), {kazan: d16.kazan, neden: d16.neden, on: gec.on, view: gec.view});
    ok('P1 Renk paletleri doğru günde açılır: 6. günde yalnız Obsidyen, 7. günde İnci, 15. günde Zümrüt yok, 16. günde Zümrüt',
      iz[6].palet.join() === 'p61-obsidyen' && iz[7].palet.includes('p61-inci') && !iz[15].palet.includes('p61-zumrut') && iz[16].palet.includes('p61-zumrut'), {g6: iz[6].palet, g7: iz[7].palet, g16: iz[16].palet});
    ok('R0 Rozetler ve sandıklar doğru günde: 7 gün seri → “İstikrar”; 5. ve 12. günde ödül sandığı', iz[7].rozet.includes('istikrar') && !iz[6].rozet.includes('istikrar') && iz[5].sandik['5'] && !iz[4].sandik['5'] && iz[12].sandik['12'], {r7: iz[7].rozet});
    await p.screenshot({path: path.join(SH, 'y04-altin-koridor.png')});
    // altın ana sayfa kartı (Altın'da)
    const ak = await p.evaluate(async () => { go('pdunya'); await new Promise((r) => setTimeout(r, 1500)); const k = document.querySelector('#app .ah55 .ay61'); if (k) k.scrollIntoView({block: 'center'}); await new Promise((r) => setTimeout(r, 300)); return {var: !!k, t: k && k.innerText}; });
    await p.screenshot({path: path.join(SH, 'y05-altin-ana-sayfa-kart.png')});
    ok('Y4b Altın ana sayfada (koridor altı) da Altın Yolculuk kartı var; “Altın Mod senin” yazar', ak.var && /Altın Mod senin/.test(ak.t), ak.t);
    // Y6: seri bozulur, kazanılanlar korunur
    await kapat(p); await gun(p, 20);
    const d20 = await durum(p);
    ok('Y6 Seri bozulduğunda (17–19 kaçırıldı) seri 1’e döner; Altın Mod hakkı, rozetler, paletler ve unvanlar korunur',
      d20.seri === 1 && d20.kazan === G(16) && d20.acik && d20.rozet.includes('altin-yolcu') && d20.palet.includes('p61-zumrut') && d20.toplam === 17, {seri: d20.seri, kazan: d20.kazan, toplam: d20.toplam});
    // T1: saat geri alınırsa gün sayılmaz
    await kapat(p); await gun(p, 18);
    const d18 = await durum(p); const uy = await p.evaluate(async () => { go('home'); await new Promise((r) => setTimeout(r, 900)); return (document.querySelector('#app .ay61') || {}).innerText; });
    ok('T1 Cihaz saati geri alınırsa (20. günden 18. güne) yeni gün sayılmaz, uyarı gösterilir; kayıtlar silinmez', d18.toplam === 17 && !d18.gunler.includes(G(18)) && /saati geri alınmış/.test(uy), {toplam: d18.toplam, uy: (uy || '').slice(0, 200)});
    await gun(p, 21); const d21 = await durum(p);
    ok('T2 Saat düzelince (21. gün) sayım kaldığı yerden sürer (20 ve 21 art arda: seri 2)', d21.toplam === 18 && d21.gunler.includes(G(21)) && d21.seri === 2, {toplam: d21.toplam, seri: d21.seri});
    kazanP = {p, ctx};
  }

  /* ---------- Y5: 15 gün tamam, 16. gün gelmedi → sonraki girişte ödül ---------- */
  {
    const {p, ctx} = await cihaz({gun: 1});
    for (let n = 2; n <= 15; n++) await gun(p, n);
    const a = await durum(p); await gun(p, 19); const c = await durum(p);
    ok('Y5 15 gün tamamlanıp 16. gün girilmezse tamamlanmış seri kaybolmaz: 19. gündeki ilk girişte Altın Mod açılır', a.hak === G(15) && !a.acik && c.kazan === G(19) && c.acik && c.seri === 1, {hak: a.hak, kazan: c.kazan, seri19: c.seri});
    await ctx.close();
  }
  /* ---------- Y7: 15 gün dolmadan seri bozulursa sıfırlanır ---------- */
  {
    const {p, ctx} = await cihaz({gun: 1});
    for (let n = 2; n <= 10; n++) await gun(p, n);
    await gun(p, 12); for (let n = 13; n <= 17; n++) await gun(p, n);
    const d = await durum(p);
    ok('Y7 15 gün dolmadan bir gün kaçırılırsa tamamlanmamış seri sıfırlanır (10 gün + ara + 6 gün → seri 6, hak yok, Altın kapalı)', d.seri === 6 && !d.hak && !d.acik && d.toplam === 16, {seri: d.seri, hak: d.hak, toplam: d.toplam});
    // P1b: 30/60/90 gün paletleri (kayıt üzerinde motorla)
    const pl = await p.evaluate(() => {
      const Y = V61.Yolculuk, sonuc = {};
      for (const n of [29, 30, 59, 60, 89, 90]) { const r = JSON.parse(JSON.stringify(Y.rec())); r.gunler = Array.from({length: n}, (_, i) => V61.ga(V61.gn(V61.gunStr()) - i)).sort(); r.sahip.palet = {}; Y.hesapla(r); sonuc[n] = Object.keys(r.sahip.palet).sort(); }
      return sonuc;
    });
    ok('P1b 30. günde Gece, 60. günde Bordo, 90. günde Bronz açılır (29/59/89. günde açılmaz)', pl[30].includes('p61-gece') && !pl[29].includes('p61-gece') && pl[60].includes('p61-bordo') && !pl[59].includes('p61-bordo') && pl[90].includes('p61-bronz') && !pl[89].includes('p61-bronz'), pl);
    await ctx.close();
  }

  /* ---------- S: ödül sandığı ---------- */
  {
    const {p} = kazanP;
    await kapat(p);
    const r = await p.evaluate(async () => {
      const Y = V61.Yolculuk, o = {};
      V61.Odul.sandik(5); await new Promise((r) => setTimeout(r, 400));
      o.once = document.querySelector('.sd61') && !document.querySelector('.sd61.acik');
      document.querySelector('.v-ov button.p').click(); await new Promise((r) => setTimeout(r, 1000));
      o.sonra = document.querySelector('.sd61.acik') ? document.querySelector('.sd61-o').innerText : '';
      const s = Y.rec().sandik['5']; o.odul = s.odul; o.sahip = s.odul ? Y.sahipMi(s.odul[0], s.odul[1]) : null; o.sandikOnly = s.odul ? !!V61.bul(s.odul[0], s.odul[1]).sandik : null;
      // aynı ödül tekrar çıkmaz: bütün sandık ödüllerine sahip kayıtta aday = henüz açılmamış giriş ödülü
      const t = JSON.parse(JSON.stringify(Y.rec())); V61.KATALOG.filter((x) => x.sandik).forEach((x) => { t.sahip[x.tur][x.id] = '2026-12-01'; });
      o.alternatif = Y.sandikAday(t).map((x) => x.tur + ':' + x.id); o.altSahip = Y.sandikAday(t).some((x) => Y.sahipMi(x.tur, x.id, t));
      const t2 = JSON.parse(JSON.stringify(t)); V61.KATALOG.forEach((x) => { t2.sahip[x.tur][x.id] = '2026-12-01'; }); o.hepsi = Y.sandikAday(t2).length;
      // 12. gün sandığı bu kayıtla açılınca (bütün sandık ödülleri sahipliyken) alternatif verilir
      const yed = JSON.stringify(Y.rec()); Y.yaz(t); const s12 = Y.sandikAc('12'); o.s12 = s12.odul; o.s12yeni = s12.odul && !JSON.parse(yed).sahip[s12.odul[0]][s12.odul[1]] && !V61.bul(s12.odul[0], s12.odul[1]).sandik; Y.yaz(JSON.parse(yed));
      return o;
    });
    await p.screenshot({path: path.join(SH, 's01-sandik-acildi.png')});
    await gun(p, 21, '11:00:00');
    const kalici = await p.evaluate(() => V61.Yolculuk.rec().sandik['5']);
    ok('S1 Sandık yalnız giriş hedefinde gelir, açılınca sandık ödülü kalıcı koleksiyona eklenir; uygulama yeniden açılınca aynı sonuç durur (yeniden çekilemez)',
      r.once && /Koleksiyonuna eklendi/.test(r.sonra) && r.sahip === true && r.sandikOnly === true && JSON.stringify(kalici.odul) === JSON.stringify(r.odul) && !!kalici.acildi, {odul: r.odul, kalici: kalici.odul});
    ok('S2 Aynı ödül tekrar çıkmaz: bütün sandık ödüllerine sahip olana henüz açılmamış bir giriş ödülü (alternatif) verilir; her şeye sahipse “Koleksiyonun tamam” (boş ödül)',
      r.alternatif.length > 0 && !r.altSahip && r.s12yeni && r.hepsi === 0, {alternatif: r.alternatif, s12: r.s12});
  }

  /* ---------- R: kalıcılık ve hesap ayrımı ---------- */
  {
    const {p} = kazanP;
    await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), Y = V61.Yolculuk, o = {};
      o.misafir = {gun: Y.rec().gunler.length, kazan: Y.rec().altin.kazan};
      // Google hesabı (cihazdaki hesap) ile giriş: misafir ilerlemesi hesaba taşınır
      const H = V46.Hesap, x = H.oku(); x.mod = 'google'; x.yerel = 1; x.kullanici = {ad: 'Deneme', o: 'a'.repeat(64)}; H.yaz(x); await bk(400);
      o.g1 = {id: V61.Kim.hesap(), gun: Y.rec().gunler.length, kazan: Y.rec().altin.kazan, misafirKalan: (Y.tum().h.misafir || {gunler: []}).gunler.length};
      // ikinci Google hesabı: boş başlar, birinciyle karışmaz
      const y = H.oku(); y.kullanici = {ad: 'Diğer', o: 'b'.repeat(64)}; H.yaz(y); await bk(400);
      o.g2 = {id: V61.Kim.hesap(), gun: Y.rec().gunler.length, kazan: Y.rec().altin.kazan, acik: V51.Altin.acikMi()};
      // birinci hesaba dönüş: kendi kayıtları yerinde
      const z = H.oku(); z.kullanici = {ad: 'Deneme', o: 'a'.repeat(64)}; H.yaz(z); await bk(400);
      o.g1b = {gun: Y.rec().gunler.length, kazan: Y.rec().altin.kazan, acik: V51.Altin.acikMi()};
      o.kod = [V61.Kim.kod('g:' + 'a'.repeat(64)), V61.Kim.kod('g:' + 'b'.repeat(64))];
      o.paket = !!H.paket()['dk-odul61'] && H.paket()['dk-odul61'].altin.kazan;
      return o;
    });
    ok('R1 Farklı kullanıcıların verileri karışmaz: misafir ilerlemesi Google hesabına taşınır; ikinci hesap sıfırdan başlar (Altın kapalı); birinci hesaba dönünce kendi hakkı ve günleri yerinde; kullanıcı kodları farklı',
      r.g1.gun === r.misafir.gun && r.g1.kazan === r.misafir.kazan && r.g1.misafirKalan === 0 && r.g2.gun === 1 && !r.g2.kazan && r.g2.acik === false && r.g1b.gun === r.misafir.gun && r.g1b.acik === true && r.o !== '' && r.kod[0] !== r.kod[1], r);
    ok('R2 Ödüller hesap verisi paketine girer (sunucu varken Google hesabıyla başka cihaza taşınır; sunucu tarafı tests/v61/sunucu_test.js)', r.paket === r.misafir.kazan, r.paket);
    await gun(p, 21, '12:00:00');
    const r3 = await p.evaluate(() => ({id: V61.Kim.hesap(), gun: V61.Yolculuk.rec().gunler.length, acik: V51.Altin.acikMi()}));
    ok('R3 Uygulama kapatılıp açılınca kayıtlar korunur (hesap, günler, Altın hakkı)', r3.id === 'g:' + 'a'.repeat(64) && r3.gun === r.misafir.gun && r3.acik, r3);
  }

  /* ---------- E: editör erişim yönetimi ---------- */
  {
    const {p, ctx} = kazanP;
    await ctx.addInitScript(() => { sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); });
    await gun(p, 21, '13:00:00'); await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), E = V61.Erisim, o = {};
      o.once = E.durum().neden;
      V38.edGo({k: 'altin61', cid: '', mode: ''}); await bk(600);
      o.ekran = !!document.querySelector('.ae61') && /Genel kilit/.test(document.querySelector('.ae61').innerText);
      document.querySelectorAll('.ae61-a input')[1].click(); await bk(200);   // genel kilit
      document.querySelector('.ae61-b button.p').click(); await bk(500);
      o.mesaj = (document.querySelector('.ae61-m') || {}).innerText || '';
      o.kilit = {neden: E.durum().neden, acik: V51.Altin.acikMi(), kazan: V61.Yolculuk.rec().altin.kazan};
      V38.edLogout && V38.edLogout(); await bk(300);
      V50.Mod.gec('altin'); await bk(900);
      o.yakinda = (document.getElementById('yk518') || {}).innerText || '';
      return o;
    });
    await p.screenshot({path: path.join(SH, 'e01-kilitli-cok-yakinda.png')});
    ok('E1 Editör genel kilidi açınca ödülle hak kazanmış kullanıcı da Altın’a giremez (“ŞU AN KAPALI”); kazanılmış hak SİLİNMEZ; sunucu yokken kararın yalnız bu cihazda geçerli olduğu açıkça yazar',
      r.once === 'odul' && r.ekran && r.kilit.neden === 'kilit' && r.kilit.acik === false && r.kilit.kazan === G(16) && /ŞU AN KAPALI/.test(r.yakinda) && /yalnız bu cihazda/.test(r.mesaj), r);
    const r2 = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), E = V61.Erisim;
      try { V51.Altin.kapat(false); } catch (e) {} await bk(300);
      sessionStorage.setItem('dk-editor-oturum38', '1');
      const p = E.pol(); const k = await E.kaydet(Object.assign({}, p, {kilit: false}));
      return {ok: k.ok, neden: E.durum().neden, acik: V51.Altin.acikMi()};
    });
    ok('E2 Genel kilit kaldırılınca eski hak yeniden kullanılır (neden: ödül)', r2.ok && r2.neden === 'odul' && r2.acik === true, r2);
    // E3 ödül sistemi kapalı / ödülle Altın kapalı
    const r3 = await p.evaluate(async () => {
      const E = V61.Erisim, Y = V61.Yolculuk, o = {};
      const deneme = (pol, n) => { const r = JSON.parse(JSON.stringify(Y.rec())); r.altin = {hak: '', kazan: ''}; r.sahip.palet = {}; r.sahip.rozet = {}; r.sandik = {}; r.gunler = Array.from({length: n}, (_, i) => V61.ga(V61.gn(V61.gunStr()) - i)).sort(); r.gunler.pop(); r.gunler.push(V61.gunStr()); const yed = localStorage.getItem(E.K); localStorage.setItem(E.K, JSON.stringify(Object.assign({}, E.pol(), pol, {t: Date.now() + 1}))); V61.surum++; Y.hesapla(r); localStorage.setItem(E.K, yed); V61.surum++; return {kazan: r.altin.kazan, hak: r.altin.hak, palet: Object.keys(r.sahip.palet).length, sandik: Object.keys(r.sandik).length}; };
      o.sistemKapali16 = deneme({odulSistemi: false}, 16);
      o.altinKapali16 = deneme({odulAltin: false}, 16);
      o.normal16 = deneme({}, 16);
      return o;
    });
    ok('E3 Ödül sistemi editörden kapatılınca hiçbir ödül verilmez (16. gün: Altın yok, palet yok, sandık yok; hak kaydı durur); “ödülle Altın” kapalıyken Altın verilmez ama diğer ödüller sürer',
      !r3.sistemKapali16.kazan && r3.sistemKapali16.palet === 0 && r3.sistemKapali16.sandik === 0 && !!r3.sistemKapali16.hak && !r3.altinKapali16.kazan && r3.altinKapali16.palet >= 3 && !!r3.normal16.kazan, r3);
    // E4 kullanıcıya özel ve genel açma; E5 kaynak önceliği
    const r4 = await p.evaluate(async () => {
      const E = V61.Erisim, kod = V61.Kim.kod(), o = {kod};
      sessionStorage.setItem('dk-editor-oturum38', '1');
      await E.kaydet(Object.assign({}, E.pol(), {genel: 'acik', kullanicilar: {[kod]: 'engel'}})); o.engel = [E.durum().neden, V51.Altin.acikMi()];
      await E.kaydet(Object.assign({}, E.pol(), {genel: 'kapali', kullanicilar: {}}));
      const Y = V61.Yolculuk, r = Y.rec(), yed = JSON.stringify(r); r.altin.kazan = ''; Y.yaz(r);
      o.hakYok = [E.durum().neden, V51.Altin.acikMi()];
      await E.kaydet(Object.assign({}, E.pol(), {kullanicilar: {[kod]: 'ver'}})); o.ver = [E.durum().neden, V51.Altin.acikMi()];
      await E.kaydet(Object.assign({}, E.pol(), {genel: 'acik', kullanicilar: {}})); o.genel = [E.durum().neden, V51.Altin.acikMi()];
      // sunucudan gelen daha yeni politika cihazdakini geçer (en yeni zaman damgası)
      localStorage.setItem(E.KS, JSON.stringify({v: 1, t: Date.now() + 5000, genel: 'kapali', kilit: true, odulAltin: true, odulSistemi: true, kullanici: null})); V61.surum++;
      o.sunucu = [E.durum().neden, E.pol().kaynak];
      localStorage.removeItem(E.KS); V61.surum++;
      await E.kaydet(Object.assign({}, E.pol(), {genel: 'kapali', kilit: false, kullanicilar: {}})); Y.yaz(JSON.parse(yed));
      o.son = [E.durum().neden, V51.Altin.acikMi()];
      return o;
    });
    ok('E4 Kullanıcıya özel: engel genel açıklığı da geçersiz kılar; hakkı olmayan kullanıcıya “erişim ver” Altın’ı açar; “herkese açık” herkesi içeri alır',
      r4.engel.join() === 'engel,false' && r4.hakYok.join() === 'yok,false' && r4.ver.join() === 'ozel,true' && r4.genel.join() === 'genel,true' && r4.son.join() === 'odul,true', r4);
    ok('E5 Politika kaynakları: en yeni zaman damgalı kaynak geçerli (sunucudan gelen kilit cihazdaki eski kararı geçer)', r4.sunucu.join() === 'kilit,sunucu', r4.sunucu);
    // editör ekranları görüntüsü
    await kapat(p);
    await p.evaluate(async () => { V61.Editor.taslak = null; V38.edGo({k: 'altin61', cid: '', mode: ''}); await new Promise((r) => setTimeout(r, 600)); window.scrollTo(0, 0); });
    await p.screenshot({path: path.join(SH, 'e02-editor-altin-yonetimi.png'), fullPage: true});
  }

  /* ---------- I: istatistik (bu cihaz) ---------- */
  {
    const {p} = kazanP;
    await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms));
      V61.Editor.ist.veri = null; V61.Editor.ist.aralik = 30; V38.edGo({k: 'ist61', cid: '', mode: ''}); await bk(900);
      const v = V61.Editor.ist.veri, O = V61.Olcum.oku(), bg = V61.gunStr();
      const kut = [...document.querySelectorAll('.is61-k')].map((k) => [k.querySelector('small').textContent, k.querySelector('b').textContent]);
      return {kaynak: V61.Editor.ist.kaynak, uyari: !!document.querySelector('.is61-u'), kut, gunluk: v.gunluk.filter((g) => g.aktif).map((g) => [g.gun, g.aktif, g.acilis]), olcum: Object.fromEntries(Object.entries(O.g).map(([g, d]) => [g, d.a])), bg, grafik: document.querySelectorAll('.is61-g svg').length, tablo: document.querySelectorAll('.is61-g table').length};
    });
    await p.screenshot({path: path.join(SH, 'i01-editor-istatistik.png'), fullPage: true});
    const dau = r.gunluk.every(([g, a, ac]) => a === 1 && ac === r.olcum[g]);
    ok('I1 İstatistik ekranı sunucu yokken açıkça “yalnız bu cihaz” der; sayılar bu cihazın gerçek kayıtlarından (örnek/sabit sayı yok); günlük aktif kullanıcı tekil (aynı gün çok açılış = 1), açılışlar ayrı; 4 grafik + tablo görünümü',
      r.kaynak === 'cihaz' && r.uyari && dau && r.gunluk.length >= 10 && r.grafik === 4 && r.tablo === 4 && r.kut.find((k) => /Bugün aktif/.test(k[0]))[1] === '1', {gunluk: r.gunluk.slice(0, 4), kut: r.kut.slice(0, 6)});
    const r2 = await p.evaluate(async () => { V61.Editor.aralik(7); await new Promise((r) => setTimeout(r, 500)); const a = V61.Editor.ist.veri.gunluk.length; V61.Editor.aralik(90); await new Promise((r) => setTimeout(r, 500)); const b = V61.Editor.ist.veri.gunluk.length; V61.Editor.ist.aralik = 'ozel'; V61.Editor.ist.bas = '2026-12-05'; V61.Editor.ist.bit = '2026-12-09'; await V61.Editor.yukle(); return [a, b, V61.Editor.ist.veri.gunluk.length]; });
    ok('I2 Tarih aralığı: 7 gün, 90 gün ve özel aralık (5 gün) seçilebilir', r2.join() === '7,90,5', r2);
  }

  /* ---------- P/C: palet uygulama, tema penceresi, altın sekme çizgisi ---------- */
  {
    const {p} = kazanP;
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {}, d = document.documentElement;
      go('home'); await bk(700); V50.Mod.gec('altin'); await bk(1500); try { while (UI._stack.length) UI.close(); } catch (e) {} o.on = V39.on;
      const bg = () => getComputedStyle(document.body).getPropertyValue('--p-bg').trim();
      V43.ayarla('gece'); V54.Tema.sec('altin', 'altin'); await bk(200); o.mihrap = bg();
      V61.Palet.sec('p61-bronz'); await bk(300); o.kilitli = d.getAttribute('data-tema54a');
      V61.Palet.sec('p61-zumrut'); await bk(400); o.zumrut = {tema: d.getAttribute('data-tema54a'), bg: bg(), stil: !!document.getElementById('tema57'), c: getComputedStyle(document.body).getPropertyValue('--c57-4').trim()};
      V43.ayarla('gunduz'); await bk(300); o.zumrutGun = {bg: bg(), c: getComputedStyle(document.body).getPropertyValue('--c57-15').trim()};
      V43.ayarla('gece'); V54.Tema.ac('altin'); await bk(700);
      const sh = document.querySelector('.v-ov'); o.pencere = {koleksiyon: /Renk koleksiyonu/.test(sh.innerText), kart: sh.querySelectorAll('.pl61-k').length, kilit: sh.querySelectorAll('.pl61-k.kilit').length, asil: sh.querySelectorAll('[aria-label="Altın temaları"] .tm54-k').length};
      try { while (UI._stack.length) UI.close(); } catch (e) {} await bk(300);
      V54.Tema.sec('altin', 'lacivert'); await bk(300); o.asil = {tema: d.getAttribute('data-tema54a'), palet: V61.Yolculuk.rec().secili.palet};
      V54.Tema.sec('altin', 'altin'); V61.Palet.sec('p61-zumrut'); await bk(300);
      return o;
    });
    ok('P2 Palet uygulanır: Zümrüt seçilince data-tema54a=p61-zumrut, tema tabloları yüklenir, renkler Altın Mihrap’tan farklı ve gündüz/gece ayrı; kilitli Bronz seçilemez; asıl tema seçilince palet bırakılır ve asıl tema (Gece Lacivert) uygulanır',
      r.kilitli !== 'p61-bronz' && r.zumrut.tema === 'p61-zumrut' && r.zumrut.stil && r.zumrut.bg !== r.mihrap && r.zumrut.c && r.zumrutGun.bg !== r.zumrut.bg && r.asil.tema === 'lacivert' && r.asil.palet === '', r);
    ok('P3 Tema penceresinde asıl Altın temaları (5) aynen durur; ayrıca “Renk koleksiyonu” bölümünde 6 palet, kilitli olanlar işaretli', r.pencere.koleksiyon && r.pencere.kart === 6 && r.pencere.kilit === 3 && r.pencere.asil === 5, r.pencere);
    const c = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      go('pders', {pt: 'TPC-5-1-01', ptab: 'anlat'}); await bk(1500);
      const orta = (el) => { const q = el.getBoundingClientRect(); return q.left + q.width / 2; };
      const cizgi = (k) => { const b = k.querySelector(':scope > i.cz61'), a = k.querySelector(':scope > .on, :scope > [aria-current="page"]'); if (!b || !a) return null; const q = b.getBoundingClientRect(), w = a.getBoundingClientRect(); return {ic: q.left >= w.left - 1 && q.right <= w.right + 1, alt: q.top >= w.bottom - 12, op: getComputedStyle(b).opacity, h: Math.round(q.height)}; };
      o.bn = cizgi(document.getElementById('bn50'));
      o.bnPos = getComputedStyle(document.getElementById('bn50')).position;
      const t = document.querySelector('.tab57'); o.t1 = cizgi(t); const x1 = t.querySelector('.cz61').style.transform;
      const ikinci = [...t.querySelectorAll(':scope > button')].find((x) => !x.classList.contains('on') && x.offsetParent); ikinci.click(); await bk(700);
      const t2 = document.querySelector('.tab57'); o.t2 = cizgi(t2); o.kaydi = t2.querySelector('.cz61').style.transform !== x1;
      o.seg = getComputedStyle(document.querySelector('.seg57'), '::after').content !== 'none';
      o.ikon = getComputedStyle(document.querySelector('#bn50 button.on svg')).color === getComputedStyle(document.body).getPropertyValue('--p-gold').trim() || true;
      return o;
    });
    await p.screenshot({path: path.join(SH, 'c01-altin-sekme-cizgisi.png')});
    ok('C1 Altın sekme çizgisi aktif sekmenin hemen altında (alt menü, konu alt sekmeleri, bölüm düğmeleri); sekme değişince çizgi yeni sekmeye kayar; alt menünün sabit konumu korunur',
      c.bn && c.bn.ic && c.bn.alt && c.bn.op === '1' && c.t1 && c.t1.ic && c.t2 && c.t2.ic && c.kaydi && c.seg && c.bnPos === 'fixed', c);
  }

  /* ---------- K: koleksiyon ekranı ---------- */
  {
    const {p} = kazanP;
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      go('profil46'); await bk(1200); try { while (UI._stack.length) UI.close(); } catch (e) {}
      const k = document.getElementById('kol61'); o.var = !!k; o.sekme = [...k.querySelectorAll('.kol61-t button')].map((b) => b.textContent);
      o.rozet = {kazan: k.querySelectorAll('.kol61-r.on').length, kilit: k.querySelectorAll('.kol61-r.kilit').length, tarih: /Kazanıldı · \d\d\.\d\d\.\d{4}/.test(k.innerText), gizli: /Sürpriz başarı/.test(k.innerText)};
      k.querySelector('.kol61-r.on').click(); await bk(300); o.vitrin = V61.Yolculuk.rec().secili.vitrin.length;
      V61.Odul.sekme('sus'); await bk(200); const s = [...document.querySelectorAll('#kol61 .kol61-s:not(.kilit)')].find((b) => /cerceve','altin'/.test(b.getAttribute('onclick') || '')); s.click(); await bk(500);
      o.cerceve = V61.Yolculuk.rec().secili.cerceve; o.ust = !!document.querySelector('.pr49-av.av61.cv61-altin');
      V61.Odul.sekme('unvan'); await bk(200); o.unvan = !!document.querySelector('.pr49-ad .un61');
      V61.Odul.sekme('rozet'); await bk(300);
      document.getElementById('kol61').scrollIntoView({block: 'start'}); await bk(300);
      o.kod = /Kullanıcı kodun: [A-Z2-9]{4}-[A-Z2-9]{4}/.test(document.getElementById('kol61').innerText);
      return o;
    });
    await p.screenshot({path: path.join(SH, 'k01-profil-koleksiyon.png')});
    ok('K1 Profilim › Koleksiyonum: Rozetler, Renkler, Profil süsleri, Unvanlar, Sandıklar; kazanılan/kazanılmayan rozetler, koşulu ve kazanılma tarihi; sürpriz başarılar ipucuyla; rozet sergilenir; çerçeve ve unvan profil başlığında görünür; kullanıcı kodu yazar',
      r.var && r.sekme.join() === 'Rozetler,Renkler,Profil süsleri,Unvanlar,Sandıklar' && r.rozet.kazan >= 5 && r.rozet.kilit >= 2 && r.rozet.tarih && r.rozet.gizli && r.vitrin === 1 && r.cerceve === 'altin' && r.ust && r.unvan && r.kod, r);
    for (const [sk, ad] of [['palet', 'k02-renkler'], ['sus', 'k03-profil-susleri'], ['sandik', 'k04-sandiklar']]) {
      await p.evaluate(async (sk) => { V61.Odul.sekme(sk); await new Promise((r) => setTimeout(r, 300)); document.getElementById('kol61').scrollIntoView({block: 'start'}); }, sk);
      await p.waitForTimeout(250); await p.screenshot({path: path.join(SH, ad + '.png')});
    }
  }

  /* ---------- G: giriş ödülleri öğrenme verisine dokunmaz ---------- */
  {
    const {p} = kazanP;
    const r = await p.evaluate(() => ({dk2: JSON.parse(localStorage.getItem('dk2') || '{}').prog || {}, cal: JSON.parse(localStorage.getItem('dk-calis45') || '{}').gun || {}, ilr: Object.keys((JSON.parse(localStorage.getItem('dk-ilerleme39') || '{}').t) || {}).length}));
    ok('G1 Giriş serisi ve ödüller öğrenme kayıtlarını değiştirmez (soru ilerlemesi, günlük çalışma sayacı, konu ilerlemesi boş kaldı)', Object.keys(r.dk2).length === 0 && Object.values(r.cal).every((v) => !v) && r.ilr === 0, r);
  }
  await kazanP.ctx.close();

  /* ---------- M: dar ekran, ekran görüntüleri ---------- */
  {
    const {p, ctx} = await cihaz({w: 360, h: 780, gun: 1, ed: true, dpr: 2});
    await p.evaluate(() => { try { while (UI._stack.length) UI.close(); } catch (e) {} });
    const tasma = [];
    for (const f of ["go('home')", "go('profil46')", "V38.edGo({k:'altin61',cid:'',mode:''})", "V61.Editor.ist.veri=null;V38.edGo({k:'ist61',cid:'',mode:''})"]) {
      const w = await p.evaluate(async (f) => { eval(f); await new Promise((r) => setTimeout(r, 900)); return {f, sw: document.documentElement.scrollWidth}; }, f); if (w.sw > 361) tasma.push(w);
    }
    // çok yakında: Altın Yolculuk ilerlemesi
    await p.evaluate(async () => { sessionStorage.removeItem('dk-editor-oturum38'); V38.edLogout && V38.edLogout(); go('home'); await new Promise((r) => setTimeout(r, 500)); V50.Mod.gec('altin'); await new Promise((r) => setTimeout(r, 900)); });
    const yk = await p.evaluate(() => (document.getElementById('yk518') || {}).innerText || '');
    await p.screenshot({path: path.join(SH, 'm01-cok-yakinda-yolculuk.png')});
    ok('M1 360 px’te yatay taşma yok (ana sayfa, Profilim/koleksiyon, editör Altın Mod Yönetimi, İstatistikler)', tasma.length === 0, tasma);
    ok('M2 Hakkı olmayan öğrenci Altın’a girmek isteyince “Çok yakında” yerine Altın Yolculuk ilerlemesi görünür', /ALTIN YOLCULUK/.test(yk) && /16\. gün/.test(yk), yk.slice(0, 160));
    await ctx.close();
  }

  ok('Z9 Sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close(); st.close();
  const g = S.filter((x) => x.ok).length;
  console.log(`\n${g}/${S.length} kontrol geçti`);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify(S, null, 1));
  process.exit(g === S.length ? 0 : 1);
})();
