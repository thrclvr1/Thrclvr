// V61 sunucu testleri — Altın erişim politikası, olay (giriş günleri) ve istatistik uç noktaları (depo kökünden):
//   node tests/v61/sunucu_test.js
// Gerçek Google'a bağlanılmaz: V48 testindeki yöntemle yerel JWKS + test anahtarıyla imzalı kimlik belgeleri.
// Günler: sunucu TEST_MODU=1 ile çalıştırılır; X-Test-Gun başlığı sunucu gününü belirler (yalnız testte etkin).
'use strict';
const http = require('node:http'), crypto = require('node:crypto'), cp = require('node:child_process'), path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const ROOT = path.resolve(__dirname, '..', '..');
const S = [];
const ok = (ad, k, a) => { S.push({ad, ok: !!k}); console.log((k ? '✔' : '✘') + ' ' + ad + (a !== undefined ? '  — ' + (typeof a === 'string' ? a : JSON.stringify(a)).slice(0, 400) : '')); };
const CID = 'test-istemci.apps.googleusercontent.com', KOKEN = 'http://127.0.0.1:9';
const {publicKey, privateKey} = crypto.generateKeyPairSync('rsa', {modulusLength: 2048});
const KID = 'test-anahtar-61', jwk = Object.assign(publicKey.export({format: 'jwk'}), {kid: KID, alg: 'RS256', use: 'sig'});
const b64u = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const belge = (y) => { const simdi = Math.floor(Date.now() / 1000); const yuk = Object.assign({iss: 'https://accounts.google.com', aud: CID, sub: '1001', email: 'ogrenci@example.com', email_verified: true, name: 'Öğrenci', iat: simdi, exp: simdi + 3600}, y || {});
  const g = b64u({alg: 'RS256', kid: KID, typ: 'JWT'}) + '.' + b64u(yuk); return g + '.' + crypto.sign('RSA-SHA256', Buffer.from(g), privateKey).toString('base64url'); };

(async () => {
  const js = http.createServer((q, r) => { r.writeHead(200, {'Content-Type': 'application/json'}); r.end(JSON.stringify({keys: [jwk]})); }).listen(0);
  await new Promise((r) => js.once('listening', r));
  const dbd = fs.mkdtempSync(path.join(os.tmpdir(), 'dkab61-')), port = 19100 + Math.floor(Math.random() * 300);
  const env = Object.assign({}, process.env, {PORT: port, GOOGLE_CLIENT_ID: CID, IZINLI_KOKENLER: KOKEN, VERITABANI: path.join(dbd, 'v.sqlite'), GOOGLE_JWKS_URL: 'http://127.0.0.1:' + js.address().port + '/', EDITOR_EPOSTALARI: 'editor@example.com', TEST_MODU: '1'});
  const sv = cp.spawn(process.execPath, [path.join(ROOT, 'sunucu', 'sunucu.js')], {env, stdio: ['ignore', 'pipe', 'pipe']});
  let hata = ''; sv.stderr.on('data', (d) => { hata += d; });
  await new Promise((r) => sv.stdout.on('data', (d) => { if (/sunucusu/.test(d)) r(); }));
  const U = 'http://127.0.0.1:' + port;
  const istek = async (yol, yontem, govde, t, gun) => { const r = await fetch(U + yol, {method: yontem || 'GET', headers: Object.assign({'Content-Type': 'application/json', Origin: KOKEN}, t ? {Authorization: 'Bearer ' + t} : {}, gun ? {'X-Test-Gun': gun} : {}), body: govde ? JSON.stringify(govde) : undefined}); let j = {}; try { j = await r.json(); } catch (e) {} return {d: r.status, j}; };
  const gir = async (y) => (await istek('/api/giris', 'POST', {credential: belge(y)})).j.oturum;
  const olay = (k, gun, gunler, sinif) => istek('/api/olay', 'POST', {k, sinif: sinif || null, gunler: gunler || {}}, null, gun);
  try {
    const og = await gir({}), ed = await gir({sub: '3003', email: 'editor@example.com', name: 'Editör'});
    /* politika */
    const p0 = await istek('/api/altin/politika?k=AB2CD3EF');
    ok('SV1 Politika herkese açık okunur; varsayılan: genel kapalı, kilit yok, ödüller açık', p0.d === 200 && p0.j.genel === 'kapali' && p0.j.kilit === false && p0.j.odulAltin === true && p0.j.kullanici === null, p0.j);
    const pO = await istek('/api/altin/politika', 'PUT', {genel: 'acik', kilit: false, odulAltin: true, odulSistemi: true, kullanicilar: {}}, og);
    const pX = await istek('/api/altin/politika', 'PUT', {genel: 'acik'});
    ok('SV2 Öğrenci ya da oturumsuz istek politikayı değiştiremez (403/401); editör yetkisi sunucuda Google hesabı + EDITOR_EPOSTALARI ile denetlenir', pO.d === 403 && (pX.d === 401 || pX.d === 403), [pO.d, pX.d]);
    const pE = await istek('/api/altin/politika', 'PUT', {genel: 'kapali', kilit: true, odulAltin: true, odulSistemi: true, kullanicilar: {AB2CD3EF: 'ver', ZZZZ2222: 'engel'}}, ed);
    const a1 = await istek('/api/altin/politika?k=AB2CD3EF'), a2 = await istek('/api/altin/politika?k=ZZZZ2222'), a3 = await istek('/api/altin/politika?k=QQQQ3333');
    ok('SV3 Editörün genel kilidi bütün kullanıcılara aynı yanıtla gider (3 farklı kullanıcı kodu: kilit:true); zaman damgası sunucu saatidir', pE.d === 200 && [a1, a2, a3].every((x) => x.j.kilit === true && x.j.t === pE.j.t) && pE.j.t > 0, {t: pE.j.t});
    ok('SV4 Kullanıcıya özel kayıt yalnız o kodun sahibine gider (başkalarının listesi açıkta değil)', a1.j.kullanici === 'ver' && a2.j.kullanici === 'engel' && a3.j.kullanici === null && !('kullanicilar' in a1.j), [a1.j.kullanici, a2.j.kullanici, a3.j.kullanici]);
    const pT = await istek('/api/altin/politika/tam', 'GET', null, ed), pT2 = await istek('/api/altin/politika/tam', 'GET', null, og);
    const pB = await istek('/api/altin/politika', 'PUT', {genel: 'belki', kullanicilar: {'kötü kod': 'ver'}}, ed);
    ok('SV5 Editör tam listeyi alır; öğrenci alamaz; geçersiz politika reddedilir', pT.d === 200 && Object.keys(pT.j.kullanicilar).length === 2 && pT2.d === 403 && pB.d === 400, [pT.d, pT2.d, pB.d]);
    await istek('/api/altin/politika', 'PUT', {genel: 'kapali', kilit: false, odulAltin: true, odulSistemi: true, kullanicilar: {}}, ed);
    /* olay ve günler */
    const KA = 'a:' + 'a1'.repeat(8), KB = 'a:' + 'b2'.repeat(8), KG = 'g:' + 'c3'.repeat(32);
    const r1 = await olay(KA, '2026-12-01', {'2026-12-01': {a: 1, o: 1, s: 60, se: 60, sa: 0, b: {ana: 1}}}, 5);
    const r2 = await olay(KA, '2026-12-01', {'2026-12-01': {a: 3, o: 2, s: 300, se: 200, sa: 100, b: {ana: 2, ders: 1}}}, 5);
    const r3 = await olay(KA, '2026-12-01', {'2026-12-01': {a: 3, o: 2, s: 300, se: 200, sa: 100, b: {ana: 2, ders: 1}}}, 5);
    const i1 = await istek('/api/istatistik?bas=2026-12-01&bit=2026-12-01', 'GET', null, ed, '2026-12-01');
    const g1 = i1.j.gunluk[0];
    ok('SV6 Aynı kullanıcı aynı gün tekrar gönderdiğinde günlük aktif kullanıcı artmaz (1), açılış/oturum toplanmaz (en büyük değer: 3/2), yeniden gönderim çift saymaz', r1.d === 200 && r3.d === 200 && g1.aktif === 1 && g1.acilis === 3 && g1.oturum === 2 && g1.sure === 300 && i1.j.genel.bugunAktif === 1, g1);
    ok('SV7 Yanıt, sunucunun kendi saatiyle tutulan giriş günlerini döndürür (seri hesabı için)', JSON.stringify(r2.j.gunler) === '["2026-12-01"]' && r2.j.bugun === '2026-12-01', r2.j);
    const f1 = await olay(KA, '2026-12-01', {'2026-12-05': {a: 1}, '2026-11-20': {a: 1}});
    const iF = await istek('/api/istatistik?bas=2026-11-01&bit=2026-12-31', 'GET', null, ed, '2026-12-01');
    ok('SV8 Gelecekteki gün ve 3 günden eski gün kabul edilmez (cihaz saatiyle hile engeli)', f1.j.yazilan === 0 && iF.j.gunluk.filter((g) => g.aktif).map((g) => g.gun).join() === '2026-12-01', iF.j.gunluk.filter((g) => g.aktif).map((g) => g.gun));
    const y1 = await olay(KA, '2026-12-02', {'2026-12-01': {a: 3}, '2026-12-02': {a: 1}});
    ok('SV9 Cihaz “dün de girdim” dese bile seri için yalnız sunucunun gördüğü günler sayılır (dün sunucu kaydı yoksa eklenmez)', JSON.stringify(y1.j.gunler) === '["2026-12-01","2026-12-02"]', y1.j.gunler);
    await olay(KB, '2026-12-02', {'2026-12-02': {a: 2, o: 1, s: 120, se: 0, sa: 120, b: {oyun: 3}}}, 7);
    await olay(KG, '2026-12-02', {'2026-12-02': {a: 1, o: 1, s: 30, se: 30, sa: 0}}, 7);
    const kb = await olay(KB, '2026-12-02', {});
    ok('SV10 Farklı kullanıcıların günleri birbirine karışmaz', JSON.stringify(kb.j.gunler) === '["2026-12-02"]', kb.j.gunler);
    const iS = await istek('/api/istatistik?bas=2026-12-01&bit=2026-12-02', 'GET', null, ed, '2026-12-02'), v = iS.j;
    const iOg = await istek('/api/istatistik', 'GET', null, og), iX = await istek('/api/istatistik');
    ok('SV11 İstatistikleri yalnız editör görür (öğrenci ve oturumsuz istek 403)', iOg.d === 403 && iX.d === 403, [iOg.d, iX.d]);
    ok('SV12 Genel sayılar veritabanından: toplam 3 kullanıcı, kayıtlı (Google) 1, bugün aktif 3, bugün yeni 2, son 7 gün 3',
      v.genel.toplam === 3 && v.genel.kayitli === 1 && v.genel.bugunAktif === 3 && v.genel.bugunYeni === 2 && v.genel.aktif7 === 3, v.genel);
    ok('SV13 Günlük: 1 Aralık 1 aktif/1 yeni, 2 Aralık 3 aktif/2 yeni; açılışlar ayrı (2 Aralık: 1+2+1=4)', v.gunluk[0].aktif === 1 && v.gunluk[0].yeni === 1 && v.gunluk[1].aktif === 3 && v.gunluk[1].yeni === 2 && v.gunluk[1].acilis === 4, v.gunluk);
    ok('SV14 Davranış: bölümler toplanır, Elmas/Altın süre ve kullanıcı sayısı, sınıf dağılımı, tekrar dönme oranı (3 kullanıcıdan 1’i iki gün: %33,3), 7 gün karşılaştırması',
      v.bolumler.ana === 2 && v.bolumler.oyun === 3 && v.mod.altinSure === 220 && v.mod.kullaniciAltin === 2 && v.sinif['5'] === 1 && v.sinif['7'] === 2 && v.geriDonus.ikiGunVeFazla === 1 && v.geriDonus.oran === 33.3 && v.karsilastir.son7 === 3 && v.karsilastir.onceki7 === 0, {b: v.bolumler, m: v.mod, s: v.sinif, g: v.geriDonus, k: v.karsilastir});
    ok('SV15 Ortalama oturum süresi = toplam süre ÷ oturum ((300+120+30) ÷ 4 = 113 sn)', v.ortalamaSure === Math.round(450 / 4), v.ortalamaSure);
    const kot = await istek('/api/olay', 'POST', {k: 'ad@soyad.com', gunler: {}}), aralik = await istek('/api/istatistik?bas=2026-12-09&bit=2026-12-01', 'GET', null, ed);
    ok('SV16 Geçersiz kimlik (ör. e-posta) ve ters tarih aralığı reddedilir', kot.d === 400 && aralik.d === 400, [kot.d, aralik.d]);
    const ver = await istek('/api/veri', 'PUT', {temelSurum: 0, veri: {'dk-odul61': {gunler: ['2026-12-01'], altin: {hak: '', kazan: '2026-12-16'}}}}, og);
    const vg = await istek('/api/veri', 'GET', null, og);
    ok('SV17 Hesap verisi ödül koleksiyonunu (dk-odul61) kabul eder: Google hesabına bağlı ödüller başka cihazda geri gelir', ver.d === 200 && vg.j.veri['dk-odul61'].altin.kazan === '2026-12-16', ver.d);
    const {DatabaseSync} = require('node:sqlite'), vt = new DatabaseSync(path.join(dbd, 'v.sqlite'));
    const kol = (t) => vt.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
    const K1 = kol('kimlik'), K2 = kol('olay_gun'), satir = JSON.stringify(vt.prepare('SELECT * FROM kimlik').all()) + JSON.stringify(vt.prepare('SELECT * FROM olay_gun').all()); vt.close();
    ok('SV18 İstatistik tablolarında e-posta, ad ya da IP saklanmaz (yalnız anonim kimlik, gün, sayılar, sınıf)', K1.join() === 'k,ilk_gun,kayitli,sinif,son_gun' && !K2.some((c) => /eposta|ad$|ip/.test(c)) && !/@example\.com|Öğrenci|127\.0\.0\.1/.test(satir), {kimlik: K1, olay_gun: K2});
  } finally { sv.kill(); js.close(); }
  if (hata.trim()) console.log('sunucu stderr:', hata.slice(0, 500));
  const g = S.filter((x) => x.ok).length; console.log(`\n${g}/${S.length} sunucu kontrolü geçti`); process.exit(g === S.length ? 0 : 1);
})();
