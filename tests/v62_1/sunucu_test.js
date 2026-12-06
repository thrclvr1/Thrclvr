// V62.1 sunucu testleri (depo kökünden): node tests/v62_1/sunucu_test.js
// Google'sız çalışma, editör PIN'i ilk kurulumu (EDITOR_KURULUM_ANAHTARI), editör PIN oturumuyla politika/istatistik,
// sunucu saati, anonim kayıtların silinmesi, Google hesabının ve verilerinin silinmesi (Google Play hesap silme şartı).
// Gerçek Google'a bağlanılmaz: yerel JWKS + test anahtarıyla imzalı kimlik belgeleri (V48 yöntemi).
'use strict';
const http = require('node:http'), crypto = require('node:crypto'), cp = require('node:child_process'), path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const ROOT = path.resolve(__dirname, '..', '..');
const S = [];
const ok = (ad, k, a) => { S.push({ad, ok: !!k}); console.log((k ? '✔' : '✘') + ' ' + ad + (a !== undefined ? '  — ' + (typeof a === 'string' ? a : JSON.stringify(a)).slice(0, 300) : '')); };
const CID = 'test-istemci.apps.googleusercontent.com', KOKEN = 'https://appassets.androidplatform.net', ANAHTAR = 'test-kurulum-anahtari-2026';
const {publicKey, privateKey} = crypto.generateKeyPairSync('rsa', {modulusLength: 2048});
const KID = 'test-anahtar-621', jwk = Object.assign(publicKey.export({format: 'jwk'}), {kid: KID, alg: 'RS256', use: 'sig'});
const b64u = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const belge = (y) => { const s = Math.floor(Date.now() / 1000); const yuk = Object.assign({iss: 'https://accounts.google.com', aud: CID, sub: '7001', email: 'ogrenci@example.com', email_verified: true, name: 'Öğrenci', iat: s, exp: s + 3600}, y || {}); const g = b64u({alg: 'RS256', kid: KID, typ: 'JWT'}) + '.' + b64u(yuk); return g + '.' + crypto.sign('RSA-SHA256', Buffer.from(g), privateKey).toString('base64url'); };

async function sunucu(env) {
  const dbd = fs.mkdtempSync(path.join(os.tmpdir(), 'dkab621-')), port = 19500 + Math.floor(Math.random() * 400);
  const e = Object.assign({}, process.env, {PORT: port, IZINLI_KOKENLER: KOKEN, VERITABANI: path.join(dbd, 'v.sqlite')}, env);
  if (!env.GOOGLE_CLIENT_ID) delete e.GOOGLE_CLIENT_ID;
  const sv = cp.spawn(process.execPath, [path.join(ROOT, 'sunucu', 'sunucu.js')], {env: e, stdio: ['ignore', 'pipe', 'pipe']});
  let hata = ''; sv.stderr.on('data', (d) => { hata += d; });
  await new Promise((r, j) => { sv.stdout.on('data', (d) => { if (/sunucusu/.test(d)) r(); }); sv.on('exit', (c) => j(new Error('sunucu kapandı ' + c + ' ' + hata))); });
  const U = 'http://127.0.0.1:' + port;
  const istek = async (yol, yontem, govde, bas) => { const r = await fetch(U + yol, {method: yontem || 'GET', headers: Object.assign({'Content-Type': 'application/json', Origin: KOKEN}, bas || {}), body: govde ? JSON.stringify(govde) : undefined}); let j = {}; try { j = await r.json(); } catch (x) {} return {d: r.status, j, h: r.headers}; };
  return {sv, istek, dbd, hata: () => hata};
}

(async () => {
  /* ---------- Google'sız sunucu (en kolay kurulum) ---------- */
  const A = await sunucu({EDITOR_KURULUM_ANAHTARI: ANAHTAR});
  try {
    const s = await A.istek('/api/saglik');
    ok('S1 GOOGLE_CLIENT_ID olmadan sunucu açılır; /api/saglik sunucu saatini verir (Date başlığı tarayıcıya açık)', s.d === 200 && Math.abs(s.j.zaman - Date.now()) < 5000 && s.j.google === false && /Date/i.test(s.h.get('access-control-expose-headers') || ''), s.j);
    const g = await A.istek('/api/giris', 'POST', {credential: 'x'});
    ok('S2 Google’sız sunucuda Google girişi ve bulut kayıt açıkça kapalı (503 google-yok); diğer işlevler çalışır', g.d === 503 && g.j.kod === 'google-yok', g.j);
    const k0 = await A.istek('/api/editor-pin/kurulum', 'POST', {anahtar: 'yanlis-anahtar-000', pin: '246810'});
    const k1 = await A.istek('/api/editor-pin/kurulum', 'POST', {anahtar: ANAHTAR, pin: '24681'});
    const k2 = await A.istek('/api/editor-pin/kurulum', 'POST', {anahtar: ANAHTAR, pin: '246810'});
    const k3 = await A.istek('/api/editor-pin/kurulum', 'POST', {anahtar: ANAHTAR, pin: '135790'});
    ok('S3 Editör PIN’i ilk kurulum: yanlış anahtar 401, 6 hane değilse 400, doğru anahtarla bir kez belirlenir; ikinci kez 409 (yalnız e-postayla sıfırlanır)', k0.d === 401 && k1.d === 400 && k2.d === 200 && k3.d === 409, [k0.d, k1.d, k2.d, k3.d]);
    const gy = await A.istek('/api/editor-pin/giris', 'POST', {pin: '000000'}), gd = await A.istek('/api/editor-pin/giris', 'POST', {pin: '246810'}), T = gd.j.oturum;
    ok('S4 Editör sunucuya PIN’le bağlanır (yanlış PIN 401, doğru PIN oturum)', gy.d === 401 && gd.d === 200 && typeof T === 'string' && T.length > 20, [gy.d, gd.d]);
    const pX = await A.istek('/api/altin/politika', 'PUT', {genel: 'acik'}), pS = await A.istek('/api/altin/politika', 'PUT', {genel: 'acik'}, {'X-Editor-Oturum': 'sahte-oturum-1234567890abcdef'});
    const pE = await A.istek('/api/altin/politika', 'PUT', {genel: 'kapali', kilit: true, odulAltin: true, odulSistemi: true, kullanicilar: {}}, {'X-Editor-Oturum': T});
    const pG = await A.istek('/api/altin/politika?k=QQQQ3333');
    ok('S5 Genel kilit editör PIN oturumuyla bütün kullanıcılara yazılır; oturumsuz ya da sahte oturum reddedilir', pX.d === 403 && pS.d === 403 && pE.d === 200 && pG.j.kilit === true && pG.j.t === pE.j.t, [pX.d, pS.d, pE.d]);
    await A.istek('/api/olay', 'POST', {k: 'a:' + 'ab12'.repeat(4), gunler: {}});
    const iE = await A.istek('/api/istatistik', 'GET', null, {'X-Editor-Oturum': T}), iX = await A.istek('/api/istatistik');
    ok('S6 İstatistikler editör PIN oturumuyla okunur (bütün kullanıcılar); oturumsuz 403', iE.d === 200 && iE.j.genel.toplam === 1 && iX.d === 403, [iE.d, iX.d]);
    const sil = await A.istek('/api/olay/sil', 'POST', {k: 'a:' + 'ab12'.repeat(4)}), iE2 = await A.istek('/api/istatistik', 'GET', null, {'X-Editor-Oturum': T});
    ok('S7 Kullanıcı kendi anonim kullanım kayıtlarını siler (kimliği yalnız kendi cihazı bilir); sonra istatistikte yok', sil.d === 200 && sil.j.silinen >= 1 && iE2.j.genel.toplam === 0, sil.j);
  } finally { A.sv.kill(); }

  /* ---------- Google'lı sunucu: hesap silme ---------- */
  const js = http.createServer((q, r) => { r.writeHead(200, {'Content-Type': 'application/json'}); r.end(JSON.stringify({keys: [jwk]})); }).listen(0);
  await new Promise((r) => js.once('listening', r));
  const B = await sunucu({GOOGLE_CLIENT_ID: CID, GOOGLE_JWKS_URL: 'http://127.0.0.1:' + js.address().port + '/'});
  try {
    const gir = async (y) => (await B.istek('/api/giris', 'POST', {credential: belge(y)})).j.oturum;
    const t1 = await gir({}), t2 = await gir({sub: '7002', email: 'diger@example.com'});
    await B.istek('/api/veri', 'PUT', {temelSurum: 0, veri: {'dk-odul61': {gunler: ['2026-12-01']}}}, {Authorization: 'Bearer ' + t1});
    await B.istek('/api/veri', 'PUT', {temelSurum: 0, veri: {'dk2': {prog: {}}}}, {Authorization: 'Bearer ' + t2});
    const d = await B.istek('/api/hesap', 'DELETE', null, {Authorization: 'Bearer ' + t1});
    const sonra = await B.istek('/api/ben', 'GET', null, {Authorization: 'Bearer ' + t1}), digeri = await B.istek('/api/veri', 'GET', null, {Authorization: 'Bearer ' + t2});
    const {DatabaseSync} = require('node:sqlite'), vt = new DatabaseSync(path.join(B.dbd, 'v.sqlite'));
    const kul = vt.prepare('SELECT COUNT(*) n FROM kullanici').get().n, veri = vt.prepare('SELECT COUNT(*) n FROM veri').get().n, e1 = vt.prepare("SELECT COUNT(*) n FROM kullanici WHERE eposta='ogrenci@example.com'").get().n; vt.close();
    ok('S8 Hesabımı sil: kullanıcı, oturumları ve bulut verisi silinir (oturum artık geçersiz, e-posta veritabanında yok); başka kullanıcının verisi durur', d.d === 200 && sonra.d === 401 && kul === 1 && veri === 1 && e1 === 0 && digeri.d === 200, {d: d.d, sonra: sonra.d, kul, veri});
    const d2 = await B.istek('/api/hesap', 'DELETE');
    ok('S9 Oturumsuz hesap silme isteği reddedilir (401)', d2.d === 401, d2.d);
  } finally { B.sv.kill(); js.close(); }

  /* ---------- Docker paketi ---------- */
  const df = fs.readFileSync(path.join(ROOT, 'sunucu/Dockerfile'), 'utf8'), di = fs.readFileSync(path.join(ROOT, '.dockerignore'), 'utf8'), gerek = ['sunucu.js', 'editor_pin.js', 'altin_istatistik.js'];
  const ry = fs.readFileSync(path.join(ROOT, 'render.yaml'), 'utf8');
  ok('S10 Docker imajı sunucunun bütün dosyalarını içerir (V61’de altin_istatistik.js eksikti; imaj açılışta çökerdi); render.yaml kurulum anahtarını gizli değer olarak ister',
    gerek.every((f) => df.includes('sunucu/' + f) && di.includes('!sunucu/' + f)) && /EDITOR_KURULUM_ANAHTARI/.test(ry), gerek);

  const g = S.filter((x) => x.ok).length; console.log(`\n${g}/${S.length} sunucu kontrolü geçti`); process.exit(g === S.length ? 0 : 1);
})();
