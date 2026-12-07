/* ===== V62.3 · Ana sayfa “Öğren · Pekiştir · Kendini Dene” + alt menü dört eşit alan (V62.Duzen) =====
   Ana sayfa (iki modda aynı işlevler):
     Öğren        → sınıf ve konu anlatımları (eski “Derslerim” kartının işlevi; o kart bu karta dönüşür, giriş çoğalmaz)
     Pekiştir     → go('pek')  : bilgi kartları, karışanlar, kodlama, hikâyeler, tablolar
     Kendini Dene → go('dene') : mini test, karma (sınıf/ünite) test, yanlışlarım, sınav rehberi
   Elmas: .h46 içindeki Derslerim kartı → üçlü bölüm (Oyunlar kartı yerinde, tam genişlik). Altın: .ah56-hz2 içindeki sınıf
   kartı → üçlü bölüm (Oyun Dünyası kartı yerinde). Diğer bölümler (sınıf, arama, kaldığın yer, Altın Yolculuk, Keşif…) aynen.
   Alt menü kök nedeni (V62.2): Çalışmam düğmesi display:none ile gizlenmişti ama Altın #bn50 ızgarası 5 sabit sütunlu
   (74px ×5) kaldı → Profilim'in sağında boş sütun; Elmas nav.bnav flex+space-around (eşit değil). Pekiştir/Kendini Dene
   ekranlarında seçili işaret gizli Çalışmam düğmesindeydi. V62.3: gizli düğme ızgaradan çıkar (data-v623-gizli), sütunlar
   repeat(4, minmax(0,1fr)) — her biri tam %25; pek/dene/test… → Sınıfım (Altın) / Derslerim (Elmas). */
(function () {
  const D = (window.V62 = window.V62 || {}).Duzen = {};
  const ik = {
    ogren: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0Z"/><path d="M12 5.5V19"/></svg>',
    pek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="6.5" width="13" height="13" rx="2.5"/><path d="M7.5 4.5h10a3 3 0 0 1 3 3v10"/><path d="M7 13l2.2 2.2L13.5 11"/></svg>',
    dene: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></svg>'
  };
  D.KART = [
    ['ogren', 'Öğren', 'Konu anlatımı, özet ve şemalar'],
    ['pek', 'Pekiştir', 'Kartlar, kodlama, tablolar, karışanlar'],
    ['dene', 'Kendini Dene', 'Mini test, ünite testi, yanlışlarım']
  ];
  D.html = function (ogrenGit) {
    const git = {ogren: ogrenGit, pek: "go('pek')", dene: "go('dene')"};
    return `<section class="ops623" aria-labelledby="ops623-b"><h2 id="ops623-b">Öğrenme yolun</h2><div class="ops623-g">${D.KART.map(([k, b, s]) => `<button type="button" class="ops623-k" data-k="${k}" onclick="${git[k]}"><span class="ops623-i">${ik[k]}</span><b>${b}</b><small>${s}</small></button>`).join('')}</div></section>`;
  };
  D.anaSayfa = function () {
    const app = document.getElementById('app'); if (!app || app.querySelector('.ops623')) return;
    if (view === 'home' && !V39.on) {
      const h = app.querySelector('section.h46'), b = h && h.querySelector('.h46-k[data-k="ders"]'); if (!h || !b) return;
      const git = (b.getAttribute('onclick') || "go('classes')").replace(/"/g, '&quot;');
      h.insertAdjacentHTML('beforebegin', D.html(git)); b.remove(); if (h.querySelectorAll('.h46-k:not([onclick*="calis"])').length === 1) h.classList.add('tek623');
    } else if (view === 'pdunya' && V39.on) {
      const n = app.querySelector('.ah56-hz2'), b = n && n.querySelector('.ah56-k[onclick*="psinif"]'); if (!n || !b) return;
      const git = (b.getAttribute('onclick') || '').replace(/"/g, '&quot;'); if (!git) return;
      n.insertAdjacentHTML('beforebegin', D.html(git)); b.remove(); if (n.querySelectorAll('.ah56-k:not([onclick*="calis"])').length === 1) n.classList.add('tek623');
    }
  };

  /* ---------- alt menü ---------- */
  try {
    const DZ = V55.Duzen;
    Object.keys(DZ.ALT).forEach((k) => { if (DZ.ALT[k] === 'calis') DZ.ALT[k] = 'sinif'; });
    Object.keys(DZ.ELMAS).forEach((k) => { if (DZ.ELMAS[k] === 'calis') DZ.ELMAS[k] = 'classes'; });
  } catch (x) {}
  D.menu = function () {
    document.querySelectorAll('#bn50, nav.bnav').forEach((n) => {
      let say = 0;
      n.querySelectorAll(':scope > button').forEach((b) => {
        const gizli = b.dataset.k === 'calis' || /go\('(calis45|acalis53)'/.test(b.getAttribute('onclick') || '');
        if (gizli) { if (!b.hasAttribute('data-v623-gizli')) b.setAttribute('data-v623-gizli', ''); if (b.classList.contains('on')) { b.classList.remove('on'); b.removeAttribute('aria-current'); } }
        else say++;
      });
      if (say && n.style.getPropertyValue('--n623') !== String(say)) n.style.setProperty('--n623', say);
    });
  };
  try { if (V50.Nav && V50.Nav.ciz) { const c0 = V50.Nav.ciz; V50.Nav.ciz = function () { const r = c0.apply(this, arguments); try { D.menu(); } catch (x) {} return r; }; } } catch (x) {}

  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { D.anaSayfa(); } catch (x) { console.warn('[V62.3] ana sayfa', x); }
    try { D.menu(); V55.Duzen.altMenu(); if (V61.Cizgi) V61.Cizgi.guncelle(); } catch (x) {}
    return r;
  };
})();
