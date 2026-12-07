/* ===== V62.4 · Ayarlar › Bildirimler + Verilerim; Profilim sadeleştirme (V62.Ayar4) =====
   • Profilim'deki “Gizlilik ve verilerim” kartı (#hz62p) kaldırıldı. “Görünüm ve ses” özeti “Ayarlar” oldu; altına
     Bildirimler ve Verilerim satırları eklendi.
   • Ayarlar (rota ayar47, G.at): V47'nin beş sekmesine ek olarak 'bildirim' ve 'veri'. Gizlilik politikası bağlantısı
     Verilerim'de.
   • “Bu cihazdaki bütün verilerimi sil”: açık onay penceresi (silinecekler tek tek listelenir, kutuya SİL yazılmadan
     hiçbir şey silinmez). Onaydan sonra: uygulamanın planladığı hatırlatma iptal edilir ve bildirim kaydı silinir
     (köprü 'bildirim-sil'), V62.1 silme akışı çalışır (localStorage + sessionStorage + IndexedDB; Android yedeği boş
     hâliyle yeniden yazılır, işaret dk-yedek522 {silindi:1}), sayfa yeniden yüklenene kadar yeni yazımlar engellenir
     (açık kalan kodun eski veriyi geri yazmaması için) → uygulama ilk kurulum hâlinde açılır. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const A4 = V62.Ayar4 = {};
  const H = V62.Hizmet, N = V62.Bildirim;
  const ik = (k) => { try { return V46.ik(k, 18); } catch (x) { return ''; } };
  A4.EK = [['bildirim', 'Bildirimler'], ['veri', 'Verilerim']];
  const ekMi = (k) => A4.EK.some((x) => x[0] === k);

  /* ---------- Verilerim ---------- */
  A4.SILINIR = [
    ['Sınıf ve profil', 'Seçtiğin sınıf, takma adın, kaldığın yer (son konu), favori sınıf ve konuların.'],
    ['Altın Yolculuk ve ödüller', 'Giriş günlerin, serin, kazandığın avatarlar, çerçeveler, rozetler, renk paletleri, sandıklar ve Altın Mod hakkın. Geri getirilemez; yolculuk baştan başlar.'],
    ['Ayarlar', 'Öğrenme alanı, tema, ses ve animasyon tercihlerin ilk kurulumdaki hâline döner.'],
    ['Bildirimler', 'Günlük hatırlatma kapanır ve planlanmış hatırlatma iptal edilir.'],
    ['Oyun ve Kütüphane kayıtları', 'Oyun rekorları, Kütüphane keşiflerin ve çözdüğün bulmacalar.'],
    ['Öğretmen ve editör kayıtları (varsa)', 'Bu cihazdaki öğretmen planları, notlar ve PIN kayıtları.'],
    ['Android yedeği', 'Telefonun Google yedeğine giden kopya boş hâliyle yenilenir.']
  ];
  A4.veriHTML = function () {
    return `<p class="a47-ack">Bu uygulama bütün verilerini yalnız <b>bu cihazda</b> saklar; hiçbir sunucuya göndermez. Ders çalışma geçmişi, başarı istatistiği ve kart sayaçları tutulmaz.</p>
<h3 class="a47-h">Silinince neler olur?</h3>
<ul class="v624-l">${A4.SILINIR.map(([b, s]) => `<li><b>${b}</b><small>${s}</small></li>`).join('')}</ul>
<p class="small mut">Ders içerikleri, sureler ve dualar uygulamanın parçasıdır; silinmez.</p>
<div class="p46-bb"><button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>
<p class="small"><a href="${H ? H.GIZLILIK_URL : '#'}" target="_blank" rel="noopener">Gizlilik politikası</a></p>`;
  };
  if (H) {
    H.cihazSil = function () {
      UI.sheet({title: 'Bütün verilerin silinsin mi?', body: () => `<p>Bu işlem <b>geri alınamaz</b>. Onaylarsan şunlar bu cihazdan kalıcı olarak silinir:</p>
<ul class="v624-l">${A4.SILINIR.map(([b, s]) => `<li><b>${b}</b><small>${s}</small></li>`).join('')}</ul>
<p class="small">Uygulama ilk kurulduğu hâle döner. Ders içerikleri silinmez.</p>
<p class="small">Telefonun Google yedeği bir sonraki yedeklemede (genellikle 24 saat içinde, şarjda ve Wi-Fi'de) boş hâliyle yenilenir. Bu süre dolmadan uygulamayı kaldırıp yeniden kurarsan eski yedek geri gelebilir; hemen silmek için: telefon Ayarları › Google › Yedekleme.</p>
<p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-c" class="hz62-in" autocomplete="off" aria-label="Onay: SİL yaz">`,
        footer: () => '<button class="p hz62-tehlike" onclick="V62.Hizmet.cihazSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
    };
    const o0 = H.cihazSilOnay;
    H.cihazSilOnay = async function () {
      const v = ((document.getElementById('hz62-c') || {}).value || '').trim().toLocaleUpperCase('tr-TR');
      if (v !== 'SİL') return o0.apply(this, arguments);   // V62.1: “Onay için SİL yaz.” der, hiçbir şey silmez
      if (A4._siliniyor) return; A4._siliniyor = true;
      try { if (N && N.mi()) await N.sil(); } catch (x) {}
      const r = await o0.apply(this, arguments);
      // yeniden yüklenene kadar (≈0,4 sn) açık kalan kod silinen kayıtları geri yazmasın
      try {
        const sp = Storage.prototype, s0 = sp.setItem;
        sp.setItem = function (k, val) { if (String(k).startsWith('__') || k === 'dk-yedek522') return s0.call(this, k, val); };
      } catch (x) {}
      return r;
    };
  }

  /* ---------- Ayarlar ekranı: iki ek sekme ---------- */
  A4.ekBol = (k) => (k === 'bildirim' ? (N ? N.ayarHTML() : '') : A4.veriHTML());
  A4.sekmeler = function () {
    const nav = document.querySelector('#app .a47-sek'); if (!nav) return;
    const h1 = document.querySelector('#app .hero h1'); if (h1 && h1.textContent === 'Görünüm ve ses') h1.textContent = 'Ayarlar';
    A4.EK.forEach(([k, n]) => { if (!nav.querySelector(`[data-v624="${k}"]`)) nav.insertAdjacentHTML('beforeend', `<button type="button" role="tab" data-v624="${k}" aria-selected="false" onclick="G.at='${k}';V47.Ayar.sekme()">${n}</button>`); });
    const k = G.at;
    if (ekMi(k)) {
      nav.querySelectorAll('button').forEach((b) => { const on = b.dataset.v624 === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      const p = document.getElementById('a47b'); if (p) { p.setAttribute('aria-label', A4.EK.find((x) => x[0] === k)[1]); p.innerHTML = A4.ekBol(k); }
    }
    try { if (window.V61 && V61.Cizgi) V61.Cizgi.guncelle(); } catch (x) {}
  };
  try {
    const r0 = V30.routes.ayar47;
    V30.routes.ayar47 = function () {
      const k = G.at, ek = ekMi(k); if (ek) G.at = 'alan';
      const r = r0.apply(this, arguments);
      if (ek) G.at = k;
      try { A4.sekmeler(); } catch (x) { console.warn('[V62.4] ayarlar', x); }
      return r;
    };
    const AY = V47.Ayar, s0 = AY.sekme, c0 = AY.ciz;
    AY.sekme = function () { if (ekMi(G.at)) return A4.sekmeler(); const r = s0.apply(this, arguments); document.querySelectorAll('#app .a47-sek [data-v624]').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); }); return r; };
    AY.ciz = function () { if (ekMi(G.at)) { if (view !== 'ayar47') return; const b = document.getElementById('a47b'); if (b) b.innerHTML = A4.ekBol(G.at); return; } return c0.apply(this, arguments); };
  } catch (x) { console.warn('[V62.4] ayarlar sarmalayıcı', x); }

  /* ---------- Profilim ---------- */
  A4.profil = function () {
    if (view !== 'profil46') return;
    document.querySelectorAll('#hz62p').forEach((x) => x.remove());
    const l = document.querySelector('#app .a47-ozl'); if (!l) return;
    const sec = l.closest('section'), h2 = sec && sec.querySelector('h2'); if (h2 && h2.textContent === 'Görünüm ve ses') h2.textContent = 'Ayarlar';
    const sat = (k, n, v) => `<button type="button" class="a47-oz" data-v624="${k}" onclick="go('ayar47',{at:'${k}'})"><span>${n}</span><b>${v}</b>${ik('ok')}</button>`;
    const bv = N ? N.ozet() : 'Kapalı';
    const var0 = l.querySelector('[data-v624="bildirim"]');
    if (var0) { const b = var0.querySelector('b'); if (b && b.textContent !== bv) b.textContent = bv; }
    else l.insertAdjacentHTML('beforeend', sat('bildirim', 'Bildirimler', bv) + sat('veri', 'Verilerim', 'Gizlilik · silme'));
  };

  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { A4.profil(); } catch (x) { console.warn('[V62.4] profil', x); } return r; };
})();
