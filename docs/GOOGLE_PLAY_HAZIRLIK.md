# Google Play'e yükleme rehberi (V62.1)

Bu rehber, uygulamayı Google Play'de yayımlamak için **sizin** Play Console'da yapacağınız adımları sırayla anlatır. Kod tarafında gerekenler hazır.

## Hazır dosyalar

| Ne | Dosya | Play Console'da nereye |
|---|---|---|
| Uygulama paketi (AAB) | `apk/play/din-kulturu-v62.1.aab` (versionCode 6201, hedef API 36 / Android 16) | Test ya da Üretim › Yeni sürüm |
| Uygulama simgesi 512×512 | `docs/play/simge-512.png` | Mağaza girişi › Grafikler |
| Tanıtım görseli 1024×500 | `docs/play/tanitim-1024x500.png` | Mağaza girişi › Grafikler |
| Telefon ekran görüntüleri 1080×1920 (8 adet) | `docs/play/ekran/01…08-*.png` | Mağaza girişi › Telefon ekran görüntüleri |
| Gizlilik politikası | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` | Uygulama içeriği › Gizlilik politikası |
| Hesap ve veri silme | `https://thrclvr1.github.io/Thrclvr/hesap-silme.html` | Uygulama içeriği › Veri güvenliği › Hesap silme |

> **Önce gizlilik sayfaları yayında olmalı.** Bu iki sayfa depoda (`gizlilik.html`, `hesap-silme.html`). GitHub Pages'in yayınladığı dala (genellikle `main`) birleştirilince yukarıdaki adreslerde açılır. Play Console'a girmeden önce adresleri tarayıcıda açıp kontrol edin.
>
> Görselleri yeniden üretmek için: `node tools/v62_1/play/magaza.js` (ekran görüntüleri) ve `python3 tools/v62_1/play/gorsel.py` (simge + tanıtım görseli).

## 1. Geliştirici hesabı

1. https://play.google.com/console → Google hesabınızla kaydolun. Tek seferlik **25 $** kayıt ücreti, kimlik doğrulaması (kimlik belgesi) ve telefon doğrulaması istenir.
2. Hesap türü: kendi adınıza yayımlayacaksanız **Kişisel**.
3. **Önemli kural (kişisel hesaplar):** yeni kişisel hesaplarda uygulama Üretim'e çıkmadan önce **kapalı test** zorunludur: en az **12 test kullanıcısı** testi kabul etmiş olmalı ve test **14 gün kesintisiz** sürmeli. Sonra Play Console'dan “Üretime erişim başvurusu” yapılır. (Kurallar değişebilir; Play Console'da “Kontrol paneli” bu adımları sırayla gösterir.)
   - Test kullanıcıları: meslektaşlarınız, öğrenci velileri vb. (Gmail adreslerini Play Console'da bir e-posta listesine eklersiniz; bu adresleri bana yazmayın.)

## 2. Uygulama oluştur

Play Console › **Uygulama oluştur**:
- Uygulama adı: **Din Kültürü ve Ahlak Bilgisi** (28 karakter; sınır 30)
- Varsayılan dil: **Türkçe – tr-TR**
- Uygulama / Oyun: **Uygulama** · Ücretsiz / Ücretli: **Ücretsiz**
- Beyanlar: Geliştirici Program Politikaları ve ABD ihracat yasaları kutuları.

## 3. Mağaza girişi (Ana mağaza girişi)

**Kısa açıklama** (80 karakter sınırı):
```
4–12. sınıf Din Kültürü: dersler, testler, oyunlar. Çevrimdışı ve reklamsız.
```

**Tam açıklama** (4000 karakter sınırı):
```
Din Kültürü ve Ahlak Bilgisi dersi için 4–12. sınıf dijital öğrenme platformu. Ders kitaplarına ve öğretim programına dayalı içerik; hesap açmadan, internetsiz ve reklamsız kullanılır.

DERSLERİM
• 4’ten 12’ye kadar her sınıfın üniteleri ve konuları
• 2026 Türkiye Yüzyılı Maarif Modeli ve 2018 programı ayrı ayrı
• Her konuda Öğren, Pekiştir, Kendini Dene adımları: anlatım, özet, kavram kartları, mini test ve sınav

OYUNLAR
• Konulara bağlı etkinlik oyunları: eşleştirme, sıralama, boşluk doldurma, Çark Çevirme ve daha fazlası
• Sınıfına ya da bütün sınıflara göre oyun bulma

SURELER VE DUALAR
• Sureler ve dualar: Arapça metin, okunuş ve meal
• Dinleme Merkezi

ÇALIŞMAM
• Günlük hedef ve çalışma takibi
• Kaldığın yerden devam

ALTIN YOLCULUK
• Düzenli giriş yapan öğrenciler için görsel koleksiyon: avatarlar, çerçeveler, rozetler, renk paletleri
• 15 gün art arda giriş yapan öğrenciye Altın Öğrenme Alanı açılır
• Ödüller yalnız görseldir; satın alma yoktur

ÖĞRETMENLER İÇİN
• Yıllık plana göre haftalık konu listesi
• Sınıflarım ve içerik hata bildirimi

GİZLİLİK
• Misafir olarak, hesap açmadan kullanılabilir
• Reklam yok, uygulama içi satın alma yok
• İlerleme telefonunuzda saklanır; isterseniz uygulama içinden tamamen silebilirsiniz
```

**Grafikler:** simge, tanıtım görseli ve 8 telefon ekran görüntüsü (yukarıdaki tablo). Tablet ekran görüntüsü zorunlu değil.

**Kategori:** Uygulama › **Eğitim**. **İletişim bilgileri:** geliştirici e-posta adresi (zorunlu; mağazada herkese görünür — ayrı bir iletişim adresi açmanız önerilir). Web sitesi isteğe bağlı: `https://thrclvr1.github.io/Thrclvr/`

## 4. Uygulama içeriği (Politika › Uygulama içeriği)

| Bölüm | Yanıt |
|---|---|
| **Gizlilik politikası** | `https://thrclvr1.github.io/Thrclvr/gizlilik.html` |
| **Reklamlar** | Hayır, reklam içermiyor |
| **Uygulama erişimi** | “Tüm işlevler özel erişim olmadan kullanılabilir” — öğrenci ve öğretmen bölümleri Misafir olarak açılır. (Yönetici/editör alanı yalnız uygulamayı hazırlayan kişinin iç aracıdır.) İnceleme ekibi sorarsa not: “Uygulama açılınca ‘Misafir olarak devam et’e dokunun.” |
| **İçerik derecelendirmesi** | Anketi doldurun: kategori **Eğitim / Referans**; şiddet, cinsellik, küfür, kumar, uyuşturucu: hayır; kullanıcılar birbiriyle iletişim kuramaz; konum paylaşılmaz; dijital satın alma yok. Beklenen sonuç: “Herkes / 3+”. |
| **Hedef kitle ve içerik** | Yaş grupları: **9–12, 13–15, 16–17 ve 18+** (öğretmenler de kullanıyor). 13 yaş altı seçildiği için Google'ın **Aileler politikası** geçerli olur — uygulama buna uygun: reklam ve reklam kitaplığı yok, üçüncü taraf analiz kitaplığı yok, hesap gerekmez (Google ile giriş isteğe bağlı), konum vb. izin yok. “Çocuklara hitap eden öğeler” sorusu: Evet (eğitim içeriği). |
| **Veri güvenliği** | Aşağıdaki 5. bölüm |
| **Kamu / devlet uygulaması** | Hayır |
| **Finans, sağlık, haber, VPN** | Hayır / ilgili değil |
| **Hesap silme** | `https://thrclvr1.github.io/Thrclvr/hesap-silme.html` (uygulama içi: Profilim › Gizlilik ve verilerim) |

## 5. Veri güvenliği formu

Yanıt, **sunucuyu kurup kurmadığınıza** göre değişir. Bugünkü V62.1 (sunucu adresi gömülü değil) için **A**; sunucu adresi gömülü sürümü yüklediğinizde formu **B**'ye göre güncelleyin.

**A — Sunucu yokken (şu anki V62.1):**
- “Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu?” → **Hayır.**
  Gerekçe: ilerleme, ödüller ve ayarlar yalnız telefonda; Android otomatik yedeği kullanıcının kendi Google hesabına gider (geliştiriciye gelmez); Google ile girişte e-posta adresi telefonda kalır; saat kontrolü isteği kişisel veri içermez.

**B — Sunucu kurulup adres uygulamaya gömülünce:**
- Veri topluyor mu → **Evet**. Aktarımda şifreleniyor mu → **Evet** (HTTPS). Kullanıcı silme isteyebilir mi → **Evet**.
- Toplanan veri türleri:
  | Tür | Toplanıyor | Paylaşılıyor | İsteğe bağlı mı | Amaç |
  |---|---|---|---|---|
  | **Uygulama etkinliği › Uygulama etkileşimleri** (açılış günleri, oturum sayısı/süresi, bölüm sayıları, sınıf) | Evet | Hayır | Evet (Profilim'den kapatılabilir) | Analiz; Uygulama işlevleri (giriş serisini sunucu saatiyle doğrulama) |
  | **Cihaz veya diğer kimlikler** (rastgele üretilmiş cihaz kimliği / hesap özeti) | Evet | Hayır | Evet | Analiz; Uygulama işlevleri |
  | **Uygulama bilgileri ve performansı › Diğer** (kullanıcının gönderdiği içerik hata bildirimi metni) | Evet | Hayır | Evet | Uygulama işlevleri |
- Ad, e-posta, konum, fotoğraf, kişiler, finans, sağlık: **toplanmıyor**.
- (İleride sunucuda Google ile giriş/bulut kayıt açılırsa: “Kişisel bilgiler › E-posta adresi” ve “Kullanıcı kimlikleri” eklenmeli.)

## 6. Sürüm yükleme

1. **Test › Kapalı test** › parça oluşturun › test kullanıcı listesini ekleyin.
2. **Yeni sürüm oluştur** → ilk yüklemede **Play Uygulama İmzalama**'yı kabul edin (önerilen). Sizin anahtarınız “yükleme anahtarı” olur; Google uygulamayı kendi anahtarıyla imzalar.
3. `apk/play/din-kulturu-v62.1.aab` dosyasını yükleyin. Sürüm adı: `62.1`. Sürüm notu örneği:
   ```
   İlk sürüm: 4–12. sınıf dersler, testler, oyunlar, sureler ve dualar; Altın Yolculuk koleksiyonu; gizlilik ayarları ve veri silme.
   ```
4. İncelemeye gönderin (ilk inceleme birkaç gün sürebilir). 14 gün + 12 test kullanıcısı tamamlanınca **Üretim** için başvurun.
5. Sonraki her sürüm: yeni AAB (versionCode her seferinde büyür; derleme bunu `V31.VER`'den otomatik yapar) — **aynı yükleme anahtarıyla** imzalanmalı (anahtar depoda değil; yedeğini güvenli bir yerde iki kopya tutun).

## 7. Bilmeniz gerekenler

- **Elle kurulmuş APK ile Play sürümü birbirinin üzerine kurulamaz:** Play, uygulamayı Google'ın imza anahtarıyla dağıtır. Telefonunda `apk/` klasöründeki APK kurulu olan kişi, Play sürümünü kurmadan önce eskisini kaldırmalıdır. Kaldırmadan önce Android yedeğinin alındığından emin olun (Ayarlar › Google › Yedekleme › Şimdi yedekle); veriler yeni kurulumda geri gelir. Bu, gerçek cihazda denenmedi.
- **Google ile giriş:** APK, telefondaki hesap listesini (Android hesap seçici) kullanır; Google Cloud OAuth gerekmez. İleride sunucuda Google ile giriş (Credential Manager) açılırsa, Google Cloud'daki Android OAuth istemcisine Play Console › **Uygulama imzalama** sayfasındaki **uygulama imzalama anahtarı SHA-1** değeri de eklenmelidir (şu an kayıtlı olan, yükleme anahtarının SHA-1'i).
- **Hedef API 36 (Android 16):** Google Play 31 Ağustos 2026'dan beri yeni uygulama ve güncellemelerde bunu istiyor. V62.1'de geri tuşu Android 13+ için yeni “öngörülü geri” yöntemine taşındı; gerçek cihazda denenmedi (bkz. rapor).
- **İçerik:** Uygulama dinî eğitim içeriği taşır; Play politikalarına aykırı değildir. Mağaza metinlerinde sınav başarısı vaadi, resmî kurum adı/logosu (MEB vb.) kullanmayın — uygulama resmî bir kurum uygulaması değildir.
