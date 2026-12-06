/* ===================== V62.1 (2/2): DKAB sunucusuna bağlanma, gizlilik ve veri silme =====================
   HİZMET ADRESİ (V62.Hizmet): Altın erişim politikası, istatistik, sunucu saati ve anonim kullanım ölçümünün gideceği sunucu.
     Sırası: Profilim'de girilmiş hesap sunucusu (V46) → editörün bu cihazda girdiği adres (dk-hizmet62) → derlemede gömülü adres
     (tools/v62_1/hizmet.json). Hizmet adresi GİRİŞ YÖNTEMİNİ DEĞİŞTİRMEZ: APK'da telefondaki Google hesabıyla giriş (V52.1) aynen kalır.
   EDİTÖR: Google oturumu gerekmez. Editör Altın Mod Yönetimi'nde sunucuya editör PIN'iyle bağlanır (/api/editor-pin/giris →
     sessionStorage dk-hizmet62-ed, başlık X-Editor-Oturum). İlk kez: sunucudaki kurulum anahtarıyla PIN belirlenir (/kurulum).
     Genel kilit, kullanıcıya özel izinler ve istatistikler böylece BÜTÜN kullanıcılara/kullanıcılardan.
   ZAMAN: hizmet adresi varsa gün sayımı için önce DKAB sunucusunun saati (/api/saglik), yoksa V62 kaynakları.
   GİZLİLİK (Profilim › Gizlilik ve verilerim): anonim kullanım istatistiğini kapatma (dk-gizlilik62), sunucudaki anonim kayıtları silme,
     Google hesabını ve bulut verilerini silme (sunucu hesabı varsa), bu cihazdaki bütün verileri silme (Android yedeği geri getirmez). */
(function () {
  if (!window.V61 || !window.V62) return;
  const {ls, e, Erisim: E, Olcum: O, Kim: K} = V61;
  const H = V62.Hizmet = {K: 'dk-hizmet62', KE: 'dk-hizmet62-ed', KG: 'dk-gizlilik62'};
  H.GOMULU = /*HIZMET62*/''/*HIZMET62*/;
  H.GIZLILIK_URL = 'https://thrclvr1.github.io/Thrclvr/gizlilik.html';
  const temiz = (u) => String(u || '').trim().replace(/\/+$/, '');
  H.cihaz = () => { const r = ls.al(H.K); return r && r.v === 1 ? temiz(r.adres) : ''; };
  H.adres = () => { let a = ''; try { a = temiz(V46.Hesap.oku().sunucu); } catch (x) {} return a || H.cihaz() || temiz(H.GOMULU); };
  E.adres = H.adres;
  H.edOturum = () => { try { return sessionStorage.getItem(H.KE) || ''; } catch (x) { return ''; } };
  H.baslik = () => { const h = {'Content-Type': 'application/json'}, t = H.edOturum(); if (t) h['X-Editor-Oturum'] = t; else { try { const o = V46.Hesap.oku(); if (o.oturum) h.Authorization = 'Bearer ' + o.oturum; } catch (x) {} } return h; };
  H.istek = async (yol, yontem, govde, baslik) => { const u = H.adres(); if (!u) throw new Error('Sunucu adresi yok.'); const r = await fetch(u + yol, {method: yontem || 'GET', headers: baslik || {'Content-Type': 'application/json'}, body: govde ? JSON.stringify(govde) : undefined}); let j = {}; try { j = await r.json(); } catch (x) {} return {d: r.status, j}; };
  H.durum = {sinandi: false, ok: false, google: false, hata: ''};
  H.sina = async function () { try { const r = await H.istek('/api/saglik'); H.durum = {sinandi: true, ok: r.d === 200 && r.j.ok, google: !!r.j.google, hata: r.d === 200 ? '' : 'yanıt ' + r.d}; } catch (x) { H.durum = {sinandi: true, ok: false, google: false, hata: String(x.message || x)}; } return H.durum; };
  H.edGiris = async function (pin) {
    const r = await H.istek('/api/editor-pin/giris', 'POST', {pin});
    if (r.d === 200 && r.j.oturum) { try { sessionStorage.setItem(H.KE, r.j.oturum); } catch (x) {} return {ok: true}; }
    if (r.d === 404) return {ok: false, kurulum: true, neden: 'Sunucuda editör PIN’i henüz yok. Önce “İlk kurulum”u yap.'};
    return {ok: false, neden: r.j.hata || ('sunucu ' + r.d)};
  };
  H.kurulum = async function (anahtar, pin) { const r = await H.istek('/api/editor-pin/kurulum', 'POST', {anahtar, pin}); return r.d === 200 ? H.edGiris(pin) : {ok: false, neden: r.j.hata || ('sunucu ' + r.d)}; };
  try { const lo = V38.edLogout; V38.edLogout = function () { try { sessionStorage.removeItem(H.KE); } catch (x) {} return lo.apply(this, arguments); }; } catch (x) {}

  /* ---------- editör: politika ve istatistik sunucuya editör PIN oturumuyla ---------- */
  E.kaydet = async function (p) {
    if (!(typeof V38 !== 'undefined' && V38.edOk())) return {ok: false, neden: 'Editör oturumu yok.'};
    const y = {v: 1, t: Date.now(), genel: p.genel === 'acik' ? 'acik' : 'kapali', kilit: !!p.kilit, odulAltin: p.odulAltin !== false, odulSistemi: p.odulSistemi !== false, kullanicilar: Object.assign({}, p.kullanicilar || {})};
    ls.yaz(E.K, y);
    let sun = {ok: false, neden: 'Sunucu adresi yok: karar yalnız bu cihazda geçerli.'};
    if (H.adres()) {
      const b = H.baslik();
      if (!b['X-Editor-Oturum'] && !b.Authorization) sun = {ok: false, neden: 'Bu cihazda kaydedildi. Bütün kullanıcılara uygulamak için yukarıdan sunucuya editör olarak bağlan.'};
      else {
        try { const r = await H.istek('/api/altin/politika', 'PUT', y, b); if (r.d === 200) { ls.yaz(E.K, Object.assign({}, y, {t: r.j.t})); ls.yaz(E.KS, Object.assign({}, r.j, {kullanici: null, alindi: new Date().toISOString()})); sun = {ok: true}; } else sun = {ok: false, neden: (r.d === 403 ? 'Sunucu editör oturumunu kabul etmedi; yeniden bağlan. ' : '') + (r.j.hata || 'sunucu ' + r.d)}; }
        catch (x) { sun = {ok: false, neden: 'Sunucuya ulaşılamadı: ' + (x.message || x)}; }
      }
    }
    E.isaret(); try { V61.Yolculuk.kaydet(); } catch (x) {}
    return {ok: true, sunucu: sun};
  };
  const Ed = V61.Editor;
  if (Ed) {
    Ed.yukle = async function () {
      const s = Ed.ist, [bas, bit] = Ed.aralikHesap(), b = H.baslik(); s.hata = '';
      if (H.adres() && (b['X-Editor-Oturum'] || b.Authorization)) {
        s.yuk = true; Ed.ciz();
        try { const r = await H.istek('/api/istatistik?bas=' + bas + '&bit=' + bit, 'GET', null, b); if (r.d !== 200) throw new Error(r.j.hata || r.d); s.veri = r.j; s.kaynak = 'sunucu'; }
        catch (x) { s.hata = 'Sunucudan alınamadı: ' + (x.message || x) + ' — aşağıda yalnız bu cihazın kayıtları var.'; s.veri = Ed.yerel(bas, bit); s.kaynak = 'cihaz'; }
        s.yuk = false;
      } else { s.veri = Ed.yerel(bas, bit); s.kaynak = 'cihaz'; if (H.adres()) s.hata = 'Sunucu adresi var ama editör bağlantısı yok. Altın Mod Yönetimi › Sunucu bağlantısı’ndan PIN’inle bağlan.'; }
      Ed.ciz();
    };
    H.ui = {mesaj: ''};
    H.bagHTML = function () {
      const a = H.adres(), d = H.durum, bag = !!H.edOturum(), c = H.cihaz();
      return `<section class="ae61-k hz62"><h3>Sunucu bağlantısı</h3>
<p class="small">${a ? `Adres: <b>${e(a.replace(/^https?:\/\//, ''))}</b> · ${d.sinandi ? (d.ok ? '<span class="hz62-ok">çalışıyor</span>' : '<span class="hz62-yok">ulaşılamadı</span>') : 'sınanmadı'}` : '<b>Sunucu adresi yok.</b> Kararlar ve istatistikler yalnız bu cihazda. Sunucu kurulunca adresi buraya yaz (kurulum: docs/KURULUM_SUNUCU_VE_APK.md).'}</p>
<div class="ae61-ku"><input id="hz62-a" inputmode="url" placeholder="https://…onrender.com" value="${e(c)}" autocomplete="off" spellcheck="false"><button type="button" onclick="V62.Hizmet.adresKaydet()">Adresi kaydet</button><button type="button" onclick="V62.Hizmet.sina().then(()=>V61.Editor.ciz())">Sına</button></div>
${a ? `<p class="small">${bag ? '<span class="hz62-ok">Sunucuya editör olarak bağlısın.</span> Kaydettiğin kararlar bütün kullanıcılara gider.' : 'Editör olarak bağlı değilsin.'}</p>
${bag ? '<div class="ae61-b"><button type="button" onclick="sessionStorage.removeItem(\'dk-hizmet62-ed\');V61.Editor.ciz()">Bağlantıyı kes</button></div>' : `<div class="ae61-ku"><input id="hz62-p" type="password" inputmode="numeric" maxlength="6" placeholder="Sunucu editör PIN’i (6 rakam)" autocomplete="off"><button type="button" class="p" onclick="V62.Hizmet.baglan()">Bağlan</button></div>
<details class="hz62-k"><summary>İlk kurulum (sunucuda PIN yoksa)</summary><p class="small">Render’a girdiğin EDITOR_KURULUM_ANAHTARI ve yeni 6 haneli PIN. Bir kez yapılır.</p><div class="ae61-ku"><input id="hz62-ka" type="password" placeholder="Kurulum anahtarı" autocomplete="off"><input id="hz62-kp" type="password" inputmode="numeric" maxlength="6" placeholder="Yeni PIN" autocomplete="off"><button type="button" onclick="V62.Hizmet.kur()">Kur ve bağlan</button></div></details>`}` : ''}
${H.ui.mesaj ? `<p class="ae61-m" role="status">${e(H.ui.mesaj)}</p>` : ''}</section>`;
    };
    H.adresKaydet = async function () { const v = temiz((document.getElementById('hz62-a') || {}).value); if (v && !/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(v) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(v)) { H.ui.mesaj = 'Adres https:// ile başlamalı (örnek: https://dkab-sunucu.onrender.com).'; Ed.ciz(); return; } ls.yaz(H.K, v ? {v: 1, adres: v} : null); try { if (v) V62.Zaman.dogrula(); } catch (x) {} H.ui.mesaj = v ? 'Adres kaydedildi.' : 'Adres silindi.'; if (v) await H.sina(); await E.cek(); Ed.ciz(); };
    H.baglan = async function () { const p = (document.getElementById('hz62-p') || {}).value || ''; if (!/^\d{6}$/.test(p)) { H.ui.mesaj = 'PIN 6 rakam olmalı.'; Ed.ciz(); return; } try { const r = await H.edGiris(p); H.ui.mesaj = r.ok ? 'Bağlandın.' : r.neden; } catch (x) { H.ui.mesaj = 'Sunucuya ulaşılamadı: ' + (x.message || x); } Ed.taslak = null; await E.cek(); Ed.ciz(); };
    H.kur = async function () { const a = (document.getElementById('hz62-ka') || {}).value || '', p = (document.getElementById('hz62-kp') || {}).value || ''; if (!/^\d{6}$/.test(p)) { H.ui.mesaj = 'Yeni PIN 6 rakam olmalı.'; Ed.ciz(); return; } try { const r = await H.kurulum(a, p); H.ui.mesaj = r.ok ? 'Sunucuda editör PIN’i belirlendi; bağlandın.' : r.neden; } catch (x) { H.ui.mesaj = 'Sunucuya ulaşılamadı: ' + (x.message || x); } Ed.ciz(); };
    const ah0 = Ed.altinHTML;
    Ed.altinHTML = function () { const h = ah0.apply(this, arguments); return h.replace('<div class="ae61">', '<div class="ae61">' + H.bagHTML()).replace(/<span>Sunucu: (?:bağlı \([^)]*\)|<b class="ae61-u">bağlı değil<\/b> — kararlar yalnız bu cihazda geçerli)<\/span>/, `<span>Sunucu: ${H.adres() ? (H.edOturum() ? 'bağlı · editör oturumu açık' : 'adres var · editör bağlı değil') : '<b class="ae61-u">bağlı değil</b> — kararlar yalnız bu cihazda geçerli'}</span>`); };
  }

  /* ---------- zaman: DKAB sunucusunun saati ---------- */
  try {
    const Z = V62.Zaman, al0 = Z.al;
    Z.al = async function () {
      if (H.adres()) { try { const t0 = performance.now(), r = await fetch(H.adres() + '/api/saglik', {cache: 'no-store'}), j = await r.json(); if (r.status === 200 && j.zaman > 0) return {t: j.zaman + (performance.now() - t0) / 2, kaynak: 'dkab-sunucusu'}; } catch (x) {} }
      return al0.apply(this, arguments);
    };
  } catch (x) {}

  /* ---------- gizlilik ---------- */
  H.gizlilik = () => Object.assign({v: 1, istat: true}, ls.al(H.KG) || {});
  const g0 = O.gonder;
  O.gonder = async function () { if (!H.gizlilik().istat) return {ok: false, neden: 'kullanıcı kapattı'}; return g0.apply(this, arguments); };
  H.istatAyar = (v) => { ls.yaz(H.KG, Object.assign(H.gizlilik(), {istat: !!v})); UI.toast(v ? 'Anonim kullanım istatistiği açık.' : 'Anonim kullanım istatistiği kapatıldı; artık gönderilmez.'); H.profilYenile(); };
  H.anonimSil = async function () {
    if (!H.adres()) { UI.toast('Sunucu bağlı değil; sunucuda kaydın yok.'); return; }
    try { const r = await H.istek('/api/olay/sil', 'POST', {k: K.istat()}); UI.toast(r.d === 200 ? `Sunucudaki anonim kullanım kayıtların silindi (${r.j.silinen} gün).` : (r.j.hata || 'Silinemedi.')); } catch (x) { UI.toast('Sunucuya ulaşılamadı.'); }
  };
  H.googleHesap = () => { try { const o = V46.Hesap.oku(); return o.mod === 'google' && !!o.oturum; } catch (x) { return false; } };
  H.hesapSil = function () {
    UI.sheet({title: 'Hesabımı ve bulut verilerimi sil', body: () => `<p>Sunucudaki Google hesabın, bulut kayıtların ve oturumların <b>kalıcı olarak</b> silinir. Bu cihazdaki veriler ayrıca silinmez.</p><p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-s" class="hz62-in" autocomplete="off">`,
      footer: () => '<button class="p" onclick="V62.Hizmet.hesapSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
  };
  H.hesapSilOnay = async function () {
    if (((document.getElementById('hz62-s') || {}).value || '').trim().toLocaleUpperCase('tr-TR') !== 'SİL') { UI.toast('Onay için SİL yaz.'); return; }
    try { const o = V46.Hesap.oku(), r = await fetch(temiz(o.sunucu) + '/api/hesap', {method: 'DELETE', headers: {Authorization: 'Bearer ' + o.oturum}}); if (r.status !== 200) throw new Error('sunucu ' + r.status); await H.anonimSil(); UI.close(); UI.toast('Hesabın ve bulut verilerin silindi.'); try { V46.Hesap.cikis && V46.Hesap.cikis(); } catch (x) {} }
    catch (x) { UI.toast('Silinemedi: ' + (x.message || x)); }
  };
  H.cihazSil = function () {
    UI.sheet({title: 'Bu cihazdaki bütün verilerimi sil', body: () => `<p>Bu cihazdaki ilerlemen, ödüllerin, ayarların ve (varsa) öğretmen kayıtların <b>kalıcı olarak</b> silinir. Android yedeği silinen verileri geri getirmez.${H.adres() ? ' Sunucudaki anonim kullanım kayıtların da silinir.' : ''}</p><p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="hz62-c" class="hz62-in" autocomplete="off">`,
      footer: () => '<button class="p" onclick="V62.Hizmet.cihazSilOnay()">Kalıcı olarak sil</button><button onclick="UI.close()">Vazgeç</button>'});
  };
  H.cihazSilOnay = async function () {
    if (((document.getElementById('hz62-c') || {}).value || '').trim().toLocaleUpperCase('tr-TR') !== 'SİL') { UI.toast('Onay için SİL yaz.'); return; }
    if (H.adres()) { try { await H.anonimSil(); } catch (x) {} }
    const sil = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && !k.startsWith('__')) sil.push(k); }
    sil.forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });
    try { sessionStorage.clear(); } catch (x) {}
    try { if (typeof V38 !== 'undefined' && V38.KEYS && V38.mem) { for (const k of V38.KEYS) { V38.mem[k] = null; try { await V38.put(k); } catch (x) {} } } } catch (x) {}
    try { localStorage.setItem('dk-yedek522', JSON.stringify({v: 1, t: new Date().toISOString(), silindi: 1})); if (V52.Yedek && V52.Yedek.hazir) V52.Yedek.yaz(); } catch (x) {}   // Android yedeği boş hâliyle güncellenir; geri yükleme yapılmaz
    H.silindi = sil.length;
    setTimeout(() => location.reload(), 400);
  };
  H.profilHTML = function () {
    const gz = H.gizlilik(), a = H.adres();
    return `<section class="card hz62-p" id="hz62p" aria-label="Gizlilik ve verilerim"><h3>Gizlilik ve verilerim</h3>
<label class="hz62-a"><span><b>Anonim kullanım istatistiği</b><small>${a ? 'Hangi gün uygulamayı açtığın, kullanım süresi ve bölüm sayıları; adın ve e-postan gönderilmez.' : 'Sunucu bağlı olmadığı için şu an hiçbir yere gönderilmiyor.'}</small></span><input type="checkbox" role="switch" ${gz.istat ? 'checked' : ''} onchange="V62.Hizmet.istatAyar(this.checked)"></label>
<div class="hz62-d">${a ? '<button type="button" onclick="V62.Hizmet.anonimSil()">Sunucudaki anonim kayıtlarımı sil</button>' : ''}${H.googleHesap() ? '<button type="button" onclick="V62.Hizmet.hesapSil()">Hesabımı ve bulut verilerimi sil</button>' : ''}<button type="button" class="hz62-tehlike" onclick="V62.Hizmet.cihazSil()">Bu cihazdaki bütün verilerimi sil</button></div>
<p class="small"><a href="${H.GIZLILIK_URL}" target="_blank" rel="noopener">Gizlilik politikası</a></p></section>`;
  };
  H.profilYenile = function () { const k = document.getElementById('hz62p'); if (k) { const t = document.createElement('div'); t.innerHTML = H.profilHTML(); k.replaceWith(t.firstElementChild); } };
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { if (view === 'profil46' && !document.getElementById('hz62p')) { const app = document.getElementById('app'), son = app && (app.querySelector('#kol61') || app.querySelector('.pr49-ust')); if (son) { const t = document.createElement('div'); t.innerHTML = H.profilHTML(); son.after(t.firstElementChild); } } } catch (x) {}
    return r;
  };
  if (H.adres()) setTimeout(() => H.sina(), 2000);

  const css = `
.hz62 .ae61-ku input{min-width:0}.hz62-ok{color:#15803D;font-weight:700}.hz62-yok{color:#B91C1C;font-weight:700}
html[data-theme="dark"] .hz62-ok{color:#4ADE80}html[data-theme="dark"] .hz62-yok{color:#F87171}
.hz62-k summary{cursor:pointer;font-weight:700;min-height:40px;display:flex;align-items:center}
.hz62-p{display:grid;gap:10px;margin:14px 0;padding:16px}.hz62-p h3{margin:0}
.hz62-a{display:flex;align-items:center;gap:12px;cursor:pointer}.hz62-a span{flex:1}.hz62-a b{display:block}.hz62-a small{display:block;color:var(--p-mut,var(--mut));font-size:.78rem}.hz62-a input{width:44px;height:24px;flex:none}
.hz62-d{display:grid;gap:8px}.hz62-d button{min-height:44px;border-radius:12px;border:1px solid var(--p-line,var(--line));background:var(--p-card2,var(--surface2));color:var(--p-ink,var(--ink));font:inherit;font-weight:600;cursor:pointer}
.hz62-d .hz62-tehlike{border-color:color-mix(in srgb,#B91C1C 50%,var(--line));color:#B91C1C}html[data-theme="dark"] .hz62-d .hz62-tehlike,body[data-prem39] .hz62-d .hz62-tehlike{color:#F87171}
.hz62-in{width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);padding:0 12px;font:inherit;font-size:1.1rem;letter-spacing:.1em;background:var(--bg);color:var(--ink)}
`;
  try { const st = document.createElement('style'); st.id = 'v621-hizmet-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
