// V62.6 testleri (depo kökünden): node tests/v62_6/test_v626.js — ekran görüntüleri ve sonuç docs/V62.6_ekran/.
// Tarayıcı otomasyonu (başsız Chromium, dokunmatik telefon benzetimi) gerçek telefon DEĞİLDİR. APK adresi (appassets kökeni)
// + SAHTE DKAndroid köprüsü kullanılır. Editör hesabı testte DENEME hesabıdır: V52.Tek.YONETICI deneme e-postasının özetine,
// editör şifre kaydı deneme şifresine çevrilir. Gerçek editör e-postası ve şifresi bu dosyada YOKTUR.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.6.html', F0 = 'surumler/din-kulturu-platformu-v62.5.html';
const SH = path.join(ROOT, 'docs', 'V62.6_ekran'); fs.mkdirSync(SH, {recursive: true});
const APK = 'https://appassets.androidplatform.net';
const IST = '123456789012-testistemci0abc.apps.googleusercontent.com';
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 900) : '')); };
const sha = (m) => crypto.createHash('sha256').update(m).digest('hex');

// deneme editör hesabı (gerçek değil)
const ED_EP = 'editor.deneme@example.com', ED_SIFRE = '482916', ED_YENI = '246810', ILK_DENEME = '111111';
const SALT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
const KAYIT_SIFRE = JSON.stringify({v: 2, salt: SALT, h: sha('dkab38-editor|' + SALT + '|' + ED_SIFRE), surum: 3, kaynak: 'yonetici', at: '2026-11-01T09:00:00.000Z'});
const ILK_SALT = '00112233445566778899aabbccddeeff';

(async () => {
  const h6 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h5 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = sha(m[2]); return o; };
  const s6 = seeds(h6), s5 = seeds(h5); const yb = s6['seed-yayin626']; delete s6['seed-yayin626'];
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.6/.test(x));
  const yon = (s) => (s.match(/YONETICI: \[([^\]]*)\]/) || [])[1];
  ok('A1 sürüm V62.6, index.html aynı; ders/müfredat/müzik/görsel blokları V62.5 ile bayt bayt aynı (yalnız boş seed-yayin626 eklendi); editör hesabı özeti (T.YONETICI) ve ilk şifre özeti değişmedi; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.6"/.test(h6) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(s5) === JSON.stringify(s6) && !!yb
      && /<script type="application\/json" id="seed-yayin626">\{"v":1,"kayitlar":\[\]\}<\/script>/.test(h6) && yon(h6) === yon(h5) && !!yon(h5)
      && (h6.match(/P5\.ILK = \{[^}]*\}/) || [])[0] === (h5.match(/P5\.ILK = \{[^}]*\}/) || [])[0] && degisen.length === 0 && !/030792/.test(h6) && !/@gmail\.com/.test(h6),
    {seed: Object.keys(s6).length, degisen});
  const gz = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), gzs = fs.readFileSync(path.join(ROOT, 'yayin/gizlilik-sitesi/index.html'), 'utf8');
  ok('A2 gizlilik sayfaları V62.6: editör girişi öğrenci girişinden ayrı (e-posta + şifre, açık metin yok); “bütün verilerimi sil” editör kayıtlarını silmez; Google satırında “yönetici hesabını tanımak” yok; kullanıcı adı/GitHub/kişisel e-posta yok',
    gz === gzs && /Uygulama sürümü 62\.6/.test(gz) && /Editör girişi öğrenci girişinden/.test(gz) && /bu düğmeyle <b>silinmez<\/b>/.test(gz) && !/yönetici hesabını tanımak/.test(gz) && !/thrclvr|github|@gmail/i.test(gz));

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port;
  const b = await chromium.launch();
  const HTML = {};
  // “cihaz” = ayrı tarayıcı bağlamı (ayrı localStorage + IndexedDB): ikinci telefon benzetimi
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', ls: {}, dosya: F, govde: null, apk: true, yerli: {}, giris: true, sifre: true, ilk: false, koyu: true}, o || {});
    const ctx = o.ctx || await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: o.w < 700, hasTouch: true, colorScheme: o.koyu ? 'dark' : 'light', timezoneId: 'Europe/Istanbul', locale: 'tr-TR'});
    if (!o.ctx) {
      await ctx.route((u) => !String(u).startsWith(KOK) && !String(u).startsWith(APK + '/assets/index.html'), (r) => { DIS.push(r.request().url().slice(0, 90)); r.abort(); });
      if (o.apk) { const body = o.govde || (HTML[o.dosya] = HTML[o.dosya] || fs.readFileSync(path.join(ROOT, o.dosya))); await ctx.route(APK + '/assets/index.html', (r) => r.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body})); }
      await ctx.addInitScript(([o, edOzet, ilk]) => {
        if (!localStorage.getItem('__s')) {
          localStorage.setItem('__s', '1');
          const L = Object.assign({'dk-lite': '0', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-ptema43': 'gece'},
            o.giris ? {'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})} : {}, o.sifre ? {'dk-editor-pin38': o.kayit} : {}, o.ls);
          for (const k in L) localStorage.setItem(k, L[k]);
        }
        const iv = setInterval(() => { if (window.V61 && V61.Odul && V61.Erisim) { V61.Odul.kutla = () => {}; V61.Erisim.durum = () => ({izin: true, neden: 'test'}); clearInterval(iv); } }, 5);
        // editör hesabı ve (istenirse) ilk şifre testte deneme değerlerine çevrilir — gerçek değerler testte yok
        const iv2 = setInterval(() => { if (window.V52 && V52.Tek) { V52.Tek.YONETICI = [edOzet]; clearInterval(iv2); } }, 2);
        if (o.ilk) { const iv3 = setInterval(() => { if (window.V51 && V51.EdPin) { V51.EdPin.ILK = ilk; clearInterval(iv3); } }, 2); }
        if (!o.apk) return;
        const Y = window.__yerli = Object.assign({google: 'ok', eposta: 'ogrenci@example.com', ad: 'Deneme Öğrenci', sub: '110169484474386276334'}, o.yerli || {});
        const dl = []; window.__giden = [];
        const yan = (y, ms) => setTimeout(() => dl.forEach((f) => f({data: JSON.stringify(y)})), ms || 40);
        window.DKAndroid = {postMessage(m) {
          const x = JSON.parse(m); window.__giden.push(x);
          if (x.tur === 'yedek-oku') yan({tur: 'yedek-oku', ok: false});
          if (x.tur === 'zaman') yan({tur: 'zaman', ok: false});
          if (/^bildirim-/.test(x.tur)) yan({tur: 'bildirim-durum', izin: false, acik: false, saat: 19, dakika: 0, sdk: 34});
          if (x.tur === 'google') {
            if (Y.google === 'ok') yan({tur: 'google', ok: true, dogrulandi: true, sub: Y.sub, eposta: Y.eposta, ad: Y.ad, aud: x.istemci, nonce: x.nonce, exp: 1900000000}, 120);
            else yan({tur: 'google', ok: false, hata: 'iptal'}, 120);
          }
        }, addEventListener(t, f) { if (t === 'message') dl.push(f); }};
      }, [Object.assign({kayit: KAYIT_SIFRE}, o), sha('dkab521|' + ED_EP), {v: 2, salt: ILK_SALT, h: sha('dkab38-editor|' + ILK_SALT + '|' + ILK_DENEME), surum: 0, kaynak: 'ilk'}]);
    }
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message.slice(0, 200)));
    await p.goto(o.apk ? APK + '/assets/index.html' : KOK + '/' + o.dosya); await p.waitForTimeout(2400);
    await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady, null, {timeout: 30000});
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); try { V39.secim(false); } catch (e) {} });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const shot = (p, ad, o) => p.screenshot(Object.assign({path: path.join(SH, ad + '.png')}, o || {}));
  const durum = (p) => p.evaluate(() => {
    const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
    const ss = {}; for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); ss[k] = sessionStorage.getItem(k); }
    const n = V38.ED.counts();
    return {view, edOk: V38.edOk(), hesap: ls['dk-hesap46'] || '', giris: ls['dk-giris523'] || '', pin: ls['dk-editor-pin38'] || '', kilit: ls['dk-editor-kilit38'] || '', ls, ss, n,
      form: !!document.querySelector('#app .e626 #e626-ep'), yeni: !!document.querySelector('#app .e626 #e626-y1'), edHome: !!document.querySelector('#app .ed38-cats'), mesaj: (document.getElementById('e626-m') || {}).textContent || '',
      girisEkrani: !!document.getElementById('gir523'), google: (window.__giden || []).filter((x) => x.tur === 'google').length, metin: document.getElementById('app').innerText.replace(/\s+/g, ' ').slice(0, 600)};
  });
  const gir = async (p, ep, s) => { await p.fill('#e626-ep', ep); await p.fill('#e626-s', s); await p.click('.e626 .e626-f button[type=submit]'); await bek(p, 500); };
  const editoreGit = async (p) => { await kapat(p); await p.evaluate(() => go('editor')); await bek(p, 600); };

  /* ================= E. editör girişi: e-posta + şifre (APK, Google yapılandırılmamış = derlemedeki hâl) ================= */
  {
    const {p, ctx} = await cihaz({giris: false});
    const e0 = await p.evaluate(() => ({ed: (document.querySelector('#gir523 .g626-ed') || {}).innerText || '', g: !!document.querySelector('#gir523 .g523-g'), m: !!document.querySelector('#gir523 .g523-m')}));
    await shot(p, 'e1-giris-ekrani');
    await p.click('#gir523 .g626-ed'); await bek(p, 700);
    const d1 = await durum(p);
    await shot(p, 'e1-editor-girisi');
    ok('E1 APK giriş ekranı: Google · Misafir · ayrı “Editör girişi”; dokununca e-posta + şifre formu açılır, giriş ekranı kapanır; Google isteği gitmez; öğrenci hesabı/giriş kaydı oluşmaz',
      /Editör girişi/.test(e0.ed) && e0.g && e0.m && d1.view === 'editor' && d1.form && !d1.girisEkrani && d1.google === 0 && !d1.giris && !/"mod":"google"/.test(d1.hesap) && /e-posta adresi ve şifresiyle/.test(d1.metin), {e0, view: d1.view, metin: d1.metin.slice(0, 200)});
    await gir(p, ED_EP, '000000');
    const d2 = await durum(p);
    await gir(p, 'baska@example.com', ED_SIFRE);
    const d3 = await durum(p);
    await shot(p, 'e2-hatali');
    ok('E2 doğru e-posta + yanlış şifre ve yanlış e-posta + doğru şifre → ikisi de reddedilir, AYNI ileti (hangisinin yanlış olduğu söylenmez); kilit sayacı işler; editör alanı açılmaz',
      !d2.edOk && !d3.edOk && d2.form && d3.form && /E-posta adresi ya da şifre hatalı/.test(d2.mesaj) && d2.mesaj.replace(/\d/g, '') === d3.mesaj.replace(/\d/g, '') && JSON.parse(d3.kilit).n === 2, {m2: d2.mesaj, m3: d3.mesaj, kilit: d3.kilit});
    await gir(p, '  Editor.Deneme@Example.com ', ED_SIFRE);
    const d4 = await durum(p);
    await shot(p, 'e3-editor-alani');
    const izler = JSON.stringify(d4.ls) + JSON.stringify(d4.ss);
    ok('E3 doğru e-posta (büyük/küçük harf, boşluk fark etmez) + doğru şifre → Editör Onay Alanı açılır; şifre kaydı (dk-editor-pin38) BAYT BAYT aynı (değiştirilmedi); kilit sayacı silindi; öğrenci hesabı ve giriş kaydı yok; e-posta ve şifre hiçbir kayıtta yok; oturum yalnız sessionStorage',
      d4.edOk && d4.edHome && d4.pin === KAYIT_SIFRE && !d4.kilit && !d4.giris && !/"mod":"google"/.test(d4.hesap) && !/editor\.deneme|482916/i.test(izler) && !!d4.ss['dk-editor626'] && !d4.ls['dk-editor626'], {view: d4.view, ss: Object.keys(d4.ss)});
    // çıkış → giriş ekranı (öğrenci seçimi yapılmamıştı)
    await p.evaluate(() => V38.edLogout()); await bek(p, 700);
    const d5 = await durum(p);
    ok('E4 editör çıkışı → editör oturumu kapanır (sessionStorage temiz), öğrenci seçimi yapılmadığı için APK giriş ekranı geri gelir; şifre kaydı aynı',
      !d5.edOk && !d5.ss['dk-editor626'] && d5.girisEkrani && d5.pin === KAYIT_SIFRE, {view: d5.view, giris: d5.girisEkrani});
    // kilit: 5 hatalı deneme
    await p.click('#gir523 .g626-ed'); await bek(p, 600);
    for (let i = 0; i < 5; i++) { if (await p.$('#e626-ep:not([disabled])')) await gir(p, ED_EP, '99999' + i); }
    const d6 = await durum(p);
    const kilitli = await p.evaluate(() => ({dis: !!document.querySelector('#e626-ep[disabled]'), l: V38.edLock()}));
    await p.evaluate(([ep, s]) => { V62.Editor.gir.call(null); }, [ED_EP, ED_SIFRE]);
    await shot(p, 'e5-kilit');
    ok('E5 5 hatalı denemede giriş kilitlenir (form devre dışı, kalan süre yazılı; V51.5 kademeli kilit); kilitliyken giriş denemesi işlenmez',
      kilitli.dis && kilitli.l > 0 && /kilitli/.test(d6.mesaj) && !(await p.evaluate(() => V38.edOk())), {kilitli, mesaj: d6.mesaj});
    await ctx.close();
  }

  /* ================= E6. telefonda kendi şifresi yoksa: e-posta + ilk şifre → yeni şifre zorunlu ================= */
  {
    const {p, ctx} = await cihaz({sifre: false, ilk: true});
    await editoreGit(p);
    await gir(p, ED_EP, ILK_DENEME);
    const d1 = await durum(p);
    await shot(p, 'e6-yeni-sifre');
    await p.fill('#e626-y1', ED_YENI); await p.fill('#e626-y2', ED_YENI); await p.click('.e626 .e626-f button[type=submit]'); await bek(p, 600);
    const d2 = await durum(p);
    const R = JSON.parse(d2.pin || '{}');
    await p.evaluate(() => V38.edLogout()); await bek(p, 500); await editoreGit(p);
    await gir(p, ED_EP, ILK_DENEME);
    const d3 = await durum(p);
    await gir(p, ED_EP, ED_YENI);
    const d4 = await durum(p);
    ok('E6 kendi şifresi olmayan telefonda e-posta + ilk (geçiş) şifresi editör alanını AÇMAZ, yeni şifre ister; yeni şifre kaydı {v:2, tuzlu özet, kaynak:yonetici, sürüm 1}; sonra ilk şifre geçersiz, yeni şifre geçerli',
      !d1.edOk && d1.yeni && d2.edOk && R.v === 2 && R.kaynak === 'yonetici' && R.surum === 1 && R.h === sha('dkab38-editor|' + R.salt + '|' + ED_YENI) && !d3.edOk && d4.edOk, {R: {v: R.v, kaynak: R.kaynak, surum: R.surum}});
    await ctx.close();
  }

  /* ================= B. bağımsızlık: öğrenci Google girişi ↔ editör girişi ↔ misafir ================= */
  {
    const KY = {'dk-google52': JSON.stringify({v: 1, istemci: IST})};
    // öğrencinin Google hesabı editör e-postasıyla AYNI olsa bile editör yetkisi vermez
    const {p, ctx} = await cihaz({giris: false, ls: KY, yerli: {eposta: ED_EP, ad: 'Editör Kişisi'}});
    await p.click('#gir523 .g523-g'); await bek(p, 1000);
    const g1 = await durum(p);
    await editoreGit(p);
    const g2 = await durum(p);
    ok('B1 Google ile giriş (hesap editör e-postasıyla aynı olsa bile) editör yetkisi VERMEZ: editöre yönlendirilmez, V38.edOk false; Editör alanı e-posta + şifre formunu ister',
      /"mod":"google"/.test(g1.hesap) && g1.view !== 'editor' && !g1.edOk && g2.form && !g2.edOk, {view1: g1.view, form: g2.form});
    const hesap0 = g2.hesap, kasa0 = g2.ls['dk-kasa53'];
    await gir(p, ED_EP, ED_SIFRE);
    const g3 = await durum(p);
    ok('B2 Google oturumu açıkken editör girişi: öğrenci hesabı (dk-hesap46), hesap kasası (dk-kasa53) ve giriş kaydı DEĞİŞMEZ', g3.edOk && g3.hesap === hesap0 && g3.ls['dk-kasa53'] === kasa0 && g3.giris === g2.giris, {edOk: g3.edOk});
    await p.evaluate(() => V46.Hesap.cikis(false)); await bek(p, 800);
    const g4 = await durum(p);
    ok('B3 öğrencinin Google çıkışı editör oturumunu KAPATMAZ (V38.edOk hâlâ true); editör çıkışı öğrenci hesabına dokunmaz',
      g4.edOk && !/"mod":"google"/.test(g4.hesap), {edOk: g4.edOk});
    await p.evaluate(() => V38.edLogout()); await bek(p, 500);
    await ctx.close();
    // misafir
    const c2 = await cihaz({giris: true});
    const m0 = await durum(c2.p);
    await editoreGit(c2.p); await gir(c2.p, ED_EP, ED_SIFRE);
    const m1 = await durum(c2.p);
    await c2.p.evaluate(() => V38.edLogout()); await bek(c2.p, 600);
    const m2 = await durum(c2.p);
    ok('B4 misafir kullanıcı: editör girişi ve çıkışı misafir giriş kaydını ve hesabı değiştirmez; çıkıştan sonra öğrenme alanı misafir olarak sürer',
      m1.edOk && m1.giris === m0.giris && m1.hesap === m0.hesap && !m2.edOk && m2.giris === m0.giris && m2.hesap === m0.hesap && !m2.girisEkrani, {giris: m2.giris});
    // giriş noktaları
    await kapat(c2.p); await c2.p.evaluate(() => V50.Mod.ac()); await bek(c2.p, 500);
    const gn = await c2.p.evaluate(() => ({mod: (document.querySelector('.ed51-giris') || {}).innerText || '', gizli: document.documentElement.hasAttribute('data-yon522') || document.documentElement.hasAttribute('data-yon625')}));
    await kapat(c2.p); await c2.p.evaluate(() => V39.secim(true)); await bek(c2.p, 900);
    const sec = await c2.p.evaluate(() => (document.querySelector('#uye39 .yn519-l') || {}).innerText || '');
    await shot(c2.p, 'b5-secim-editor-baglantisi');
    ok('B5 giriş noktaları: Mod paneli “Yönetici / Editör girişi (e-posta + şifre)”, seçim ekranı “Editör girişi (e-posta + şifre)”; “Google + PIN” yazısı yok; düğmeler gizlenmiyor',
      /e-posta \+ şifre/.test(gn.mod) && /Editör girişi/.test(sec) && /e-posta \+ şifre/.test(sec) && !/Google \+ PIN/.test(gn.mod + sec) && !gn.gizli, {gn, sec});
    await c2.ctx.close();
  }

  /* ================= U. şifremi unuttum ================= */
  {
    const c1 = await cihaz({});
    await editoreGit(c1.p); await c1.p.click('.e626 .pin37-ft .pin37-x'); await bek(c1.p, 400);
    const u1 = await durum(c1.p);
    await shot(c1.p, 'u1-unuttum-google-yok');
    ok('U1 Google yapılandırılmamışken “Şifremi unuttum”: uygulama içinden sıfırlama YOK, nedeni ve seçenekler açıkça yazılı; köprüye istek gitmez; şifre kaydı aynı',
      /sıfırlanamaz/.test(u1.metin) && u1.google === 0 && u1.pin === KAYIT_SIFRE, u1.metin.slice(0, 260));
    await c1.ctx.close();
    const KY = {'dk-google52': JSON.stringify({v: 1, istemci: IST})};
    for (const [ep, bekle] of [['ogrenci@example.com', false], [ED_EP, true]]) {
      const c = await cihaz({ls: KY, yerli: {eposta: ep}});
      await editoreGit(c.p); await c.p.click('.e626 .pin37-ft .pin37-x'); await bek(c.p, 400);
      const h0 = (await durum(c.p)).hesap;
      await c.p.click('.e626 .pin37-acts .pin37-b'); await bek(c.p, 700);
      const u = await durum(c.p);
      let son = u;
      if (bekle) { await c.p.fill('#e626-y1', ED_YENI); await c.p.fill('#e626-y2', ED_YENI); await c.p.click('.e626 .e626-f button[type=submit]'); await bek(c.p, 600); son = await durum(c.p); }
      ok(bekle ? 'U3 Google yapılandırılmışken: editör hesabı Google ile DOĞRULANINCA yeni şifre belirlenir, editör alanı açılır; öğrenci hesabı değişmez'
        : 'U2 Google yapılandırılmışken: editör olmayan Google hesabıyla doğrulama → şifre yenilenemez (“editör hesabı değil”); öğrenci hesabı değişmez',
      bekle ? (u.yeni && son.edOk && JSON.parse(son.pin).surum === 4 && son.hesap === h0) : (!u.yeni && /editör hesabı değil/.test(u.mesaj) && u.pin === KAYIT_SIFRE && u.hesap === h0), {mesaj: u.mesaj});
      await c.ctx.close();
    }
  }

  /* ================= O. onay sistemi: sayılar, kalıcılık, yayın, silme, cihazlar arası ================= */
  const CUR = JSON.parse(h6.match(/<script type="application\/json" id="seed-curriculum">([\s\S]*?)<\/script>/)[1]);
  const havuz = {}; for (const [k, v] of Object.entries(CUR)) if (Array.isArray(v)) havuz[k] = v.length;
  let paket = null, hedef = null, sayi0 = null;
  {
    const {p, ctx} = await cihaz({});
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    const o1 = await p.evaluate(() => {
      const ED = V38.ED, n = ED.counts(), A = ED.all(), cid = new Set(A.map((x) => x.c + ':' + x.r.id));
      const kat = V62.EdVeri.katman();
      const seed = {}; for (const c of ['topics', 'questions', 'flashcards', 'outcomeLinks']) seed[c] = (SEED['data/' + c + '.json'] || []).length;
      return {n, seed, toplam: A.length, tekil: cid.size, kat, kart: (document.querySelector('#app .ek626') || {}).innerText || ''};
    });
    sayi0 = o1.n;
    await p.evaluate(() => document.querySelector('#app .ek626').scrollIntoView({block: 'start'})); await bek(p, 200);
    await shot(p, 'o1-uc-katman');
    ok('O1 boş cihazda kuyruklar 215 onay · 254 kaynak · 223 eşleşme · 0 düzenleme · 0 ret (ekrandaki sayılarla aynı); sayılar gömülü havuzdan hesaplanıyor: her kayıt bir kez (tekrar yok); havuz sayıları seed-curriculum ile aynı; üç katman kartı “Onay, herkese yayın değildir”',
      o1.n.bekleyen === 215 && o1.n.kaynak === 254 && o1.n.eslesme === 223 && o1.n.duzeltme === 0 && o1.n.red === 0 && o1.toplam === o1.tekil && o1.toplam === 215 + 254 + 223
        && ['topics', 'questions', 'flashcards', 'outcomeLinks'].every((c) => o1.kat.havuz[c] === o1.seed[c]) && o1.seed.topics === havuz.topicsV2 && o1.seed.outcomeLinks === havuz.outcomeLinks && /Onay, herkese yayın değildir/.test(o1.kart),
      {n: o1.n, toplam: o1.toplam, havuz: o1.kat.havuz, seed: o1.seed});
    // bir konu onayla + yayımla; bir soruyu onayla (yayımlama); birini reddet
    hedef = await p.evaluate(() => {
      const ED = V38.ED;
      const t = ED.all().find((x) => x.k === 'bekleyen' && x.c === 'topics' && !ED.canApprove(x.c, x.r));
      const q = ED.all().find((x) => x.k === 'bekleyen' && x.c === 'questions' && !ED.canApprove(x.c, x.r));
      const r = ED.all().find((x) => x.k === 'bekleyen' && x.c === 'flashcards');
      const once = JSON.stringify(Store.get('topics', t.r.id).sections);
      ED.approve('topics', t.r.id, 'test onayı');
      ED.addVersion('topics', t.r.id, Object.assign({}, ED.curF('topics', Store.get('topics', t.r.id)), {subtitle: 'V62.6 deneme alt başlığı'}), 'duzenleme', 'deneme');
      ED.approve('topics', t.r.id, 'test onayı 2');
      const yay = ED.canPublish('topics', t.r.id) || ED.publish('topics', t.r.id, 'test yayını');
      ED.approve('questions', q.r.id, 'test');
      ED.mark('flashcards', r.r.id, 'red', 'test reddi');
      return {t: t.r.id, q: q.r.id, r: r.r.id, once, yay, n: ED.counts(), st: Store.get('topics', t.r.id).status, alt: Store.get('topics', t.r.id).subtitle};
    });
    await bek(p, 600);
    ok('O2 onay/ret kuyrukları gerçek kayıtla değişir: 1 konu + 1 soru onaylı 1 kart reddedildi (bekleyen 215→212); onaylı konu “Yayımla” ile öğrenci içeriğine (dk2 yaması) yazıldı',
      hedef.yay === true && hedef.n.bekleyen === 212 && hedef.n.onay === 2 && hedef.n.red === 1 && hedef.n.yayinda === 1 && hedef.st === 'published' && hedef.alt === 'V62.6 deneme alt başlığı', {n: hedef.n, yay: hedef.yay});
    // uygulama kapatılıp açılır (aynı cihaz)
    await p.reload(); await bek(p, 2400); await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady);
    const o3 = await p.evaluate((h) => { const ED = V38.ED; return {n: ED.counts(), st: Store.get('topics', h.t).status, alt: Store.get('topics', h.t).subtitle, kuyrukta: ED.all().some((x) => x.k === 'bekleyen' && (x.r.id === h.t || x.r.id === h.q)), yer: V38.store}; }, hedef);
    ok('O3 uygulama yeniden açılınca kararlar KALICI (IndexedDB): sayılar aynı (212/2 onay/1 ret/1 yayında), onaylananlar bekleyen kuyruğuna geri DÖNMEZ, yayımlanan içerik öğrenci tarafında duruyor',
      o3.n.bekleyen === 212 && o3.n.onay === 2 && o3.n.red === 1 && o3.n.yayinda === 1 && !o3.kuyrukta && o3.st === 'published' && o3.alt === 'V62.6 deneme alt başlığı' && o3.yer === 'IndexedDB', o3);
    // öğrenci görünümü (editör oturumu yok) bu cihazda yayımlananı görür
    await p.evaluate(() => V38.edLogout()); await bek(p, 300);
    const o4 = await p.evaluate((h) => { const t = Store.get('topics', h.t), r = Store.get('flashcards', h.r); return {edOk: V38.edOk(), alt: t.subtitle, vis: vis(t), redVis: vis(r)}; }, hedef);
    ok('O4 aynı telefondaki öğrenci ekranı: yayımlanan sürüm görünür; reddedilen kart öğrenciye gösterilmez (V51 yayın kuralı)', !o4.edOk && o4.alt === 'V62.6 deneme alt başlığı' && o4.vis && !o4.redVis, o4);
    // yayın paketi
    await editoreGit(p); await gir(p, ED_EP, ED_SIFRE);
    paket = await p.evaluate(() => V62.EdVeri.paket());
    const indir = p.waitForEvent('download', {timeout: 4000}).catch(() => null);
    await p.evaluate(() => V62.EdVeri.paketAktar());
    const dl = await indir;
    ok('O5 “Yayın paketini dışa aktar” yalnız yayımlanmış kaydı (1 konu, onaylı sürümün alanlarıyla) JSON dosyası olarak verir; onaylı ama yayımlanmamış soru pakete girmez',
      paket.adet === 1 && paket.kayitlar[0].id === hedef.t && paket.kayitlar[0].fields.subtitle === 'V62.6 deneme alt başlığı' && !!dl && /dkab-yayin-paketi-/.test(dl.suggestedFilename()), {adet: paket.adet, dosya: dl && dl.suggestedFilename()});
    await p.evaluate(() => V38.edLogout()); await bek(p, 400);

    /* ---- kullanıcı verisi silme ---- */
    const once = await durum(p);
    await kapat(p); await p.evaluate(() => go('ayar47', {at: 'veri'})); await bek(p, 700);
    const veriMetin = await p.evaluate(() => document.getElementById('app').innerText.replace(/\s+/g, ' '));
    await p.click('#app .hz62-tehlike'); await bek(p, 500);
    const pencere = await p.evaluate(() => (document.querySelector('.v-ov:not(#rh517-m)') || {}).innerText || '');
    await shot(p, 'o6-kullanici-silme');
    await p.fill('#hz62-c', 'SİL');
    await Promise.all([p.waitForNavigation({timeout: 8000}).catch(() => null), p.click('.v-ov .hz62-tehlike')]);
    await bek(p, 2600); await p.waitForFunction(() => typeof V38 !== 'undefined' && V38.isReady);
    const sonra = await durum(p);
    const o6 = await p.evaluate((h) => { const ED = V38.ED; return {n: ED.counts(), st: Store.get('topics', h.t).status, alt: Store.get('topics', h.t).subtitle, item: !!ED.it('topics', h.t)}; }, hedef);
    ok('O6 “Bu cihazdaki bütün verilerimi sil” sonrası editör verisi KORUNUR: sayılar 215’e DÖNMEZ (212 / 2 onay / 1 ret / 1 yayında), yayımlanan içerik duruyor, editör şifre kaydı ve kilit kaydı aynı; pencere ve Verilerim metni bunu söylüyor',
      o6.n.bekleyen === 212 && o6.n.onay === 2 && o6.n.red === 1 && o6.n.yayinda === 1 && o6.item && o6.st === 'published' && o6.alt === 'V62.6 deneme alt başlığı' && sonra.pin === once.pin && /editör hesabı, onay kararları/.test(pencere) && /editör hesabı, onay kararları/.test(veriMetin),
      {n: o6.n, st: o6.st});
    const silinen = ['dk-profil53', 'dk-giris523', 'dk-deneyim39', 'dk-rehber517'].filter((k) => once.ls[k] && !sonra.ls[k]);
    ok('O7 aynı silme öğrenci verisini siler (profil/sınıf, giriş kaydı, tercihler, rehber); dk2’de yalnız içerik yamaları kalır (ilerleme alanı yok)',
      silinen.length === 4 && sonra.ls['dk2'] && Object.keys(JSON.parse(sonra.ls['dk2'])).every((k) => ['patch', 'added', 'raw', 'dataVersion', 'migrationLog'].includes(k)), {silinen, dk2: sonra.ls['dk2'] && Object.keys(JSON.parse(sonra.ls['dk2']))});
    const girisVar = !!(await p.$('#gir523 .g626-ed'));
    if (girisVar) { await p.click('#gir523 .g626-ed'); await bek(p, 600); } else await editoreGit(p);
    await gir(p, ED_EP, ED_SIFRE);
    const o8 = await durum(p);
    const rhGizli = await p.evaluate(() => { const m = document.getElementById('rh517-m'); return {var: !!m, gor: !!(m && m.offsetParent !== null || (m && getComputedStyle(m).display !== 'none'))}; });
    ok('O8 silmeden sonra uygulama ilk açılış hâline döner (APK giriş ekranı); oradaki “Editör girişi” ile editör aynı e-posta + aynı şifreyle girer (şifre ilk şifreye DÖNMEDİ); ilk açılış tanıtımı editör formunu örtmüyor (gizli, işaretlenmedi)', girisVar && o8.edOk && !rhGizli.gor, {view: o8.view, rhGizli});

    /* ---- ikinci cihaz: yansıma yok ---- */
    const c2 = await cihaz({});
    const o9 = await c2.p.evaluate((h) => { const ED = V38.ED; return {n: ED.counts(), st: Store.get('topics', h.t).status, alt: Store.get('topics', h.t).subtitle || ''}; }, hedef);
    ok('O9 BAŞKA CİHAZ (ayrı depolama): editörün onayı ve yayını YOK — sayılar 215/254/223, konu taslak durumunda, eski metin. Ortak sunucu olmadığı için onay başka kullanıcılara yansımaz',
      o9.n.bekleyen === 215 && o9.n.onay === 0 && o9.st !== 'published' && o9.alt !== 'V62.6 deneme alt başlığı', o9);
    await c2.ctx.close();

    /* ---- editör verisini sıfırlama ---- */
    const seedT = CUR.topicsV2.find((x) => x.id === hedef.t);
    await p.evaluate(() => V62.EdVeri.sifirlaAc()); await bek(p, 400);
    const sp = await p.evaluate(() => (document.querySelector('.v-ov:not(#rh517-m)') || {}).innerText || '');
    await shot(p, 'o10-editor-sifirla');
    await p.evaluate(() => V62.EdVeri.sifirla()); await bek(p, 400);
    const yok = await p.evaluate(() => V38.ED.counts().onay);
    await p.fill('#ek626-c', 'SİL'); await p.click('.v-ov .hz62-tehlike'); await bek(p, 900);
    const o10 = await p.evaluate((h) => { const ED = V38.ED, t = Store.get('topics', h.t); return {n: ED.counts(), st: t.status, alt: t.subtitle === undefined ? null : t.subtitle, sec: JSON.stringify(t.sections), patch: Object.prototype.hasOwnProperty.call(Store.ov.patch, h.t), pin: localStorage.getItem('dk-editor-pin38'), edOk: V38.edOk()}; }, hedef);
    await p.evaluate(() => V38.edLogout()); await bek(p, 600);
    const misafir = !!(await p.$('#gir523 .g523-m')); if (misafir) { await p.click('#gir523 .g523-m'); await bek(p, 800); }
    await p.evaluate(() => { try { V53.Hesap.sinifSec(5); } catch (e) {} }); await bek(p, 400);
    await kapat(p);
    await p.evaluate((t) => go('topic', {t}), hedef.t); await bek(p, 800);
    const konu = await p.evaluate(() => ({view, h: (document.querySelector('#app h1') || {}).innerText || '', uzun: document.getElementById('app').innerText.length}));
    await shot(p, 'o10-konu-sifirlama-sonrasi');
    ok('O10 “Onay ve yayın kayıtlarını sıfırla” (yalnız editör, SİL onayı olmadan hiçbir şey olmaz): yayın birebir geri alındı → konu gömülü havuzdaki hâline döndü (alt başlık ve bölümler aynı), sayılar ilk hâle (215/254/223/0/0) döndü; editör şifresi ve oturumu duruyor; konu ekranı sorunsuz açılıyor',
      /SİL/.test(sp) && yok === 2 && o10.n.bekleyen === 215 && o10.n.kaynak === 254 && o10.n.eslesme === 223 && o10.n.onay === 0 && o10.n.red === 0 && o10.st === seedT.status && (o10.alt || null) === (seedT.subtitle === undefined ? null : seedT.subtitle) && o10.sec === hedef.once && !o10.patch && o10.pin === KAYIT_SIFRE && o10.edOk && konu.view === 'topic' && konu.uzun > 200,
      {n: o10.n, st: o10.st, seedSt: seedT.status, alt: o10.alt, seedAlt: seedT.subtitle, secAyni: o10.sec === hedef.once, patch: o10.patch, pinAyni: o10.pin === KAYIT_SIFRE, edOk: o10.edOk, yok, sp: /SİL/.test(sp), konu});
    await ctx.close();
  }

  /* ================= M. merkezi yayın: paket derlemeye eklenince her cihazda ================= */
  {
    const p6 = fs.readFileSync(path.join(ROOT, F), 'utf8');
    const blok = '<script type="application/json" id="seed-yayin626">{"v":1,"kayitlar":[]}</script>';
    const govde = p6.replace(blok, '<script type="application/json" id="seed-yayin626">' + JSON.stringify({v: 1, kayitlar: paket.kayitlar}).replace(/<\//g, '<\\/') + '</script>');
    const {p, ctx} = await cihaz({govde, sifre: false});
    const m1 = await p.evaluate((h) => { const ED = V38.ED, t = Store.get('topics', h.t); return {n: ED.counts(), st: t.status, alt: t.subtitle, vis: vis(t), m: V62.EdVeri.merkezSayi, ls: localStorage.getItem('dk2')}; }, hedef);
    ok('M1 yayın paketi yeni sürüme gömülünce (seed-yayin626) BAŞKA bir cihazda, hiçbir editör kaydı olmadan: konu yayımlanmış, onaylı sürümün metniyle; bekleyen kuyruğundan çıktı (214); yerel kayda bir şey yazılmadı',
      govde !== p6 && m1.m === 1 && m1.st === 'published' && m1.alt === 'V62.6 deneme alt başlığı' && m1.vis && m1.n.bekleyen === 214 && m1.n.onay === 0, {n: m1.n, st: m1.st});
    await ctx.close();
  }

  /* ================= W. web (tarayıcı, APK değil) ================= */
  {
    const {p, ctx} = await cihaz({apk: false});
    await editoreGit(p);
    const w0 = await durum(p);
    await gir(p, ED_EP, ED_SIFRE);
    const w1 = await durum(p);
    await shot(p, 'w1-web-editor');
    ok('W1 web sürümünde de editör girişi e-posta + şifre (Google kurulumu/sunucu istemez); doğru bilgilerle açılır', w0.form && w1.edOk && w1.edHome, {view: w1.view});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({w: 360, h: 760, giris: false, koyu: false});
    await p.click('#gir523 .g626-ed'); await bek(p, 600);
    const t = await p.evaluate(() => ({tasma: document.documentElement.scrollWidth <= innerWidth + 1, yuk: [...document.querySelectorAll('.e626 input, .e626 button')].filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().height))}));
    await shot(p, 'w2-editor-girisi-360');
    ok('W2 360 px telefonda editör giriş formu taşmıyor; alanlar ve düğmeler ≥ 44 px', t.tasma && t.yuk.length >= 4 && t.yuk.every((x) => x >= 44), t);
    await ctx.close();
  }
  ok('W3 dış istek yok; bütün senaryolarda sayfa hatası (JS) yok', DIS.length === 0 && HATA.length === 0, {DIS: DIS.slice(0, 5), HATA: HATA.slice(0, 8)});

  await b.close(); st.close();
  const gecen = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Başsız Chromium + sahte DKAndroid köprüsü (gerçek telefon değil); editör hesabı deneme hesabı', gecen, toplam: S.length, sonuc: S}, null, 1));
  console.log(`\n${gecen}/${S.length} kontrol geçti`);
  process.exit(gecen === S.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
