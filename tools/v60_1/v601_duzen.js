/* ===================== V60.1 (2/3): öğretmen kazanım listesi, Altın arama, akıcılık =====================
   1) Öğretmen Modu › Haftalık: sayfanın altındaki “Kazanım listesi” bölümü kaldırıldı. Haftaya kazanım ekleme işlevi korunur:
      “Bu haftaya kazanım ekle” düğmeleri (OGRT.W.openList) aynı listeyi alttan açılan pencerede gösterir; ekleme/süzgeç aynen.
   2) Altın arama: arama kutusu pencerenin üstünde sabit kalır (sonuçlar kayarken ve klavye açıkken görünür); her harfte
      sonuçlar baştan gösterilir (kaydırma başa döner); arama dizininin Altın listesi pencere açıkken bir kez süzülür.
   3) Akıcılık (ölçülen nedenler):
      • Altın ana sayfadaki Bağlantılar kartının çizgi/nokta animasyonları ve koridor ipucu sonsuz dönüyor, her karede stil
        hesaplatıyordu (geçişten sonra ~1 sn'de ~75 stil hesabı). Artık yalnız ekranda görünürken ve birkaç tur oynar.
      • Kaydırınca beliren kartlar: ilk ekrandakiler eskisi gibi belirir; aşağıdakiler kaydırma sırasında animasyon yapmaz.
      • Uzun listeler (Bilgi Atlası, oyun ve arama kartları): ekran dışındaki kartların çizimi tarayıcıya ertelenir
        (content-visibility). İçerik ve sıra aynı. */
(function () {
  const V60 = window.V60 = window.V60 || {};
  const D = V60.Duzen = {};

  /* ---------- 1. öğretmen: kazanım listesi pencerede ---------- */
  try {
    const W = OGRT.W, a0 = W.allHTML;
    D.listeHTML = function () { const {c, s, w} = W.ctx(); if (!c || !w) return ''; s.lo = true; return String(a0(c, s.sy, w, W.list(c.g, c.py, s.sy, w.n))).replace(/<details class="ogw-all"[^>]*>/, '<div class="ogw-all">').replace(/<summary>[\s\S]*?<\/summary>/, '').replace(/<\/details>\s*$/, '</div>'); };
    W.allHTML = function () { return ''; };
    W.openList = function () {
      const h = D.listeHTML(); if (!h) return;
      UI.sheet({title: 'Bu haftaya kazanım ekle', body: () => `<div class="ogl61">${h}</div>`, footer: () => '<button onclick="UI.close()">Kapat</button>'});
    };
    const l0 = W.lf;
    W.lf = function (v) { const k = document.querySelector('.ogl61'); if (!k) return l0.apply(this, arguments); W.S().lf = v; k.innerHTML = D.listeHTML(); };
    const p0 = W.placeHere;
    W.placeHere = function () { const r = p0.apply(this, arguments); const k = document.querySelector('.ogl61'); if (k) k.innerHTML = D.listeHTML(); return r; };
  } catch (x) { console.warn('[V60.1] kazanım listesi', x); }

  /* ---------- 2. Altın arama ---------- */
  try {
    const A = V51.Ara, l0 = A.liste; let on = null;
    A.liste = function (k) {
      if (k === 'altin' && document.getElementById('p39q')) { if (!on) on = l0.apply(this, arguments); return on; }
      on = null; return l0.apply(this, arguments);
    };
    const y0 = A.altinYaz;
    A.altinYaz = function () { const r = y0.apply(this, arguments); try { const sb = document.getElementById('p39r'); const sc = sb && sb.closest('.v-sb'); if (sc && D._sonQ !== A.altin.q) { sc.scrollTop = 0; D._sonQ = A.altin.q; } } catch (x) {} return r; };
    const a0 = V39.ara;
    V39.ara = function () { on = null; D._sonQ = null; const r = a0.apply(this, arguments); try { const i = document.getElementById('p39q'); const sh = i && i.closest('.v-sheet'); if (sh) { sh.classList.add('ara61'); requestAnimationFrame(() => sh.style.setProperty('--ih61', (i.offsetHeight + 2) + 'px')); } } catch (x) {} return r; };
  } catch (x) { console.warn('[V60.1] arama', x); }

  /* ---------- 3. akıcılık ---------- */
  // 3a) sonsuz animasyonlar yalnız görünürken
  D.io = (typeof IntersectionObserver !== 'undefined') ? new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('gor61', e.isIntersecting)), {threshold: 0.05}) : null;
  D.izle = function () { if (!D.io) return; document.querySelectorAll('#app .bg58, #app .ipu40').forEach((el) => { if (!el.dataset.i61) { el.dataset.i61 = '1'; D.io.observe(el); } }); };
  // 3b) beliren kartlar: yalnız ilk ekrandakiler canlandırılır. Konum zorunlu yerleşimle okunmaz; IntersectionObserver'ın ilk
  //     bildiriminden alınır (V59'daki gibi). İlk bildirimde görünmeyen kartlar hemen yerinde gösterilir.
  try {
    if (typeof V30 !== 'undefined' && V30.reveal && typeof IntersectionObserver !== 'undefined') {
      V30.reveal = function () {
        if (V30.off()) return;
        if (V30.io) V30.io.disconnect();
        const sira = new Map(); let ilk = true;
        V30.io = new IntersectionObserver((es) => {
          if (ilk) {
            ilk = false; let k = 0;
            es.slice().sort((x, y) => sira.get(x.target) - sira.get(y.target)).forEach((en) => {
              if (en.isIntersecting) en.target.style.setProperty('--i', Math.min(k++, 9));
              else { en.target.classList.add('in', 'done'); V30.io.unobserve(en.target); }
            });
          }
          es.forEach((en) => { if (en.isIntersecting) { const e = en.target; e.classList.add('in'); V30.io.unobserve(e); setTimeout(() => e.classList.add('done'), 1000); } });
        }, {rootMargin: '0px 0px -4% 0px', threshold: 0.04});
        const els = [...document.querySelectorAll('#app > *, #app .g30-grid > *, #app .hub30 > *, #app .ugrid > *, #app .pg30 > *')].filter((e) => !e.classList.contains('rv') && !e.classList.contains('h30-hello') && !e.classList.contains('h30-sticky')).slice(0, 70);
        els.forEach((e, i) => { sira.set(e, i); e.style.setProperty('--i', 0); e.classList.add('rv'); V30.io.observe(e); });
        setTimeout(() => document.querySelectorAll('.rv:not(.in)').forEach((e) => e.classList.add('in')), 1600);
      };
    }
  } catch (x) {}
  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { D.izle(); } catch (x) {} return r; };

  const css = `
/* öğretmen: kazanım listesi yalnız pencerede */
.ogl61 .ogw-all{border:0!important;margin:0!important;padding:0 2px!important;background:none!important;box-shadow:none!important;border-radius:0!important}
.ogl61 .ogw-all>summary{display:none}
.ogl61 .ogw-ab{padding:0}
/* Altın arama penceresi: kutu sabit */
.v-sheet.ara61 #p39q{position:sticky;top:0;z-index:3;margin-bottom:0;box-shadow:0 10px 14px -10px color-mix(in srgb,var(--p-bg,#000) 70%,transparent)}
.v-sheet.ara61 .ar514-cip{position:sticky;top:calc(var(--ih61,56px) - 2px);z-index:2;background:var(--p-card,var(--surface));padding:10px 0 8px;margin-top:0}
.v-sheet.ara61 #p39r{padding-top:8px}
.v-sheet.ara61 #p39r{min-height:40vh;overflow-anchor:none}
/* sonsuz animasyonlar yalnız görünürken, sınırlı tur */
.bg58 .bg58-s line,.bg58 .bg58-n{animation-iteration-count:3;animation-play-state:paused}
.bg58.gor61 .bg58-s line,.bg58.gor61 .bg58-n{animation-play-state:running}
.ipu40 i{animation-iteration-count:4;animation-play-state:paused}
.ipu40.gor61 i{animation-play-state:running}
/* uzun listeler: ekran dışı kartların çizimi ertelenir */
#app details.card.cp:not([open]){content-visibility:auto;contain-intrinsic-size:auto 92px}
#app .ar514-g>.p39-ri,#app .gcd30,#app .kart43{content-visibility:auto;contain-intrinsic-size:auto 84px}
`;
  try { const st = document.createElement('style'); st.id = 'v601-duzen-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
