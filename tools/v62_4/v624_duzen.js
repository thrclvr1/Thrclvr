/* ===== V62.4 · Ana sayfa sadeleştirme, tek “Kaldığın yerden devam et” kartı, Pekiştir sayaçları (V62.Sade4) =====
   İki modda aynı kural:
     • “Öğren” kartı yok (dersler alt menüdeki Derslerim/Sınıfım'dan). Ana sayfada yalnız Pekiştir + Kendini Dene.
     • Oyunlar alt menüde olduğu için ana sayfadaki Oyunlar / Oyun Dünyası kartı yok (Elmas .h46, Altın .ah56-hz2).
     • Elmas “Sınıfım · kaldığın yerden devam et · Bugün 0/20 cevap” bölümü (.dv54) yok: aynı işi .h30-cont yapıyordu,
       günlük cevap sayacı da takipti.
     • Tek devam kartı = son açılan konu (Store.ov.last; Elmas konu ekranı ve Altın ders ekranı aynı kaydı yazar). Son konu
       yoksa kart yok. Altın kartındaki günlük hedef halkası (.ah56-hd) ve “sıradaki konu / tamamladın” tahmini yok.
   Pekiştir merkezi (pek, iki mod ortak): “Tekrar Planım”, “Kart durumum” (görülen kart, Biliyorum/Kararsızım/Tekrar
   etmeliyim sayıları) ve “Oyunlarla pekiştir” kaldırılır; Tekrar Planı rotası (pekbol › plan) Pekiştir'e döner.
   Kartlar, çevirme, karıştırma ve oturum içi işaretleme aynen çalışır (V62.2'den beri kart durumu diske yazılmaz). */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const S = V62.Sade4 = {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const altin = () => !!(typeof V39 !== 'undefined' && V39.on);

  /* ---------- 1. Öğrenme kartları: yalnız Pekiştir + Kendini Dene ---------- */
  try {
    const D = V62.Duzen;
    D.KART = D.KART.filter((k) => k[0] !== 'ogren');
    const h0 = D.html;
    D.html = function () { return h0.apply(this, arguments).replace('>Öğrenme yolun<', '>Pekiştir ve kendini dene<'); };
  } catch (x) {}

  /* ---------- 2. son konu (iki modda tek kaynak) ---------- */
  S.son = function () {
    try { const t = Store.get('topics', Store.ov.last); return t && t.sections ? t : null; } catch (x) { return null; }
  };
  const uniteAd = (t) => { try { const u = Store.get('units', t.unitId); if (!u) return ''; return (window.V55 && V55.Dunya && V55.Dunya.adBicim) ? V55.Dunya.adBicim(u.title) : u.title; } catch (x) { return ''; } };

  S.altinKart = function (app) {
    const h = app.querySelector('.ah56-hero'); if (!h) return;
    const t = S.son();
    if (!t) { h.remove(); return; }
    const hd = h.querySelector('.ah56-hd'); if (hd) hd.remove();
    const ht = h.querySelector('.ah56-ht'); if (!ht) return;
    const ok = (ht.querySelector('.ah56-dv svg') || {}).outerHTML || '';
    const un = uniteAd(t);
    ht.innerHTML = `<small class="ah56-ey">Kaldığın yerden devam et · ${e(t.grade)}. sınıf</small><b class="ah56-tt">${e(t.title)}</b>${un ? `<span class="ah56-un">${e(un)}</span>` : ''}<button type="button" class="ah56-dv" onclick="go('pders',{pt:'${e(t.id)}',ptab:''})">Devam et ${ok}</button>`;
    h.classList.add('dv624'); h.dataset.t = t.id;
  };

  /* ---------- 3. ana sayfa düzeni ---------- */
  S.anaSayfa = function () {
    const app = document.getElementById('app'); if (!app) return;
    if (view === 'home' && !altin()) {
      app.querySelectorAll('section.dv54, .h30-sc').forEach((x) => x.remove());
      app.querySelectorAll('section.h46').forEach((x) => x.remove());
      const c = app.querySelectorAll('.h30-cont'); for (let i = 1; i < c.length; i++) c[i].remove();
      if (!app.querySelector('.ops623') && V62.Duzen) {
        const yer = app.querySelector('.m47') || null, t = document.createElement('div'); t.innerHTML = V62.Duzen.html('');
        if (yer) yer.before(t.firstElementChild); else app.appendChild(t.firstElementChild);
      }
    } else if (view === 'pdunya' && altin()) {
      S.altinKart(app);
      app.querySelectorAll('.ah56-hz2').forEach((x) => x.remove());
      if (!app.querySelector('.ops623') && V62.Duzen) {
        const ah = app.querySelector('.ah55'); if (!ah) return;
        const yer = ah.querySelector('.ah56-kf'), t = document.createElement('div'); t.innerHTML = V62.Duzen.html('');
        if (yer) yer.before(t.firstElementChild); else ah.appendChild(t.firstElementChild);
      }
    }
  };

  /* ---------- 4. Pekiştir merkezi ---------- */
  S.pek = function () {
    const app = document.getElementById('app'); if (!app || view !== 'pek') return;
    app.querySelectorAll('.hb[onclick*="k:\'plan\'"]').forEach((x) => x.remove());
    app.querySelectorAll('.h30-sec').forEach((s) => {
      const b = ((s.querySelector('h2') || {}).textContent || '').trim();
      if (b !== 'Kart durumum' && b !== 'Oyunlarla pekiştir') return;
      const n = s.nextElementSibling;
      if (n && (n.classList.contains('h30-prog') || n.classList.contains('h30-hs'))) n.remove();
      s.remove();
    });
    const ld = app.querySelector('.hero .lead');
    if (ld && /zorlandıkların daha sık geri gelir/.test(ld.textContent)) ld.textContent = 'Kart, kodlama, hikâye ve tablolarla tekrar et.';
    app.querySelectorAll('.hb .d').forEach((d) => { if (/Biliyorum \/ Kararsızım/.test(d.textContent)) d.textContent = 'Çevir, karıştır, kendini yokla.'; });
  };
  // Tekrar Planı rotası artık yok → Pekiştir (geçmişten dönülürken de)
  const planMi = (a) => !a || !a.pk || a.pk.k === 'plan';
  try {
    const g0 = go;
    window.go = go = function (v, a) { if (v === 'pekbol' && planMi(a)) return g0.call(this, 'pek'); return g0.apply(this, arguments); };
  } catch (x) {}

  /* ---------- 5. çizim ---------- */
  const d0 = draw;
  window.draw = draw = function () {
    if (view === 'pekbol' && planMi(G)) { view = 'pek'; }
    const r = d0.apply(this, arguments);
    try { S.anaSayfa(); } catch (x) { console.warn('[V62.4] ana sayfa', x); }
    try { S.pek(); } catch (x) { console.warn('[V62.4] pekiştir', x); }
    return r;
  };
})();
