package tr.dkab.platform;

import java.util.Calendar;
import java.util.Locale;

/**
 * V62.4: günlük hatırlatmanın karar kuralları. Yalnız java.util kullanır (Android'e bağlı değil); bu yüzden
 * tests/v62_4/kural/ altında masaüstü Java ile ayrıca sınanır. Hatirlatici bu kuralları uygular.
 */
final class HatirlatmaKurali {
    private HatirlatmaKurali() { }

    static String gun(Calendar k) {
        return String.format(Locale.ROOT, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

    /**
     * Bir sonraki hatırlatma zamanı (ms) ya da -1 (planlanmaz). Bugünün saati geçmişse, uygulama bugün açıldıysa ya da
     * bugün zaten bildirim gönderildiyse yarın aynı saat.
     */
    static long sonraki(Calendar simdi, boolean acik, boolean tamam, boolean izin, int saat, int dakika,
                        String sonGiris, String sonBildirim) {
        if (!acik || tamam || !izin) return -1;
        Calendar k = (Calendar) simdi.clone();
        String bu = gun(k);
        k.set(Calendar.HOUR_OF_DAY, Math.max(0, Math.min(23, saat)));
        k.set(Calendar.MINUTE, Math.max(0, Math.min(59, dakika)));
        k.set(Calendar.SECOND, 0);
        k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= simdi.getTimeInMillis() || bu.equals(sonGiris) || bu.equals(sonBildirim)) {
            k.add(Calendar.DAY_OF_MONTH, 1);
        }
        return k.getTimeInMillis();
    }

    /** Alarm geldiğinde bildirim gösterilsin mi: açık, bitmemiş, izinli, bugün açılmamış ve bugün gönderilmemiş. */
    static boolean gosterilsin(String bugun, boolean acik, boolean tamam, boolean izin, String sonGiris, String sonBildirim) {
        return acik && !tamam && izin && !bugun.equals(sonGiris) && !bugun.equals(sonBildirim);
    }
}
