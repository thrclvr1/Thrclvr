/* ===================== V62.5: Gizlilik politikası uygulama içinde + veri silmede yedek dosyası =====================
   - Politikanın metni derlemede tools/v62_5/gizlilik/govde.html'den gömülür (web sayfalarıyla aynı kaynak). “Gizlilik politikası”
     bağlantıları önce uygulama içinde açılır (internetsiz de okunur); pencerede “Çevrimiçi sürümü aç” bağlantısı derlemedeki
     adrese (tools/v62_5/ayar.json › gizlilikUrl) gider. Adres değişirse V62.Hizmet.GIZLILIK_URL de değişir.
   - “Bütün verilerimi sil” onaylanınca (SİL yazıldıysa) Android'e {tur:'yedek-sil'} da gönderilir: telefondaki yedek dosyası
     (files/dkab-yedek.json) ve Google anahtar önbelleği silinir, Android yedeğine değişiklik bildirilir. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const P = V62.Gizlilik5 = {URL: /*GIZURL625*/''/*GIZURL625*/, METIN: /*GIZMETIN625*/''/*GIZMETIN625*/, TARIH: /*GIZTARIH625*/''/*GIZTARIH625*/};
  const H = V62.Hizmet;
  if (H && P.URL) H.GIZLILIK_URL = P.URL;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

  P.ac = function () {
    try { UI.sheet({title: 'Gizlilik politikası', body: () => `<div class="g625-pol"><p class="small mut">Yürürlük: ${esc(P.TARIH)} · Uygulama sürümü ${esc(typeof V31 !== 'undefined' ? String(V31.VER || '').replace(/^V/, '') : '')}</p>${P.METIN}
<p class="small g625-alt">${P.URL ? `<a class="g625-dis" href="${esc(P.URL)}" target="_blank" rel="noopener">Çevrimiçi sürümü aç</a>` : ''}</p></div>`}); } catch (x) {}
  };
  P.veriler = function () { try { UI.close(); } catch (x) {} setTimeout(() => { try { go('ayar47', {at: 'veri'}); } catch (x) {} }, 280); };
  // bütün “Gizlilik politikası” bağlantıları uygulama içinde açılır
  document.addEventListener('click', (ev) => {
    const a = ev.target && ev.target.closest && ev.target.closest('a[href]');
    if (!a || a.classList.contains('g625-dis')) return;
    const h = a.getAttribute('href') || '';
    if (h === '#veri625') { ev.preventDefault(); P.veriler(); return; }
    if ((P.URL && h === P.URL) || /(^|\/)gizlilik\.html(\?|#|$)/.test(h)) { ev.preventDefault(); P.ac(); }
  }, true);

  // veri silme: telefondaki yedek dosyası da silinir (yalnız onay geçerliyse)
  if (H && H.cihazSilOnay) {
    const so0 = H.cihazSilOnay;
    H.cihazSilOnay = function () {
      const onay = ((document.getElementById('hz62-c') || {}).value || '').trim().toLocaleUpperCase('tr-TR') === 'SİL';
      if (onay) { try { if (window.V51 && V51.Android && V51.Android.mi()) window.DKAndroid.postMessage(JSON.stringify({tur: 'yedek-sil'})); } catch (x) {} }
      return so0.apply(this, arguments);
    };
  }
})();
