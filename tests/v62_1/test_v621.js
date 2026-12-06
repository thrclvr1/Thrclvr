// V62.1 testleri (depo kökünden): node tests/v62_1/test_v621.js — ekran görüntüleri docs/V62.1_ekran/.
// Gerçek sunucu (sunucu/sunucu.js, Google'sız, EDITOR_KURULUM_ANAHTARI ile) yerelde çalıştırılır; uygulama yerel http'den açılır.
// Editör cihazı ve öğrenci cihazı ayrı tarayıcı bağlamları (ayrı depolama). Gerçek telefon ve yayındaki sunucu DENENEMEZ.
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.1.html', F0 = 'surumler/din-kulturu-platformu-v62.0.html';
const SH = path.join(ROOT, 'docs', 'V62.1_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 600) : '')); };
const ANAHTAR = 'yerel-test-kurulum-anahtari';

(async () => {
  const h1 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h0 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !x.includes('v62.1'));
  ok('A1 sürüm V62.1, index.html aynı; bütün veri/müzik/görsel/tema blokları V62.0 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta ve kurulum anahtarı yok',
    /V31\.VER="V62\.1"/.test(h1) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h0)) === JSON.stringify(seeds(h1)) && degisen.length === 0 && !/@gmail\.com/.test(h1) && !h1.includes('030792') && !/EDITOR_KURULUM_ANAHTARI\s*[:=]\s*['"][^'"]{6}/.test(h1), {degisen});

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port, URL0 = KOK + '/' + F;
  // gerçek DKAB sunucusu (Google'sız)
  const dbd = fs.mkdtempSync(path.join(os.tmpdir(), 'dkab621t-')), port = 19900 + Math.floor(Math.random() * 90);
  const env = Object.assign({}, process.env, {PORT: port, IZINLI_KOKENLER: KOK, VERITABANI: path.join(dbd, 'v.sqlite'), EDITOR_KURULUM_ANAHTARI: ANAHTAR}); delete env.GOOGLE_CLIENT_ID;
  const sv = cp.spawn(process.execPath, [path.join(ROOT, 'sunucu', 'sunucu.js')], {env, stdio: ['ignore', 'pipe', 'pipe']});
  await new Promise((r) => sv.stdout.on('data', (d) => { if (/sunucusu/.test(d)) r(); }));
  const SUN = 'http://127.0.0.1:' + port;
  const b = await chromium.launch();
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, dpr: 1, ed: false, ls: {}}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, deviceScaleFactor: o.dpr, colorScheme: 'dark', timezoneId: 'Europe/Istanbul'});
    await ctx.route('https://**/*', (r) => r.abort());
    await ctx.addInitScript(([o]) => {
      if (!localStorage.getItem('__s')) { localStorage.setItem('__s', '1'); localStorage.setItem('dk-lite', '1'); localStorage.setItem('dk-deneyim39', JSON.stringify({son: 'normal', hatirla: true})); localStorage.setItem('dk-rehber517', JSON.stringify({v: 1, otomatik: false})); localStorage.setItem('dk-gorunum54', JSON.stringify({v: 1, altin: 1})); localStorage.setItem('dk-profil53', JSON.stringify({v: 1, h: {misafir: {sinif: 5}}})); for (const k in o.ls) localStorage.setItem(k, o.ls[k]); }
      if (o.ed) { sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); }
      const iv2 = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; clearInterval(iv2); } }, 5);
    }, [o]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message));
    await p.goto(URL0); await p.waitForTimeout(2300);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518').forEach((x) => x.remove()); });

  /* ---------- G: geometrik görseller kaldırıldı ---------- */
  {
    const {p, ctx} = await cihaz({dpr: 3, w: 420, ls: {'dk-odul61': JSON.stringify({v: 1, aktif: 'misafir', h: {misafir: {gunler: [], sahip: {avatar: {kitap: '2026-12-01', yildizgulu: '2026-12-07'}}, secili: {avatar: 'yildizgulu', cerceve: 'yalin'}}}})}});
    const r = await p.evaluate(async () => {
      const G = V62.Gorsel, o = {};
      const cokgen = (s) => (s.match(/<path d="M[-\d. ]+(?:L[-\d. ]+){3,}Z"/g) || []).length;   // düz kenarlı çokgen/yıldız yolları
      o.avatar = V61.KATALOG.filter((x) => x.tur === 'avatar').map((x) => x.id); o.kat = G.KAT.map((k) => k[0]);
      o.kaldirilan = ['yildizgulu', 'gecme', 'cini'].filter((id) => G.AV[id] || V61.bul('avatar', id));
      o.madalya = Object.fromEntries(Object.keys(G.MD).map((k) => [k, cokgen(G.MD[k].g())]));
      o.cerceve = Object.fromEntries(Object.keys(G.CV).map((k) => [k, cokgen(G.CV[k].arka() + G.CV[k].on())]));
      o.avatarCokgen = Object.fromEntries(Object.keys(G.AV).map((k) => [k, cokgen(G.AV[k].c())]));
      const dene = document.createElement('div'); dene.innerHTML = G.isimlik('parsomen', 'A') + G.isimlik('murekkep', 'B') + G.unvan('altin-zihin'); document.body.appendChild(dene);
      o.isimlikDesen = [...dene.querySelectorAll('.is62')].map((x) => getComputedStyle(x).backgroundImage).filter((b) => /data:image\/svg/.test(b)).length;
      o.unvanIsaret = getComputedStyle(dene.querySelector('.un62'), '::before').borderRadius;
      go('profil46'); await new Promise((r) => setTimeout(r, 900));
      o.secili = V62.secili().avatar; o.baslik = !!document.querySelector('.pr49-av.av62w svg.pf62');
      document.body.innerHTML = '<div id=t style="display:flex;flex-wrap:wrap;gap:6px;padding:10px;background:#15161a;width:400px"></div>'; G.tanim();
      document.getElementById('t').innerHTML = Object.keys(G.AV).map((k) => G.avatar(k, 60)).join('') + Object.keys(G.CV).map((k) => G.profil('dag', k, 92)).join('') + Object.keys(G.MD).map((k) => G.madalya(k, 72, '')).join('') + Object.keys(G.ISIMLIK).map((k) => G.isimlik(k, 'Ayşe Yılmaz')).join('') + Object.keys(G.UNVAN).map((k) => G.unvan(k)).join('');
      return o;
    });
    await p.screenshot({path: path.join(SH, 'g01-gorsel-set.png'), fullPage: true});
    const cokgenYok = (o) => Object.values(o).every((n) => n === 0);
    ok('G1 Geometrik avatarlar (Yıldız Gülü, Geçme, Çini) ve “Geometrik” kategorisi kaldırıldı: 10 avatar, 3 kategori', r.avatar.length === 10 && r.kaldirilan.length === 0 && r.kat.join() === 'bilgi,doga,nadir', {avatar: r.avatar, kat: r.kat});
    ok('G2 Madalya, çerçeve ve avatarlarda yıldız/çokgen yolu kalmadı (sekizgen, sekiz kollu yıldız, ışınlı/dilimli kenar yok); isimlik yıldız deseni ve unvan baklava işareti kaldırıldı',
      cokgenYok(r.madalya) && cokgenYok(r.cerceve) && cokgenYok(r.avatarCokgen) && r.isimlikDesen === 0 && r.unvanIsaret === '50%', {madalya: r.madalya, cerceve: r.cerceve, avatar: r.avatarCokgen, isimlik: r.isimlikDesen, unvan: r.unvanIsaret});
    ok('G3 Kaldırılan avatarı seçmiş kullanıcının kaydı silinmez; profil başlığı hata vermeden varsayılan (Kitap) görünümle çizilir', r.secili === 'yildizgulu' && r.baslik, {secili: r.secili, baslik: r.baslik});
    await ctx.close();
  }

  /* ---------- H: sunucu bağlantısı (editör cihazı + öğrenci cihazı) ---------- */
  const ED = await cihaz({ed: true, dpr: 2});
  {
    const {p} = ED; await kapat(p);
    const r = await p.evaluate(async (SUN) => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      go('editor'); await bk(400); V61.Editor.taslak = null; V38.edGo({k: 'altin61', cid: '', mode: ''}); await bk(500);
      o.once = (document.querySelector('.hz62') || {}).innerText || '';
      document.getElementById('hz62-a').value = SUN; await V62.Hizmet.adresKaydet(); await bk(300);
      o.adres = {kayit: V62.Hizmet.adres() === SUN, calisiyor: /çalışıyor/.test(document.querySelector('.hz62').innerText)};
      document.getElementById('hz62-p').value = '123456'; await V62.Hizmet.baglan(); await bk(200);
      o.pinYok = (document.querySelector('.hz62 .ae61-m') || {}).innerText || '';
      document.querySelector('.hz62-k').open = true; document.getElementById('hz62-ka').value = 'yanlis-anahtar-xyz'; document.getElementById('hz62-kp').value = '864209'; await V62.Hizmet.kur(); await bk(200);
      o.yanlis = (document.querySelector('.hz62 .ae61-m') || {}).innerText || '';
      document.querySelector('.hz62-k').open = true; document.getElementById('hz62-ka').value = 'yerel-test-kurulum-anahtari'; document.getElementById('hz62-kp').value = '864209'; await V62.Hizmet.kur(); await bk(300);
      o.kuruldu = {mesaj: (document.querySelector('.hz62 .ae61-m') || {}).innerText || '', oturum: !!V62.Hizmet.edOturum()};
      // genel kilit → bütün kullanıcılara
      document.querySelectorAll('.ae61-a input')[1].click(); await bk(150);
      document.querySelector('.ae61-b button.p').click(); await bk(800);
      o.kaydet = (document.querySelector('.ae61-m:not(.hz62 .ae61-m)') || [...document.querySelectorAll('.ae61-m')].pop() || {}).innerText || '';
      o.zaman = V62.Zaman._oturum && V62.Zaman._oturum.kaynak;
      return o;
    }, SUN);
    await p.screenshot({path: path.join(SH, 'h01-editor-sunucu-baglantisi.png'), fullPage: true});
    const pol = await (await fetch(SUN + '/api/altin/politika?k=AAAA2222')).json();
    ok('H1 Editör sunucu adresini girer ve sınar (“çalışıyor”); sunucuda PIN yokken bağlanma “önce ilk kurulum” der; yanlış kurulum anahtarı reddedilir; doğru anahtarla PIN belirlenir ve editör oturumu açılır',
      /adresi yok/i.test(r.once) && r.adres.kayit && r.adres.calisiyor && /İlk kurulum/i.test(r.pinYok) && /hatalı/i.test(r.yanlis) && r.kuruldu.oturum && /belirlendi/.test(r.kuruldu.mesaj), r);
    ok('H2 Editörün genel kilit kararı SUNUCUYA yazılır (bütün kullanıcılar için); ekran bunu söyler', pol.kilit === true && /bütün kullanıcılar/.test(r.kaydet), {pol, mesaj: r.kaydet.slice(0, 160)});
    ok('H3 Sunucu adresi varken gün sayımının saati DKAB sunucusundan alınır', r.zaman === 'dkab-sunucusu', r.zaman);
  }
  // öğrenci cihazı: yalnız hizmet adresi (yayında gömülü adresle aynı yol), editör değil
  const OG = await cihaz({ls: {'dk-hizmet62': JSON.stringify({v: 1, adres: SUN})}});
  {
    const {p} = OG; await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)); await V61.Erisim.cek(); await V61.Olcum.gonder(); await bk(200);
      V50.Mod.gec('altin'); await bk(900);
      return {neden: V61.Erisim.durum().neden, kaynak: V61.Erisim.pol().kaynak, yakinda: (document.getElementById('yk518') || {}).innerText || '', sgun: V61.Yolculuk.rec().sgun, zaman: V62.Zaman._oturum && V62.Zaman._oturum.kaynak};
    });
    await p.screenshot({path: path.join(SH, 'h02-ogrenci-kilit-sunucudan.png')});
    ok('H4 Başka bir öğrenci cihazı editörün kilidini sunucudan alır: Altın “ŞU AN KAPALI”; gün sunucu saatiyle kaydedilir', r.neden === 'kilit' && r.kaynak === 'sunucu' && /ŞU AN KAPALI/.test(r.yakinda) && r.sgun.length === 1 && r.zaman === 'dkab-sunucusu', {neden: r.neden, kaynak: r.kaynak, sgun: r.sgun});
  }
  {
    const {p} = ED; await kapat(p);
    const r = await p.evaluate(async () => { const bk = (ms) => new Promise((r) => setTimeout(r, ms)); await V61.Olcum.gonder(); V61.Editor.ist.veri = null; V61.Editor.ist.aralik = 7; V38.edGo({k: 'ist61', cid: '', mode: ''}); await bk(1200); const v = V61.Editor.ist.veri; return {kaynak: V61.Editor.ist.kaynak, toplam: v && v.genel.toplam, bugun: v && v.genel.bugunAktif, uyari: !!document.querySelector('.is61-u')}; });
    await p.screenshot({path: path.join(SH, 'h03-editor-istatistik-sunucu.png'), fullPage: true});
    ok('H5 Editör istatistikleri sunucudan okur (Google oturumu olmadan, editör PIN oturumuyla): iki cihaz, bugün 2 aktif; “yalnız bu cihaz” uyarısı yok', r.kaynak === 'sunucu' && r.toplam === 2 && r.bugun === 2 && !r.uyari, r);
  }

  /* ---------- P: gizlilik ve verilerim ---------- */
  {
    const {p} = OG; await kapat(p);
    const r = await p.evaluate(async () => {
      const bk = (ms) => new Promise((r) => setTimeout(r, ms)), o = {};
      V50.Mod.gec('elmas'); await bk(300); go('profil46'); await bk(900);
      const k = document.getElementById('hz62p'); o.bolum = !!k && /Gizlilik ve verilerim/.test(k.innerText); o.dugme = [...k.querySelectorAll('button')].map((b) => b.textContent); o.link = (k.querySelector('a') || {}).href;
      k.querySelector('input[type=checkbox]').click(); await bk(200);
      o.kapali = (await V61.Olcum.gonder()).neden;
      return o;
    });
    await p.evaluate(() => document.getElementById('hz62p').scrollIntoView({block: 'center'}));
    await p.screenshot({path: path.join(SH, 'p01-gizlilik-ve-verilerim.png')});
    ok('P1 Profilim › Gizlilik ve verilerim: anonim istatistik anahtarı (kapatınca hiçbir şey gönderilmez), sunucudaki anonim kayıtları silme, bu cihazdaki verileri silme, gizlilik politikası bağlantısı',
      r.bolum && r.kapali === 'kullanıcı kapattı' && r.dugme.some((x) => /anonim kayıtlarımı sil/.test(x)) && r.dugme.some((x) => /bütün verilerimi sil/.test(x)) && /gizlilik\.html$/.test(r.link), r);
    const once = (await (await fetch(SUN + '/api/istatistik', {headers: {'X-Editor-Oturum': await ED.p.evaluate(() => V62.Hizmet.edOturum())}})).json()).genel.toplam;
    await p.evaluate(async () => { V62.Hizmet.cihazSil(); await new Promise((r) => setTimeout(r, 300)); document.getElementById('hz62-c').value = 'yanlış'; await V62.Hizmet.cihazSilOnay(); });
    const durdu = await p.evaluate(() => !!localStorage.getItem('dk-odul61'));
    await p.evaluate(async () => { document.getElementById('hz62-c').value = 'sil'; V62.Hizmet.cihazSilOnay(); });
    await p.waitForTimeout(2600);
    const sonra = await p.evaluate(() => ({anahtar: Object.keys(localStorage).filter((k) => k.startsWith('dk')), isaret: JSON.parse(localStorage.getItem('dk-yedek522') || 'null'), gun: (window.V61 && V61.Yolculuk.rec().gunler.length) || 0}));
    const kalan = (await (await fetch(SUN + '/api/istatistik', {headers: {'X-Editor-Oturum': await ED.p.evaluate(() => V62.Hizmet.edOturum())}})).json()).genel.toplam;
    ok('P2 Bu cihazdaki bütün verilerimi sil: yanlış onayla bir şey silinmez; “SİL” ile bütün uygulama verisi silinir, sunucudaki anonim kaydı da silinir (2 → 1), Android yedeği geri getirmesin diye işaret yazılır; uygulama temiz açılır',
      durdu && once === 2 && kalan === 1 && !!sonra.isaret && sonra.isaret.silindi === 1 && !sonra.anahtar.includes('dk-hizmet62') && sonra.gun <= 1, {once, kalan, sonra});
  }

  /* ---------- M: dar ekran ---------- */
  {
    const {p} = ED; const t = [];
    await p.setViewportSize({width: 360, height: 760});
    for (const f of ["V61.Editor.taslak=null;V38.edGo({k:'altin61',cid:'',mode:''})", "go('profil46')"]) { const x = await p.evaluate(async (f) => { eval(f); await new Promise((r) => setTimeout(r, 800)); return {f, sw: document.documentElement.scrollWidth}; }, f); if (x.sw > 361) t.push(x); }
    ok('M1 360 px’te yatay taşma yok (Altın Mod Yönetimi › Sunucu bağlantısı, Profilim › Gizlilik)', t.length === 0, t);
  }
  await ED.ctx.close(); await OG.ctx.close();

  /* ---------- Y: yayın sayfaları ---------- */
  {
    const g = fs.readFileSync(path.join(ROOT, 'gizlilik.html'), 'utf8'), s = fs.readFileSync(path.join(ROOT, 'hesap-silme.html'), 'utf8');
    ok('Y1 Gizlilik politikası ve hesap/veri silme sayfaları depoda (GitHub Pages ile yayınlanır); kişisel e-posta adresi içermez', /Gizlilik Politikası/.test(g) && /Hesap ve Veri Silme/.test(s) && !/@[a-z0-9-]+\.[a-z]/i.test(g + s), '');
  }

  ok('Z9 Sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  await b.close(); st.close(); sv.kill();
  const g = S.filter((x) => x.ok).length;
  console.log(`\n${g}/${S.length} kontrol geçti`);
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify(S, null, 1));
  process.exit(g === S.length ? 0 : 1);
})();
