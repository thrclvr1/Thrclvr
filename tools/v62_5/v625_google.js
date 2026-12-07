/* ===================== V62.5: Doğrulanmış Google girişi (APK, sunucusuz) =====================
   V52.1'deki “telefondaki Google hesabını seç” yolu (AccountManager) yalnız hesap ADINI veriyordu: kişinin o hesabın sahibi
   olduğu doğrulanmıyordu. V62.5'te APK'daki Google girişi:
     sayfa → DKAndroid.postMessage({tur:'google', istemci, nonce, dogrula:true})
     uygulama → Credential Manager (“Google ile oturum aç”) → Google'ın imzalı kimlik belgesi (ID token)
              → GoogleKimlik.java: imza (Google JWKS, RS256), iss, aud = Web istemci kimliği, exp/iat, nonce, email_verified
     uygulama → {tur:'google', ok, dogrulandi:true, sub, eposta, ad, aud, nonce, exp} | {ok:false, kod, hata}
   Sayfa nonce ve aud eşleşmesini ayrıca denetler; belge sayfaya verilmez ve hiçbir yerde saklanmaz.
   Hesap kaydı (dk-hesap46): kullanici.o = SHA-256('dkab521|'+e-posta) (V52.1 ile aynı → eski ilerleme ve tek yönetici özeti korunur),
     kullanici.s = SHA-256('dkab625|'+sub) (ileride bulut eşitleme için aynı Google hesabının değişmez kimliğinin özeti),
     dogrulandi = {v:1, yol:'credential-manager', t}.
   Web istemci kimliği gizli bilgi değildir; derlemede tools/v62_5/ayar.json › googleWebIstemci yazılır (boşsa Google girişi
   “henüz etkin değil” der, misafir kullanım aynen çalışır). Bulut eşitleme YOK: veriler yalnız bu cihazda.
   Yönetici (APK): Google yapılandırılmışsa doğrulanmış yönetici hesabı + yönetici şifresi (V52.2); yapılandırılmamışsa yalnız
   yönetici şifresi (V51.9 geçiş yolu) — sahte bir “Google adımı” gösterilmez. */
(function () {
  if (!window.V52 || !V52.Cihaz || !V52.Google || !V52.Tek || !V52.Giris || !window.V51 || !V51.Android || !V51.Yonetici || typeof V46 === 'undefined') return;
  const C = V52.Cihaz, G = V52.Google, H = V46.Hesap, Y = V51.Yonetici, AN = V51.Android, T = V52.Tek, GI = V52.Giris;
  const V62 = window.V62 = window.V62 || {};
  const K = V62.GoogleG = {ISTEMCI: /*GOOGLE625*/''/*GOOGLE625*/, KG: 'dk-giris625'};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const ls = {al: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } }, yaz: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} }};

  K.YOK = 'Google ile giriş bu uygulama sürümünde henüz etkin değil. Misafir olarak devam edebilirsin; ilerlemen bu cihazda saklanır.';
  K.YEREL = 'Verilerin şimdilik yalnız bu cihazda saklanır; bulut eşitleme kapalıdır. Google hesabın yalnız kimliğini doğrulamak için kullanılır.';
  K.apk = () => AN.mi() && !Y.adres();
  K.istemci = () => (G.DESEN.test(K.ISTEMCI) ? K.ISTEMCI : G.istemci());
  K.hazir = () => !!K.istemci();
  K.dogrulandiMi = () => { const o = H.oku(); return !!(o.dogrulandi && o.dogrulandi.v === 1 && o.kullanici && o.kullanici.o); };

  /* ---------- 1. V52.1 hesap seçici yolu yerine doğrulanmış yol ---------- */
  C.mi = () => K.apk() && K.hazir();                 // V52.0–52.3'ün “cihazda Google girişi” denetimleri yalnız gerçek doğrulama varken
  const yg0 = G.yerelGiris;
  G.yerelGiris = function () { return yg0.apply(this, arguments) && (!AN.mi() || K.dogrulandiMi()); };
  const gi0 = Y.gecisIzinli;
  Y.gecisIzinli = function () { return (K.apk() && !K.hazir()) ? true : gi0.apply(this, arguments); };   // Google yokken yalnız şifre (asıl engel)
  GI.etkin = () => K.apk();                          // giriş ekranı APK'da her zaman (Google yapılandırılmamış olsa da)

  K.nonce = () => { const b = new Uint8Array(24); crypto.getRandomValues(b); return btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  K.ozet = async (m) => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m)); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); };
  K._bek = null;
  try {
    if (window.DKAndroid && window.DKAndroid.addEventListener) window.DKAndroid.addEventListener('message', (ev) => {
      let o; try { o = JSON.parse(ev.data); } catch (x) { return; }
      if (o && o.tur === 'google' && K._bek) { const f = K._bek; K._bek = null; f(o); }
    });
  } catch (x) {}
  K.dogrula = () => new Promise((ok, red) => {
    const ist = K.istemci();
    if (!ist) return red(Object.assign(new Error(K.YOK), {yok: true}));
    if (K._bek) return red(new Error('Google giriş penceresi zaten açık.'));
    const nonce = K.nonce();
    const z = setTimeout(() => { K._bek = null; red(new Error('Google girişi yanıt vermedi. Yeniden dene.')); }, 180000);
    K._bek = (o) => {
      clearTimeout(z);
      if (!o.ok) return red(Object.assign(new Error(o.hata === 'iptal' ? 'Giriş iptal edildi.' : (o.hata || 'Google girişi başarısız.')), {iptal: o.hata === 'iptal', kod: o.kod || ''}));
      if (o.dogrulandi !== true || o.nonce !== nonce || o.aud !== ist || !o.sub || !o.eposta) return red(new Error('Google girişi doğrulanamadı; giriş yapılmadı.'));
      ok(o);
    };
    try { window.DKAndroid.postMessage(JSON.stringify({tur: 'google', istemci: ist, nonce, dogrula: true})); } catch (x) { clearTimeout(z); K._bek = null; red(new Error('Uygulama köprüsüne ulaşılamadı.')); }
  });
  C.sec = async () => { const v = await K.dogrula(); K._son = v; return v.eposta; };   // eski çağıranlar için: doğrulanmış e-posta

  K.hesapYaz = async function (v) {
    const o = H.oku(); o.mod = 'google'; o.yerel = 1; o.cihaz = 1; o.oturum = ''; o.hata = ''; o.misafir = 0;
    o.kullanici = {ad: v.ad || v.eposta, eposta: v.eposta, roller: ['ogrenci'], o: await C.ozet(v.eposta), s: await K.ozet('dkab625|' + v.sub)};
    o.dogrulandi = {v: 1, yol: 'credential-manager', t: new Date().toISOString()};
    o.son = new Date().toISOString();
    ls.yaz(K.KG, null);
    H.yaz(o);
  };
  K.giris = async function () {                      // ortak akış: doğrula → hesabı yaz
    const v = await K.dogrula();
    await K.hesapYaz(v);
    try { Y.durum.asama = 'bekle'; Y.durum.mesaj = ''; } catch (x) {}
    return v;
  };

  /* ---------- 2. giriş ekranı (V52.3) ---------- */
  GI.google = async function () {
    if (GI._calisiyor) return;
    if (!K.hazir()) { GI.yaz(K.YOK); return; }
    GI._calisiyor = 1; GI.mesgul(1); GI.yaz('Google hesabın doğrulanıyor…');
    try {
      await K.giris();
      ls.yaz(GI.K, {v: 1, tur: 'google', t: new Date().toISOString()});
      GI.kapat();
      if (T.yoneticiHesap()) { try { V39.secim(false); } catch (x) {} go('editor'); UI.toast('Yönetici hesabıyla giriş yapıldı.'); }
      else { if (!document.getElementById('uye39')) go('home'); UI.toast('Google hesabınla giriş yapıldı. Verilerin bu cihazda saklanıyor.'); }
    } catch (er) {
      GI.yaz(er.iptal ? '' : er.message);
    } finally { GI._calisiyor = 0; GI.mesgul(0); }
  };
  const ms0 = GI.misafir;
  GI.misafir = function () { ls.yaz(K.KG, null); return ms0.apply(this, arguments); };
  const gh0 = GI.html;
  GI.html = function () {
    let h = gh0.apply(this, arguments);
    const hazir = K.hazir(), uy = ls.al(K.KG);
    h = h.replace('<small>Telefondaki Google hesabını seç</small>', `<small>${hazir ? 'Google hesabınla güvenli giriş' : 'Bu sürümde henüz etkin değil'}</small>`);
    if (!hazir) h = h.replace('class="g523-b g523-g"', 'class="g523-b g523-g g625-kapali" aria-describedby="gir523-d"');
    h = h.replace('<p class="g523-n">Öğrenci ve yönetici girişi Google hesabıyla yapılır.</p>',
      `<p class="g523-n g625-n">${e(K.YEREL)}</p>`);
    if (uy && uy.neden === 'dogrulanmamis') h = h.replace('<p class="g523-d" id="gir523-d" role="status" aria-live="polite"></p>',
      `<p class="g523-d" id="gir523-d" role="status" aria-live="polite">Güvenlik güncellemesi: Google girişi artık Google tarafından doğrulanıyor. ${hazir ? 'Lütfen Google ile yeniden giriş yap' : 'Google ile giriş bu sürümde henüz etkin değil; misafir olarak devam edebilirsin'}. Önceki ilerlemen bu cihazda saklı; aynı Google hesabıyla girince geri gelir.</p>`);
    return h;
  };

  /* ---------- 3. Profilim ve diğer “Google ile giriş” düğmeleri ---------- */
  C.giris = async function () {
    if (C._calisiyor) return; C._calisiyor = 1;
    try {
      await K.giris();
      try { UI.close(); } catch (x) {}
      UI.toast('Google hesabınla giriş yapıldı. Verilerin bu cihazda saklanıyor.');
      go('profil46');
    } catch (er) {
      if (!er.iptal) UI.toast(er.message);
      Y._bekliyor = 0; Y._donus = 0;
    } finally { C._calisiyor = 0; }
  };
  const gg0 = H.googleGiris;
  H.googleGiris = function () {
    if (K.apk() && !K.hazir()) { UI.sheet({title: 'Google ile giriş', body: () => `<div class="hs46"><p class="small">${e(K.YOK)}</p></div>`}); return; }
    return gg0.apply(this, arguments);              // hazırsa V52.1 sarmalayıcısı → C.giris (doğrulanmış)
  };
  const kart0 = H.kart;
  H.kart = function () {
    if (!K.apk()) return kart0.apply(this, arguments);
    const o = H.oku(), u = o.kullanici || {};
    if (G.yerelGiris()) {
      return `<section class="card p46-s h46-hesap g625-k"><h2>Hesap</h2><p><b>${e(u.ad || 'Google hesabı')}</b>${u.eposta && u.eposta !== u.ad ? `<br><span class="small mut">${e(u.eposta)}</span>` : ''}</p>
<p class="small g625-ok"><span aria-hidden="true">✓</span> Google tarafından doğrulandı.</p><p class="small">${e(K.YEREL)}</p>
<div class="p46-bb"><button type="button" onclick="V46.Hesap.cikis(false)">Çıkış yap</button></div></section>`;
    }
    return `<section class="card p46-s h46-hesap g625-k"><h2>Hesap</h2><p class="small"><b>Misafir olarak kullanıyorsun.</b> İlerlemen yalnız bu cihazda saklanır.</p>
<p class="small mut">${K.hazir() ? 'Google ile giriş yaparsan ilerlemen bu cihazda Google hesabına bağlanır; bulut eşitleme kapalıdır.' : e(K.YOK)}</p>
${K.hazir() ? '<div class="p46-bb"><button type="button" class="p" onclick="V46.Hesap.googleGiris()">Google ile giriş</button></div>' : ''}</section>`;
  };

  /* ---------- 4. yönetici: düğmeler ---------- */
  // Google yapılandırılmışsa: yönetici düğmeleri yalnız doğrulanmış yönetici hesabında (V52.2 T.gizle, C.mi() üzerinden).
  // Yapılandırılmamışsa: açılış/seçim ekranındaki yönetici bağlantısı gizli; giriş yalnız Mod paneli › Yönetici girişi → şifre.
  K.gizle = () => { try { document.documentElement.toggleAttribute('data-yon625', K.apk() && !K.hazir()); } catch (x) {} };
  try { const st = document.createElement('style'); st.textContent = 'html[data-yon625] .yn519-l{display:none!important}'; document.head.appendChild(st); } catch (x) {}
  K.gizle();
  // Google yapılandırılmamış APK: “Adım 1 / 2 · Google doğrulaması” ekranı (istemci kimliği girme düğmesiyle) gösterilmez,
  // yönetici ekranı doğrudan yönetici şifresiyle açılır (V51.9 geçiş yolu; asıl engel şifre).
  const ye0 = Y.ekran;
  Y.ekran = function () {
    if (K.apk() && !K.hazir() && Y.gecisIzinli()) { Y.gecisle(); return; }
    return ye0.apply(this, arguments);
  };
  const pv5 = V38.edPinView;
  V38.edPinView = function () {
    const r = pv5.apply(this, arguments);
    if (K.apk() && !K.hazir()) try {
      const n = document.querySelector('#app .ed38-pin .yn519-gecis-u'); if (n) n.textContent = 'Google ile giriş bu sürümde etkin değil; yönetici girişi yalnız yönetici şifresiyle yapılır.';
      document.querySelectorAll('#app .ed38-pin .yn519-ad').forEach((x) => { x.textContent = 'Yönetici şifresi'; });
    } catch (x) {}
    return r;
  };

  /* ---------- 5. eski (doğrulanmamış) V52.1 girişleri ---------- */
  // Doğrulanmamış girişler oturumdan çıkarılır; ilerleme silinmez: hesap kasasına (dk-kasa53) taşınır, aynı Google hesabıyla
  // doğrulanmış giriş yapılınca geri gelir (hesap özeti e-postadan, V52.1 ile aynı).
  K.goc = function () {
    if (!AN.mi()) return false;
    const o = H.oku();
    if (o.mod !== 'google' || o.yerel !== 1 || K.dogrulandiMi()) return false;
    o.mod = 'misafir'; o.oturum = ''; o.kullanici = null; o.surum = 0; delete o.dogrulandi;
    ls.yaz(GI.K, null); ls.yaz(K.KG, {v: 1, neden: 'dogrulanmamis', t: new Date().toISOString()});
    H.yaz(o);
    try { sessionStorage.removeItem(Y.K.oturum); } catch (x) {}
    return true;
  };
  K.goc();
  try { T.gizle(); } catch (x) {}
  // V52.3 giriş ekranı bu modülden önce (eski metinle) açılmış olabilir: yeni metinle yeniden çizilir
  try { const d = document.getElementById(GI.ID); if (d) d.innerHTML = GI.html(); } catch (x) {}
  try { GI.denetle(); } catch (x) {}
})();
