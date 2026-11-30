/* ===================== V61.0 (1/4): kimlik, Altın Mod erişim politikası, Altın Yolculuk ve ödül motoru, kullanım ölçümü =====================
   ERİŞİM (V61.Erisim) — Altın'a erişim türleri birbirinden ayrı tutulur ve tek yerde çözülür (E.durum()):
     1. editör önizlemesi (V53, değişmedi)  2. genel kilit (kilit:true → kimse giremez; kazanılmış haklar SİLİNMEZ)
     3. kullanıcıya özel engel  4. editörün genel açması (genel:'acik')  5. kullanıcıya özel izin
     6. 15 günlük giriş ödülü (kalıcı hak: dk-odul61 › altin.kazan)  7. abonelik (ileride; şimdilik hep yok: E.abonelik)
   Politika = {v, t, genel:'acik'|'kapali', kilit, odulAltin, odulSistemi, kullanicilar:{KOD:'ver'|'engel'}}. Kaynaklar:
     gömülü (derlemede tools/v61/politika.json) · sunucu (adres varsa GET /api/altin/politika) · bu cihaz (editör, dk-altinpol61).
     En yeni zaman damgalı (t) olan geçerlidir. Sunucu yokken editör kararı yalnız onun cihazında geçerlidir (ekranda yazar).
   ALTIN YOLCULUK (V61.Yolculuk) — kayıt dk-odul61 = {v:1, aktif, h:{<hesap>: kayıt}}; kayıt hesap başına (misafir | g:…):
     {gunler:[YYYY-MM-DD], sgun:[sunucu günleri], sgunT, maxT, saat, altin:{hak, kazan}, sahip:{rozet|palet|avatar|cerceve|isimlik|unvan:{id:gün}},
      sandik:{<gün>:{t, acildi, odul}}, secili:{palet, avatar, cerceve, isimlik, unvan, vitrin:[]}, kesif:{}, yeni:[[tur,id]]}
     • Takvim günü (cihazın yerel günü) bir kez sayılır. Saat geri alınmışsa (şimdiki zaman, görülen en ileri zamandan
       10 dk'dan fazla geride) gün sayılmaz, saat düzelene kadar beklenir. Sunucu bağlıyken sunucunun kendi saatiyle
       tuttuğu günler esas alınır (POST /api/olay yanıtı).
     • 15 gün art arda → hak (altin.hak = 15. gün). Haktan SONRAKİ ilk giriş gününde Altın Mod açılır (altin.kazan, kalıcı).
       Seri bozulsa da hak ve kazanılan ödüller kalır. odulAltin kapalıyken hak bekler, açılınca sonraki girişte verilir.
       odulSistemi kapalıyken günler kaydedilir ama hiçbir ödül verilmez; açılınca ulaşılmış hedefler verilir.
     • Giriş ödülleri yalnız kozmetik ve kişisel koleksiyondur; öğrenme ilerlemesine/puana/sorulara hiçbir etkisi yoktur.
   ÖLÇÜM (V61.Olcum) — dk-olcum61 = {v:1, g:{gün:{a açılış, o oturum, s süre sn, se/sa Elmas/Altın sn, b:{bölüm:n}}}}
     (cihaz düzeyi, 120 gün). Sunucu adresi varsa son 3 gün POST /api/olay ile gönderilir (değerler toplanmaz, en büyüğü
     alınır: yeniden gönderim çift saymaz). Kimlik: Google hesabının özeti (g:…) ya da cihazın anonim kimliği (a:…, dk-anon61). */
(function () {
  if (typeof V39 === 'undefined' || !window.V51 || !V51.Altin) return;
  const V61 = window.V61 = window.V61 || {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  V61.surum = 0;   // V61 kayıtları her yazıldığında artar: erişim durumu önbelleği (V39.on her okunuşta buraya gelir)
  const ls = {al: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } }, yaz: (k, v) => { V61.surum++; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }};
  V61.e = e; V61.ls = ls;
  const gunStr = V61.gunStr = (t) => { const d = new Date(t == null ? Date.now() : t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const gn = V61.gn = (g) => Math.round(Date.UTC(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8, 10)) / 864e5);
  const ga = V61.ga = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  // FNV-1a (64 bit, iki 32 bit yarım) — güvenlik için değil, kimliği kısaltmak ve sandık seçimini sabitlemek için
  const fnv = V61.fnv = (s) => { let a = 0x811c9dc5, b = 0x050c5d1f; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ (c + i), 16777619) >>> 0; } return ('0000000' + a.toString(16)).slice(-8) + ('0000000' + b.toString(16)).slice(-8); };

  /* ---------- 1. kimlik ---------- */
  const K = V61.Kim = {};
  K.anon = () => { let r = ls.al('dk-anon61'); if (!r || r.v !== 1 || !/^[0-9a-f]{16,32}$/.test(r.id || '')) { let id = ''; try { const u = new Uint8Array(12); crypto.getRandomValues(u); id = [...u].map((x) => x.toString(16).padStart(2, '0')).join(''); } catch (x) { id = fnv(String(Math.random()) + Date.now()) + fnv(String(performance.now())).slice(0, 8); } r = {v: 1, id, t: new Date().toISOString()}; ls.yaz('dk-anon61', r); } return r.id; };
  K.hesap = () => { try { return V53.Hesap.id(); } catch (x) { return 'misafir'; } };
  K.istat = () => { const h = K.hesap(); if (h === 'misafir') return 'a:' + K.anon(); const o = h.slice(2); return 'g:' + (/^[A-Za-z0-9_-]{8,80}$/.test(o) ? o : fnv('g|' + o) + fnv('h|' + o)); };
  const ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  K.kod = (k) => { const h = fnv('kod|' + (k || K.istat())); let s = ''; for (let i = 0; i < 8; i++) s += ALF[parseInt(h.slice(i * 2, i * 2 + 2), 16) % 32]; return s; };
  K.kodGoster = (k) => { const s = K.kod(k); return s.slice(0, 4) + '-' + s.slice(4); };

  /* ---------- 2. erişim politikası ---------- */
  const E = V61.Erisim = {K: 'dk-altinpol61', KS: 'dk-altinpol61-s'};
  E.GOMULU = /*POLITIKA61*/{v: 1, t: 0, genel: 'kapali', kilit: false, odulAltin: true, odulSistemi: true, kullanicilar: {}}/*POLITIKA61*/;
  E.abonelik = () => false;                                   // ileride ücretli erişim buraya bağlanır (ödül haklarından ayrı)
  E.adres = () => { try { const o = V46.Hesap.oku(); return String(o.sunucu || '').replace(/\/+$/, ''); } catch (x) { return ''; } };
  const norm = (p, kaynak) => p && typeof p === 'object' ? {v: 1, t: +p.t || 0, genel: p.genel === 'acik' ? 'acik' : 'kapali', kilit: !!p.kilit, odulAltin: p.odulAltin !== false, odulSistemi: p.odulSistemi !== false, kullanicilar: (p.kullanicilar && typeof p.kullanicilar === 'object') ? p.kullanicilar : {}, kullanici: p.kullanici || null, kaynak} : null;
  E.kaynaklar = () => [norm(E.GOMULU, 'gomulu'), norm(ls.al(E.KS), 'sunucu'), norm(ls.al(E.K), 'cihaz')].filter(Boolean);
  E.pol = () => E.kaynaklar().reduce((a, b) => (b.t > a.t ? b : a));
  E.kullaniciKaydi = (p) => { const kod = K.kod(); return p.kaynak === 'sunucu' ? (p.kullanici || null) : (p.kullanicilar[kod] || null); };
  let memo = null;
  E.durum = function () { if (memo && memo.s === V61.surum) return memo.d; const d = E.hesapla(); memo = {s: V61.surum, d}; return d; };
  E.hesapla = function () {
    const p = E.pol(), u = E.kullaniciKaydi(p);
    if (p.kilit) return {izin: false, neden: 'kilit', p};
    if (u === 'engel') return {izin: false, neden: 'engel', p};
    if (p.genel === 'acik') return {izin: true, neden: 'genel', p};
    if (u === 'ver') return {izin: true, neden: 'ozel', p};
    try { if (V61.Yolculuk && V61.Yolculuk.rec().altin.kazan) return {izin: true, neden: 'odul', p}; } catch (x) {}
    if (E.abonelik()) return {izin: true, neden: 'abonelik', p};
    return {izin: false, neden: 'yok', p};
  };
  E.izin = () => { try { return E.durum().izin; } catch (x) { return false; } };
  const A = V51.Altin, ak0 = A.acikMi;
  A.acikMi = function () { return ak0.apply(this, arguments) || E.izin(); };
  E._son = null;
  E.isaret = function (ciz) {
    const iz = A.acikMi();
    try { document.documentElement.toggleAttribute('data-altin-kapali', !iz); } catch (x) {}
    if (E._son !== null && E._son !== iz && ciz !== false) { try { draw(); } catch (x) {} }
    E._son = iz;
  };
  E.cek = async function () {
    const u = E.adres(); if (!u) return {ok: false, neden: 'sunucu yok'};
    try {
      const r = await fetch(u + '/api/altin/politika?k=' + K.kod(), {headers: {'Content-Type': 'application/json'}}); const j = await r.json();
      if (r.status !== 200) throw new Error(j.hata || r.status);
      ls.yaz(E.KS, Object.assign({}, j, {alindi: new Date().toISOString()})); E.isaret(); return {ok: true};
    } catch (x) { return {ok: false, neden: String(x.message || x)}; }
  };
  // editör: kaydet (bu cihaz + varsa sunucu)
  E.kaydet = async function (p) {
    if (!(typeof V38 !== 'undefined' && V38.edOk())) return {ok: false, neden: 'Editör oturumu yok.'};
    const t = Date.now(), y = {v: 1, t, genel: p.genel === 'acik' ? 'acik' : 'kapali', kilit: !!p.kilit, odulAltin: p.odulAltin !== false, odulSistemi: p.odulSistemi !== false, kullanicilar: Object.assign({}, p.kullanicilar || {})};
    ls.yaz(E.K, y);
    let sun = {ok: false, neden: 'Sunucu adresi yok: karar yalnız bu cihazda geçerli.'};
    const u = E.adres(), o = (() => { try { return V46.Hesap.oku(); } catch (x) { return {}; } })();
    if (u && o.oturum) {
      try {
        const r = await fetch(u + '/api/altin/politika', {method: 'PUT', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + o.oturum}, body: JSON.stringify(y)}); const j = await r.json();
        if (r.status === 200) { ls.yaz(E.K, Object.assign({}, y, {t: j.t})); sun = {ok: true}; } else sun = {ok: false, neden: j.hata || ('sunucu ' + r.status)};
      } catch (x) { sun = {ok: false, neden: 'Sunucuya ulaşılamadı: ' + (x.message || x)}; }
    } else if (u) sun = {ok: false, neden: 'Sunucuya yazmak için editör hesabıyla Google oturumu gerekir; karar şimdilik yalnız bu cihazda.'};
    E.isaret(); try { V61.Yolculuk.kaydet(); } catch (x) {}
    return {ok: true, sunucu: sun};
  };

  /* ---------- 3. katalog (kozmetik ve rozetler) ---------- */
  // kosul: {tur:'baslangic'} | {tur:'toplam', n} toplam giriş günü | {tur:'seri', n} art arda gün | {tur:'altin'} | {tur:'kesif', n} farklı bölüm
  //        | {tur:'koleksiyon', n} | {tur:'haftasonu'} | {tur:'donus'} | {tur:'sandik'} ilk sandık | {sandik:true} yalnız sandıktan
  const KT = V61.KATALOG = [
    {tur: 'palet', id: 'p61-obsidyen', ad: 'Obsidyen', ack: 'Mat antrasit, ölçülü altın', kosul: {tur: 'baslangic'}},
    {tur: 'palet', id: 'p61-inci', ad: 'İnci', ack: 'Fildişi ve açık krem', kosul: {tur: 'toplam', n: 7}},
    {tur: 'palet', id: 'p61-zumrut', ad: 'Zümrüt', ack: 'Derin yeşil, altın detaylar', kosul: {tur: 'toplam', n: 16}},
    {tur: 'palet', id: 'p61-gece', ad: 'Gece', ack: 'Gece laciverti, metalik altın', kosul: {tur: 'toplam', n: 30}},
    {tur: 'palet', id: 'p61-bordo', ad: 'Bordo', ack: 'Derin bordo, bronz detaylar', kosul: {tur: 'toplam', n: 60}},
    {tur: 'palet', id: 'p61-bronz', ad: 'Bronz', ack: 'Sıcak toprak, bronz vurgular', kosul: {tur: 'toplam', n: 90}},
    {tur: 'rozet', id: 'ilk-adim', ad: 'İlk Adım', ack: 'Uygulamaya ilk giriş', kosul: {tur: 'baslangic'}},
    {tur: 'rozet', id: 'istikrar', ad: 'İstikrar', ack: '7 gün art arda giriş', kosul: {tur: 'seri', n: 7}},
    {tur: 'rozet', id: 'altin-yolcu', ad: 'Altın Yolcu', ack: 'Altın Yolculuk ile Altın Mod’u kazanmak', kosul: {tur: 'altin'}},
    {tur: 'rozet', id: 'kasif', ad: 'Kâşif', ack: 'Uygulamanın 6 farklı bölümünü ziyaret etmek', kosul: {tur: 'kesif', n: 6}},
    {tur: 'rozet', id: 'sadik', ad: 'Sadık Yolcu', ack: 'Toplam 30 gün giriş', kosul: {tur: 'toplam', n: 30}},
    {tur: 'rozet', id: 'uzun', ad: 'Uzun Yolcu', ack: 'Toplam 60 gün giriş', kosul: {tur: 'toplam', n: 60}},
    {tur: 'rozet', id: 'sandikci', ad: 'Sandık Açan', ack: 'İlk ödül sandığını açmak', kosul: {tur: 'sandik'}},
    {tur: 'rozet', id: 'koleksiyoncu', ad: 'Özel Koleksiyoncu', ack: 'Koleksiyonda 15 ödül', kosul: {tur: 'koleksiyon', n: 15}},
    {tur: 'rozet', id: 'haftasonu', ad: 'Hafta Sonu Yolcusu', ack: 'Bir hafta sonunun iki gününde de uğramak', ipucu: 'Sürpriz başarı · hafta sonuyla ilgili', gizli: true, kosul: {tur: 'haftasonu'}},
    {tur: 'rozet', id: 'donus', ad: 'Yeniden Merhaba', ack: 'En az 7 günlük aradan sonra geri dönmek', ipucu: 'Sürpriz başarı · ara verdikten sonra', gizli: true, kosul: {tur: 'donus'}},
    {tur: 'avatar', id: 'kitap', ad: 'Kitap', kosul: {tur: 'baslangic'}},
    {tur: 'avatar', id: 'kalem', ad: 'Kalem', kosul: {tur: 'baslangic'}},
    {tur: 'avatar', id: 'yaprak', ad: 'Yaprak', kosul: {tur: 'toplam', n: 14}},
    {tur: 'avatar', id: 'dag', ad: 'Dağ', kosul: {tur: 'toplam', n: 25}},
    {tur: 'avatar', id: 'dalga', ad: 'Dalga', kosul: {tur: 'toplam', n: 45}},
    {tur: 'avatar', id: 'agac', ad: 'Ağaç', sandik: true},
    {tur: 'avatar', id: 'kus', ad: 'Kuş', sandik: true},
    {tur: 'avatar', id: 'fener', ad: 'Fener', sandik: true},
    {tur: 'cerceve', id: 'yalin', ad: 'Yalın', kosul: {tur: 'baslangic'}},
    {tur: 'cerceve', id: 'altin', ad: 'İnce Altın', kosul: {tur: 'toplam', n: 3}},
    {tur: 'cerceve', id: 'cift', ad: 'Çift Halka', kosul: {tur: 'toplam', n: 14}},
    {tur: 'cerceve', id: 'bronz', ad: 'Bronz', kosul: {tur: 'toplam', n: 45}},
    {tur: 'cerceve', id: 'hale', ad: 'Altın Hâle', kosul: {tur: 'altin'}},
    {tur: 'cerceve', id: 'inci', ad: 'İnci Dizisi', sandik: true},
    {tur: 'cerceve', id: 'zumrut', ad: 'Zümrüt', sandik: true},
    {tur: 'isimlik', id: 'sade', ad: 'Sade', kosul: {tur: 'baslangic'}},
    {tur: 'isimlik', id: 'serit', ad: 'Altın Şerit', kosul: {tur: 'toplam', n: 10}},
    {tur: 'isimlik', id: 'parsomen', ad: 'Parşömen', kosul: {tur: 'toplam', n: 25}},
    {tur: 'isimlik', id: 'murekkep', ad: 'Mürekkep', sandik: true},
    {tur: 'unvan', id: 'bilgi-yolcusu', ad: 'Bilgi Yolcusu', kosul: {tur: 'baslangic'}},
    {tur: 'unvan', id: 'istikrarli', ad: 'İstikrarlı Öğrenci', kosul: {tur: 'seri', n: 7}},
    {tur: 'unvan', id: 'altin-zihin', ad: 'Altın Zihin', kosul: {tur: 'altin'}},
    {tur: 'unvan', id: 'kavram-ustasi', ad: 'Kavram Ustası', sandik: true},
    {tur: 'unvan', id: 'basari-pesinde', ad: 'Başarı Peşinde', sandik: true}
  ];
  V61.SANDIK = [5, 12, 20, 40, 75, 100];             // toplam giriş günü hedefleri
  V61.TURAD = {palet: 'Renk paleti', rozet: 'Rozet', avatar: 'Avatar', cerceve: 'Profil çerçevesi', isimlik: 'İsimlik', unvan: 'Unvan'};
  V61.bul = (tur, id) => KT.find((x) => x.tur === tur && x.id === id);
  const KESIF = {home: 'ana', pdunya: 'ana', classes: 'ders', grade: 'ders', topic: 'ders', psinif: 'ders', punite: 'ders', pders: 'ders', pozet: 'ders', games: 'oyun', game: 'oyun', poyun: 'oyun', poyna: 'oyun', aoyun53: 'oyun', cark56: 'oyun', calis45: 'calis', acalis53: 'calis', pek: 'calis', pekbol: 'calis', dene: 'calis', test: 'calis', cards: 'calis', yanlis: 'calis', exams: 'calis', atlas57: 'atlas', kavram: 'atlas', kisi: 'atlas', links: 'atlas', sd: 'sd', profil46: 'profil', ayar47: 'profil', pilerleme: 'profil', search: 'arama'};
  V61.KESIF = KESIF;

  /* ---------- 4. Altın Yolculuk ---------- */
  const Y = V61.Yolculuk = {K: 'dk-odul61', ESIK: 15};
  const bos = () => ({gunler: [], sgun: [], sgunT: '', maxT: 0, saat: 0, altin: {hak: '', kazan: ''}, sahip: {rozet: {}, palet: {}, avatar: {}, cerceve: {}, isimlik: {}, unvan: {}}, sandik: {}, secili: {palet: '', avatar: 'kitap', cerceve: 'yalin', isimlik: 'sade', unvan: 'bilgi-yolcusu', vitrin: []}, kesif: {}, yeni: []});
  const tamam = (r) => { const b = bos(); r = Object.assign(b, r || {}); r.altin = Object.assign(bos().altin, r.altin || {}); r.sahip = Object.assign(bos().sahip, r.sahip || {}); r.secili = Object.assign(bos().secili, r.secili || {}); ['gunler', 'sgun', 'yeni'].forEach((k) => { if (!Array.isArray(r[k])) r[k] = []; }); ['sandik', 'kesif'].forEach((k) => { if (!r[k] || typeof r[k] !== 'object') r[k] = {}; }); return r; };
  Y.tum = () => { const r = ls.al(Y.K); return r && r.v === 1 && r.h ? r : {v: 1, aktif: '', h: {}}; };
  Y.rec = (id) => tamam(Y.tum().h[id || K.hesap()]);
  Y.yaz = (r, id) => { const t = Y.tum(); t.h[id || K.hesap()] = r; ls.yaz(Y.K, t); };
  const enKucuk = (a, b) => (!a ? b || '' : !b ? a : (a < b ? a : b));
  Y.birlestir = function (a, b) {
    a = tamam(a); b = tamam(b); const o = tamam(a);
    o.gunler = [...new Set([...a.gunler, ...b.gunler])].sort().slice(-800);
    o.sgun = [...new Set([...a.sgun, ...b.sgun])].sort().slice(-800); o.sgunT = a.sgunT > b.sgunT ? a.sgunT : b.sgunT;
    o.maxT = Math.max(a.maxT || 0, b.maxT || 0); o.saat = Math.max(a.saat || 0, b.saat || 0);
    o.altin = {hak: enKucuk(a.altin.hak, b.altin.hak), kazan: enKucuk(a.altin.kazan, b.altin.kazan)};
    Object.keys(o.sahip).forEach((t) => { const x = Object.assign({}, b.sahip[t] || {}); Object.entries(a.sahip[t] || {}).forEach(([k, v]) => { x[k] = enKucuk(x[k], v); }); o.sahip[t] = x; });
    o.sandik = Object.assign({}, b.sandik, a.sandik); Object.keys(b.sandik).forEach((n) => { if (!a.sandik[n]?.acildi && b.sandik[n]?.acildi) o.sandik[n] = b.sandik[n]; });
    o.kesif = Object.assign({}, b.kesif, a.kesif); o.yeni = [];
    return o;
  };
  // gün listesinden seriler
  Y.seriler = function (G) {
    const L = [...new Set(G)].sort().map(gn); const R = []; let bas = null, onc = null;
    L.forEach((n) => { if (onc !== null && n === onc + 1) { onc = n; return; } if (bas !== null) R.push([bas, onc]); bas = onc = n; });
    if (bas !== null) R.push([bas, onc]);
    return R;   // [[başlangıç, bitiş] gün numarası]
  };
  Y.kaynakGunler = (r) => (E.adres() && r.sgunT && r.sgun.length && (gn(gunStr()) - gn(r.sgunT.slice(0, 10)) <= 3) ? [...new Set([...r.sgun, ...r.gunler.filter((g) => g > r.sgun[r.sgun.length - 1])])].sort() : r.gunler);
  Y.ozet = function (r) {
    r = r || Y.rec(); const G = Y.kaynakGunler(r), R = Y.seriler(G), bg = gn(gunStr());
    const son = R[R.length - 1], seri = son && son[1] >= bg - 1 ? son[1] - son[0] + 1 : 0, enUzun = R.reduce((m, x) => Math.max(m, x[1] - x[0] + 1), 0);
    let hak = r.altin.hak; if (!hak) { const s = R.find((x) => x[1] - x[0] + 1 >= Y.ESIK); if (s) hak = ga(s[0] + Y.ESIK - 1); }
    return {G, R, toplam: G.length, seri, enUzun, hak, kazan: r.altin.kazan, bugunVar: G.includes(gunStr()), bugun: gunStr()};
  };
  const sahipMi = (r, x) => !!(r.sahip[x.tur] && r.sahip[x.tur][x.id]);
  Y.sahipMi = (tur, id, r) => !!((r || Y.rec()).sahip[tur] || {})[id];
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
  Y.ver = function (r, x, bugun, kutla) { if (sahipMi(r, x)) return false; r.sahip[x.tur][x.id] = bugun; if (kutla !== false && !(x.kosul && x.kosul.tur === 'baslangic' && x.tur !== 'rozet')) r.yeni.push([x.tur, x.id]); return true; };
  // ödülleri hesapla (yalnız ödül sistemi açıkken)
  Y.hesapla = function (r) {
    const p = E.pol(), o = Y.ozet(r), bugun = o.bugun;
    if (o.hak && !r.altin.hak) r.altin.hak = o.hak;
    if (!p.odulSistemi) return r;
    if (r.altin.hak && !r.altin.kazan && p.odulAltin && o.bugunVar && bugun > r.altin.hak) { r.altin.kazan = bugun; r.yeni.push(['altin', 'mod']); }
    for (let tur = 0; tur < 3; tur++) { let yeni = 0; KT.forEach((x) => { if (!x.sandik && kosulTamam(r, o, x) && Y.ver(r, x, bugun)) yeni++; }); if (!yeni) break; }   // koleksiyon koşulu diğerlerine bağlı   // koleksiyon koşulu diğerlerine bağlı: üç tur
    V61.SANDIK.forEach((n) => { if (o.toplam >= n && !r.sandik[n]) { r.sandik[n] = {t: bugun, acildi: '', odul: null}; r.yeni.push(['sandik', String(n)]); } });
    return r;
  };
  Y.hesapGecisi = function () {
    const t = Y.tum(), cur = K.hesap();
    if (t.aktif && t.aktif !== cur && t.aktif === 'misafir' && cur !== 'misafir') {    // misafirken kazanılanlar hesaba taşınır
      t.h[cur] = Y.birlestir(t.h[cur], t.h.misafir); t.h.misafir = bos();
    }
    t.aktif = cur; ls.yaz(Y.K, t);
  };
  Y.kaydet = function () {
    try {
      Y.hesapGecisi();
      const now = Date.now(), r = Y.rec();
      if (r.maxT && now < r.maxT - 10 * 60e3) { r.saat = (r.saat || 0) + 1; r.saatSon = new Date(now).toISOString(); Y.yaz(r); Y.durumSaat = true; return 'saat'; }
      Y.durumSaat = false;
      r.maxT = Math.max(r.maxT || 0, now);
      const g = gunStr(now); if (!r.gunler.includes(g)) { r.gunler.push(g); r.gunler.sort(); if (r.gunler.length > 800) r.gunler = r.gunler.slice(-800); }
      Y.hesapla(r); Y.yaz(r); E.isaret();
      return 'ok';
    } catch (x) { console.warn('[V61] yolculuk', x); return 'hata'; }
  };
  Y.sunucuGunleri = function (G) {
    if (!Array.isArray(G)) return; const r = Y.rec(); r.sgun = G.filter((g) => /^\d{4}-\d{2}-\d{2}$/.test(g)).sort(); r.sgunT = new Date().toISOString(); Y.hesapla(r); Y.yaz(r); E.isaret();
  };
  Y.kesif = function (v) { const k = KESIF[v]; if (!k) return; const r = Y.rec(); if (r.kesif[k]) return; r.kesif[k] = gunStr(); Y.hesapla(r); Y.yaz(r); };
  // sandık: aday = sahip olunmayan sandık ödülleri; hepsi alındıysa ileride açılacak giriş ödülleri (erken açılır)
  Y.sandikAday = function (r) {
    let a = KT.filter((x) => x.sandik && !sahipMi(r, x));
    if (!a.length) a = KT.filter((x) => x.kosul && x.kosul.tur === 'toplam' && !sahipMi(r, x)).sort((x, y) => x.kosul.n - y.kosul.n).slice(0, 3);
    return a;
  };
  Y.sandikAc = function (n) {
    const r = Y.rec(), s = r.sandik[n]; if (!s) return null; if (s.acildi) return s;
    if (!E.pol().odulSistemi) return null;
    const a = Y.sandikAday(r), bugun = gunStr();
    const x = a.length ? a[parseInt(fnv(K.istat() + ':' + n).slice(0, 8), 16) % a.length] : null;
    if (x) { r.sahip[x.tur][x.id] = bugun; s.odul = [x.tur, x.id]; } else s.odul = null;
    s.acildi = bugun; Y.hesapla(r); Y.yaz(r); return s;
  };
  Y.sec = function (tur, id) {
    const r = Y.rec();
    if (tur === 'vitrin') { const v = r.secili.vitrin.filter((x) => x !== id); if (v.length === r.secili.vitrin.length && Y.sahipMi('rozet', id, r)) v.push(id); r.secili.vitrin = v.slice(-3); }
    else if (id === '' || Y.sahipMi(tur, id, r)) r.secili[tur] = id;
    else return false;
    Y.yaz(r); return true;
  };
  // bir sonraki ödül (en yakın hedef)
  Y.sonraki = function (r) {
    r = r || Y.rec(); const o = Y.ozet(r), L = [];
    if (!r.altin.kazan && E.pol().odulAltin && !(E.durum().neden === 'genel')) {
      const kalan = o.hak ? (o.bugunVar && o.bugun === o.hak ? 1 : 0) : Y.ESIK - o.seri + 1;
      L.push({ad: 'Altın Mod', kalan, altin: true});
    }
    KT.forEach((x) => { if (sahipMi(r, x) || !x.kosul) return; if (x.kosul.tur === 'toplam') L.push({ad: x.ad, tur: x.tur, kalan: x.kosul.n - o.toplam}); if (x.kosul.tur === 'seri') L.push({ad: x.ad, tur: x.tur, kalan: x.kosul.n - o.seri}); });
    V61.SANDIK.forEach((n) => { if (!r.sandik[n]) L.push({ad: 'Ödül sandığı', tur: 'sandik', kalan: n - o.toplam}); });
    return L.filter((x) => x.kalan > 0).sort((a, b) => a.kalan - b.kalan || (b.altin ? 1 : 0) - (a.altin ? 1 : 0))[0] || null;
  };
  Y.sayi = (r) => Object.values((r || Y.rec()).sahip).reduce((s, v) => s + Object.keys(v).length, 0);
  Y.hazirSandik = (r) => Object.entries((r || Y.rec()).sandik).filter(([, s]) => !s.acildi).map(([n]) => +n).sort((a, b) => a - b);

  /* ---------- 5. ölçüm ---------- */
  const O = V61.Olcum = {K: 'dk-olcum61', t0: 0, sonGizli: 0, sonBolum: ''};
  O.oku = () => { const r = ls.al(O.K); return r && r.v === 1 && r.g ? r : {v: 1, g: {}}; };
  O.gun = (r, g) => (r.g[g] = r.g[g] || {a: 0, o: 0, s: 0, se: 0, sa: 0, b: {}});
  O.yaz = (r) => { const L = Object.keys(r.g).sort(); if (L.length > 120) L.slice(0, L.length - 120).forEach((g) => delete r.g[g]); ls.yaz(O.K, r); };
  O.sure = function () {
    if (!O.t0) return; const now = Date.now(), dt = Math.max(0, Math.min(120, Math.round((now - O.t0) / 1000))); O.t0 = now; if (!dt) return;
    const r = O.oku(), d = O.gun(r, gunStr(now)); d.s += dt; if (V39.on) d.sa += dt; else d.se += dt; O.yaz(r);
  };
  O.acilis = function () { const r = O.oku(), d = O.gun(r, gunStr()); d.a++; d.o++; O.yaz(r); if (document.visibilityState !== 'hidden') O.t0 = Date.now(); };
  O.bolum = function (v) { const k = KESIF[v]; if (!k || k === O.sonBolum) return; O.sonBolum = k; const r = O.oku(), d = O.gun(r, gunStr()); d.b[k] = (d.b[k] || 0) + 1; O.yaz(r); };
  O.gonder = async function () {
    const u = E.adres(); if (!u) return {ok: false, neden: 'sunucu yok'};
    if (O._g) return O._g;
    O._g = (async () => {
      try {
        const r = O.oku(), bg = gn(gunStr()), G = {}; for (let i = 0; i < 4; i++) { const g = ga(bg - i); if (r.g[g]) G[g] = r.g[g]; }
        let s = 0; try { s = V53.Hesap.sinif(); } catch (x) {}
        const q = await fetch(u + '/api/olay', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({k: K.istat(), sinif: s || null, gunler: G})});
        const j = await q.json(); if (q.status !== 200) throw new Error(j.hata || q.status);
        Y.sunucuGunleri(j.gunler); return {ok: true, j};
      } catch (x) { return {ok: false, neden: String(x.message || x)}; } finally { O._g = null; }
    })();
    return O._g;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { O.sure(); O.t0 = 0; O.sonGizli = Date.now(); O.gonder(); }
    else {
      if (O.sonGizli && Date.now() - O.sonGizli > 30 * 60e3) { const r = O.oku(); O.gun(r, gunStr()).o++; O.yaz(r); }
      O.t0 = Date.now(); const once = Y.ozet().bugunVar; Y.kaydet(); if (!once) { try { draw(); } catch (x) {} } E.cek();
    }
  });
  setInterval(() => { if (document.visibilityState !== 'hidden') O.sure(); }, 30000);
  setInterval(() => { E.cek(); O.gonder(); }, 10 * 60e3);

  /* ---------- 6. hesapla bütünleşme (Google hesabına bağlı ödüller; sunucu eşitlemesi) ---------- */
  try {
    const H = V46.Hesap, M = H.birlestir, p0 = H.paket, u0 = H.uygula, h0 = M.hepsi;
    H.paket = function () { const p = p0.apply(this, arguments); p['dk-odul61'] = Object.assign(Y.rec(), {yeni: []}); return p; };
    H.uygula = function (p) { const r = u0.apply(this, arguments); try { if (p && p['dk-odul61']) { const b = Y.birlestir(Y.rec(), p['dk-odul61']); b.yeni = Y.rec().yeni; Y.yaz(b); } } catch (x) {} return r; };
    M.hepsi = function (a, b) { const o = h0.apply(this, arguments); o['dk-odul61'] = Y.birlestir((a || {})['dk-odul61'], (b || {})['dk-odul61']); return o; };
    const yz = H.yaz; H.yaz = function () { const r = yz.apply(this, arguments); V61.surum++; try { if (Y.tum().aktif !== K.hesap()) { Y.kaydet(); setTimeout(() => { try { draw(); } catch (x) {} }, 0); } } catch (x) {} return r; };
  } catch (x) { console.warn('[V61] hesap', x); }

  /* ---------- 7. başlangıç ---------- */
  Y.kaydet(); O.acilis();
  E._son = A.acikMi(); E.isaret(false);
  setTimeout(() => { E.cek(); O.gonder(); }, 1500);
})();
