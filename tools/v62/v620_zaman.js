/* ===================== V62.0 (2/5): güvenilir zaman ve ödül sistemi durdurma kuralı =====================
   ZAMAN (V62.Zaman) — sunucu kurulana kadar GEÇİCİ iyileştirme; internet saati tek başına kesin güvenlik değildir.
     Kaynaklar: (1) APK: Android köprüsü {tur:'zaman'} → ağ saati (Android 13+, SystemClock.currentNetworkTimeClock; kullanıcı
     değiştiremez) ya da HTTPS yanıtının Date başlığı; (2) web: sayfanın kendi adresine HEAD isteği → sunucunun Date başlığı.
     Doğrulanan zaman oturum içinde performance.now() ile ilerletilir (cihaz saati oturum içinde değiştirilse de etkilenmez).
     Kayıt dk-zaman62 = {v:1, t (doğrulanan ms), c (o andaki cihaz ms), kaynak, gun, fark (cihaz − doğrulanan)}.
   GÜN SAYIMI (V61.Yolculuk üzerine):
     • Doğrulanmış zaman varsa gün internet saatine göre; cihaz saati 10 dk'dan fazla farklıysa kartta uyarı.
     • Yoksa gün “bekleyen” (r.bekleyen) olarak kaydedilir. Ödüle geçici olarak yalnız son doğrulanan günden sonraki
       ilk 3 gün sayılır (V62.Zaman.GECICI); fazlası doğrulanana kadar beklemede kalır (sınırsız ilerleme yok).
     • Doğrulama gelince: bugüne kadarki bekleyen günler onaylanır; doğrulanan günden İLERİ tarihli olanlar silinir (r.silinen).
   ÖDÜL SİSTEMİ DURDURULDUYSA (politika odulSistemi:false): o gün r.kapali'ya yazılır; kapalı günler hiçbir ödül hesabına
     (toplam, seri, 15 günlük hak) GİRMEZ — sistem açılınca geriye dönük ödül verilmez. Önceden kazanılanlar silinmez.
   V61 kuralları (15 gün art arda → hak, haktan sonraki ilk giriş → Altın, kilometre taşları) aynı. */
(function () {
  if (!window.V61 || !V61.Yolculuk) return;
  const V62 = window.V62 = window.V62 || {};
  const {Yolculuk: Y, Erisim: E, Kim: K, ls, gunStr, gn, ga} = V61;
  const Z = V62.Zaman = {K: 'dk-zaman62', ESIK: 10 * 60e3, GECICI: 3, _oturum: null};

  /* ---------- 1. güvenilir zaman ---------- */
  Z.kayit = () => { const r = ls.al(Z.K); return r && r.v === 1 ? r : null; };
  Z.guvenli = () => !!Z._oturum;
  Z.simdi = () => (Z._oturum ? Z._oturum.t + (performance.now() - Z._oturum.p) : Date.now());
  Z.fark = () => (Z._oturum ? Date.now() - Z.simdi() : 0);
  Z.kopru = (ms) => new Promise((ok) => {
    try {
      if (!(V51.Android && V51.Android.mi() && window.DKAndroid)) return ok(null);
      const z = setTimeout(() => { Z._kb = null; ok(null); }, ms || 7000);
      Z._kb = (o) => { clearTimeout(z); Z._kb = null; ok(o); };
      window.DKAndroid.postMessage(JSON.stringify({tur: 'zaman'}));
    } catch (x) { ok(null); }
  });
  try { if (V51.Android && V51.Android.mi() && window.DKAndroid) window.DKAndroid.addEventListener('message', (ev) => { let o; try { o = JSON.parse(ev.data); } catch (x) { return; } if (o && o.tur === 'zaman' && Z._kb) Z._kb(o); }); } catch (x) {}
  Z.al = async function () {
    const o = await Z.kopru();
    if (o && o.ok && (o.ag || o.http)) return {t: +(o.ag || o.http), kaynak: o.ag ? 'android-ag-saati' : 'android-internet'};
    if (/^https?:$/.test(location.protocol) && !(V51.Android && V51.Android.mi())) {
      try {
        const t0 = performance.now(), r = await fetch(location.href.split('#')[0], {method: 'HEAD', cache: 'no-store'}), d = r.headers.get('date');
        const ms = d ? Date.parse(d) : NaN;
        if (!isNaN(ms)) return {t: ms + (performance.now() - t0) / 2, kaynak: 'sayfa-sunucusu'};
      } catch (x) {}
    }
    return null;
  };
  Z.dogrula = function () {
    if (Z._bek) return Z._bek;
    Z._bek = (async () => {
      try {
        const x = await Z.al(); if (!x) return false;
        Z._oturum = {t: x.t, p: performance.now(), kaynak: x.kaynak};
        ls.yaz(Z.K, {v: 1, t: Math.round(x.t), c: Date.now(), kaynak: x.kaynak, gun: gunStr(x.t), fark: Date.now() - Math.round(x.t)});
        const once = JSON.stringify(Y.rec()); Y.kaydet();
        if (JSON.stringify(Y.rec()) !== once) { try { draw(); } catch (e) {} }
        return true;
      } catch (e) { return false; } finally { Z._bek = null; }
    })();
    return Z._bek;
  };

  /* ---------- 2. gün kaynakları ---------- */
  const uniq = (L) => [...new Set(L)].sort();
  // ödüle sayılan günler: (sunucu günleri ya da onaylı + pencere içindeki bekleyen) − kapalı günler
  Y.odulGunleri = function (r) {
    let G;
    if (E.adres() && r.sgunT && r.sgun.length && (gn(gunStr(Z.simdi())) - gn(r.sgunT.slice(0, 10)) <= 3)) G = uniq([...r.sgun, ...r.gunler.filter((g) => g > r.sgun[r.sgun.length - 1])]);
    else {
      const sinir = gn(Y.taban(r)) + Z.GECICI;
      G = uniq([...r.gunler, ...(r.bekleyen || []).filter((g) => gn(g) <= sinir)]);
    }
    const kap = new Set(r.kapali || []);
    return G.filter((g) => !kap.has(g));
  };
  Y.kaynakGunler = Y.odulGunleri;
  // geçici sayım penceresinin tabanı: son doğrulanan gün; yoksa son onaylı gün; o da yoksa ilk bekleyen gün
  Y.taban = (r) => r.zg || (r.gunler.length ? r.gunler[r.gunler.length - 1] : ((r.bekleyen || [])[0] || gunStr(Z.simdi())));
  const tamam0 = (r) => { r.bekleyen = Array.isArray(r.bekleyen) ? r.bekleyen : []; r.kapali = Array.isArray(r.kapali) ? r.kapali : []; r.silinen = +r.silinen || 0; return r; };
  const rec0 = Y.rec; Y.rec = (id) => tamam0(rec0(id));
  const bir0 = Y.birlestir;
  Y.birlestir = function (a, b) { const o = tamam0(bir0(a, b)); a = tamam0(Object.assign({}, a || {})); b = tamam0(Object.assign({}, b || {})); o.bekleyen = uniq([...a.bekleyen, ...b.bekleyen]).filter((g) => !o.gunler.includes(g)); o.kapali = uniq([...a.kapali, ...b.kapali]); o.zg = [a.zg, b.zg].filter(Boolean).sort().pop() || ''; o.silinen = Math.max(a.silinen, b.silinen); return o; };
  Y.ozet = function (r) {
    r = r || Y.rec(); const G = Y.odulGunleri(r), R = Y.seriler(G), bugun = gunStr(Z.simdi()), bg = gn(bugun);
    const son = R[R.length - 1], seri = son && son[1] >= bg - 1 ? son[1] - son[0] + 1 : 0, enUzun = R.reduce((m, x) => Math.max(m, x[1] - x[0] + 1), 0);
    let hak = r.altin.hak; if (!hak) { const s = R.find((x) => x[1] - x[0] + 1 >= Y.ESIK); if (s) hak = ga(s[0] + Y.ESIK - 1); }
    const sinir = gn(Y.taban(r)) + Z.GECICI, bek = (r.bekleyen || []).filter((g) => !r.gunler.includes(g));
    return {G, R, toplam: G.length, seri, enUzun, hak, kazan: r.altin.kazan, bugunVar: G.includes(bugun), bugun,
      tumGun: uniq([...r.gunler, ...bek]).length, bekleyen: bek.length, bekleyenBekliyor: bek.filter((g) => gn(g) > sinir).length, kapali: (r.kapali || []).length};
  };

  /* ---------- 3. ödül hesabı (V61 ile aynı koşullar; kapalı günler ve sistem kapalıyken hiçbir ödül yok) ---------- */
  const KT = V61.KATALOG;
  const sahipMi = (r, x) => !!(r.sahip[x.tur] && r.sahip[x.tur][x.id]);
  const kosulTamam = (r, o, x) => {
    const k = x.kosul; if (!k) return false;
    if (k.tur === 'baslangic') return o.toplam >= 1;
    if (k.tur === 'toplam') return o.toplam >= k.n;
    if (k.tur === 'seri') return o.enUzun >= k.n;
    if (k.tur === 'altin') return !!r.altin.kazan;
    if (k.tur === 'kesif') return Object.keys(r.kesif).length >= k.n;
    if (k.tur === 'koleksiyon') return Object.values(r.sahip).reduce((s, v) => s + Object.keys(v).length, 0) >= k.n;
    if (k.tur === 'sandik') return Object.values(r.sandik).some((s) => s.acildi);
    if (k.tur === 'haftasonu') return o.G.some((g) => { const d = new Date(gn(g) * 864e5).getUTCDay(); return d === 6 && o.G.includes(ga(gn(g) + 1)); });
    if (k.tur === 'donus') return o.G.some((g, i) => i > 0 && gn(g) - gn(o.G[i - 1]) >= 8);
    return false;
  };
  V62.kosulTamam = kosulTamam;
  Y.hesapla = function (r) {
    tamam0(r);
    const p = E.pol(), o = Y.ozet(r), bugun = o.bugun;
    if (o.hak && !r.altin.hak) r.altin.hak = o.hak;
    if (!p.odulSistemi) return r;                                     // durdurulmuşken hiçbir ödül verilmez
    if (r.altin.hak && !r.altin.kazan && p.odulAltin && o.bugunVar && bugun > r.altin.hak) { r.altin.kazan = bugun; r.yeni.push(['altin', 'mod']); }
    for (let t = 0; t < 3; t++) { let yeni = 0; KT.forEach((x) => { if (!x.sandik && kosulTamam(r, o, x) && Y.ver(r, x, bugun)) yeni++; }); if (!yeni) break; }
    V61.SANDIK.forEach((n) => { if (o.toplam >= n && !r.sandik[n]) { r.sandik[n] = {t: bugun, acildi: '', odul: null}; r.yeni.push(['sandik', String(n)]); } });
    return r;
  };

  /* ---------- 4. günlük kayıt ---------- */
  Y.kaydet = function () {
    try {
      Y.hesapGecisi();
      const now = Date.now(), r = Y.rec(), guv = Z.guvenli();
      if (!guv && r.maxT && now < r.maxT - Z.ESIK) { r.saat = (r.saat || 0) + 1; r.saatSon = new Date(now).toISOString(); Y.yaz(r); Y.durumSaat = true; return 'saat'; }
      Y.durumSaat = false;
      const t = guv ? Z.simdi() : now, g = gunStr(t);
      if (guv) {
        r.maxT = Math.round(t);                                         // gerçek zamanı biliyoruz: ileri alınmış eski sınır düzelir
        const ileri = r.bekleyen.filter((d) => d > g);
        if (ileri.length) r.silinen = (r.silinen || 0) + ileri.length;
        r.bekleyen.filter((d) => d <= g).forEach((d) => { if (!r.gunler.includes(d)) r.gunler.push(d); });
        r.bekleyen = [];
        const ileriOnay = r.gunler.filter((d) => d > g);                // doğrulanan günden ileri tarihli onaylı gün olamaz
        if (ileriOnay.length) { r.silinen = (r.silinen || 0) + ileriOnay.length; r.gunler = r.gunler.filter((d) => d <= g); }
        if (!r.gunler.includes(g)) r.gunler.push(g);
        r.gunler.sort(); if (r.gunler.length > 800) r.gunler = r.gunler.slice(-800);
        r.zg = g;
      } else {
        r.maxT = Math.max(r.maxT || 0, now);
        if (!r.gunler.includes(g) && !r.bekleyen.includes(g)) { r.bekleyen.push(g); r.bekleyen.sort(); }
      }
      if (!E.pol().odulSistemi && !r.kapali.includes(g)) { r.kapali.push(g); r.kapali.sort(); }
      Y.hesapla(r); Y.yaz(r); E.isaret();
      return 'ok';
    } catch (x) { console.warn('[V62] yolculuk', x); return 'hata'; }
  };

  /* ---------- 5. kart uyarıları ---------- */
  try {
    const U = V61.Odul, k0 = U.kartHTML;
    U.kartHTML = function () {
      let h = k0.apply(this, arguments); const r = Y.rec(), o = Y.ozet(r), L = [];
      if (!Z.guvenli() && o.bekleyenBekliyor) L.push(`İnternete bağlanınca bekleyen ${o.bekleyenBekliyor} giriş günün sayılacak.`);
      else if (!Z.guvenli() && o.bekleyen) L.push('Saat internetle doğrulanamadı; bugünkü giriş geçici olarak sayıldı.');
      if (Z.guvenli() && Math.abs(Z.fark()) > Z.ESIK) L.push('Cihaz saatin internet saatinden farklı; günler internet saatine göre sayılıyor.');
      if (r.silinen) L.push(`İleri tarihli ${r.silinen} giriş günü internet saatiyle doğrulanamadığı için sayılmadı.`);
      if (o.kapali && E.pol().odulSistemi) L.push(`Ödül sistemi durdurulduğu ${o.kapali} gün ödüle sayılmadı.`);
      if (!L.length) return h;
      return h.replace('<div class="ay61-a">', L.map((x) => `<small class="ay61-uy">${V61.e(x)}</small>`).join('') + '<div class="ay61-a">');
    };
  } catch (x) {}

  /* ---------- 6. başlangıç ---------- */
  Y.kaydet();
  setTimeout(() => { Z.dogrula(); }, 600);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') Z.dogrula(); });
  setInterval(() => { if (!Z.guvenli()) Z.dogrula(); }, 15 * 60e3);
})();
