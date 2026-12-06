/* ===================== V62.2: veri kayıtlarını sadeleştirme (V62.Sade) =====================
   İlke: öğrencinin ders çalışmasını kolaylaştıran özellikler kalır; öğrenciyi sürekli takip eden, gereksiz veri toplayan ve
   sunucu gerektiren sistemler ilk Play sürümünden çıkar. Bu yeni özellik değildir.
   • Çalışmam (Elmas calis45, Altın acalis53) ve “Sınıf sınıf ilerleme” (pilerleme) kaldırıldı: menülerden çıkar, rotalar ana sayfaya döner.
   • Takip kayıtları DONDURULUR (silinmez, dönüştürülmez): dk2 › prog, cards, wrong, mt, tests, gscore, ghist; dk-ilerleme39 › t, z;
     dk-calis45 (günlük sayaç); dk-olcum61 (kullanım ölçümü); Kütüphane bölüm kaydındaki süre/ilk deneme/kazanım sayacı (sure, ilk, kz).
     Diskte ne varsa aynen kalır; uygulama bunları artık okumaz ve yeni değer yazmaz. Oturum içinde test sonucu, yanlışları gözden
     geçirme, kart çevirme/karıştırma/Biliyorum–Tekrar Et çalışır; uygulama kapanınca bu oturum bilgisi sıfırlanır.
   • Kalanlar (cihazda): sınıf ve uygulama tercihleri, favoriler, ayarlar/tema, kaldığın yer (son açılan konu), Kütüphane'de açılan
     keşif alanları ve bulmaca durumları, oyun yıldızları, avatar/rozet/ödüller, Altın Yolculuk giriş günleri (dk-odul61).
   • Sunucu arayüzü normal kullanıcıdan gizlenir (Profilim › Sunucu ayarı, Google girişi kurulumu, anonim istatistik, sunucu silme
     düğmeleri, kullanıcı kodu; editörde Sunucu bağlantısı, İstatistikler, kullanıcıya özel erişim). Kodları duruyor; adres boş.
   Hesap değiştirme (V53 kasası) ve Android yedeğinden geri yükleme diskteki dondurulmuş değerleri aynen taşır. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const S = V62.Sade = {VER: 'V62.2'};
  const al = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } };
  const kopya = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- 1. dk2 takip alanları ---------- */
  S.DK2 = ['prog', 'cards', 'wrong', 'mt', 'tests', 'gscore', 'ghist'];
  S.arsiv = {};
  S.arsivAl = function () { const d = al('dk2') || {}, a = {}; S.DK2.forEach((k) => { if (d[k] !== undefined) a[k] = d[k]; }); S.arsiv = a; };
  S.oturum = function () {                       // bellekteki takip alanları boş başlar (Store'un ilk hâli gibi)
    S.DK2.forEach((k) => { if (k === 'prog' || k === 'cards') Store.ov[k] = {}; else delete Store.ov[k]; });
    Store._v = (Store._v || 0) + 1;
  };
  // Store.save bunu çağırır (derleme yaması): bellekteki takip alanları yerine diskteki (dondurulmuş) değerler yazılır
  S.disk = function (ov) {
    const o = Object.assign({}, ov);
    S.DK2.forEach((k) => { if (k in S.arsiv) o[k] = S.arsiv[k]; else delete o[k]; });
    return o;
  };

  /* ---------- 2. dk-ilerleme39: t (konu cevapları), z (ziyaretler) ---------- */
  S.ILR = ['t', 'z'];
  S.ilrArsiv = {}; S.ilrOt = {t: {}, z: {}};
  const ilrBol = (o) => { S.ilrArsiv = {}; S.ILR.forEach((k) => { if (o[k] !== undefined) S.ilrArsiv[k] = o[k]; o[k] = S.ilrOt[k]; }); return o; };
  const ilr0 = V39.ilr;
  V39.ilr = function () { if (V39._ilr) return V39._ilr; return ilrBol(ilr0.apply(this, arguments)); };
  V39.ilrSave = function () {
    try { const o = Object.assign({}, V39.ilr()); S.ILR.forEach((k) => { if (k in S.ilrArsiv) o[k] = S.ilrArsiv[k]; else delete o[k]; }); localStorage.setItem(V39.PK, JSON.stringify(o)); } catch (x) {}
  };

  /* ---------- 3. Kütüphane: süre, ilk deneme ve kazanım sayacı (keşifler, bulmacalar, oda, yıldız kalır) ---------- */
  S.KUT = 'kutuphane'; S.KUTA = ['sure', 'ilk', 'kz'];
  S.kutArsiv = {};
  const bos = (k) => (k === 'sure' ? 0 : {});
  const kutBol = (o) => {
    S.kutArsiv = {};
    const B = (o && o.oyunlar && o.oyunlar[S.KUT]) || {};
    Object.keys(B).forEach((b) => { const d = B[b]; if (!d || typeof d !== 'object') return; const a = S.kutArsiv[b] = {}; S.KUTA.forEach((k) => { if (k in d) a[k] = d[k]; d[k] = bos(k); }); });
    return o;
  };
  if (typeof V41 !== 'undefined' && V41.kayit) {
    const k0 = V41.kayit;
    V41.kayit = function () { if (V41._k) return V41._k; return kutBol(k0.apply(this, arguments)); };
    V41.kaydet = function () {
      try {
        const o = kopya(V41.kayit()), B = (o.oyunlar || {})[S.KUT] || {};
        Object.keys(B).forEach((b) => { const d = B[b], a = S.kutArsiv[b] || {}; if (!d || typeof d !== 'object') return; S.KUTA.forEach((k) => { if (k in a) d[k] = a[k]; else d[k] = bos(k); }); });
        localStorage.setItem(V41.K, JSON.stringify(o));
      } catch (e) { try { V41.uyar('kayıt yazılamadı', e); } catch (x) {} }
    };
  }

  /* ---------- 4. günlük sayaç (dk-calis45) ve kullanım ölçümü (dk-olcum61) yazılmaz ---------- */
  try { if (V45 && V45.Calis) V45.Calis.yaz = function () {}; } catch (x) {}
  try { if (window.V56 && V56.Hedef) V56.Hedef.yazHam = function () {}; } catch (x) {}
  try { if (window.V61 && V61.Olcum) { V61.Olcum.yaz = function () {}; V61.Olcum.gonder = async function () { return {ok: false, neden: 'kapalı (V62.2)'}; }; } } catch (x) {}
  try { if (V62.Hizmet) V62.Hizmet.gizlilik = () => ({v: 1, istat: false}); } catch (x) {}

  /* ---------- 5. kurulum: zaten okunmuş kayıtları böl; hesap değişince yeniden ---------- */
  S.kur = function () {
    S.arsivAl(); S.oturum();
    S.ilrOt = {t: {}, z: {}}; if (V39._ilr) ilrBol(V39._ilr);
    try { if (typeof V41 !== 'undefined' && V41._k) kutBol(V41._k); } catch (x) {}
  };
  S.kur();
  // hesap paketi diske yazıldıktan sonra: diskteki değerler yeni arşiv, bellek boş oturum (V46 H.uygula, V53 P.yukle)
  const sar = (o, ad) => { if (!o || typeof o[ad] !== 'function') return; const f0 = o[ad]; o[ad] = function () { const r = f0.apply(this, arguments); try { V39._ilr = null; if (typeof V41 !== 'undefined') V41._k = null; S.kur(); } catch (x) {} return r; }; };
  try { sar(V46.Hesap, 'uygula'); } catch (x) {}
  try { sar(V53.Hesap, 'yukle'); } catch (x) {}

  /* ---------- 6. kaldırılan ekranlar ---------- */
  S.KALDIR = ['calis45', 'acalis53', 'pilerleme'];
  const g0 = go;
  window.go = go = function (v) { if (S.KALDIR.includes(v)) return g0.call(this, 'home'); return g0.apply(this, arguments); };
  const d0 = draw;
  window.draw = draw = function () {
    if (S.KALDIR.includes(view)) view = V39.on ? 'pdunya' : 'home';
    const r = d0.apply(this, arguments); S.planla(); return r;
  };
  try { const e0 = V38.edGo; V38.edGo = function (o) { if (o && o.k === 'ist61') o = Object.assign({}, o, {k: ''}); return e0.call(this, o); }; } catch (x) {}
  try { const f0 = FC.bar; FC.bar = function (g) { return f0.apply(this, arguments).replace(/(<span>\d+ kart) · \d+ öğrenildi(<\/span>)/, '$1$2'); }; } catch (x) {}

  /* ---------- 7. çizimden sonra: ilerleme metinleri, sunucu ayarları, kullanıcıya özel erişim ---------- */
  S.temizle = function () {
    const Q = (s, f) => document.querySelectorAll(s).forEach(f);
    Q('.gh-hero p', (p) => { const t = p.textContent, y = t.replace(/\s*·\s*\d+ oynandı/, ''); if (y !== t) p.textContent = y; });
    Q('.sn55-ut > span:not(.p39-bar)', (p) => { const t = p.textContent, y = t.replace(/\s*·\s*\d+\s*\/\s*\d+ tamamlandı/, ''); if (y !== t) p.textContent = y; });
    Q('.h46-hesap p, .pr53 p', (p) => { if (!/[İi]lerlemen/.test(p.textContent)) return; p.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = n.textContent.replace(/İlerlemen/g, 'Verilerin').replace(/ilerlemen/g, 'verilerin'); }); });
    Q('details.p46-d', (d) => { if (d.querySelector('[onclick*="V46.Hesap.ayarlar"],[onclick*="V52.Google.ayar"]')) d.remove(); });
    Q('.ae61-k h3', (h) => {
      if (!/Kullanıcıya özel/.test(h.textContent)) return;
      let n = h.nextElementSibling; while (n && !n.classList.contains('ae61-b') && n.tagName !== 'H3') { const s = n.nextElementSibling; n.remove(); n = s; }
      h.remove();
    });
    Q('.ae61-d', (d) => { if (/Erişim türleri ayrı tutulur/.test(d.textContent) && !d.dataset.s622) { d.dataset.s622 = 1; d.querySelectorAll('span').forEach((s) => { s.textContent = s.textContent.replace(/ · 2\) kullanıcıya özel engel/, '').replace(/ · 4\) kullanıcıya özel izin/, ''); }); } });
  };
  S.planla = function () { if (S._p) return; S._p = requestAnimationFrame(() => { S._p = 0; try { S.temizle(); } catch (x) {} }); };
  try { new MutationObserver(S.planla).observe(document.getElementById('app') || document.body, {childList: true, subtree: true}); } catch (x) {}

  /* ---------- 8. Profilim › Gizlilik ve verilerim (yalnız cihaz) ---------- */
  try {
    const H = V62.Hizmet;
    H.profilHTML = function () {
      return `<section class="card hz62-p" id="hz62p" aria-label="Gizlilik ve verilerim"><h3>Gizlilik ve verilerim</h3>
<p class="small">Bu uygulama hiçbir sunucuya veri göndermez. Sınıfın, ayarların, favorilerin ve ödüllerin yalnız bu cihazda saklanır; ders çalışma geçmişi, süre ve başarı istatistiği tutulmaz.</p>
<div class="hz62-d"><button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>
<p class="small"><a href="${H.GIZLILIK_URL}" target="_blank" rel="noopener">Gizlilik politikası</a></p></section>`;
    };
    H.cihazSil = function () {
      UI.sheet({title: 'Bu cihazdaki bütün verilerimi sil', body: () => `<p>Bu cihazdaki ayarların, sınıf seçimin, favorilerin, ödüllerin, Kütüphane keşiflerin ve (varsa) öğretmen kayıtların <b>kalıcı olarak</b> silinir. Ders içerikleri silinmez.</p><p class="small">Android yedeği de boş hâliyle güncellenir. Telefonun yedeği bir sonraki yedeklemede (genellikle 24 saat içinde, şarjda ve Wi-Fi'de) yenilenir; bu olmadan uygulamayı kaldırıp yeniden kurarsan eski yedek geri gelebilir. Yedeği hemen silmek için: telefon Ayarları › Google › Yedekleme.</p><p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-c" class="hz62-in" autocomplete="off">`,
        footer: () => '<button class="p" onclick="V62.Hizmet.cihazSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
    };
  } catch (x) {}

  /* ---------- 9. kullanım rehberi metinleri ---------- */
  try {
    const R = V51.Rehber, T = R.TANITIM;
    const adim = (id, i, y) => { if (T[id] && T[id].adim[i]) Object.assign(T[id].adim[i], y); };
    adim('genel', 1, {m: 'Elmas Sınıfı sade ve hızlıdır; Altın Sınıfı 3B koridor ve oyun dünyasıyla öğretir. Ayarların ve ödüllerin ikisinde ortaktır; Mod düğmesiyle istediğin zaman geçersin.'});
    adim('genel', 3, {b: 'Profilim', m: 'Profilim’de sınıfını, temanı, ödüllerini ve rehber ayarlarını yönetirsin. Bu rehbere Profilim › Kullanım Rehberi’nden yeniden ulaşabilirsin.'});
    adim('mod.elmas', 5, {b: 'Profilim', m: 'Profilim’de sınıfın, temaların, ödüllerin ve rehber ayarların.'});
    adim('mod.altin', 6, {b: 'Kaldığın yer', m: 'Sınıf merkezindeki “Nerede Kaldım?” son açtığın konuya döndürür; Profilim’de ödüllerin ve ayarların.'});
    delete R.BOLUM['elmas.calis']; delete R.BOLUM['altin.calis'];
    Object.values(R.BOLUM).forEach((b) => { b.adim = b.adim.filter((a) => !/Çalışmam/.test(a.m)); b.adim.forEach((a) => { a.m = a.m.replace('İlerlemen iki modda ortaktır.', 'Ayarların ve ödüllerin iki modda ortaktır.'); }); });
    R.GRUP = R.GRUP.filter((g) => g.k !== 'calis');
  } catch (x) {}

  const css = `
[onclick*="go('calis45'"],[onclick*="go('acalis53'"],[onclick*="go('pilerleme'"],.ed38-cat[onclick*="'ist61'"],section.hz62,.kol61-kod,
.pr49-ilr,.gh-ring,.fx-prog,.fx-ch[onclick*="'bugun'"],.fx-tools button[onclick^="FC.reset"],.card.unit>.bar,.sn55-ut .p39-bar,.sn55-il,.nk57-il,.nk57-n,.sn55-tl small{display:none!important}
.ah56-hz2{grid-template-columns:1fr 1fr!important}`;
  const st = document.createElement('style'); st.id = 'v622-css'; st.textContent = css; document.head.appendChild(st);
})();
