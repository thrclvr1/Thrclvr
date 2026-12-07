# DKAB uygulaması — gizlilik politikası sitesi

Bu klasör, uygulamanın gizlilik politikasını ve veri silme sayfasını **ayrı bir GitHub Pages sitesi** olarak yayımlamak için hazırdır.

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Gizlilik politikası. Google Play Console'a bu sayfanın adresi yazılır. |
| `hesap-silme.html` | “Verilerimi nasıl silerim?” sayfası. Play Console › Veri güvenliği › Veri silme bağlantısı. |

Bu dosyaları elle düzenlemeyin; derleme yeniden yazar. Tek kaynak `tools/v62_6/gizlilik/govde.html` ve `silme_govde.html` dosyalarıdır (V62.6'dan beri). Değiştirdikten sonra `python3 tools/v62_6/build626.py` çalıştırın. Aynı metin üç yere yazılır:

- uygulamanın içi (internetsiz okunur);
- depo kökündeki `gizlilik.html` (eski bağlantılar çalışmaya devam eder);
- bu klasör.

Sayfalarda GitHub kullanıcı adı, kişisel e-posta ya da depo adı **yoktur**. Geliştirici adı ve iletişim e-postası `tools/v62_5/ayar.json` içindeki `gelistirici` ve `iletisimEposta` alanlarından gelir. Boş bırakılırsa sayfa “Play Store sayfasındaki geliştirici iletişim adresi” der.

## Adresteki kullanıcı adı

GitHub Pages adresi her zaman sahibin adını içerir: `https://<sahip>.github.io/<depo>/`. Kişisel hesapla yayımlarsanız kullanıcı adınız **sayfa metninde değil ama adreste** görünür. Bunu önlemenin iki yolu var.

1. **Ücretsiz GitHub kuruluşu (organization) açın.** Örnek ad: `dkab-uygulama`. Depoyu orada `dkab-uygulama.github.io` adıyla oluşturursanız adres `https://dkab-uygulama.github.io/` olur ve kişisel adınız görünmez.
2. **Kendi alan adınızı bağlayın** (ör. `gizlilik.ornekalanadi.com.tr`). Alan adı ücretlidir.

## Adım adım: kuruluş hesabıyla yayımlama

Bu adımları sizin GitHub hesabınızla siz yapacaksınız. Ben GitHub'da hesap ya da depo oluşturmadım.

1. github.com'a girin › sağ üstte **+** › **New organization** › **Free** planı seçin. Bir ad verin (ör. `dkab-uygulama`) ve iletişim e-postanızı girin. Bu e-posta herkese gösterilmez.
2. Kuruluşun sayfasında **New repository** düğmesine basın. Depo adını tam olarak `dkab-uygulama.github.io` yapın (kuruluş adı + `.github.io`). **Public** seçin ve oluşturun.
3. **Add file › Upload files** ile bu klasördeki `index.html` ve `hesap-silme.html` dosyalarını yükleyin, ardından **Commit changes**'e basın.
4. **Settings › Pages** bölümünde *Source* = **Deploy from a branch**, *Branch* = `main` / `(root)` seçip **Save**'e basın.
5. 1–3 dakika sonra `https://dkab-uygulama.github.io/` adresini açarak sayfanın göründüğünü denetleyin.
6. `tools/v62_5/ayar.json` içinde `gizlilikUrl` değerini yeni adresle değiştirin (ör. `https://dkab-uygulama.github.io/`). Ardından `python3 tools/v62_6/build626.py` ile yeniden derleyin (ayar dosyası hâlâ `tools/v62_5/ayar.json`) ve APK/AAB'yi yeniden üretin. Uygulamadaki “Çevrimiçi sürümü aç” bağlantısı yeni adrese gider.
7. Google Play Console'da şu iki adresi girin:
   - **Uygulama içeriği › Gizlilik politikası**: `https://dkab-uygulama.github.io/`
   - **Veri güvenliği › Veri silme**: `https://dkab-uygulama.github.io/hesap-silme.html`

Eski adres (`…/Thrclvr/gizlilik.html`) depoda kaldıkça çalışmaya devam eder. İçeriği aynıdır.
