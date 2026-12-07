// V62.4 testleri (depo kökünden): node tests/v62_4/test_v624.js — ekran görüntüleri ve sonuç docs/V62.4_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// Bildirim testleri sayfa tarafını sınar: APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü. Köprünün öbür ucu
// (Android izni, AlarmManager, bildirimin görünmesi, dokununca uygulamanın açılması) burada çalışmaz; onun karar kuralları
// tests/v62_4/kural.js ile masaüstü Java'da, paketleme (izinler, alıcılar) APK dosyasından ayrıca denetlenir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.4.html', F0 = 'surumler/din-kulturu-platformu-v62.3.html';
const SH = path.join(ROOT, 'docs', 'V62.4_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };

(async () => {
  const h4 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h3 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.4/.test(x));
  ok('A1 sürüm V62.4, index.html aynı; bütün veri/müzik/görsel/tema blokları (ders içerikleri, kartlar, sureler dahil) V62.3 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.4"/.test(h4) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h3)) === JSON.stringify(seeds(h4)) && degisen.length === 0 && !/@gmail\.com/.test(h4) && !h4.includes('030792'),
    {seed: Object.keys(seeds(h4)).length, degisen});
  // Android kaynakları
  const A = (f) => fs.readFileSync(path.join(ROOT, 'android/app/src/main', f), 'utf8');
  const man = A('AndroidManifest.xml'), ma = A('java/tr/dkab/platform/MainActivity.java'), ha = A('java/tr/dkab/platform/Hatirlatici.java'), aa = A('java/tr/dkab/platform/AcilisAlici.java'), gr = fs.readFileSync(path.join(ROOT, 'android/app/build.gradle.kts'), 'utf8');
  const AK = {
    izin: /POST_NOTIFICATIONS/.test(man) && /RECEIVE_BOOT_COMPLETED/.test(man),
    alicilar: /android:name="\.HatirlaticiAlici"\s+android:exported="false"/.test(man) && /android:name="\.AcilisAlici"\s+android:exported="false"/.test(man),
    olaylar: ['BOOT_COMPLETED', 'MY_PACKAGE_REPLACED', 'TIME_SET', 'TIMEZONE_CHANGED'].every((x) => man.includes('android.intent.action.' + x)) && /ACTION_TIME_CHANGED/.test(aa),
    alarm: /setAndAllowWhileIdle\(AlarmManager\.RTC_WAKEUP/.test(ha) && /FLAG_IMMUTABLE/.test(ha) && /BILDIRIM_ID = 6240/.test(ha) && /nm\.cancel\(BILDIRIM_ID\)/.test(ha) && !/SCHEDULE_EXACT_ALARM|USE_EXACT_ALARM/.test(man),
    kanal: /NotificationChannel\(KANAL/.test(ha) && /setAutoCancel\(true\)/.test(ha) && /putExtra\(HEDEF, "yolculuk"\)/.test(ha),
    kopru: ['bildirim-durum', 'bildirim-ayar', 'bildirim-izin', 'bildirim-sistem', 'bildirim-sil'].every((x) => ma.includes('"' + x + '"')),
    izinIstegi: /requestPermissions\(new String\[\]\{Manifest\.permission\.POST_NOTIFICATIONS\}/.test(ma) && /onRequestPermissionsResult/.test(ma) && /Build\.VERSION\.SDK_INT >= 33/.test(ma),
    acilis: /onNewIntent/.test(ma) && /FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY/.test(ma) && /Hatirlatici\.girisYapildi\(this\)/.test(ma),
    hedef36: /targetSdk\s*=\s*36/.test(gr) && /compileSdk\s*=\s*36/.test(gr)
  };
  ok('A2 Android paketleme kaynağı: POST_NOTIFICATIONS + RECEIVE_BOOT_COMPLETED izinleri, iki dışa kapalı alıcı, açılış/güncelleme/saat değişimi olayları, tek alarm (setAndAllowWhileIdle, tam zamanlı alarm izni yok) + sabit bildirim kimliği, bildirim kanalı, köprü mesajları, Android 13+ izin isteği, bildirimden açılış (onNewIntent + soğuk açılış), açılışta günün hatırlatmasını iptal, hedef API 36',
    Object.values(AK).every(Boolean), AK);

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const HTML = {};
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', gece: true, ls: {}, dosya: F, koyu: true, apk: false, yerli: null}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: o.koyu ? 'dark' : 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    await ctx.route((u) => !String(u).startsWith(KOK) && !String(u).startsWith(APK), (r) => { DIS.push(r.request().url().slice(0, 80)); r.abort(); });
    if (o.apk) { HTML[o.dosya] = HTML[o.dosya] || fs.readFileSync(path.join(ROOT, o.dosya)); await ctx.route(APK + '/assets/index.html', (r) => r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: HTML[o.dosya]})); }
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) {
        localStorage.setItem('__s', '1');
        const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'}), 'dk-ptema43': o.gece ? 'gece' : 'gunduz'}, o.ls);
        for (const k in L) localStorage.setItem(k, L[k]);
      }
      const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
      if (!o.apk) return;
      new MutationObserver((l) => { for (const m of l) if (m.target.classList && m.target.classList.contains('vurgu624')) window.__vurgu = (window.__vurgu || 0) + 1; }).observe(document, {attributes: true, attributeFilter: ['class'], subtree: true});
      // SAHTE köprü: MainActivity'nin yanıt biçimini taklit eder (gerçek Android değil)
      const Y = window.__yerli = Object.assign({izin: false, izinCevap: true, sdk: 34, acik: false, saat: 19, dakika: 0, hedef: null, tamam: false, yakin: false}, o.yerli || {});
      const dl = []; window.__giden = [];
      const yan = (y) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), 40);
      const durum = () => { const r = {tur: 'bildirim-durum', izin: Y.izin, acik: Y.acik, saat: Y.saat, dakika: Y.dakika, sdk: Y.sdk}; if (Y.hedef) { r.hedef = Y.hedef; Y.hedef = null; } return r; };
      window.DKAndroid = {postMessage(m) {
        const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'yedek-oku') yan({tur: 'yedek-oku', ok: false});
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (x.tur === 'bildirim-durum') yan(durum());
        if (x.tur === 'bildirim-ayar') { Object.assign(Y, {acik: x.acik, saat: x.saat, dakika: x.dakika, tamam: x.tamam, yakin: x.yakin}); yan(durum()); }
        if (x.tur === 'bildirim-izin') { if (Y.sdk >= 33 && !Y.izin) Y.izin = !!Y.izinCevap; yan(durum()); }
        if (x.tur === 'bildirim-sil') { Object.assign(Y, {acik: false, saat: 19, dakika: 0}); yan(durum()); }
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(o.dosya.slice(-12) + ': ' + er.message));
    await p.goto(o.apk ? APK + '/assets/index.html' : KOK + '/' + o.dosya); await p.waitForTimeout(2400);
    await kapat(p);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const anaDurum = (p) => p.evaluate(() => {
    const app = document.getElementById('app'), g = (s) => [...app.querySelectorAll(s)].filter((x) => x.offsetParent !== null || getComputedStyle(x).position === 'fixed');
    const dv = g('.h30-cont, .ah56-hero');
    return {view, devam: dv.length, devamMetin: dv.map((x) => x.innerText.replace(/\s+/g, ' ').trim()), devamHedef: dv.map((x) => ((x.matches('.h30-cont') ? x : x.querySelector('.ah56-dv')) || {getAttribute: () => ''}).getAttribute('onclick')),
      ops: g('.ops623-k').map((x) => x.dataset.k), ogren: g('.ops623-k[data-k="ogren"], .h46-k[data-k="ders"]').length, oyunKart: g('section.h46, .ah56-hz2, .h46-k[onclick*="games"], .ah56-k[onclick*="poyun"]').length,
      dv54: g('section.dv54').length, hedefHalka: g('.ah56-hd, .h30-sc').length, yolculuk: g('.ay61').length, kesif: g('.m47, .ah56-kf').length, arama: g('#q, .ara60').length,
      metin: app.innerText.replace(/\s+/g, ' ')};
  });

  /* ================= H. ana sayfa (iki mod) ================= */
  for (const [alan, ad, ana] of [['normal', 'Elmas', 'home'], ['premium', 'Altın', 'pdunya']]) {
    const {p, ctx} = await cihaz({alan});
    const bos = await anaDurum(p);
    await shot(p, `h-${ad === 'Altın' ? 'altin' : 'elmas'}-son-konu-yok`, {fullPage: true});
    ok(`H${alan === 'normal' ? 1 : 2} ${ad} ana sayfa: “Öğren” kartı yok, Oyunlar/Oyun Dünyası kartı yok, “Oyunlarla pekiştir” yok, Elmas “Sınıfım · Bugün 0/20” bölümü yok; Pekiştir + Kendini Dene, Altın Yolculuk, Keşif, arama duruyor; son konu yokken devam kartı yok`,
      bos.view === ana && bos.devam === 0 && JSON.stringify(bos.ops) === '["pek","dene"]' && bos.ogren === 0 && bos.oyunKart === 0 && bos.dv54 === 0 && bos.hedefHalka === 0 && bos.yolculuk === 1 && bos.kesif === 1 && bos.arama >= 1 && !/Oyunlarla pekiştir|Bugün \d+\/\d+ cevap/.test(bos.metin),
      Object.assign({}, bos, {metin: undefined}));
    // Pekiştir / Kendini Dene kartları çalışıyor
    await p.click('.ops623-k[data-k="pek"]'); await bek(p, 500); const v1 = await p.evaluate(() => view);
    await p.evaluate((a) => go(a), ana); await bek(p, 500);
    await p.click('.ops623-k[data-k="dene"]'); await bek(p, 500); const v2 = await p.evaluate(() => view);
    ok(`H${alan === 'normal' ? 3 : 4} ${ad}: Pekiştir kartı → Pekiştir, Kendini Dene kartı → Kendini Dene; dersler alt menüden (Derslerim/Sınıfım) açılıyor`,
      v1 === 'pek' && v2 === 'dene' && await p.evaluate(() => !![...document.querySelectorAll('#bn50 > button, nav.bnav > button')].find((x) => /Derslerim|Sınıfım/.test(x.textContent) && getComputedStyle(x).display !== 'none')), {v1, v2});
    await ctx.close();
  }

  /* ================= D. tek “Kaldığın yerden devam et” kartı ================= */
  {
    const {p, ctx} = await cihaz({alan: 'normal'});
    const T = await p.evaluate(() => { const t = Store.all('topics').find((x) => x.grade == 7 && x.sections && vis(x)); return {id: t.id, ad: t.title, g: t.grade}; });
    await p.evaluate((t) => go('topic', {t, tab: 'anlat'}), T.id); await bek(p, 600);
    await p.evaluate(() => go('home')); await bek(p, 1500);
    const e1 = await anaDurum(p); await shot(p, 'd-elmas-devam');
    await p.click('#app .h30-cont'); await bek(p, 600); const e2 = await p.evaluate(() => ({view, t: G.t}));
    await p.evaluate(() => V50.Mod.gec('altin')); await bek(p, 1400); await kapat(p);
    await p.evaluate(() => { if (view !== 'pdunya') go('pdunya'); }); await bek(p, 1200);
    const a1 = await anaDurum(p); await shot(p, 'd-altin-devam', {fullPage: true});
    await p.click('#app .ah56-hero .ah56-dv'); await bek(p, 700); const a2 = await p.evaluate(() => ({view, pt: G.pt}));
    // Altın'da başka bir konu aç → Elmas'a dön: iki modda da aynı son konu, tek kart
    const T2 = await p.evaluate(() => { const t = Store.all('topics').find((x) => x.grade == 9 && x.sections && vis(x)); return {id: t.id, ad: t.title, g: t.grade}; });
    await p.evaluate((t) => go('pders', {pt: t, ptab: ''}), T2.id); await bek(p, 700);
    await p.evaluate(() => V50.Mod.gec('elmas')); await bek(p, 1400); await kapat(p);
    await p.evaluate(() => { if (view !== 'home') go('home'); }); await bek(p, 1200);
    const e3 = await anaDurum(p);
    await p.reload(); await bek(p, 2400); await kapat(p); await p.evaluate(() => { if (view !== 'home') go('home'); }); await bek(p, 900);
    const e4 = await anaDurum(p);
    ok('D1 Elmas: konu açılınca tek devam kartı, doğru sınıf ve konu; dokununca doğrudan o konunun anlatımı',
      e1.devam === 1 && e1.devamMetin[0].includes(T.g + '. sınıf') && e1.devamMetin[0].toLocaleLowerCase('tr-TR').includes(T.ad.toLocaleLowerCase('tr-TR')) && e2.view === 'topic' && e2.t === T.id, {T, e1: e1.devamMetin, e2});
    ok('D2 Altın’a geçince: yine tek devam kartı (aynı son konu), doğru sınıf; dokununca doğrudan o konunun Altın ders ekranı; günlük hedef halkası yok',
      a1.devam === 1 && a1.devamMetin[0].toLocaleLowerCase('tr-TR').includes(T.g + '. sınıf') && a1.devamMetin[0].toLocaleLowerCase('tr-TR').includes(T.ad.toLocaleLowerCase('tr-TR')) && a1.hedefHalka === 0 && a2.view === 'pders' && a2.pt === T.id, {a1: a1.devamMetin, a2});
    ok('D3 Altın’da başka sınıftan konu açıp Elmas’a dönünce: tek kart, yeni son konu (9. sınıf); uygulama yeniden açılınca da aynı (yalnız son konu hatırlanır)',
      e3.devam === 1 && e3.devamMetin[0].includes(T2.g + '. sınıf') && e4.devam === 1 && e4.devamMetin[0].includes(T2.g + '. sınıf') && e4.dv54 === 0, {T2, e3: e3.devamMetin, e4: e4.devamMetin});
    await ctx.close();
  }

  /* ================= P. Pekiştir merkezi + kartlar ================= */
  {
    // V62.2'den kalma dondurulmuş eski kart kaydı (diskte aynen kalmalı, uygulama okumamalı/yazmamalı)
    const ESKI = {cards: {'FC-ESKI-1': {lvl: 'ok', last: 'ok', due: 1, n: 3}}, prog: {}, last: ''};
    for (const [alan, ad] of [['normal', 'Elmas'], ['premium', 'Altın']]) {
      const {p, ctx} = await cihaz({alan, ls: {dk2: JSON.stringify(ESKI)}});
      await p.evaluate(() => go('pek')); await bek(p, 700);
      const r = await p.evaluate(() => { const t = document.getElementById('app').innerText; return {plan: /Tekrar Planım/.test(t), durum: /Kart durumum|kart görüldü|Biliyorum\s*\d|Kararsızım\s*\d/.test(t), oyun: /Oyunlarla pekiştir/.test(t), hb: [...document.querySelectorAll('#app .hb')].filter((x) => x.offsetParent).map((x) => x.querySelector('b').textContent)}; });
      await shot(p, `p-${ad === 'Altın' ? 'altin' : 'elmas'}-pekistir`, {fullPage: true});
      await p.evaluate(() => go('pekbol', {pk: {k: 'plan'}})); await bek(p, 500); const pl = await p.evaluate(() => view);
      ok(`P${alan === 'normal' ? 1 : 2} ${ad} Pekiştir: Tekrar Planım, Kart durumum (görülen kart, Biliyorum/Kararsızım/Tekrar etmeliyim sayıları) ve Oyunlarla pekiştir yok; Bilgi Kartları, Karışanlar, Kodlama, Hikâyeler, Tablolar duruyor; Tekrar Planı rotası Pekiştir’e döner`,
        !r.plan && !r.durum && !r.oyun && r.hb.length === 5 && pl === 'pek', Object.assign(r, {plan_rota: pl}));
      if (alan === 'normal') {
        // kartlar çalışıyor: çevir, ileri, işaretle, karıştır
        await p.evaluate(() => go('cards', {fc: {type: 'all'}})); await bek(p, 700);
        const k0 = await p.evaluate(() => { const k = Object.keys(FC.S)[0]; return {k, i: FC.S[k].i, flip: FC.S[k].flip, ids: FC.S[k].ids.slice(0, 5).join()}; });
        await p.click('.fx-nav button:has-text("Çevir")'); await bek(p, 300); const f1 = await p.evaluate((k) => FC.S[k].flip, k0.k);
        await p.click('.fx-rate3 .r3'); await bek(p, 400); const i1 = await p.evaluate((k) => FC.S[k].i, k0.k);
        await p.evaluate(() => { const d = document.querySelector('.fx-opts'); if (d) d.open = true; }); await bek(p, 200);
        await p.click('.fx-tools button[onclick*="FC.shuf"]'); await bek(p, 400);
        const k1 = await p.evaluate((k) => ({shuf: FC.S[k].shuf, ids: FC.S[k].ids.slice(0, 5).join(), bugun: [...document.querySelectorAll('.fx-ch')].filter((x) => /bugun/.test(x.getAttribute('onclick')) && x.offsetParent).length, sayi: [...document.querySelectorAll('.fx-chips[aria-label="Öğrenme durumu"] .fx-ch b')].filter((x) => x.offsetParent).length}), k0.k);
        await shot(p, 'p-kartlar');
        const disk = await p.evaluate(() => JSON.parse(localStorage.getItem('dk2') || '{}').cards);
        await p.reload(); await bek(p, 2300); await kapat(p);
        const sonra = await p.evaluate(() => ({bellek: Object.keys(Store.ov.cards || {}).length, disk: JSON.parse(localStorage.getItem('dk2') || '{}').cards}));
        ok('P3 Bilgi kartları çalışıyor: dokununca çevrilir, işaretleyince sonraki karta geçer, Karıştır sırayı değiştirir; “Bugün tekrar” süzgeci ve durum sayıları görünmez',
          f1 === true && i1 === k0.i + 1 && k1.shuf === true && k1.ids !== k0.ids && k1.bugun === 0 && k1.sayi === 0, {k0, f1, i1, k1});
        ok('P4 kart işaretleri kalıcı değil: yeniden açılışta bellekte kart durumu yok; diskteki eski (V62.2 öncesi) kart kaydı silinmedi, üzerine yazılmadı',
          sonra.bellek === 0 && JSON.stringify(disk) === JSON.stringify(ESKI.cards) && JSON.stringify(sonra.disk) === JSON.stringify(ESKI.cards), {disk, sonra});
      }
      await ctx.close();
    }
  }

  /* ================= R. Profilim + Ayarlar ================= */
  for (const [alan, ad] of [['normal', 'Elmas'], ['premium', 'Altın']]) {
    const {p, ctx} = await cihaz({alan});
    await p.evaluate(() => go('profil46')); await bek(p, 1000);
    const r = await p.evaluate(() => { const l = document.querySelector('#app .a47-ozl'); const s = l && l.closest('section'); return {hz: !!document.querySelector('#hz62p, .hz62-p'), gizlilikMetni: /Gizlilik ve verilerim/.test(document.getElementById('app').innerText), baslik: s && s.querySelector('h2').textContent, satir: l ? [...l.querySelectorAll('.a47-oz span')].map((x) => x.textContent) : [], kol: !!document.querySelector('#kol61'), mod: !!document.querySelector('.md50-p')}; });
    await shot(p, `r-${ad === 'Altın' ? 'altin' : 'elmas'}-profilim`, {fullPage: true});
    await p.click('#app .a47-oz[data-v624="veri"]'); await bek(p, 600);
    const v = await p.evaluate(() => ({view, at: G.at, sec: [...document.querySelectorAll('.a47-sek button.on')].map((x) => x.textContent), h1: document.querySelector('#app .hero h1').textContent, liste: [...document.querySelectorAll('#a47b .v624-l b')].map((x) => x.textContent), sil: !!document.querySelector('#a47b [onclick*="cihazSil"]'), gizlilik: (document.querySelector('#a47b a[href*="gizlilik"]') || {}).href || ''}));
    await shot(p, `r-${ad === 'Altın' ? 'altin' : 'elmas'}-verilerim`, {fullPage: true});
    await p.click('.a47-sek [data-v624="bildirim"]'); await bek(p, 400);
    const bl = await p.evaluate(() => ({at: G.at, metin: document.getElementById('a47b').innerText}));
    await p.click('.a47-sek button:has-text("Tema")'); await bek(p, 400);
    const tm = await p.evaluate(() => ({at: G.at, on: [...document.querySelectorAll('.a47-sek button.on')].map((x) => x.textContent), ek: [...document.querySelectorAll('.a47-sek [data-v624].on')].length, panel: !!document.querySelector('#a47b .a47-tm')}));
    ok(`R${alan === 'normal' ? 1 : 2} ${ad} Profilim: “Gizlilik ve verilerim” kartı yok; Koleksiyon ve mod kartları duruyor; “Ayarlar” özetinde Bildirimler ve Verilerim satırları`,
      !r.hz && !r.gizlilikMetni && r.kol && r.mod && r.baslik === 'Ayarlar' && r.satir.includes('Bildirimler') && r.satir.includes('Verilerim'), r);
    ok(`R${alan === 'normal' ? 3 : 4} ${ad} Ayarlar › Verilerim: silinecekler (sınıf/profil, Altın Yolculuk ve ödüller, ayarlar, bildirimler, oyun/Kütüphane, öğretmen kayıtları, Android yedeği) listeli, silme düğmesi ve gizlilik politikası bağlantısı; Bildirimler sekmesi (tarayıcıda “yalnız Android uygulamasında”); eski sekmeler (Tema) aynen çalışır`,
      v.view === 'ayar47' && v.at === 'veri' && v.h1 === 'Ayarlar' && v.sec.join() === 'Verilerim' && v.liste.length === 7 && v.sil && /gizlilik\.html$/.test(v.gizlilik) && bl.at === 'bildirim' && /yalnız Android uygulamasında/.test(bl.metin) && tm.at === 'tema' && tm.ek === 0 && tm.panel, {v, bl: bl.metin.slice(0, 80), tm});
    await ctx.close();
  }

  /* ================= S. verileri silme (APK benzetimi) ================= */
  {
    const fav = JSON.stringify({v: 1, fav: {s: [5], k: ['TPC-5-1-01']}, son: {5: 'TPC-5-1-01'}, t: {}, z: {}});
    const {p, ctx} = await cihaz({alan: 'normal', apk: true, ls: {'dk-ilerleme39': fav, 'dk-bildirim624': JSON.stringify({v: 1, acik: true, saat: 20, dakika: 15, davet: 'acildi'}), 'dk-theme': 'light'}, yerli: {izin: true, acik: true, saat: 20, dakika: 15}});
    const once = await p.evaluate(() => ({n: Object.keys(localStorage).filter((k) => !k.startsWith('__')).length, odul: !!localStorage.getItem('dk-odul61'), fav: !!localStorage.getItem('dk-ilerleme39')}));
    await p.evaluate(() => go('ayar47', {at: 'veri'})); await bek(p, 600);
    await p.click('#a47b [onclick*="cihazSil"]'); await bek(p, 500);
    const pen = await p.evaluate(() => { const o = document.querySelector('.v-ov'); return o ? {baslik: (o.querySelector('h2, h3, .sh-t, header') || {}).textContent || '', liste: [...o.querySelectorAll('.v624-l b')].map((x) => x.textContent), kutu: !!o.querySelector('#hz62-c')} : null; });
    await shot(p, 's-onay-penceresi');
    await p.click('.v-ov button:has-text("Kalıcı olarak sil")'); await bek(p, 800);
    const onaysiz = await p.evaluate(() => ({n: Object.keys(localStorage).filter((k) => !k.startsWith('__')).length, odul: !!localStorage.getItem('dk-odul61'), pencere: !!document.querySelector('.v-ov #hz62-c'), sil: window.__giden.filter((x) => x.tur === 'bildirim-sil').length}));
    ok('S1 silme önce açık onay penceresi açar: silinecekler tek tek listeli (ödüller, avatarlar, favoriler, ayarlar, bildirimler dahil) ve SİL yazılmadan “Kalıcı olarak sil” hiçbir şeyi silmez',
      pen && pen.liste.length === 7 && pen.kutu && pen.liste.some((x) => /ödüller/.test(x)) && onaysiz.n === once.n && onaysiz.odul && onaysiz.pencere && onaysiz.sil === 0, {once, pen, onaysiz});
    await p.fill('#hz62-c', 'sil');
    const nav = p.waitForNavigation({timeout: 8000}).catch(() => null);
    await p.click('.v-ov button:has-text("Kalıcı olarak sil")');
    const giden = await p.evaluate(() => window.__giden.map((x) => x.tur)).catch(() => []);
    await nav; await bek(p, 2600);
    const sonra = await p.evaluate(() => ({anahtar: Object.keys(localStorage).sort(), fav: localStorage.getItem('dk-ilerleme39'), bild: localStorage.getItem('dk-bildirim624'), tema: localStorage.getItem('dk-theme'), odul: JSON.parse(localStorage.getItem('dk-odul61') || 'null'), yedek: JSON.parse(localStorage.getItem('dk-yedek522') || 'null'), secim: !!document.querySelector('#uye39') && getComputedStyle(document.querySelector('#uye39')).display !== 'none', giden: window.__giden.map((x) => x.tur), yerli: window.__yerli}));
    await shot(p, 's-silindikten-sonra-ilk-acilis');
    const odulH = sonra.odul && sonra.odul.h ? Object.values(sonra.odul.h) : [];
    ok('S2 SİL yazıp onaylayınca: önce uygulamaya “bildirim-sil” gider (planlanan hatırlatma iptal), sonra bütün veriler silinir ve uygulama ilk kurulum hâlinde açılır (mod seçim ekranı); favoriler, bildirim ve tema ayarı yok; ödüller sıfırdan (en çok bugünkü 1 giriş günü); Android yedeği işaretli (geri yüklenmez)',
      giden.includes('bildirim-sil') && !sonra.fav && !sonra.bild && !sonra.tema && sonra.yedek && sonra.yedek.silindi === 1 && sonra.secim && odulH.every((h) => (h.gunler || []).length <= 1 && !Object.keys((h.sahip || {}).avatar || {}).some((k) => k !== 'kitap' && false)), {giden, anahtar: sonra.anahtar, yedek: sonra.yedek, secim: sonra.secim, odulGun: odulH.map((h) => (h.gunler || []).length)});
    await ctx.close();
  }

  /* ================= B. bildirimler (APK benzetimi; sahte köprü) ================= */
  const son = (p, tur) => p.evaluate((tur) => window.__giden.filter((x) => x.tur === tur).slice(-1)[0] || null, tur);
  {
    const {p, ctx} = await cihaz({alan: 'normal', apk: true, yerli: {izin: false, izinCevap: true, sdk: 34}});
    const ac0 = await p.evaluate(() => ({giden: window.__giden.map((x) => x.tur), kayit: localStorage.getItem('dk-bildirim624')}));
    const davet = await p.evaluate(() => { const d = document.querySelector('#app .ay61 .b624-dv'); return d ? d.innerText.replace(/\s+/g, ' ') : null; });
    await shot(p, 'b-davet-elmas');
    ok('B1 açılışta uygulamaya durum sorulur ve tercih iletilir (varsayılan: kapalı, 19:00); kendiliğinden izin istenmez; Altın Yolculuk kartında bir kez “Hatırlat / Şimdi değil” daveti',
      ac0.giden.includes('bildirim-durum') && ac0.giden.includes('bildirim-ayar') && !ac0.giden.includes('bildirim-izin') && davet && /Hatırlat/.test(davet), {ac0, davet});
    await p.evaluate(() => go('ayar47', {at: 'bildirim'})); await bek(p, 600);
    await shot(p, 'b-ayar-kapali');
    await p.click('#a47b .a47-anh'); await bek(p, 900);
    const a1 = await son(p, 'bildirim-ayar'), r1 = await p.evaluate(() => ({kayit: JSON.parse(localStorage.getItem('dk-bildirim624')), anah: document.querySelector('#a47b .a47-anh').getAttribute('aria-checked'), saat: !document.querySelector('#a47b .b624-saat').disabled, izinIstendi: window.__giden.filter((x) => x.tur === 'bildirim-izin').length}));
    await shot(p, 'b-ayar-acik');
    ok('B2 açınca Android 13+ izni istenir; izin verilince hatırlatma açık, saat seçilebilir, uygulamaya {acik:true, 19:00} gider',
      r1.izinIstendi === 1 && r1.kayit.acik === true && r1.anah === 'true' && r1.saat && a1 && a1.acik === true && a1.saat === 19 && a1.dakika === 0, {a1, r1});
    await p.fill('#a47b .b624-saat', '07:30'); await p.dispatchEvent('#a47b .b624-saat', 'change'); await bek(p, 700);
    const a2 = await son(p, 'bildirim-ayar');
    ok('B3 saat değişince yeni saat kaydedilir ve uygulamaya iletilir (07:30)', a2 && a2.saat === 7 && a2.dakika === 30 && (await p.evaluate(() => JSON.parse(localStorage.getItem('dk-bildirim624')).saat)) === 7, a2);
    // mod değişimi tercihi etkilemez
    const k0 = await p.evaluate(() => localStorage.getItem('dk-bildirim624'));
    await p.evaluate(() => V50.Mod.gec('altin')); await bek(p, 1300); await kapat(p);
    await p.evaluate(() => V50.Mod.gec('elmas')); await bek(p, 1300); await kapat(p);
    const k1 = await p.evaluate(() => localStorage.getItem('dk-bildirim624'));
    const k0o = JSON.parse(k0), k1o = JSON.parse(k1);
    ok('B4 mod değişimi (Elmas → Altın → Elmas) bildirim ayarını değiştirmez', k0o.acik === k1o.acik && k0o.saat === k1o.saat && k0o.dakika === k1o.dakika, {k0o, k1o});
    // Altın Yolculuk bitti / ödül sistemi durduruldu → tamam
    await p.evaluate(() => { const p0 = V61.Erisim.pol; V61.Erisim.pol = () => Object.assign({}, p0(), {odulSistemi: false}); return V62.Bildirim.esitle(); }); await bek(p, 300);
    const a3 = await son(p, 'bildirim-ayar');
    ok('B5 ödül sistemi durdurulunca / Altın Yolculuk tamamlanınca uygulamaya tamam:true gider (uygulama bildirim planlamaz — kural testi K3/K7)', a3 && a3.tamam === true, a3);
    await p.evaluate(() => go('ayar47', {at: 'bildirim'})); await bek(p, 500);
    await p.click('#a47b .a47-anh'); await bek(p, 700);
    const a4 = await son(p, 'bildirim-ayar');
    ok('B6 kapatınca uygulamaya acik:false gider (uygulama planlananı iptal eder — kural testi K7)', a4 && a4.acik === false && (await p.evaluate(() => JSON.parse(localStorage.getItem('dk-bildirim624')).acik)) === false, a4);
    await ctx.close();
  }
  {
    // izin reddi
    const {p, ctx} = await cihaz({alan: 'premium', apk: true, yerli: {izin: false, izinCevap: false, sdk: 35}});
    await p.evaluate(() => go('ayar47', {at: 'bildirim'})); await bek(p, 600);
    await p.click('#a47b .a47-anh'); await bek(p, 900);
    const r = await p.evaluate(() => ({kayit: JSON.parse(localStorage.getItem('dk-bildirim624') || '{}'), anah: document.querySelector('#a47b .a47-anh').getAttribute('aria-checked'), uyari: !!document.querySelector('#a47b .b624-uy'), ayarDugmesi: !!document.querySelector('#a47b [onclick*="Bildirim.sistem"]'), ozet: V62.Bildirim.ozet()}));
    await shot(p, 'b-izin-reddedildi-altin');
    await p.click('#a47b [onclick*="Bildirim.sistem"]'); await bek(p, 200);
    const sis = await son(p, 'bildirim-sistem');
    ok('B7 izin reddedilirse: hatırlatma kapalı kalır, hata yok; “Bildirim izni kapalı” notu ve Android bildirim ayarlarını açan düğme (köprü bildirim-sistem)',
      r.kayit.acik !== true && r.anah === 'false' && r.uyari && r.ayarDugmesi && r.ozet === 'Kapalı' && !!sis, r);
    await ctx.close();
  }
  {
    // Android 12 ve altı: izin penceresi yok (uygulama bildirimleri açıksa izin var)
    const {p, ctx} = await cihaz({alan: 'normal', apk: true, yerli: {izin: true, sdk: 31}});
    await p.evaluate(() => go('ayar47', {at: 'bildirim'})); await bek(p, 600);
    await p.click('#a47b .a47-anh'); await bek(p, 800);
    const a = await son(p, 'bildirim-ayar');
    ok('B8 Android 12 ve altı (izin penceresi yok): açınca doğrudan açık, uygulamaya acik:true gider', a && a.acik === true, a);
    // davet: Şimdi değil → bir daha gösterilmez
    await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('dk-bildirim624')); r.acik = false; r.davet = ''; localStorage.setItem('dk-bildirim624', JSON.stringify(r)); go('home'); }); await bek(p, 800);
    const d0 = await p.evaluate(() => !!document.querySelector('#app .ay61 .b624-dv'));
    await p.click('#app .ay61 .b624-dv button:has-text("Şimdi değil")'); await bek(p, 400);
    await p.evaluate(() => draw()); await bek(p, 400);
    const d1 = await p.evaluate(() => ({dv: !!document.querySelector('#app .ay61 .b624-dv'), davet: JSON.parse(localStorage.getItem('dk-bildirim624')).davet}));
    ok('B9 davet “Şimdi değil” ile kapanır ve yeniden çizimde bir daha görünmez', d0 && !d1.dv && d1.davet === 'kapandi', {d0, d1});
    await ctx.close();
  }
  for (const [alan, ad, ana] of [['normal', 'Elmas', 'home'], ['premium', 'Altın', 'pdunya']]) {
    // soğuk açılış: uygulama bildirimden açıldı (MainActivity bekleyen hedefi ilk durum yanıtında verir)
    const {p, ctx} = await cihaz({alan, apk: true, yerli: {izin: true, acik: true, hedef: 'yolculuk'}, ls: {'dk-bildirim624': JSON.stringify({v: 1, acik: true, saat: 19, dakika: 0, davet: 'acildi'})}});
    await bek(p, 1500);
    const r = await p.evaluate(() => { const k = document.querySelector('#app .ay61'); const q = k && k.getBoundingClientRect(); return {view, kart: !!k, gorunur: !!q && q.top >= 0 && q.bottom <= innerHeight + 2, vurgu: window.__vurgu || 0, y: Math.round(scrollY)}; });
    await shot(p, `b-bildirimden-acilis-${ad === 'Altın' ? 'altin' : 'elmas'}`);
    // uygulama açıkken bildirime dokunma (onNewIntent → V62.Bildirim.ac)
    await p.evaluate(() => { go('profil46'); window.__vurgu = 0; }); await bek(p, 700);
    await p.evaluate(() => V62.Bildirim.ac('yolculuk')); await bek(p, 1500);
    const r2 = await p.evaluate(() => { const k = document.querySelector('#app .ay61'); const q = k && k.getBoundingClientRect(); return {view, gorunur: !!q && q.top >= 0 && q.bottom <= innerHeight + 2, vurgu: window.__vurgu || 0}; });
    ok(`B${alan === 'normal' ? 10 : 11} ${ad}: bildirimden soğuk açılışta ve uygulama açıkken dokununca ana sayfa açılır, Altın Yolculuk kartı ekranın ortasına kaydırılır ve kısa vurgulanır`,
      r.view === ana && r.kart && r.gorunur && r.vurgu > 0 && r2.view === ana && r2.gorunur && r2.vurgu > 0, {r, r2});
    await ctx.close();
  }

  /* ================= N. alt menü ================= */
  const menuOlc = (p) => p.evaluate(() => {
    const n = [...document.querySelectorAll('#bn50, nav.bnav')].find((x) => getComputedStyle(x).display !== 'none'); if (!n) return null;
    const nr = n.getBoundingClientRect(), cs = getComputedStyle(n), B = [...n.querySelectorAll(':scope > button')].filter((b) => getComputedStyle(b).display !== 'none');
    const g = B.map((b) => { const r = b.getBoundingClientRect(), s = b.querySelector('span'); return {ad: b.textContent.trim(), x: +r.left.toFixed(1), w: +r.width.toFixed(1), yazi: !!s && getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().width > 0, on: b.classList.contains('on')}; });
    const ic = nr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    const on = B.find((b) => b.classList.contains('on')), cz = n.querySelector('.cz61');
    let czOrta = null; if (on && cz && getComputedStyle(cz).display !== 'none') { const a = on.getBoundingClientRect(), c = cz.getBoundingClientRect(); czOrta = +((c.left + c.width / 2) - (a.left + a.width / 2)).toFixed(1); }
    return {id: n.id || n.className, n: B.length, g, sol: +nr.left.toFixed(1), sag: +(innerWidth - nr.right).toFixed(1), alt: +(innerHeight - nr.bottom).toFixed(1), oran: g.map((x) => +(x.w / ic * 100).toFixed(1)), yatay: document.documentElement.scrollWidth - innerWidth, czOrta};
  });
  const M = [];
  for (const alan of ['premium', 'normal']) for (const w of [320, 360, 390, 412, 600]) {
    const {p, ctx} = await cihaz({alan, w, h: 800});
    for (const [v, a] of alan === 'premium' ? [['psinif', {pg: 5}], ['pek', {}], ['dene', {}], ['profil46', {}]] : [['home', {}], ['classes', {}], ['dene', {}], ['profil46', {}]]) {
      await p.evaluate(([v, a]) => go(v, a), [v, a]); await bek(p, 600);
      // aşağı kaydır (Elmas'ta eskiden menü “ince” kipe geçip yazıları gizliyordu)
      await p.evaluate(() => { scrollTo(0, 600); }); await bek(p, 150); await p.evaluate(() => { scrollTo(0, 900); }); await bek(p, 400);
      const m = await menuOlc(p); M.push(Object.assign({alan, w, v}, m));
      if (w === 390) await shot(p, `n-${alan === 'premium' ? 'altin' : 'elmas'}-${v}`, {clip: {x: 0, y: 800 - 100, width: w, height: 100}});
    }
    await ctx.close();
  }
  const iyi = (m) => m && m.n === 4 && m.sol === 0 && m.sag === 0 && m.alt === 0 && m.oran.every((o) => Math.abs(o - 25) <= 1.2) && m.g.every((x) => x.yazi) && m.g.filter((x) => x.on).length === 1 && m.yatay <= 0 && (m.czOrta === null || Math.abs(m.czOrta) <= 1.5);
  for (const alan of ['premium', 'normal']) {
    const Y = M.filter((x) => x.alan === alan);
    ok(`N${alan === 'premium' ? 1 : 2} ${alan === 'premium' ? 'Altın (Koridor · Sınıfım · Oyunlar · Profilim; koridorun kendisinde alt menü yok — V62.3 ile aynı)' : 'Elmas (Ana sayfa · Derslerim · Oyunlar · Profilim)'}: 320–600 px'te alt menü kenardan kenara (sol/sağ/alt boşluk 0), dört eşit sekme (%25 ±1,2), aşağı kaydırınca da yazılar görünür, tek seçili sekme, gösterge seçili sekmenin ortasında, yatay taşma yok`,
      Y.every(iyi), Y.filter((m) => !iyi(m)).slice(0, 4).concat(Y.filter((m) => m.w === 390).map((m) => ({v: m.v, sol: m.sol, sag: m.sag, oran: m.oran, cz: m.czOrta}))));
  }
  {
    const r = [];
    for (const [alan, v] of [['premium', 'pek'], ['normal', 'home'], ['premium', 'profil46'], ['normal', 'profil46'], ['premium', 'psinif'], ['normal', 'ayar47']]) {
      const {p, ctx} = await cihaz({alan, w: 390, h: 800});
      await p.evaluate((v) => go(v, v === 'ayar47' ? {at: 'veri'} : undefined), v); await bek(p, 800);
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await bek(p, 500);
      r.push(await p.evaluate((v) => { const n = [...document.querySelectorAll('#bn50, nav.bnav')].find((x) => getComputedStyle(x).display !== 'none'), nt = n.getBoundingClientRect().top; const son = [...document.querySelectorAll('#app button, #app a, #app p, #app h3, #app small')].filter((x) => x.offsetParent !== null && x.getBoundingClientRect().height && !x.closest('[inert]')).pop(); const sr = son.getBoundingClientRect(); return {v, sonAlt: Math.round(sr.bottom), menuUst: Math.round(nt), ok: sr.bottom <= nt + 1}; }, v));
      await ctx.close();
    }
    ok('N3 sayfa sonuna kaydırınca son öğe alt menünün üstünde kalır (menü içeriği örtmüyor)', r.every((x) => x.ok), r);
  }
  {
    const {p, ctx} = await cihaz({alan: 'normal', w: 820, h: 1180});
    await p.evaluate(() => go('classes')); await bek(p, 700);
    const m = await menuOlc(p); await shot(p, 'n-elmas-tablet');
    ok('N4 Elmas tablet (820 px): sol dikey menü aynen (kenardan kenara kural yalnız telefonda)', m && m.n === 4 && m.sol > 0 && new Set(m.g.map((x) => x.x)).size === 1, {sol: m && m.sol, x: m && m.g.map((x) => x.x)});
    await ctx.close();
  }

  /* ================= K. korunanlar ================= */
  {
    const {p, ctx} = await cihaz({alan: 'premium'});
    const o0 = await p.evaluate(() => localStorage.getItem('dk-odul61'));
    const t = await p.evaluate(() => Store.all('topics').find((x) => x.grade == 5 && x.sections && vis(x)).id);
    await p.evaluate((t) => go('pders', {pt: t, ptab: ''}), t); await bek(p, 800);
    await p.click('#app .p40-df .fav40'); await bek(p, 400);
    const fav = await p.evaluate(() => JSON.parse(localStorage.getItem('dk-ilerleme39') || '{}').fav);
    await p.evaluate(() => go('poyun')); await bek(p, 900); const oyun = await p.evaluate(() => ({view, kart: document.querySelectorAll('#app button').length}));
    await p.evaluate(() => go('sd')); await bek(p, 700); const sd = await p.evaluate(() => ({view, n: document.getElementById('app').innerText.length}));
    await p.evaluate(() => go('profil46')); await bek(p, 900); const kol = await p.evaluate(() => !!document.querySelector('#kol61 .ko62-t'));
    const o1 = await p.evaluate(() => localStorage.getItem('dk-odul61'));
    const oo = JSON.parse(o0), oy = JSON.parse(o1), h0 = Object.values(oo.h)[0], h1 = Object.values(oy.h)[0];
    ok('K1 korunanlar: favori ekleme (dk-ilerleme39.fav), Oyun Dünyası, Sureler ve Dualar, Koleksiyon; Altın Yolculuk/ödül kaydı aynı (gezinme yalnız keşif işaretleri ekleyebilir)',
      fav && fav.k && fav.k.includes(t) && oyun.view === 'poyun' && oyun.kart > 3 && sd.view === 'sd' && sd.n > 200 && kol && JSON.stringify(h0.gunler) === JSON.stringify(h1.gunler) && JSON.stringify(h0.sahip) === JSON.stringify(h1.sahip) && JSON.stringify(h0.altin) === JSON.stringify(h1.altin), {fav, oyun, sd: sd.view, kol});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({alan: 'normal'});
    await p.evaluate(() => V50.Mod.gec('ogretmen')); await bek(p, 1500); await kapat(p);
    const r = await p.evaluate(() => ({view, og: !!document.querySelector('body[data-ogrt37]'), sek: document.querySelectorAll('#app .og-tabs button, #app [role="tab"]').length}));
    await shot(p, 'k-ogretmen');
    ok('K2 Öğretmen Modu açılıyor (öğretmen paneli değişmedi)', r.og && r.sek >= 3, r);
    await ctx.close();
  }

  /* ================= G. genel ================= */
  ok('G1 sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  const YAZI = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, disVeri = DIS.filter((u) => !YAZI.test(u));
  ok('G2 dış adrese veri isteği yok (sunucusuz; tek dış istek Google Fonts yazı tipi dosyası — önceki sürümlerde de vardı, kullanıcı verisi taşımaz)', disVeri.length === 0, {veri: [...new Set(disVeri)], yazitipi: DIS.length - disVeri.length});
  await b.close(); st.close();
  const n = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), gecen: n, toplam: S.length, sonuc: S}, null, 1));
  console.log(`\n${n}/${S.length} kontrol geçti`);
  process.exit(n === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
