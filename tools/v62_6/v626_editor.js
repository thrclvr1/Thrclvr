/* ===================== V62.6: Editör girişi = e-posta + şifre (öğrenci Google/misafir girişinden ayrı) =====================
   V62.4 ve öncesinde (APK) editör girişi: adım 1 telefondaki Google hesabını seçmek (V52.1 AccountManager; e-posta adresi
   T.YONETICI özetiyle karşılaştırılırdı), adım 2 yöneticinin kendi 6 haneli şifresi (V52.2, dk-editor-pin38 kaynak:'yonetici').
   Bu giriş aynı zamanda öğrenci hesabını (dk-hesap46) değiştiriyordu. V62.5'te hesap seçici kaldırıldığı için editör girişi
   “yalnız şifre”ye düşmüştü. V62.6:
     • Editör girişi = editör e-posta adresi + editör şifresi. Uygulamada e-posta YOK: yalnız SHA-256('dkab521|'+e-posta) özeti
       (V52.2 T.YONETICI, değişmedi). Şifre = mevcut kayıt dk-editor-pin38 (tuzlu özet; DEĞİŞTİRİLMEZ, yeniden yazılmaz).
     • Hatalı e-posta ya da şifre aynı iletiyle reddedilir ve V51.5 kademeli kilidini (dk-editor-kilit38) işletir.
     • Telefonda editörün kendi şifresi yoksa (ilk/geçiş şifresi) e-posta + ilk şifre ile doğrulandıktan sonra yeni şifre
       belirlenmesi zorunludur (V52.2 kuralı: ilk şifre editör alanını açmaz).
     • Oturum yalnız sessionStorage: dk-editor626 {v:1,t} (12 sa) + V38/V51.5 oturum anahtarları. V38.edOk = PIN oturumu +
       sürüm + V51.Yonetici.tamam() → tamam() artık YALNIZ bu oturuma bakar.
     • Öğrenci Google girişi editör yetkisi vermez (T.yoneticiHesap → false); editör girişi/çıkışı öğrenci hesabına (dk-hesap46,
       dk-kasa53, dk-giris523) dokunmaz; öğrenci çıkışı editör oturumunu kapatmaz.
     • Şifremi unuttum: Google girişi yapılandırılmışsa yönetici Google hesabı Credential Manager ile DOĞRULANARAK yeni şifre
       belirlenir (öğrenci hesabı değişmez); yapılandırılmamışsa uygulama içinden sıfırlama yok (açıkça yazılır).
   Bu ayrım istemci tarafındadır (cihazda çalışan kod); gerçek kimlik doğrulama sunucu gerektirir. */
(function () {
  if (typeof V38 === 'undefined' || !V38.EP || !window.V51 || !V51.EdPin || !V51.Yonetici || !window.V52 || !V52.Tek) return;
  const V62 = window.V62 = window.V62 || {};
  const EP = V38.EP, P5 = V51.EdPin, Y = V51.Yonetici, T = V52.Tek, GI = V52.Giris, K = V62.GoogleG;
  const E6 = V62.Editor = {K: 'dk-editor626', SURE_SA: 12, pv: {mode: 'giris', msg: '', ok: ''}, _yeni: 0};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const ss = {al: (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (x) { return null; } }, yaz: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }};

  E6.ozet = (eposta) => V36.sha256('dkab521|' + String(eposta || '').trim().toLowerCase());
  E6.epostaUygun = (eposta) => T.YONETICI.includes(E6.ozet(eposta));
  E6.kendiSifre = () => { const R = V38.edRec(); return !!R && R !== P5.ILK && R.kaynak !== 'ilk'; };
  E6.oturum = () => { const r = ss.al(E6.K); return !!(r && r.v === 1 && (Date.now() - (r.t || 0)) < E6.SURE_SA * 3600e3); };
  E6.ac = function (R) {
    try { sessionStorage.setItem(EP.SK, '1'); sessionStorage.setItem(P5.K.oturum, String(R.surum || 0)); localStorage.removeItem(EP.LK); } catch (x) {}
    ss.yaz(E6.K, {v: 1, t: Date.now()});
  };

  /* ---------- yetki: editör oturumu yalnız bu girişten ---------- */
  Y.tamam = function () { return E6.oturum(); };
  Y.gecisIzinli = () => false;                    // V51.9/V62.5 “yalnız şifre” yolu kapalı
  T.yoneticiHesap = () => false;                  // öğrenci Google girişi editör yetkisi vermez, editöre yönlendirmez
  T.gizle = () => { try { document.documentElement.removeAttribute('data-yon522'); } catch (x) {} };
  if (K) K.gizle = () => { try { document.documentElement.removeAttribute('data-yon625'); } catch (x) {} };
  T.gizle(); if (K) K.gizle();
  const lo0 = V38.edLogout;
  V38.edLogout = function () { ss.yaz(E6.K, null); E6._yeni = 0; E6.pv = {mode: 'giris', msg: '', ok: ''}; try { P5.log('cikis-eposta'); } catch (x) {} return lo0.apply(this, arguments); };

  /* ---------- giriş ekranı ---------- */
  const KAB = (ic, alt) => `<section class="pin37 ed38-pin e626" aria-labelledby="e626-h"><div class="pin37-c"><span class="pin37-i" aria-hidden="true">${V38.svg('shield', 26)}</span>${ic}
<div class="pin37-ft">${alt || ''}<button class="pin37-x" type="button" onclick="V62.Editor.cik()">Editör girişinden çık</button></div>
<p class="pin37-note">Editör girişi, öğrenci girişinden (Google ya da misafir) ayrıdır: öğrenci hesabını değiştirmez, öğrenci Google girişi de editör yetkisi vermez. E-posta adresin ve şifren bu telefonda açık metin olarak saklanmaz. Bu, cihazda çalışan bir erişim ayrımıdır; asıl koruma şifredir.</p></div></section>`;
  E6.ekran = function () {
    const P = E6.pv, lock = V38.edLock(), dis = lock ? ' disabled' : '';
    if (P.mode === 'yeni' && !(E6._yeni && Date.now() - E6._yeni < 600e3)) P.mode = 'giris';
    let ic, alt = '';
    if (P.mode === 'yeni') {
      ic = `<p class="pin37-st">Editör şifresi</p><h1 id="e626-h">Yeni editör şifresi belirle</h1>
<p class="pin37-p">${E6.kendiSifre() ? 'Kimliğin doğrulandı. Yeni 6 haneli editör şifreni iki kez gir.' : 'Bu telefonda henüz kendi editör şifren yok; ilk (geçiş) şifresi editör alanını açmaz. 6 haneli kendi şifreni iki kez gir.'}</p>
<form class="e626-f" onsubmit="event.preventDefault();V62.Editor.yeniKaydet()" autocomplete="off">
<label for="e626-y1">Yeni şifre (6 rakam)</label><input id="e626-y1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password" required>
<label for="e626-y2">Yeni şifre (tekrar)</label><input id="e626-y2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password" required>
<p class="pin37-m" id="e626-m" role="alert">${e(P.msg)}</p>
<button class="pin37-b" type="submit">Şifreyi kaydet ve editör alanını aç</button></form>`;
    } else if (P.mode === 'unut') {
      const g = !!(K && K.apk && K.apk() && K.hazir && K.hazir());
      ic = `<p class="pin37-st">Editör şifresi</p><h1 id="e626-h">Şifremi unuttum</h1>
${g ? `<p class="pin37-p">Yeni şifre belirlemek için yönetici Google hesabını doğrula. Bu doğrulama öğrenci girişini değiştirmez.</p>
<div class="pin37-acts"><button class="pin37-b" type="button" onclick="V62.Editor.googleSifirla()">Yönetici Google hesabıyla doğrula</button></div>`
  : `<p class="pin37-p">Editör şifresi yalnız bu telefonda (tuzlu özet olarak) saklanır ve uygulamada geri getirilemez. Güvenli sıfırlama, yönetici Google hesabının doğrulanmasını gerektirir; Google girişi bu sürümde henüz etkin olmadığı için şifre uygulama içinden sıfırlanamaz.</p>
<div class="yn519-k"><p>Seçenekler: Google girişi etkinleştirildiğinde bu ekrandan yönetici Google hesabınla yeni şifre belirleyebilirsin. Hemen gerekiyorsa telefonun <b>Ayarlar › Uygulamalar › Din Kültürü › Depolama › Verileri temizle</b> işlemi editör şifresini ilk (geçiş) şifresine döndürür; <b>ancak bu, editör onay kayıtlarını ve bütün uygulama verilerini de siler</b>. Önce editör kayıtlarını yedeklemek mümkün değildir (editör alanı kapalı).</p></div>`}
<p class="pin37-m" id="e626-m" role="alert">${e(P.msg)}</p>`;
      alt = `<button class="pin37-x" type="button" onclick="V62.Editor.mod('giris')">Girişe dön</button>`;
    } else {
      ic = `<p class="pin37-st">Editör Onay Alanı</p><h1 id="e626-h">Editör girişi</h1>
<p class="pin37-p">Editör hesabının e-posta adresi ve şifresiyle giriş yap.</p>
<form class="e626-f" onsubmit="event.preventDefault();V62.Editor.gir()" autocomplete="on">
<label for="e626-ep">E-posta adresi</label><input id="e626-ep" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required${dis}>
<label for="e626-s">Şifre</label><input id="e626-s" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" required${dis}>
<p class="pin37-m" id="e626-m" role="alert">${lock ? e(P5.kilitMetni(lock)) : e(P.msg)}</p>
<button class="pin37-b" type="submit"${dis}>Giriş yap</button></form>`;
      alt = `<button class="pin37-x" type="button" onclick="V62.Editor.mod('unut')">Şifremi unuttum</button>`;
    }
    P.msg = '';
    $.innerHTML = KAB(ic, alt);
    try { V37.mode(); } catch (x) {}
    clearTimeout(E6._lt);
    if (lock) E6._lt = setTimeout(() => { if (view === 'editor' && !V38.edOk()) E6.ekran(); }, lock * 1000 + 80);
    const i = document.getElementById(P.mode === 'yeni' ? 'e626-y1' : 'e626-ep');
    if (i && !lock && !V37.coarse()) try { i.focus({preventScroll: true}); } catch (x) {}
  };
  E6.mod = function (m) { E6.pv.mode = m; E6.pv.msg = ''; E6.ekran(); };
  E6.hata = function (m) { E6.pv.msg = m; E6.ekran(); };
  E6.cik = function () { E6.pv = {mode: 'giris', msg: '', ok: ''}; E6._yeni = 0; try { EP.pv.msg = ''; } catch (x) {} go('home'); };

  E6.gir = function () {
    if (V38.edLock()) return E6.ekran();
    const ep = (document.getElementById('e626-ep') || {}).value || '', pin = String((document.getElementById('e626-s') || {}).value || '');
    const R = V38.edRec();
    const epOk = E6.epostaUygun(ep);
    const pOk = /^\d{6}$/.test(pin) && V38.edHash(R.salt, pin) === R.h;
    if (epOk && pOk) {
      try { localStorage.removeItem(EP.LK); } catch (x) {}
      if (!E6.kendiSifre()) { E6._yeni = Date.now(); P5.log('eposta-ilk', 'yeni şifre gerekli'); E6.pv.mode = 'yeni'; return E6.ekran(); }
      E6.ac(R); P5.log('eposta-giris');
      E6.pv = {mode: 'giris', msg: '', ok: ''}; EP.pv.mode = ''; EP.pv.buf = '';
      UI.toast('Editör oturumu açıldı.');
      return V38.edView();
    }
    const a = P5.att(); a.n = (a.n || 0) + 1; P5.log('hatali', 'e-posta/şifre ' + a.n);
    if (a.n >= 5) { const sn = P5.KILIT_SN[Math.min(a.r || 0, P5.KILIT_SN.length - 1)]; a.until = Date.now() + sn * 1000; a.r = (a.r || 0) + 1; a.n = 0; P5.log('kilit', String(sn)); }
    try { localStorage.setItem(EP.LK, JSON.stringify(a)); } catch (x) {}
    if (a.until > Date.now()) return E6.ekran();
    E6.hata(`E-posta adresi ya da şifre hatalı. Kilitlenmeden önce kalan deneme: ${5 - a.n}.`);
  };

  E6.yeniKaydet = function () {
    if (!(E6._yeni && Date.now() - E6._yeni < 600e3)) { E6.pv.mode = 'giris'; return E6.hata('Süre doldu; yeniden giriş yap.'); }
    const a = String((document.getElementById('e626-y1') || {}).value || ''), b = String((document.getElementById('e626-y2') || {}).value || '');
    if (!/^\d{6}$/.test(a)) return E6.hata('Şifre tam olarak 6 rakam olmalı.');
    if (a !== b) return E6.hata('Şifreler eşleşmedi.');
    if (V38.edHash(P5.ILK.salt, a) === P5.ILK.h) return E6.hata('Yeni şifre, ilk (geçiş) şifresiyle aynı olamaz.');
    try { const Tr = V36.rec && V36.rec(); if (Tr && Tr.len === 6 && V36.hash(Tr.salt, a) === Tr.h) return E6.hata("Editör şifresi öğretmen PIN'iyle aynı olamaz."); } catch (x) {}
    const R0 = V38.edRec(), salt = V37.salt();
    const kayit = {v: 2, salt, h: V38.edHash(salt, a), surum: (R0.surum || 0) + 1, kaynak: 'yonetici', at: new Date().toISOString()};
    try { localStorage.setItem(EP.PK, JSON.stringify(kayit)); localStorage.removeItem(EP.LK); } catch (x) { return E6.hata('Şifre kaydedilemedi.'); }
    E6._yeni = 0; E6.ac(kayit); P5.log('pin-degisti', 'surum ' + kayit.surum);
    E6.pv = {mode: 'giris', msg: '', ok: ''};
    UI.toast('Editör şifren kaydedildi. Editör alanı açıldı.');
    return V38.edView();
  };

  E6.googleSifirla = async function () {
    if (!(K && K.dogrula)) return;
    try {
      const v = await K.dogrula();                  // Credential Manager + imza doğrulaması (V62.5); öğrenci hesabına yazılmaz
      if (!E6.epostaUygun(v.eposta)) { P5.log('sifirlama-red'); return E6.hata('Bu Google hesabı editör hesabı değil.'); }
      E6._yeni = Date.now(); P5.log('sifirlama-google'); E6.pv.mode = 'yeni'; E6.ekran();
    } catch (er) { if (!er.iptal) E6.hata(er.message); }
  };

  /* V38 PIN ekranı ve V51.9/V52 “Google adımı” yerine bu ekran */
  const pv0 = V38.edPinView;
  V38.edPinView = function () { if (!V38.edOk()) return E6.ekran(); return pv0.apply(this, arguments); };
  Y.ekran = function () { return E6.ekran(); };

  /* ---------- giriş noktaları ---------- */
  Y.baglanti = function () {
    try { const u = document.getElementById('uye39'), bb = u && u.querySelector('.hs46-bb'); if (bb && !u.querySelector('.yn519-l')) bb.insertAdjacentHTML('afterend', `<button type="button" class="yn519-l" data-e626="1" onclick="V42.geriSonra(()=>{V39.secim(false);go('editor')})">${E6.YAZI}</button>`); } catch (x) {}
  };
  // V51.9'un zamanlayıcıları eski işlevi tutar: eski yazılı bağlantı eklenirse yazısı düzeltilir
  E6.YAZI = `${V38.svg('shield', 16)} Editör girişi <small>(e-posta + şifre)</small>`;
  E6.yaziDuzelt = () => { try { document.querySelectorAll('.yn519-l').forEach((b) => { if (b.dataset.e626 !== '1') { b.innerHTML = E6.YAZI; b.dataset.e626 = '1'; } }); } catch (x) {} };
  E6.yaziDuzelt(); setTimeout(E6.yaziDuzelt, 0); setTimeout(E6.yaziDuzelt, 700);
  try { new MutationObserver(E6.yaziDuzelt).observe(document.body, {childList: true, subtree: true}); } catch (x) {}
  if (typeof V50 !== 'undefined' && V50.Mod) {
    const ac0 = V50.Mod.ac;
    V50.Mod.ac = function () { const r = ac0.apply(this, arguments); setTimeout(() => { document.querySelectorAll('.ed51-giris small').forEach((s) => { s.textContent = '(e-posta + şifre)'; }); }, 30); return r; };
  }
  // APK giriş ekranı: “Editör girişi” (öğrenci seçimi yapılmadan editör alanına; çıkınca giriş ekranı geri gelir)
  if (GI) {
    const gh0 = GI.html;
    GI.html = function () {
      let h = gh0.apply(this, arguments);
      h = h.replace('<p class="g523-d"', '<button type="button" class="g626-ed" onclick="V62.Editor.girisEkranindan()">Editör girişi</button><p class="g523-d"');
      return h;
    };
    const ge0 = GI.gerekli;
    GI.gerekli = function () { return ge0.apply(this, arguments) && !(typeof view !== 'undefined' && view === 'editor'); };
    try { const d = document.getElementById(GI.ID); if (d) d.innerHTML = GI.html(); } catch (x) {}
  }
  // İlk açılış tanıtımı (V51.7 'genel') editör ekranlarında gösterilmez: APK giriş ekranının arkasında açık kalan tanıtım
  // penceresi editör formunu örtüyordu. Tanıtım İŞARETLENMEZ, yalnız gizlenir; editör ekranından çıkınca yeniden görünür.
  E6.REHBERSIZ = /^(editor|admin|bildirim48)$/;
  E6.rehberGizle = function (gizle) { const m = document.getElementById('rh517-m'); if (m) m.toggleAttribute('data-e626-gizli', !!gizle); };
  try {
    const R = V51.Rehber, rk0 = R.kontrol;
    R.kontrol = function () {
      const ed = typeof view !== 'undefined' && E6.REHBERSIZ.test(view);
      E6.rehberGizle(ed); if (ed) return;
      return rk0.apply(this, arguments);
    };
    // gizli tanıtım Escape tuşunu yakalayıp kendini “atlandı” diye işaretlemesin (V51.7 dinleyicisi document üzerinde)
    window.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && document.querySelector('#rh517-m[data-e626-gizli]')) ev.stopPropagation(); }, true);
  } catch (x) {}
  E6.girisEkranindan = function () {
    try { E6.rehberGizle(true); } catch (x) {}
    try { GI.kapat(); } catch (x) {}
    try { V39.secim(false); } catch (x) {}
    go('editor');
  };
  try { P5.OLAY['eposta-giris'] = 'E-posta + şifre ile editör girişi'; P5.OLAY['eposta-ilk'] = 'E-posta + ilk şifre: yeni şifre istendi'; P5.OLAY['sifirlama-google'] = 'Google doğrulamasıyla şifre yenileme'; P5.OLAY['sifirlama-red'] = 'Şifre yenileme reddedildi (editör hesabı değil)'; P5.OLAY['cikis-eposta'] = 'Editör çıkışı'; } catch (x) {}
  // V62.5'ten kalan “yalnız şifre” oturumu (dk-yonetici519 yol:'gecis') geçerli sayılmaz; yeniden e-posta + şifre gerekir
  try { if (!E6.oturum()) sessionStorage.removeItem('dk-yonetici519'); } catch (x) {}
})();
