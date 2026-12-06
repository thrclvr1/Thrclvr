// V61.0 — Altın Mod erişim politikası, giriş günleri (sunucu saatiyle) ve uygulama istatistikleri.
// sunucu.js içinden yüklenir: require('./altin_istatistik.js')(db, {yanit, govdeOku, hizSiniri, oturumBul, roller})
//
// Uç noktalar
//   GET  /api/altin/politika?k=KOD      herkese açık: genel ayarlar + (varsa) yalnız o kullanıcı kodunun kaydı
//   GET  /api/altin/politika/tam        editör: bütün politika (kullanıcı listesi dahil)
//   PUT  /api/altin/politika            editör: politikayı yazar (zaman damgası sunucu saatidir)
//   POST /api/olay                      oturumsuz: anonim kullanım özeti (kimlik = hesap özeti ya da cihazın anonim kimliği)
//                                        yanıt: sunucu gününe göre bu kimliğin giriş günleri (seri hesabı için)
//   GET  /api/istatistik?bas=&bit=      editör: günlük/genel istatistikler (yalnız bu tablolardan; örnek sayı yok)
//
// Gizlilik: e-posta, ad, IP ya da cihaz bilgisi saklanmaz. Kimlik istemcide üretilmiş anonim bir değerdir.
// Gün: sunucu saatiyle Europe/Istanbul takvim günü (cihaz saatinin değiştirilmesi sunucudaki günleri etkilemez).
'use strict';
module.exports = function (db, D) {
  const {yanit, govdeOku, hizSiniri, oturumBul, roller} = D, edOt = D.editorOturumu || (() => false);
  db.exec(`CREATE TABLE IF NOT EXISTS ayar(ad TEXT PRIMARY KEY, deger TEXT NOT NULL, guncelleme TEXT);
CREATE TABLE IF NOT EXISTS kimlik(k TEXT PRIMARY KEY, ilk_gun TEXT NOT NULL, kayitli INTEGER NOT NULL DEFAULT 0, sinif INTEGER, son_gun TEXT);
CREATE TABLE IF NOT EXISTS olay_gun(k TEXT NOT NULL, gun TEXT NOT NULL, acilis INTEGER NOT NULL DEFAULT 0, oturum INTEGER NOT NULL DEFAULT 0, sure INTEGER NOT NULL DEFAULT 0, se INTEGER NOT NULL DEFAULT 0, sa INTEGER NOT NULL DEFAULT 0, bolum TEXT NOT NULL DEFAULT '{}', sunucu INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(k, gun));
CREATE INDEX IF NOT EXISTS olay_gun_g ON olay_gun(gun);`);
  const Q = {
    ayarAl: db.prepare('SELECT deger FROM ayar WHERE ad=?'),
    ayarYaz: db.prepare('INSERT INTO ayar(ad,deger,guncelleme) VALUES(?,?,?) ON CONFLICT(ad) DO UPDATE SET deger=excluded.deger, guncelleme=excluded.guncelleme'),
    kimEkle: db.prepare('INSERT OR IGNORE INTO kimlik(k,ilk_gun,kayitli,sinif,son_gun) VALUES(?,?,?,?,?)'),
    kimGun: db.prepare('UPDATE kimlik SET kayitli=MAX(kayitli,?), sinif=COALESCE(?,sinif), son_gun=MAX(COALESCE(son_gun,\'\'),?) WHERE k=?'),
    gunAl: db.prepare('SELECT * FROM olay_gun WHERE k=? AND gun=?'),
    gunYaz: db.prepare(`INSERT INTO olay_gun(k,gun,acilis,oturum,sure,se,sa,bolum,sunucu) VALUES(?,?,?,?,?,?,?,?,?)
      ON CONFLICT(k,gun) DO UPDATE SET acilis=MAX(acilis,excluded.acilis), oturum=MAX(oturum,excluded.oturum), sure=MAX(sure,excluded.sure), se=MAX(se,excluded.se), sa=MAX(sa,excluded.sa), bolum=excluded.bolum, sunucu=MAX(sunucu,excluded.sunucu)`),
    gunler: db.prepare('SELECT gun FROM olay_gun WHERE k=? AND sunucu=1 ORDER BY gun DESC LIMIT 400'),
    aralik: db.prepare('SELECT * FROM olay_gun WHERE gun>=? AND gun<=?'),
    kimHepsi: db.prepare('SELECT k, ilk_gun, kayitli, sinif, son_gun FROM kimlik')
  };

  /* ---------- saklama süresi: 730 günden eski anonim kayıtlar silinir (gizlilik politikası) ---------- */
  const temizle = () => { try { const sinir = new Date(Date.now() - 730 * 864e5).toISOString().slice(0, 10); db.prepare('DELETE FROM olay_gun WHERE gun < ?').run(sinir); db.prepare("DELETE FROM kimlik WHERE COALESCE(son_gun, ilk_gun) < ?").run(sinir); } catch (e) { console.warn('saklama temizliği', e.message); } };
  temizle(); const tz = setInterval(temizle, 24 * 3600e3); if (tz.unref) tz.unref();

  /* ---------- gün (sunucu saati, Türkiye) ---------- */
  const fmt = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'});
  const TEST = process.env.TEST_MODU === '1';   // yalnız testlerde: X-Test-Gun başlığı sunucu gününü belirler
  const bugun = (req) => { const t = TEST && req.headers['x-test-gun']; return t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : fmt.format(new Date()); };
  const gunNo = (g) => Math.round(Date.UTC(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8, 10)) / 864e5);
  const gunAd = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  const GUN = /^\d{4}-\d{2}-\d{2}$/;

  /* ---------- politika ---------- */
  const VARSAYILAN = {v: 1, t: 0, genel: 'kapali', kilit: false, odulAltin: true, odulSistemi: true, kullanicilar: {}};
  const polOku = () => { const r = Q.ayarAl.get('altin_politika'); try { return r ? Object.assign({}, VARSAYILAN, JSON.parse(r.deger)) : Object.assign({}, VARSAYILAN); } catch (e) { return Object.assign({}, VARSAYILAN); } };
  const KOD = /^[A-Z2-9]{8}$/;
  function polTemiz(g) {
    if (!g || typeof g !== 'object') return null;
    if (!['acik', 'kapali'].includes(g.genel)) return null;
    const k = {}, L = g.kullanicilar && typeof g.kullanicilar === 'object' && !Array.isArray(g.kullanicilar) ? g.kullanicilar : {};
    for (const [a, b] of Object.entries(L).slice(0, 5000)) { if (!KOD.test(a) || !['ver', 'engel'].includes(b)) return null; k[a] = b; }
    return {v: 1, genel: g.genel, kilit: !!g.kilit, odulAltin: g.odulAltin !== false, odulSistemi: g.odulSistemi !== false, kullanicilar: k};
  }
  // editör: Google oturumu + EDITOR_EPOSTALARI rolü YA DA sunucu taraflı editör PIN oturumu (X-Editor-Oturum, V62.1)
  const editorMu = (req) => { if (edOt(req)) return {pin: true}; const O = oturumBul(req); return O && roller(O.u).includes('editor') ? O : null; };

  /* ---------- istatistik ---------- */
  const BOLUM = /^[a-z0-9]{2,12}$/;
  function istatistik(bas, bit, bg) {
    const R = Q.aralik.all(bas, bit), K = Q.kimHepsi.all(), bn = gunNo(bg);
    const gunluk = {}; for (let n = gunNo(bas); n <= gunNo(bit); n++) gunluk[gunAd(n)] = {gun: gunAd(n), aktif: 0, yeni: 0, acilis: 0, oturum: 0, sure: 0};
    const kisiGun = {}, bol = {}, mod = {elmas: 0, altin: 0, kullaniciElmas: new Set(), kullaniciAltin: new Set()};
    R.forEach((r) => {
      const g = gunluk[r.gun]; if (!g) return;
      g.aktif++; g.acilis += r.acilis; g.oturum += r.oturum; g.sure += r.sure;
      (kisiGun[r.k] = kisiGun[r.k] || new Set()).add(r.gun);
      try { Object.entries(JSON.parse(r.bolum)).forEach(([a, n]) => { bol[a] = (bol[a] || 0) + n; }); } catch (e) {}
      mod.elmas += r.se; mod.altin += r.sa; if (r.se > 0) mod.kullaniciElmas.add(r.k); if (r.sa > 0) mod.kullaniciAltin.add(r.k);
    });
    K.forEach((k) => { if (gunluk[k.ilk_gun]) gunluk[k.ilk_gun].yeni++; });
    // aktif kullanıcı (tekil) — son N gün (bugün dahil), sunucu gününe göre
    const tekil = (a, b) => { const s = new Set(); Q.aralik.all(gunAd(a), gunAd(b)).forEach((r) => s.add(r.k)); return s.size; };
    const sinif = {}; K.forEach((k) => { if (kisiGun[k.k] && k.sinif) sinif[k.sinif] = (sinif[k.sinif] || 0) + 1; });
    const kul = Object.keys(kisiGun).length, iki = Object.values(kisiGun).filter((s) => s.size >= 2).length;
    const G = Object.values(gunluk), top = G.reduce((s, g) => ({o: s.o + g.oturum, s: s.s + g.sure}), {o: 0, s: 0});
    return {
      bugun: bg, aralik: {bas, bit},
      genel: {toplam: K.length, kayitli: K.filter((k) => k.kayitli).length, bugunAktif: tekil(bn, bn), bugunYeni: K.filter((k) => k.ilk_gun === bg).length, aktif7: tekil(bn - 6, bn), aktif30: tekil(bn - 29, bn)},
      gunluk: G, ortalamaSure: top.o ? Math.round(top.s / top.o) : 0,
      bolumler: bol,
      mod: {elmasSure: mod.elmas, altinSure: mod.altin, kullaniciElmas: mod.kullaniciElmas.size, kullaniciAltin: mod.kullaniciAltin.size},
      sinif, geriDonus: {kullanici: kul, ikiGunVeFazla: iki, oran: kul ? Math.round(1000 * iki / kul) / 10 : 0},
      karsilastir: {son7: tekil(bn - 6, bn), onceki7: tekil(bn - 13, bn - 7), son30: tekil(bn - 29, bn), onceki30: tekil(bn - 59, bn - 30)}
    };
  }

  return async function (req, res, yol, ip, cors) {
    const url = new URL(req.url, 'http://x');
    if (yol === '/api/altin/politika' && req.method === 'GET') {
      const p = polOku(), k = String(url.searchParams.get('k') || '').toUpperCase();
      return yanit(res, 200, {v: 1, t: p.t, genel: p.genel, kilit: p.kilit, odulAltin: p.odulAltin, odulSistemi: p.odulSistemi, kullanici: KOD.test(k) ? (p.kullanicilar[k] || null) : null}, cors);
    }
    if (yol === '/api/altin/politika/tam' && req.method === 'GET') {
      if (!editorMu(req)) return yanit(res, 403, {hata: 'Bu işlem için editör yetkisi gerekir.'}, cors);
      return yanit(res, 200, polOku(), cors);
    }
    if (yol === '/api/altin/politika' && req.method === 'PUT') {
      if (!editorMu(req)) return yanit(res, 403, {hata: 'Bu işlem için editör yetkisi gerekir.'}, cors);
      const p = polTemiz(await govdeOku(req)); if (!p) return yanit(res, 400, {hata: 'Geçersiz politika.'}, cors);
      p.t = Date.now(); Q.ayarYaz.run('altin_politika', JSON.stringify(p), new Date().toISOString());
      return yanit(res, 200, p, cors);
    }
    if (yol === '/api/olay' && req.method === 'POST') {
      if (!hizSiniri(ip, 'olay', 120, 60e3)) return yanit(res, 429, {hata: 'Çok sık.'}, cors);
      const g = await govdeOku(req), k = String(g.k || '');
      if (!/^[ga]:[A-Za-z0-9_-]{8,80}$/.test(k)) return yanit(res, 400, {hata: 'Geçersiz kimlik.'}, cors);
      const bg = bugun(req), bn = gunNo(bg), sinif = Number.isInteger(g.sinif) && g.sinif >= 4 && g.sinif <= 12 ? g.sinif : null;
      const sayi = (v, m) => (Number.isFinite(+v) ? Math.max(0, Math.min(m, Math.round(+v))) : 0);
      Q.kimEkle.run(k, bg, k.startsWith('g:') ? 1 : 0, sinif, bg); Q.kimGun.run(k.startsWith('g:') ? 1 : 0, sinif, bg, k);
      const G = g.gunler && typeof g.gunler === 'object' ? g.gunler : {};
      let yaz = 0;
      for (const [gun, v] of Object.entries(G).slice(0, 5)) {
        if (!GUN.test(gun) || !v || typeof v !== 'object') continue;
        const n = gunNo(gun); if (n > bn || n < bn - 3) continue;      // gelecekteki ya da 3 günden eski gün kabul edilmez
        const b = {}; if (v.b && typeof v.b === 'object') Object.entries(v.b).slice(0, 20).forEach(([a, x]) => { if (BOLUM.test(a)) b[a] = sayi(x, 5000); });
        const eski = Q.gunAl.get(k, gun); if (eski) { try { Object.entries(JSON.parse(eski.bolum)).forEach(([a, x]) => { b[a] = Math.max(b[a] || 0, x); }); } catch (e) {} }
        Q.gunYaz.run(k, gun, sayi(v.a, 500), sayi(v.o, 200), sayi(v.s, 86400), sayi(v.se, 86400), sayi(v.sa, 86400), JSON.stringify(b), gun === bg ? 1 : 0); yaz++;
      }
      if (!Q.gunAl.get(k, bg) || !Q.gunAl.get(k, bg).sunucu) Q.gunYaz.run(k, bg, 0, 0, 0, 0, 0, (Q.gunAl.get(k, bg) || {}).bolum || '{}', 1);   // bugün: sunucu saatiyle giriş günü
      return yanit(res, 200, {bugun: bg, gunler: Q.gunler.all(k).map((r) => r.gun).reverse(), yazilan: yaz}, cors);
    }
    if (yol === '/api/olay/sil' && req.method === 'POST') {   // V62.1: kullanıcı kendi anonim kullanım kayıtlarını siler (kimliği yalnız kendi cihazı bilir)
      if (!hizSiniri(ip, 'olay-sil', 20, 60e3)) return yanit(res, 429, {hata: 'Çok sık.'}, cors);
      const k = String((await govdeOku(req)).k || '');
      if (!/^[ga]:[A-Za-z0-9_-]{8,80}$/.test(k)) return yanit(res, 400, {hata: 'Geçersiz kimlik.'}, cors);
      const n = db.prepare('DELETE FROM olay_gun WHERE k=?').run(k).changes; db.prepare('DELETE FROM kimlik WHERE k=?').run(k);
      return yanit(res, 200, {ok: true, silinen: n}, cors);
    }
    if (yol === '/api/istatistik' && req.method === 'GET') {
      if (!editorMu(req)) return yanit(res, 403, {hata: 'Bu işlem için editör yetkisi gerekir.'}, cors);
      const bg = bugun(req); let bas = url.searchParams.get('bas') || gunAd(gunNo(bg) - 29), bit = url.searchParams.get('bit') || bg;
      if (!GUN.test(bas) || !GUN.test(bit) || gunNo(bas) > gunNo(bit) || gunNo(bit) - gunNo(bas) > 400) return yanit(res, 400, {hata: 'Geçersiz tarih aralığı (en çok 400 gün).'}, cors);
      return yanit(res, 200, istatistik(bas, bit, bg), cors);
    }
    return null;
  };
};
