/* ===== V62.4 · Günlük hatırlatma (yerel bildirim) — sayfa tarafı (V62.Bildirim) =====
   Bildirimi ANDROID UYGULAMASI kurar ve gösterir (MainActivity + Hatirlatici/HatirlaticiAlici/AcilisAlici; AlarmManager,
   sunucu yok). Sayfa yalnız tercihi tutar ve köprüyle uygulamaya iletir. Tarayıcıda (web sürümü) bildirim yoktur.
   Tercih:  localStorage dk-bildirim624 = {v:1, acik, saat, dakika, davet:''|'kapandi'|'acildi', t}
            (varsayılan kapalı, 19:00; mod değişiminden bağımsız; uygulama güncellenince aynı kökende kalır)
   Köprü (sayfa → uygulama):
     {tur:'bildirim-durum'}                                     → yanıt {tur:'bildirim-durum', izin, acik, saat, dakika, hedef, sdk}
     {tur:'bildirim-ayar', acik, saat, dakika, tamam, yakin}    → kaydeder, yeniden planlar, aynı yanıt
     {tur:'bildirim-izin'}                                      → Android 13+ izin penceresi; sonuç aynı yanıtla
     {tur:'bildirim-sistem'}                                    → Android'in bu uygulamaya ait bildirim ayarları
     {tur:'bildirim-sil'}                                       → kayıt silinir, planlanan/gösterilen bildirim iptal
   Uygulama → sayfa (bildirime dokunulunca, uygulama açıkken): V62.Bildirim.ac('yolculuk').
   tamam = Altın Yolculuk bitti (ödül sistemi durduruldu ya da kazanılacak ödül kalmadı) → uygulama bildirim göndermez.
   yakin = sıradaki ödüle 1–2 gün → bildirim metni ona göre. Metni uygulama seçer. */
(function () {
  const V62 = window.V62 = window.V62 || {};
  const N = V62.Bildirim = {K: 'dk-bildirim624', yerli: null, _bek: [], _hedef: ''};
  const al = () => { try { const r = JSON.parse(localStorage.getItem(N.K) || 'null'); if (r && r.v === 1) return r; } catch (x) {} return {v: 1, acik: false, saat: 19, dakika: 0, davet: ''}; };
  const yaz = (r) => { r.t = new Date().toISOString(); try { localStorage.setItem(N.K, JSON.stringify(r)); } catch (x) {} };
  N.oku = al;
  N.mi = () => { try { return !!(V51.Android && V51.Android.mi()); } catch (x) { return false; } };
  const gonder = (o) => { try { window.DKAndroid.postMessage(JSON.stringify(o)); return true; } catch (x) { return false; } };
  const iki = (n) => String(n).padStart(2, '0');
  N.saatMetni = (r) => iki(r.saat) + ':' + iki(r.dakika);

  /* Altın Yolculuk durumu: bitti mi, ödüle yakın mı */
  N.yolculuk = function () {
    try {
      const Y = V61.Yolculuk, p = V61.Erisim.pol();
      if (!p.odulSistemi) return {tamam: true, yakin: false};
      const sn = Y.sonraki(Y.rec());
      if (!sn) return {tamam: true, yakin: false};
      return {tamam: false, yakin: sn.kalan > 0 && sn.kalan <= 2};
    } catch (x) { return {tamam: false, yakin: false}; }
  };

  /* uygulamadan gelen yanıtlar */
  N._al = function (o) {
    N.yerli = o;
    if (o.izin === false) { const r = al(); if (r.acik) { r.acik = false; yaz(r); } }   // izin yoksa ayar kapalı sayılır
    if (o.hedef) N.ac(o.hedef);
    const b = N._bek; N._bek = []; b.forEach((f) => { try { f(o); } catch (x) {} });
    N.ciz();
  };
  try {
    if (N.mi() && window.DKAndroid.addEventListener) window.DKAndroid.addEventListener('message', (ev) => {
      let o; try { o = JSON.parse(ev.data); } catch (x) { return; }
      if (o && o.tur === 'bildirim-durum') N._al(o);
    });
  } catch (x) {}
  const iste = (o, ms) => new Promise((ok) => {
    if (!N.mi()) return ok(null);
    const z = setTimeout(() => ok(null), ms || 4000);
    N._bek.push((y) => { clearTimeout(z); ok(y); });
    if (!gonder(o)) { clearTimeout(z); ok(null); }
  });

  /* tercihi uygulamaya ilet (açılışta, değişince, uygulama öne gelince) */
  N.esitle = function () {
    if (!N.mi()) return Promise.resolve(null);
    const r = al(), y = N.yolculuk();
    return iste({tur: 'bildirim-ayar', acik: !!r.acik, saat: r.saat, dakika: r.dakika, tamam: y.tamam, yakin: y.yakin});
  };
  N.degistir = async function () {
    const r = al();
    if (!N.mi()) { UI.toast('Bildirimler yalnız Android uygulamasında çalışır.'); return; }
    if (r.acik) { r.acik = false; yaz(r); await N.esitle(); UI.toast('Günlük hatırlatma kapatıldı.'); N.ciz(); return; }
    const d = await iste({tur: 'bildirim-izin'}, 120000);
    if (!d || !d.izin) { N.ciz(); UI.toast('Bildirim izni verilmedi. Hatırlatma kapalı kaldı.'); return; }
    r.acik = true; r.davet = r.davet || 'acildi'; yaz(r); await N.esitle();
    UI.toast('Günlük hatırlatma açık · ' + N.saatMetni(r)); N.ciz();
  };
  N.saat = async function (v) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || '')); if (!m) return;
    const r = al(); r.saat = Math.min(23, +m[1]); r.dakika = Math.min(59, +m[2]); yaz(r);
    await N.esitle(); N.ciz();
  };
  N.sistem = function () { gonder({tur: 'bildirim-sistem'}); };
  N.sil = () => iste({tur: 'bildirim-sil'}, 1500);

  /* Ayarlar › Bildirimler */
  N.ayarHTML = function () {
    const r = al(), y = N.yolculuk(), d = N.yerli;
    if (!N.mi()) return `<p class="a47-ack">Günlük hatırlatma bildirimleri yalnız <b>Android uygulamasında</b> çalışır. Tarayıcıda (web sürümünde) bildirim gönderilmez.</p>`;
    const izinYok = d && d.izin === false;
    return `<div class="a47-sat"><span><b>Günlük hatırlatma</b><small>Günde en çok bir kez. O gün uygulamayı açtıysan gönderilmez.</small></span><button type="button" role="switch" aria-checked="${!!r.acik}" class="a47-anh ${r.acik ? 'on' : ''}" onclick="V62.Bildirim.degistir()" aria-label="Günlük hatırlatma"><i></i></button></div>
<div class="a47-sat b624-st"><span><b>Saat</b><small>Hatırlatmanın geleceği saat</small></span><input type="time" class="b624-saat" value="${N.saatMetni(r)}" step="300" aria-label="Hatırlatma saati" onchange="V62.Bildirim.saat(this.value)" ${r.acik ? '' : 'disabled'}></div>
${izinYok ? `<p class="b624-uy" role="note">Bildirim izni kapalı. Hatırlatma almak için Android ayarlarından bu uygulamanın bildirimlerine izin ver.</p><div class="p46-bb"><button type="button" onclick="V62.Bildirim.sistem()">Bildirim ayarlarını aç</button></div>` : ''}
${y.tamam ? '<p class="b624-uy" role="note">Altın Yolculuk tamamlandığı için hatırlatma gönderilmiyor.</p>' : ''}
<ul class="b624-l"><li>Bildirim bu telefonda oluşturulur; hiçbir sunucuya bilgi gönderilmez.</li><li>Uygulamayı o gün açtıysan o günün hatırlatması iptal edilir; bildirimler üst üste birikmez.</li><li>Altın Yolculuk tamamlanınca hatırlatmalar kendiliğinden durur.</li><li>Bildirime dokununca uygulama Altın Yolculuk kartıyla açılır.</li></ul>`;
  };
  N.ciz = function () {
    try {
      if (view === 'ayar47' && G.at === 'bildirim') { const b = document.getElementById('a47b'); if (b && document.activeElement && !document.activeElement.classList.contains('b624-saat')) b.innerHTML = N.ayarHTML(); }
      if (view === 'profil46' && V62.Ayar4) V62.Ayar4.profil();
      N.davetCiz();
    } catch (x) {}
  };
  N.ozet = function () { const r = al(); if (!N.mi()) return 'Yalnız Android'; return r.acik && !(N.yerli && N.yerli.izin === false) ? 'Açık · ' + N.saatMetni(r) : 'Kapalı'; };

  /* Altın Yolculuk kartında bir kez sorulan davet (yalnız uygulamada, ayar hiç değiştirilmediyse) */
  N.davetCiz = function () {
    const k = document.querySelector('#app .ay61'); if (!k) return;
    const r = al(), gerek = N.mi() && !r.acik && !r.davet && !N.yolculuk().tamam && !(N.yerli && N.yerli.izin === false && N.yerli.sorulamaz);
    const v = k.querySelector('.b624-dv');
    if (!gerek) { if (v) v.remove(); return; }
    if (v) return;
    k.insertAdjacentHTML('beforeend', '<div class="b624-dv"><span>Yolculuğu unutmamak için günde bir kısa hatırlatma ister misin?</span><span class="b624-dd"><button type="button" class="b624-ev" onclick="V62.Bildirim.davet(true)">Hatırlat</button><button type="button" onclick="V62.Bildirim.davet(false)">Şimdi değil</button></span></div>');
  };
  N.davet = async function (evet) {
    const r = al();
    if (!evet) { r.davet = 'kapandi'; yaz(r); N.davetCiz(); UI.toast('Tamam. İstersen Profilim › Ayarlar › Bildirimler\'den açabilirsin.'); return; }
    r.davet = 'acildi'; yaz(r); await N.degistir();
  };

  /* bildirime dokunuldu → Altın Yolculuk kartı */
  N.ac = function (hedef) {
    if (hedef !== 'yolculuk') return;
    N._hedef = hedef;
    const dene = (n) => {
      if (document.documentElement.classList.contains('gir523-acik') || document.getElementById('yk518')) { if (n < 240) setTimeout(() => dene(n + 1), 500); return; }
      try { UI.close(); } catch (x) {}
      const ana = altin() ? 'pdunya' : 'home';
      if (view !== ana) go(ana);
      setTimeout(() => N.goster(0), 350);
    };
    dene(0);
  };
  const altin = () => !!(typeof V39 !== 'undefined' && V39.on);
  N.goster = function (n) {
    const k = document.querySelector('#app .ay61');
    if (!k) { if (n < 20) setTimeout(() => N.goster(n + 1), 150); else N._hedef = ''; return; }
    N._hedef = '';
    try { k.scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (x) { k.scrollIntoView(); }
    k.classList.add('vurgu624'); setTimeout(() => k.classList.remove('vurgu624'), 2600);
  };

  /* açılış ve öne gelme: tercih + Altın Yolculuk durumu uygulamaya gider (bekleyen hedef yanıtla gelir) */
  N.basla = function () {
    if (!N.mi()) return;
    setTimeout(() => { iste({tur: 'bildirim-durum'}).then(() => N.esitle()); }, 900);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(N.esitle, 1200); });
  };
  N.basla();

  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { N.davetCiz(); } catch (x) {} return r; };
})();
