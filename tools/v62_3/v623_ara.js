/* ===== V62.3 · Altın arama: akıcılık + sonuçtan metindeki kelimeye gitme (V62.Ara) =====
   Ölçüm (V62.2, 4× yavaş işlemci): ilk iki harfte Altın sonuç listesi (2808 kayıt, kazanım→konu eşlemesi) kuruluyordu → 260 ms
   takılma; sonraki tuşlar ~10 ms. V62.3:
   • Pencere açılınca liste ilk boyamadan sonra boşta hazırlanır (ilk harflerde takılma yok).
   • Aynı sorgu (tür düğmesi, "tümünü göster") yeniden aranmaz: A.bul sonucu son sorgu için önbellekte.
   • Sorgu değişmediyse (ör. sona boşluk) sonuçlar yeniden çizilmez; yazma gecikmesi 140 ms.
   • Konu/kazanım sonucu → konu açılır, anlatımda aranan kelimenin geçtiği İLK yere kaydırılır ve kısa süre vurgulanır
     (mark.ar623, ~2,6 sn sonra söner ve kaldırılır; içerik metni değişmez). Kavram/kişi penceresindeki “İlgili konuyu aç” →
     o kavramın adı aranır. Kelime anlatımda yoksa (yalnız konu açıklamasında geçiyorsa) sayfa başında açılır.
   • Eşleşme arama ile aynı kural: Türkçe harf katlama (tn) + kelime başından; çok kelimeli sorguda önce bütün ifade, yoksa ilk kelime. */
(function () {
  if (typeof V51 === 'undefined' || !V51.Ara || typeof V39 === 'undefined') return;
  const A = V51.Ara, Z = (window.V62 = window.V62 || {}).Ara = {hedef: null, sayac: 0};

  /* ---------- 1. akıcılık ---------- */
  const b0 = A.bul; let son = null;
  A.bul = function (L, q, f) {
    if (f || !L) return b0.apply(this, arguments);
    const k = tn(q); if (son && son.L === L && son.k === k) return son.R;
    const R = b0.call(this, L, q); son = {L, k, R}; return R;
  };
  const a0 = V39.ara;
  V39.ara = function () {
    const r = a0.apply(this, arguments);
    try {
      const i = document.getElementById('p39q'), ov = i && i.closest('.v-ov'); if (ov) ov.classList.add('ara623');
      const isi = () => { try { if (document.getElementById('p39q')) A.liste('altin'); } catch (x) {} };
      (window.requestIdleCallback ? (f) => requestIdleCallback(f, {timeout: 700}) : (f) => setTimeout(f, 200))(isi);
    } catch (x) {}
    return r;
  };
  let sonQ = null;
  V39.araSonuc = function (q) {
    q = q || ''; A.altin.q = q; const k = tn(q);
    if (k === sonQ && document.querySelector('#p39r .p39-ri, #p39r .p39-mut')) return;
    A.altin.ac = {}; clearTimeout(A._at);
    A._at = setTimeout(() => { sonQ = k; A.altinYaz(); }, 140);
  };
  const y0 = A.altinYaz; A.altinYaz = function () { sonQ = tn(A.altin.q); return y0.apply(this, arguments); };

  /* ---------- 2. hedef: sonuç → konu + aranan ifade ---------- */
  const c0 = A.altinAc;
  A.altinAc = function (c, id) {
    Z.hedef = null;
    if (c === 'topics' || c === 'outcomes') Z.hedef = {q: A.altin.q, t: Date.now()};
    return c0.apply(this, arguments);
  };
  const d0 = A.detay;
  A.detay = function (col, id) { const r = d0.apply(this, arguments); try { const x = Store.get(col, id); Z.terim = x ? (x.term || x.name || '') : ''; Z.kayit = x ? id : ''; } catch (x) { Z.terim = ''; Z.kayit = ''; } return r; };
  // kavram/kişi: bağlı konulardan, kavramın anlatımda gerçekten geçtiği konu (KMAP kayıtlı cümle konumları) önce gelir
  Z.gectigiKonu = function (id, tid) {
    try {
      const occ = (KMAP.data().occ || {})[id] || []; if (!occ.length || occ.some((o) => o[0] === tid)) return tid;
      const t = occ.map((o) => Store.get('topics', o[0])).find((t) => t && vis(t) && (!V39.on || t.programYear === V39.pv(+t.grade)));
      return t ? t.id : tid;
    } catch (x) { return tid; }
  };
  // V62.2 hatası: arama penceresinin üstünde açılan ayrıntı penceresinden konuya geçince yalnız üstteki pencere kapanıyor,
  // arama penceresi konunun üstünde açık kalıyordu. Bütün pencereler kapatılır; geçmişten tek adımda (history.go) düşülür.
  Z.hepsiniKapat = function () {
    const n = UI._stack.length; if (n < 2) return;
    while (UI._stack.length) UI.close(UI._stack[UI._stack.length - 1], true);
    const k = history.state && history.state.v29; if (k) { V29._skip = 1; history.go(-k); }
  };
  const k0 = A.konuAc;
  A.konuAc = function (tid, tab) {
    let q = '';
    const ayrinti = !!document.querySelector('.v-ov .ar514-d');
    if (Z.hedef && Date.now() - Z.hedef.t < 4000) q = Z.hedef.q;
    else if (Z.terim && ayrinti) { q = Z.terim; if (Z.kayit && (!tab || tab === 'anlat')) { tid = Z.gectigiKonu(Z.kayit, tid); arguments[0] = tid; } }     // kavram/kişi penceresinden
    Z.hedef = null; Z.terim = ''; Z.kayit = '';
    try { Z.hepsiniKapat(); } catch (x) {}
    const r = k0.apply(this, arguments);
    if (q && tn(q).length >= 2 && (!tab || tab === 'anlat') && V39.on) Z.bekle(tid, q);
    return r;
  };

  /* ---------- 3. metinde bul, kaydır, vurgula ---------- */
  const KAT = (ch) => tn(ch);                                   // tek karakter katlama ('' olabilir: kesme işareti)
  const HARF = /[\p{L}\p{N}]/u;
  Z.normal = function (s) {                                     // katlanmış metin + her karakterin özgün konumu
    let n = ''; const m = [];
    for (let i = 0; i < s.length; i++) { const ch = s[i]; let k = /\s/.test(ch) ? ' ' : KAT(ch); if (!k && /[’'`´]/.test(ch)) continue; if (!k) k = ch.toLowerCase(); for (const kk of k) { n += kk; m.push(i); } }
    return {n, m};
  };
  Z.bul = function (kok, q) {
    const qs = tn(q); if (qs.length < 2) return null;
    const adaylar = [qs]; const ilk = qs.split(' ')[0]; if (ilk !== qs && ilk.length >= 2) adaylar.push(ilk);
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, {acceptNode: (t) => (t.parentElement && t.parentElement.closest('.blk-lab, script, style, button, mark.ar623') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)});
    const D = []; for (let t = w.nextNode(); t; t = w.nextNode()) D.push(t);
    for (const a of adaylar) {
      for (const t of D) {
        const {n, m} = Z.normal(t.nodeValue); let i = n.indexOf(a);
        while (i >= 0) {
          if (i === 0 || !HARF.test(n[i - 1])) { const bas = m[i], bit = m[i + a.length - 1] + 1; return {t, bas, bit}; }
          i = n.indexOf(a, i + 1);
        }
      }
    }
    return null;
  };
  Z.vurgula = function (k) {
    const r = document.createRange(); r.setStart(k.t, k.bas); r.setEnd(k.t, k.bit);
    const mk = document.createElement('mark'); mk.className = 'ar623'; r.surroundContents(mk);
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    mk.scrollIntoView({block: 'center', behavior: az ? 'auto' : 'smooth'});
    const n = ++Z.sayac;
    setTimeout(() => { if (mk.isConnected) mk.classList.add('sol'); }, 2600);
    setTimeout(() => { if (!mk.isConnected) return; const p = mk.parentNode; while (mk.firstChild) p.insertBefore(mk.firstChild, mk); p.removeChild(mk); p.normalize(); }, 4400);
    Z.son = {q: mk.textContent, n};
    return mk;
  };
  Z.bekle = function (tid, q) {
    const t0 = performance.now();
    const dene = () => {
      const tb = document.getElementById('tb');
      if (view === 'pders' && G.pt === tid && tb && !document.querySelector('.v-ov')) {
        const kok = tb.querySelector('.p39-read') || tb, k = Z.bul(kok, q) || (kok !== tb ? Z.bul(tb, q) : null);
        Z.son = null; if (k) Z.vurgula(k); else Z.son = {q: '', yok: 1};
        return;
      }
      if (performance.now() - t0 < 3000) requestAnimationFrame(dene);
    };
    requestAnimationFrame(dene);
  };
})();
