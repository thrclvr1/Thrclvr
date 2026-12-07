package tr.dkab.platform;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * V62.4: telefon yeniden açılınca (alarmlar silinir), uygulama güncellenince, saat / tarih / saat dilimi değişince
 * hatırlatmayı yeniden planlar. Hatırlatma kapalıysa yalnız iptal eder.
 */
public class AcilisAlici extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i == null ? null : i.getAction();
        if (a == null) return;
        switch (a) {
            case Intent.ACTION_BOOT_COMPLETED:
            case Intent.ACTION_MY_PACKAGE_REPLACED:
            case Intent.ACTION_TIME_CHANGED:
            case Intent.ACTION_TIMEZONE_CHANGED:
                Hatirlatici.planla(c.getApplicationContext());
                break;
            default:
                break;
        }
    }
}
