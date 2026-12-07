/* ===== V62.3 · Koleksiyon sekmeleri kararlı (V62.Koleksiyon) =====
   Kök neden (V62.2): sekmeye dokununca K.yenile() bütün #kol61 bölümünü yeniden kuruyordu; yatay şerit başa (scrollLeft 0)
   dönüyor, seçilen sekme görünmez oluyordu. Ödül/avatar/palet seçimi ve her draw() aynı şeyi yapıyordu. K.sk yalnız bellekteydi
   (sayfa yeniden açılınca Avatarlarım'a dönüyordu).
   Çözüm: seçim sessionStorage'da (dk-kol623; geçersizse avatar); sekme değişimi yalnız düğme durumlarını ve içerik panelini
   günceller (bölüm yeniden kurulmaz); bölüm yeniden kurulduğunda (yenile/draw) şeridin kaydırma konumu geri konur, seçili sekme
   yalnız şerit içinde (sayfa kaydırılmadan) görünür alana alınır. */
(function () {
  if (!window.V62 || !V62.Koleksiyon) return;
  const K = V62.Koleksiyon, ANAH = 'dk-kol623', GECERLI = (k) => K.SEKME.some((s) => s[0] === k);
  try { const k = sessionStorage.getItem(ANAH); if (k && GECERLI(k)) K.sk = k; } catch (x) {}
  K._sl = null;                                                          // şeridin son kaydırma konumu (px)
  const serit = () => document.querySelector('#kol61 .ko62-t');
  K.goster = function (yumusak) {                                        // seçili sekmeyi şerit içinde görünür yap (sayfa kaymaz)
    const t = serit(); if (!t) return; const a = t.querySelector('[aria-selected="true"]');
    if (K._sl != null) t.scrollLeft = K._sl;
    if (!a) return;
    const sol = a.offsetLeft - t.offsetLeft, sag = sol + a.offsetWidth, g = t.clientWidth;
    if (sol >= t.scrollLeft + 8 && sag <= t.scrollLeft + g - 8) { K._sl = t.scrollLeft; return; }
    const hedef = Math.max(0, Math.min(t.scrollWidth - g, sol - (g - a.offsetWidth) / 2));
    if (yumusak && t.scrollTo && !matchMedia('(prefers-reduced-motion: reduce)').matches) t.scrollTo({left: hedef, behavior: 'smooth'}); else t.scrollLeft = hedef;
    K._sl = hedef;
  };
  document.addEventListener('scroll', (ev) => { const t = ev.target; if (t && t.classList && t.classList.contains('ko62-t')) K._sl = t.scrollLeft; }, true);

  K.sekme = function (k) {
    if (!GECERLI(k)) return;
    K.sk = k; try { sessionStorage.setItem(ANAH, k); } catch (x) {}
    const b = document.getElementById('kol61'), t = serit(), ic = b && b.querySelector('.ko62-ic');
    if (!t || !ic) { K.yenile(); return; }
    t.querySelectorAll('[role="tab"]').forEach((d) => { const on = d.getAttribute('onclick').indexOf("'" + k + "'") > 0; d.classList.toggle('on', on); d.setAttribute('aria-selected', on ? 'true' : 'false'); d.tabIndex = on ? 0 : -1; });
    ic.innerHTML = K.icerik(V61.Yolculuk.rec(), V62.secili());   // K.html ile aynı kaynaklar
    K.goster(true);
    try { V61.Cizgi.guncelle(); } catch (x) {}
  };
  const y0 = K.yenile;
  K.yenile = function () { const t = serit(); if (t) K._sl = t.scrollLeft; const r = y0.apply(this, arguments); K.goster(false); return r; };
  V61.Odul.yenile = K.yenile; V61.Odul.sekme = K.sekme; V61.Odul.kolHTML = K.html;
  const p0 = V61.Odul.profil;
  V61.Odul.profil = function () { const r = p0.apply(this, arguments); if (document.getElementById('kol61')) K.goster(false); return r; };
  // klavye: sol/sağ ok ile sekmeler arasında
  document.addEventListener('keydown', (ev) => {
    const d = ev.target; if (!d || !d.closest || !d.closest('#kol61 .ko62-t') || (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft')) return;
    const i = K.SEKME.findIndex((s) => s[0] === K.sk), j = (i + (ev.key === 'ArrowRight' ? 1 : -1) + K.SEKME.length) % K.SEKME.length;
    ev.preventDefault(); K.sekme(K.SEKME[j][0]); const y = serit() && serit().querySelector('[aria-selected="true"]'); if (y) y.focus({preventScroll: true});
  });
})();
