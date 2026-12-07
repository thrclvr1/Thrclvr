/* ===================== V62.5 (erken): V62.4'ten kalan doğrulanmamış Google girişi =====================
   V52.0–V52.3 modüllerinden ÖNCE çalışır: APK'da hesap seçiciyle (V52.1, doğrulamasız) yapılmış giriş varsa giriş ekranında
   “Güvenlik güncellemesi” notu gösterilsin diye işaret bırakır (dk-giris625). Oturumu V62.5 modülü kapatır; ilerleme silinmez. */
(function () {
  try {
    if (!(window.DKAndroid && location.origin === 'https://appassets.androidplatform.net')) return;
    const o = JSON.parse(localStorage.getItem('dk-hesap46') || 'null');
    if (o && o.mod === 'google' && o.yerel === 1 && !(o.dogrulandi && o.dogrulandi.v === 1) && o.kullanici)
      localStorage.setItem('dk-giris625', JSON.stringify({v: 1, neden: 'dogrulanmamis', t: new Date().toISOString()}));
  } catch (x) {}
})();
