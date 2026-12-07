// V62.5 testleri (depo kökünden): node tests/v62_5/test_v625.js — ekran görüntüleri ve sonuç docs/V62.5_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR.
// Google girişi sayfa tarafında sınanır: APK adresi (appassets kökeni) + SAHTE DKAndroid köprüsü. Köprünün öbür ucu
// (Credential Manager penceresi, Google'ın gerçek kimlik belgesi, GoogleKimlik.java doğrulaması) burada çalışmaz:
// doğrulayıcı tests/v62_5/kimlik.js ile masaüstü Java'da, gerçek Google girişi ancak gerçek telefonda denenebilir.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.5.html', F0 = 'surumler/din-kulturu-platformu-v62.4.html';
const SH = path.join(ROOT, 'docs', 'V62.5_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net';
const IST = '123456789012-testistemci0abc.apps.googleusercontent.com';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');

(async () => {
  const h5 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h4 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.5/.test(x));
  ok('A1 sürüm V62.5, index.html aynı; bütün veri/müzik/görsel/tema blokları V62.4 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.5"/.test(h5) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h4)) === JSON.stringify(seeds(h5)) && degisen.length === 0 && !/@gmail\.com/.test(h5) && !h5.includes('030792'),
    {seed: Object.keys(seeds(h5)).length, degisen});
  ok('A2 HTML’de üçüncü taraf yazı tipi bağlantısı yok (fonts.googleapis/gstatic); Inter + Literata gömülü (OFL), örnek onrender adresi yok',
    !/fonts\.googleapis|fonts\.gstatic/.test(h5) && /<style id="yazi625">/.test(h5) && (h5.match(/@font-face\{font-family:'(Inter|Literata)'/g) || []).length === 6 && !/onrender\.com/.test(h5));
  const A = (f) => fs.readFileSync(path.join(ROOT, 'android/app/src/main', f), 'utf8');
  const man = A('AndroidManifest.xml'), ma = A('java/tr/dkab/platform/MainActivity.java'), gk = A('java/tr/dkab/platform/GoogleKimlik.java');
  const AK = {
    hesapSeciciYok: !/import android\.accounts|newChooseAccountIntent\(|KEY_ACCOUNT_NAME/.test(ma),
    dogrulama: /GoogleKimlik\.dogrula\(idToken, istemci, nonce, googleAnahtarlar\(\)/.test(ma) && /o\.optBoolean\("dogrula", false\)/.test(ma) && /setNonce\(nonce\)/.test(ma),
    belgeSayfayaGitmez: /if \(dogrula\) googleDogrula/.test(ma) && !/o\.put\("idToken"[^\n]*\n[^\n]*dogrulandi/.test(ma),
    yedekSil: /"yedek-sil"/.test(ma) && /yedekSil\(\)/.test(ma),
    kontroller: ['"RS256"', 'SHA256withRSA', 'accounts.google.com', 'audIcerir', '"nonce"', 'email_verified', 'simdiSn - 60'].every((x) => gk.includes(x)),
    izinler: (man.match(/<uses-permission /g) || []).length === 3 && !/GET_ACCOUNTS|READ_CONTACTS|ACCESS_FINE|ACCESS_COARSE|AD_ID|CAMERA|RECORD_AUDIO/.test(man)
  };
  ok('A3 Android kaynağı: AccountManager hesap seçici yok; Google belgesi uygulamada doğrulanıyor (nonce ile istek, imza/iss/aud/exp/nonce/email_verified), belge sayfaya verilmiyor; veri silmede yedek dosyası siliniyor; yalnız 3 izin (INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED)',
    Object.values(AK).every(Boolean), AK);
  const gz = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), gzs = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  const sl = fs.readFileSync(path.join(ROOT, 'hesap-silme.html'), 'utf8'), sls = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/hesap-silme.html'), 'utf8');
  ok('A4 gizlilik sayfaları: kök gizlilik.html = bağımsız site index.html (aynı metin), V62.5 tarihli; kullanıcı adı/GitHub/kişisel e-posta yok; Google girişi, yerel bildirim, Android yedeği, YouTube, saat doğrulaması, çocuklar, silme, iletişim bölümleri var; hesap-silme sayfası iki yerde',
    gz === gzs && /Yürürlük: 7 Aralık 2026 · Uygulama sürümü 62\.5/.test(gz) && !/thrclvr|github|@gmail/i.test(gz + sl) && ['Google ile giriş', 'yerel hatırlatma', 'Android yedeği', 'youtube-nocookie', 'generate_204', 'Çocuklar', 'Verilerinizi silme', 'İletişim', 'reklam'].every((x) => gz.includes(x))
      && sl.replace('href="gizlilik.html"', '') === sls.replace('href="./"', ''));

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const HTML = {};
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', ls: {}, dosya: F, apk: true, yerli: {}, giris: true, koyu: true}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: o.koyu ? 'dark' : 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    await ctx.route((u) => !String(u).startsWith(KOK) && !String(u).startsWith(APK + '/assets/index.html'), (r) => { DIS.push(r.request().url().slice(0, 90)); r.abort(); });
    if (o.apk) { HTML[o.dosya] = HTML[o.dosya] || fs.readFileSync(path.join(ROOT, o.dosya)); await ctx.route(APK + '/assets/index.html', (r) => r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: HTML[o.dosya]})); }
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) {
        localStorage.setItem('__s', '1');
        const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-ptema43': 'gece'}, o.giris ? {'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})} : {}, o.ls);
        for (const k in L) localStorage.setItem(k, L[k]);
      }
      const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
      // tek yönetici özeti testte deneme hesabının özetine çevrilir (gerçek yönetici adresi testte de yok)
      const iv2 = setInterval(() => { if (window.V52 && V52.Tek) { V52.Tek.YONETICI = [o.yonetici || 'yok']; clearInterval(iv2); } }, 2);
      if (!o.apk) return;
      // SAHTE köprü: MainActivity'nin yanıt biçimini taklit eder (gerçek Android / gerçek Google değil)
      const Y = window.__yerli = Object.assign({google: 'ok', eposta: 'ogrenci@example.com', ad: 'Deneme Öğrenci', sub: '110169484474386276334'}, o.yerli || {});
      const dl = []; window.__giden = [];
      const yan = (y, ms) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), ms || 40);
      window.DKAndroid = {postMessage(m) {
        const x = JSON.parse(m); window.__giden.push(x);
        if (x.tur === 'yedek-oku') yan({tur: 'yedek-oku', ok: false});
        if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
        if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: false, acik: false, saat: 19, dakika: 0, sdk: 34});
        if (x.tur === 'hesap-sec') yan({tur: 'hesap-sec', ok: true, eposta: 'sahte@example.com'});   // eski yol: kullanılmamalı
        if (x.tur === 'google') {
          if (Y.google === 'ok') yan({tur: 'google', ok: true, dogrulandi: true, sub: Y.sub, eposta: Y.eposta, ad: Y.ad, aud: x.istemci, nonce: x.nonce, exp: 1900000000}, 120);
          else if (Y.google === 'nonce') yan({tur: 'google', ok: true, dogrulandi: true, sub: Y.sub, eposta: Y.eposta, ad: Y.ad, aud: x.istemci, nonce: 'baska-bir-nonce-0000000', exp: 1900000000}, 120);
          else if (Y.google === 'dogrulanmadi') yan({tur: 'google', ok: true, sub: Y.sub, eposta: Y.eposta, aud: x.istemci, nonce: x.nonce}, 120);
          else if (Y.google === 'iptal') yan({tur: 'google', ok: false, hata: 'iptal'}, 120);
          else yan({tur: 'google', ok: false, kod: 'imza', hata: 'Kimlik belgesinin imzası doğrulanamadı.'}, 120);
        }
      }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(o.apk ? APK + '/assets/index.html' : KOK + '/' + o.dosya); await p.waitForTimeout(2400);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const hesap = (p) => p.evaluate(() => { const o = V46.Hesap.oku(); return {mod: o.mod, dogrulandi: !!(o.dogrulandi && o.dogrulandi.v === 1), u: o.kullanici, ekran: !!document.getElementById('gir523'), mesaj: (document.getElementById('gir523-d') || {}).textContent || '', view, google: window.__giden.filter((x) => x.tur === 'google'), hs: window.__giden.filter((x) => x.tur === 'hesap-sec').length, ls: JSON.stringify(Object.assign({}, localStorage))}; });
  const KAYIT = {'dk-google52': JSON.stringify({v: 1, istemci: IST})};   // Web istemci kimliği (gizli değil) — derlemede boş, testte uygulama içi ayarla

  /* ================= G. Google girişi (APK, yapılandırılmış) ================= */
  {
    const {p, ctx} = await cihaz({giris: false, ls: KAYIT});
    const e0 = await p.evaluate(() => ({ekran: !!document.getElementById('gir523'), g: (document.querySelector('#gir523 .g523-g') || {}).innerText || '', n: (document.querySelector('#gir523 .g625-n') || {}).innerText || '', misafir: !!document.querySelector('#gir523 .g523-m')}));
    await shot(p, 'g1-giris-ekrani');
    ok('G1 APK açılış: giriş ekranı (Google + Misafir); Google düğmesi “Google hesabınla güvenli giriş”; “verilerin yalnız bu cihazda, bulut eşitleme kapalı” notu',
      e0.ekran && e0.misafir && /güvenli giriş/.test(e0.g) && /yalnız bu cihazda/.test(e0.n) && /bulut eşitleme kapalı/.test(e0.n), e0);
    await p.click('#gir523 .g523-g'); await bek(p, 900);
    const h1 = await hesap(p);
    const g = h1.google[0] || {};
    ok('G2 Google düğmesi → köprüye {tur:google, istemci, nonce (≥24 karakter, rastgele), dogrula:true}; eski hesap-sec mesajı gönderilmez',
      g.istemci === IST && g.dogrula === true && /^[A-Za-z0-9_-]{24,}$/.test(g.nonce || '') && h1.hs === 0, g);
    ok('G3 doğrulanmış yanıt → giriş: mod google, dogrulandi, kullanici.o = SHA-256(dkab521|e-posta) (V52.1 ile aynı özet), kullanici.s = SHA-256(dkab625|sub); kimlik belgesi/nonce hiçbir yerde saklanmıyor; giriş ekranı kapandı',
      h1.mod === 'google' && h1.dogrulandi && h1.u.o === sha('dkab521|ogrenci@example.com') && h1.u.s === sha('dkab625|110169484474386276334') && h1.u.eposta === 'ogrenci@example.com' && h1.u.ad === 'Deneme Öğrenci' && !h1.ekran && !h1.ls.includes(g.nonce) && !/idToken|eyJ/.test(h1.ls),
      {mod: h1.mod, d: h1.dogrulandi, u: h1.u, ekran: h1.ekran});
    // ikinci açılışta giriş kalıcı mı + Profilim kartı
    await p.reload(); await bek(p, 2200);
    const h2 = await hesap(p);
    await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900);
    const kart = await p.evaluate(() => { const k = document.querySelector('#app .g625-k'); return k ? k.innerText.replace(/\s+/g, ' ') : ''; });
    await p.evaluate(() => { const k = document.querySelector('#app .g625-k'); if (k) k.scrollIntoView({block: 'center'}); }); await bek(p, 300);
    await shot(p, 'g4-profil-dogrulandi');
    ok('G4 yeniden açılışta giriş sürüyor (giriş ekranı yok); Profilim hesap kartı: ad + e-posta, “Google tarafından doğrulandı”, “yalnız bu cihazda… bulut eşitleme kapalı”, Çıkış yap; “İstemci kimliğini gir” yok',
      h2.mod === 'google' && !h2.ekran && /Deneme Öğrenci/.test(kart) && /ogrenci@example\.com/.test(kart) && /Google tarafından doğrulandı/.test(kart) && /yalnız bu cihazda/.test(kart) && /Çıkış yap/.test(kart) && !(await p.evaluate(() => /İstemci kimliğini gir/.test(document.getElementById('app').innerText))), kart);
    // çıkış → giriş ekranı geri gelir
    await p.evaluate(() => V46.Hesap.cikis(false)); await bek(p, 900);
    const h3 = await hesap(p);
    ok('G5 Çıkış yap → misafir, giriş ekranı geri geldi', h3.mod !== 'google' && h3.ekran, {mod: h3.mod, ekran: h3.ekran});
    await ctx.close();
  }
  for (const [kip, ad, beklenen] of [['nonce', 'nonce uyuşmuyor', /doğrulanamadı/], ['dogrulanmadi', 'yanıtta dogrulandi yok', /doğrulanamadı/], ['hata', 'imza hatası', /imzası doğrulanamadı/], ['iptal', 'kullanıcı iptal etti', /^$/]]) {
    const {p, ctx} = await cihaz({giris: false, ls: KAYIT, yerli: {google: kip}});
    await p.click('#gir523 .g523-g'); await bek(p, 900);
    const h = await hesap(p);
    if (kip === 'hata') await shot(p, 'g6-hata');
    await p.click('#gir523 .g523-m'); await bek(p, 700);
    const m = await hesap(p);
    ok(`G6 ${ad} → giriş YAPILMAZ (hesap misafir, ekran açık, mesaj ${kip === 'iptal' ? 'yok' : 'açık'}); ardından Misafir ile devam çalışıyor`,
      h.mod !== 'google' && !h.dogrulandi && h.ekran && beklenen.test(h.mesaj.trim()) && !m.ekran && m.mod !== 'google', {mesaj: h.mesaj, sonra: {ekran: m.ekran, view: m.view}});
    await ctx.close();
  }

  /* ================= Y. Google yapılandırılmamış (derlemedeki hâli) ================= */
  {
    const {p, ctx} = await cihaz({giris: false});
    const e0 = await p.evaluate(() => ({g: (document.querySelector('#gir523 .g523-g') || {}).innerText || '', kapali: !!document.querySelector('#gir523 .g523-g.g625-kapali')}));
    await p.click('#gir523 .g523-g'); await bek(p, 500);
    const h = await hesap(p);
    await shot(p, 'y1-google-etkin-degil');
    await p.click('#gir523 .g523-m'); await bek(p, 700);
    const m = await hesap(p);
    await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 800);
    const kart = await p.evaluate(() => (document.querySelector('#app .g625-k') || {innerText: ''}).innerText.replace(/\s+/g, ' '));
    const yon = await p.evaluate(() => ({gecis: V51.Yonetici.gecisIzinli(), attr: document.documentElement.hasAttribute('data-yon625'), cmi: V52.Cihaz.mi()}));
    await p.evaluate(() => go('editor')); await bek(p, 900);
    const ed = await p.evaluate(() => ({pin: !!document.querySelector('#app .ed38-pin'), google: /Google doğrulaması|Google hesabını seç|Adım 1 \/ 2|istemci kimliğini/i.test(document.getElementById('app').innerText), metin: document.getElementById('app').innerText.replace(/\s+/g, ' ').slice(0, 200)}));
    await shot(p, 'y2-yonetici-yalniz-sifre');
    ok('Y1 Web istemci kimliği yokken: Google düğmesi “Bu sürümde henüz etkin değil”; dokununca açık mesaj, köprüye Google isteği GİTMEZ, sahte giriş yok; Misafir ile devam çalışıyor; Profilim kartı aynı açıklamayı veriyor',
      /henüz etkin değil/.test(e0.g) && e0.kapali && /henüz etkin değil/.test(h.mesaj) && h.google.length === 0 && h.hs === 0 && h.mod !== 'google' && !m.ekran && /Misafir olarak kullanıyorsun/.test(kart) && /henüz etkin değil/.test(kart), {e0, mesaj: h.mesaj, kart});
    ok('Y2 Yönetici (Google yokken): sahte Google adımı yok; yönetici ekranı doğrudan yönetici şifresi (PIN); seçim ekranındaki yönetici bağlantısı gizli (data-yon625)',
      yon.gecis && yon.attr && !yon.cmi && ed.pin && !ed.google, {yon, ed});
    await ctx.close();
  }

  /* ================= M. V62.4'ten kalan doğrulanmamış giriş ================= */
  {
    const eskiO = sha('dkab521|ogrenci@example.com');
    const ls = Object.assign({}, KAYIT, {
      'dk-hesap46': JSON.stringify({mod: 'google', yerel: 1, cihaz: 1, oturum: '', kullanici: {ad: 'ogrenci@example.com', eposta: 'ogrenci@example.com', roller: ['ogrenci'], o: eskiO}}),
      'dk-giris523': JSON.stringify({v: 1, tur: 'google', t: '2026-12-01T10:00:00Z'}),
      'dk-kasa53': JSON.stringify({v: 1, aktif: 'g:' + eskiO, h: {}}),
      'dk-ilerleme39': JSON.stringify({z: {}, t: {}, prog: {}, fav: {s: [9], k: ['TPC-9-1-01']}})
    });
    const {p, ctx} = await cihaz({giris: false, ls});
    const h = await hesap(p);
    const kasa = await p.evaluate((o) => { const k = V53.Hesap.kasa(); return {aktif: k.aktif, var: !!k.h['g:' + o], fav: ((k.h['g:' + o] || {})['dk-ilerleme39'] || {}).fav}; }, eskiO);
    const favSimdi = await p.evaluate(() => (JSON.parse(localStorage.getItem('dk-ilerleme39') || '{}').fav || {}).s || []);
    await shot(p, 'm1-eski-giris-guvenlik');
    ok('M1 V62.4’ten kalan doğrulanmamış (hesap seçiciyle yapılmış) giriş: oturum kapatıldı, giriş ekranında “Güvenlik güncellemesi… ilerlemen bu cihazda saklı” notu; ilerleme silinmedi, hesap kasasında (dk-kasa53) duruyor, misafir görünümüne geçmedi',
      h.mod !== 'google' && h.ekran && /Güvenlik güncellemesi/.test(h.mesaj) && /saklı/.test(h.mesaj) && kasa.aktif === 'misafir' && kasa.var && JSON.stringify(kasa.fav && kasa.fav.s) === '[9]' && !favSimdi.includes(9), {mesaj: h.mesaj, kasa, favSimdi});
    await p.click('#gir523 .g523-g'); await bek(p, 1000);
    const h2 = await hesap(p);
    const fav2 = await p.evaluate(() => (JSON.parse(localStorage.getItem('dk-ilerleme39') || '{}').fav || {}).s || []);
    ok('M2 aynı Google hesabıyla doğrulanmış giriş → aynı hesap özeti, eski ilerleme geri geldi (favori sınıf 9), not kalktı',
      h2.mod === 'google' && h2.dogrulandi && h2.u.o === eskiO && fav2.includes(9) && !(await p.evaluate(() => localStorage.getItem('dk-giris625'))), {fav2, o: h2.u && h2.u.o === eskiO});
    await ctx.close();
  }

  /* ================= T. tek yönetici (Google yapılandırılmış) ================= */
  {
    const yon = sha('dkab521|yonetici@example.com');
    const {p, ctx} = await cihaz({giris: false, ls: KAYIT, yonetici: yon, yerli: {eposta: 'yonetici@example.com', ad: 'Yönetici Deneme'}});
    await p.click('#gir523 .g523-g'); await bek(p, 1400);
    const r = await p.evaluate(() => ({view, yonetici: V52.Tek.yoneticiHesap(), gizli: document.documentElement.hasAttribute('data-yon522'), metin: document.getElementById('app').innerText.replace(/\s+/g, ' ').slice(0, 160)}));
    await shot(p, 't1-yonetici-adim2');
    ok('T1 doğrulanmış yönetici hesabı → yönetici şifresi ekranı (Adım 2 / 2), yönetici düğmeleri görünür', r.view === 'editor' && r.yonetici && !r.gizli && /Adım 2 \/ 2|şifre/i.test(r.metin), r);
    await ctx.close();
    const c2 = await cihaz({giris: false, ls: KAYIT, yonetici: yon});
    await c2.p.click('#gir523 .g523-g'); await bek(c2.p, 1200);
    const r2 = await c2.p.evaluate(() => ({view, yonetici: V52.Tek.yoneticiHesap(), gizli: document.documentElement.hasAttribute('data-yon522')}));
    ok('T2 başka (öğrenci) Google hesabı → öğrenme alanı, yönetici değil, yönetici düğmeleri gizli', r2.view !== 'editor' && !r2.yonetici && r2.gizli, r2);
    await c2.ctx.close();
  }

  /* ================= P. gizlilik politikası (uygulama içi) + veri silme ================= */
  {
    const {p, ctx} = await cihaz({});
    await kapat(p); await p.evaluate(() => go('ayar47', {at: 'veri'})); await bek(p, 800);
    const v0 = await p.evaluate(() => view);
    await p.click('#app a[href*="gizlilik"]'); await bek(p, 700);
    const s = await p.evaluate(() => { const k = document.querySelector('.v-ov .g625-pol'); return k ? {var: true, h2: [...k.querySelectorAll('h2')].map((x) => x.textContent), dis: (k.querySelector('a.g625-dis') || {}).href || '', tablo: getComputedStyle(k.querySelector('tr')).display, tasma: document.documentElement.scrollWidth <= innerWidth + 1, view} : {var: false, view}; });
    await shot(p, 'p1-gizlilik-uygulama-ici');
    ok('P1 Ayarlar › Verilerim › “Gizlilik politikası” → uygulama içinde açılır (dış tarayıcıya gitmez, internetsiz okunur): Kısaca, Google ile giriş, Bildirimler ve izinler, Üçüncü taraf, Çocuklar, Verilerinizi silme bölümleri; tablo telefonda alt alta; “Çevrimiçi sürümü aç” bağlantısı derlemedeki adres',
      s.var && s.view === v0 && ['Kısaca', 'Google ile giriş', 'Bildirimler ve izinler (Android)', 'Üçüncü taraf hizmetler ve kitaplıklar', 'Çocuklar', 'Verilerinizi silme'].every((x) => s.h2.includes(x)) && s.tablo === 'block' && s.tasma && /^https:\/\/.+gizlilik\.html$/.test(s.dis), s);
    await p.click('.v-ov .g625-pol a[href="#veri625"]'); await bek(p, 900);
    const v2 = await p.evaluate(() => ({view, at: G.at, pencere: !!document.querySelector('.v-ov .g625-pol')}));
    ok('P2 politikadaki “Ayarlar › Verilerim” bağlantısı pencereyi kapatıp Verilerim sekmesini açar', v2.view === 'ayar47' && v2.at === 'veri' && !v2.pencere, v2);
    // silme: SİL yazılmazsa yedek-sil gitmez; yazılırsa gider
    await p.click('#a47b [onclick*="cihazSil"]'); await bek(p, 500);
    await p.fill('#hz62-c', 'sil değil'); await p.click('.v-ov button.p'); await bek(p, 400);
    const y0 = await p.evaluate(() => window.__giden.filter((x) => x.tur === 'yedek-sil').length);
    await p.fill('#hz62-c', 'SİL');
    const once = await p.evaluate(() => window.__giden.length);
    await p.click('.v-ov button.p'); await bek(p, 250);
    const y1 = await p.evaluate((n) => window.__giden.slice(n).map((x) => x.tur), once);
    ok('P3 “Bütün verilerimi sil”: SİL yazılmadan yedek dosyasına dokunulmaz; SİL yazılınca köprüye yedek-sil (telefondaki yedek dosyası) ve bildirim-sil gider', y0 === 0 && y1.includes('yedek-sil') && y1.includes('bildirim-sil'), {y0, y1});
    await ctx.close();
  }

  /* ================= W. web sürümü + yazı tipleri + dış istek ================= */
  {
    DIS.length = 0;
    const {p, ctx} = await cihaz({apk: false, giris: false});
    const w = await p.evaluate(() => ({ekran: !!document.getElementById('gir523'), kart: !!document.querySelector('.g625-k')}));
    await kapat(p);
    const yz = await p.evaluate(async () => { await document.fonts.ready; const t = document.createElement('p'); t.textContent = 'Çğıİöşü Din Kültürü'; t.style.cssText = 'font-family:Literata;font-weight:700'; document.body.appendChild(t); const t2 = document.createElement('p'); t2.textContent = 'ĞİŞ ğış'; t2.style.fontFamily = 'Inter'; document.body.appendChild(t2); await document.fonts.load('700 16px Literata', 'Çğış'); await document.fonts.load('16px Inter', 'ĞİŞ'); return {inter: document.fonts.check('16px Inter', 'ĞİŞ'), literata: document.fonts.check('700 16px Literata', 'Çğış'), yuklu: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + ' ' + f.style + ' ' + f.weight)}; });
    for (const r of ['home', 'classes', 'sd', 'pek', 'dene', 'profil46', 'ayar47', 'atlas57']) { await p.evaluate((r) => go(r), r); await bek(p, 300); }
    ok('W1 web (tarayıcı) sürümünde giriş ekranı ve APK hesap kartı yok (davranış V62.4 ile aynı)', !w.ekran && !w.kart, w);
    ok('W2 gömülü yazı tipleri yükleniyor (Inter ve Literata, Türkçe harfler: latin-ext); açılış + 8 ekran boyunca hiçbir dış adrese istek yok (Google Fonts dahil)',
      yz.inter && yz.literata && yz.yuklu.some((x) => /^Inter/.test(x)) && yz.yuklu.some((x) => /^Literata/.test(x)) && DIS.length === 0, {yz, DIS});
    await ctx.close();
  }
  {
    DIS.length = 0;
    const {p, ctx} = await cihaz({alan: 'premium'});
    await kapat(p);
    const reqs = [];
    p.on('request', (q) => reqs.push(q.url()));
    for (const r of ['pdunya', 'psinif', 'poyun', 'profil46', 'ayar47']) { await p.evaluate((r) => go(r), r); await bek(p, 400); }
    const dok = [];
    for (const [r, sec] of [['test', '.tq-set .v-seg>button'], ['profil46', '.pr53 .pr53-b']]) { await p.evaluate((r) => go(r), r); await bek(p, 500); dok.push(...(await p.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().height)), sec))); }
    await p.evaluate(() => { localStorage.setItem('dk-ogrt-oturum', '1'); try { sessionStorage.setItem('dk-ogrt-oturum', '1'); } catch (e) {} go('ogretmen'); }); await bek(p, 700);
    dok.push(...(await p.evaluate(() => [...document.querySelectorAll('.og54-tm, .rh517-yb')].filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().height)))));
    ok('W3 APK (Altın): açılış ve ekranlar boyunca dış istek yok; var olmayan ses paketi (assets/audio/manifest.json) artık istenmiyor', DIS.length === 0 && !reqs.some((u) => /audio\/manifest/.test(u)), {DIS, ses: reqs.filter((u) => /audio/.test(u))});
    ok('W4 dokunma alanları: Kendini Dene “Konu bazlı/Karışık”, Profilim “Belirle/Değiştir”, öğretmen “Tema/Rehber” düğmeleri ≥ 44 px', dok.length >= 4 && dok.every((x) => x >= 44), dok);
    await ctx.close();
  }

  /* ================= E. ekran görüntüleri (giriş ekranı, gündüz) ve hata ================= */
  {
    const {p, ctx} = await cihaz({giris: false, ls: KAYIT, koyu: false, w: 360, h: 760});
    await shot(p, 'e1-giris-360');
    const t = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok('E1 360 px telefonda giriş ekranı yatay taşmıyor', t);
    await ctx.close();
  }
  ok('E2 bütün senaryolarda sayfa hatası (JS) yok', HATA.length === 0, HATA.slice(0, 8));

  await b.close(); st.close();
  const gecen = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Başsız Chromium + sahte DKAndroid köprüsü (gerçek telefon / gerçek Google girişi değil)', gecen, toplam: S.length, sonuc: S}, null, 1));
  console.log(`\n${gecen}/${S.length} kontrol geçti`);
  process.exit(gecen === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
