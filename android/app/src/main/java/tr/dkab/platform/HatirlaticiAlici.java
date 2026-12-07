package tr.dkab.platform;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** V62.4: günlük hatırlatma alarmı geldi (dışa kapalı alıcı; yalnız uygulamanın kendi PendingIntent'i tetikler). */
public class HatirlaticiAlici extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (i == null || !Hatirlatici.EYLEM.equals(i.getAction())) return;
        Hatirlatici.alarmGeldi(c.getApplicationContext());
    }
}
