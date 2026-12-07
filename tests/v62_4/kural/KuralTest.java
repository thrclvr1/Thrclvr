package tr.dkab.platform;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.TimeZone;

/**
 * V62.4 hatırlatma kuralları — masaüstü Java ile (Android cihaz/emülatör DEĞİL).
 * Çalıştırma: node tests/v62_4/kural.js  (derler, çalıştırır, sonucu docs/V62.4_ekran/kural.json'a yazar)
 * Benzetim, Hatirlatici'nin durum geçişlerini aynen kurar: girisYapildi (onResume) → sonGiris = bugün + planla;
 * alarmGeldi → gosterilsin ise sonBildirim = bugün + planla. AlarmManager yerine “plan” zamanı dakika dakika ilerletilir.
 */
public class KuralTest {
    static int gecen = 0, toplam = 0;
    static final StringBuilder J = new StringBuilder("[");

    static void ok(String ad, boolean k, String a) {
        toplam++; if (k) gecen++;
        System.out.println((k ? "✔ " : "✘ ") + ad + (a.isEmpty() ? "" : "  — " + a));
        if (J.length() > 1) J.append(',');
        J.append("{\"ad\":\"").append(ad.replace("\"", "'")).append("\",\"ok\":").append(k).append(",\"a\":\"").append(a.replace("\"", "'")).append("\"}");
    }

    static Calendar t(int y, int a, int g, int s, int d) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("Europe/Istanbul"));
        c.clear(); c.set(y, a - 1, g, s, d, 0); return c;
    }

    /** Hatirlatici'nin durumunun JVM'deki karşılığı. */
    static class Durum {
        boolean acik = true, tamam = false, izin = true; int saat = 19, dakika = 0;
        String sonGiris = "", sonBildirim = ""; long plan = -1; List<String> bildirimler = new ArrayList<>();
        void planla(Calendar simdi) { plan = HatirlatmaKurali.sonraki(simdi, acik, tamam, izin, saat, dakika, sonGiris, sonBildirim); }
        void giris(Calendar simdi) { sonGiris = HatirlatmaKurali.gun(simdi); planla(simdi); }
        void alarm(Calendar simdi) {
            String bu = HatirlatmaKurali.gun(simdi);
            if (HatirlatmaKurali.gosterilsin(bu, acik, tamam, izin, sonGiris, sonBildirim)) { sonBildirim = bu; bildirimler.add(bu); }
            planla(simdi);
        }
        /** dakika dakika ilerle; plan zamanı gelince alarm; acilis listesindeki anlarda uygulama açılır */
        void calis(Calendar bas, int gunSayisi, List<Calendar> acilis) {
            Calendar c = (Calendar) bas.clone(); Calendar son = (Calendar) bas.clone(); son.add(Calendar.DAY_OF_MONTH, gunSayisi);
            while (c.before(son)) {
                for (Calendar a : acilis) if (a.getTimeInMillis() == c.getTimeInMillis()) giris(c);
                if (plan >= 0 && c.getTimeInMillis() >= plan) alarm(c);
                c.add(Calendar.MINUTE, 1);
            }
        }
    }

    public static void main(String[] x) {
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Istanbul"));
        // K1 saat geçmeden: bugün 19:00; geçtiyse yarın
        {
            long a = HatirlatmaKurali.sonraki(t(2026, 12, 7, 10, 0), true, false, true, 19, 0, "", "");
            long b = HatirlatmaKurali.sonraki(t(2026, 12, 7, 19, 30), true, false, true, 19, 0, "", "");
            ok("K1 saat gelmediyse bugün, geçtiyse yarın aynı saat", a == t(2026, 12, 7, 19, 0).getTimeInMillis() && b == t(2026, 12, 8, 19, 0).getTimeInMillis(), "");
        }
        // K2 bugün açıldıysa ya da bugün gönderildiyse yarın
        {
            long a = HatirlatmaKurali.sonraki(t(2026, 12, 7, 10, 0), true, false, true, 19, 0, "2026-12-07", "");
            long b = HatirlatmaKurali.sonraki(t(2026, 12, 7, 10, 0), true, false, true, 19, 0, "", "2026-12-07");
            ok("K2 uygulama bugün açıldıysa ya da bugün bildirim gittiyse bir sonraki hatırlatma yarın", a == t(2026, 12, 8, 19, 0).getTimeInMillis() && b == a, "");
        }
        // K3 kapalı / tamam / izin yok → planlanmaz
        {
            Calendar s = t(2026, 12, 7, 10, 0);
            ok("K3 kapalıyken, Altın Yolculuk tamamken ya da izin yokken hiç planlanmaz",
                    HatirlatmaKurali.sonraki(s, false, false, true, 19, 0, "", "") == -1 && HatirlatmaKurali.sonraki(s, true, true, true, 19, 0, "", "") == -1 && HatirlatmaKurali.sonraki(s, true, false, false, 19, 0, "", "") == -1, "");
        }
        // K4 alarm anında koşullar yeniden denetlenir
        ok("K4 alarm geldiğinde: bugün açıldıysa, bugün gönderildiyse, kapalı/tamam/izinsizse gösterilmez",
                HatirlatmaKurali.gosterilsin("2026-12-07", true, false, true, "", "") && !HatirlatmaKurali.gosterilsin("2026-12-07", true, false, true, "2026-12-07", "")
                        && !HatirlatmaKurali.gosterilsin("2026-12-07", true, false, true, "", "2026-12-07") && !HatirlatmaKurali.gosterilsin("2026-12-07", false, false, true, "", "")
                        && !HatirlatmaKurali.gosterilsin("2026-12-07", true, true, true, "", "") && !HatirlatmaKurali.gosterilsin("2026-12-07", true, false, false, "", ""), "");
        // K5 14 günlük benzetim: tek/çift günler açılış
        {
            Durum d = new Durum(); List<Calendar> ac = new ArrayList<>();
            Calendar bas = t(2026, 12, 7, 8, 0);
            for (int i = 0; i < 14; i += 2) ac.add(t(2026, 12, 7 + i, 12, 0));   // 7, 9, 11 … öğlen açılır
            d.planla(bas); d.calis(bas, 14, ac);
            boolean birer = d.bildirimler.stream().distinct().count() == d.bildirimler.size();
            boolean acilanYok = d.bildirimler.stream().noneMatch(g -> { int n = Integer.parseInt(g.substring(8)); return (n - 7) % 2 == 0; });
            ok("K5 14 gün benzetimi (her iki günde bir öğlen açılış): açılan günlerde bildirim yok, açılmayan her gün tam bir bildirim, üst üste birikme yok",
                    birer && acilanYok && d.bildirimler.size() == 7, d.bildirimler.toString());
        }
        // K6 akşam açılış: bildirim saatinden sonra açılırsa o gün zaten gitmiştir, ertesi gün tekrar gönderilmez değil — yalnız açılmadıysa
        {
            Durum d = new Durum(); List<Calendar> ac = new ArrayList<>();
            Calendar bas = t(2026, 12, 7, 8, 0);
            ac.add(t(2026, 12, 7, 21, 0));                                        // bildirimden sonra açıldı
            d.planla(bas); d.calis(bas, 3, ac);
            ok("K6 19:00 bildirimi gittikten sonra 21:00’de açılış: o gün ikinci bildirim yok; sonraki günler (açılmadıkça) günde bir",
                    d.bildirimler.toString().equals("[2026-12-07, 2026-12-08, 2026-12-09]"), d.bildirimler.toString());
        }
        // K7 Altın Yolculuk tamamlanınca durur; kapatınca iptal
        {
            Durum d = new Durum(); Calendar bas = t(2026, 12, 7, 8, 0);
            d.planla(bas); d.calis(bas, 2, new ArrayList<>());
            int once = d.bildirimler.size();
            Calendar c = t(2026, 12, 9, 8, 0); d.tamam = true; d.planla(c); d.calis(c, 3, new ArrayList<>());
            Durum e = new Durum(); e.planla(bas); e.acik = false; e.planla(bas); e.calis(bas, 3, new ArrayList<>());
            ok("K7 tamam = true olunca bildirim durur; kapatınca planlanan iptal (plan = -1, hiç bildirim yok)", once == 2 && d.bildirimler.size() == 2 && d.plan == -1 && e.bildirimler.isEmpty() && e.plan == -1, "önce=" + once + " sonra=" + d.bildirimler.size());
        }
        // K8 izin geri alınırsa sessizce durur
        {
            Durum d = new Durum(); Calendar bas = t(2026, 12, 7, 8, 0); d.izin = false; d.planla(bas); d.calis(bas, 3, new ArrayList<>());
            ok("K8 bildirim izni yokken hiçbir bildirim ve plan yok (hata da yok)", d.bildirimler.isEmpty() && d.plan == -1, "");
        }
        // K9 saat ileri/geri alınması: yeniden planlama (AcilisAlici TIME_SET) bugünün durumuna göre doğru zamanı verir
        {
            Durum d = new Durum(); d.sonBildirim = "2026-12-07";
            long geri = HatirlatmaKurali.sonraki(t(2026, 12, 7, 18, 0), true, false, true, 19, 0, "", "2026-12-07");   // saat 20:00'den 18:00'e geri alındı
            long ileri = HatirlatmaKurali.sonraki(t(2026, 12, 10, 9, 0), true, false, true, 19, 0, "", "2026-12-07");  // tarih 3 gün ileri alındı
            ok("K9 saat geri alınınca aynı gün ikinci bildirim planlanmaz; tarih ileri alınınca yeni günün saatine planlanır",
                    geri == t(2026, 12, 8, 19, 0).getTimeInMillis() && ileri == t(2026, 12, 10, 19, 0).getTimeInMillis(), "");
        }
        // K10 farklı saat seçimi (07:30) ve gece yarısı sınırı
        {
            long a = HatirlatmaKurali.sonraki(t(2026, 12, 31, 23, 50), true, false, true, 7, 30, "2026-12-31", "");
            ok("K10 kullanıcı saati 07:30: yıl sonunda 23:50'de planlanınca 1 Ocak 07:30", a == t(2027, 1, 1, 7, 30).getTimeInMillis(), "");
        }
        J.append(']');
        System.out.println("\n" + gecen + "/" + toplam + " kural kontrolü geçti");
        System.out.println("JSON " + J);
        System.exit(gecen == toplam ? 0 : 1);
    }
}
