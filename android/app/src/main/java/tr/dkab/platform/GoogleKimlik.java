package tr.dkab.platform;

import org.json.JSONArray;
import org.json.JSONObject;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.RSAPublicKeySpec;

/**
 * V62.5: Google kimlik belgesinin (ID token, JWT) uygulamanın içinde doğrulanması.
 *
 * Credential Manager'ın verdiği belge kabul edilmeden önce:
 *   1. İmza: başlık alg = RS256 ve kid; imza Google'ın yayımladığı açık anahtarla (JWKS, kid ile) doğrulanır.
 *   2. Yayıncı (iss): accounts.google.com ya da https://accounts.google.com.
 *   3. Hedef kitle (aud): bu uygulamanın Google Web istemci kimliği (Credential Manager'a verilen serverClientId).
 *   4. Süre: exp geçmemiş (60 sn tolerans), iat ileri tarihli değil (5 dk tolerans).
 *   5. Nonce: uygulamanın bu giriş için ürettiği tek kullanımlık değerle aynı (yeniden oynatma engeli).
 *   6. Hesap: sub dolu; e-posta var ve Google tarafından doğrulanmış (email_verified = true).
 *
 * Yalnız java.* ve org.json kullanır (Android'e bağlı değil); tests/v62_5/kimlik.js masaüstü Java ile sınar.
 * Not: Google'ın önerdiği yol belgenin bir SUNUCUDA doğrulanmasıdır. Sunucu olmadığı için doğrulama burada yapılır:
 * bu, belgenin gerçekten Google tarafından bu uygulama için verildiğini gösterir; ancak kullanıcının kendi cihazında
 * (root / değiştirilmiş APK) yapılan müdahaleye karşı koruma sağlamaz. Bulut verisi korunacaksa sunucu tarafı şarttır.
 */
final class GoogleKimlik {
    private GoogleKimlik() { }

    static final String JWKS_ADRESI = "https://www.googleapis.com/oauth2/v3/certs";

    /** Doğrulanmış hesap bilgisi. */
    static final class Sonuc {
        String sub, eposta, ad, aud, iss, nonce;
        long exp, iat;
    }

    /** Doğrulama hatası; kod sayfaya iletilir, mesaj kullanıcıya gösterilir. */
    static final class Hata extends Exception {
        final String kod;
        Hata(String kod, String mesaj) { super(mesaj); this.kod = kod; }
    }

    /** Açık anahtar kaynağı: kid → anahtar; yenile=true ise önbellek yerine Google'dan yeniden alınır. */
    interface Anahtarlar {
        PublicKey bul(String kid, boolean yenile) throws Exception;
    }

    static Sonuc dogrula(String jwt, String istemci, String nonce, Anahtarlar anahtarlar, long simdiSn) throws Hata {
        if (jwt == null || istemci == null || istemci.isEmpty()) throw new Hata("bicim", "Kimlik belgesi eksik.");
        String[] p = jwt.split("\\.", -1);
        if (p.length != 3 || p[0].isEmpty() || p[1].isEmpty() || p[2].isEmpty()) throw new Hata("bicim", "Kimlik belgesi biçimi geçersiz.");
        JSONObject bas, yuk;
        byte[] imza;
        try {
            bas = new JSONObject(new String(b64url(p[0]), StandardCharsets.UTF_8));
            yuk = new JSONObject(new String(b64url(p[1]), StandardCharsets.UTF_8));
            imza = b64url(p[2]);
        } catch (Exception e) {
            throw new Hata("bicim", "Kimlik belgesi okunamadı.");
        }
        if (!"RS256".equals(bas.optString("alg")) || bas.optString("kid").isEmpty()) throw new Hata("alg", "Kimlik belgesinin imza türü geçersiz.");

        // 1. imza
        String kid = bas.optString("kid");
        boolean dogru;
        try {
            PublicKey k = anahtarlar.bul(kid, false);
            if (k == null) k = anahtarlar.bul(kid, true);          // Google anahtarları döndürmüş olabilir
            if (k == null) throw new Hata("anahtar", "Kimlik belgesi tanınmayan bir anahtarla imzalanmış.");
            Signature s = Signature.getInstance("SHA256withRSA");
            s.initVerify(k);
            s.update((p[0] + "." + p[1]).getBytes(StandardCharsets.US_ASCII));
            dogru = s.verify(imza);
        } catch (Hata h) {
            throw h;
        } catch (Exception e) {
            throw new Hata("ag", "Google anahtarları alınamadı; internet bağlantını kontrol et.");
        }
        if (!dogru) throw new Hata("imza", "Kimlik belgesinin imzası doğrulanamadı.");

        // 2-6. içerik
        String iss = yuk.optString("iss");
        if (!"accounts.google.com".equals(iss) && !"https://accounts.google.com".equals(iss)) throw new Hata("iss", "Kimlik belgesi Google tarafından verilmemiş.");
        if (!audIcerir(yuk.opt("aud"), istemci)) throw new Hata("aud", "Kimlik belgesi bu uygulama için verilmemiş.");
        long exp = yuk.optLong("exp", 0), iat = yuk.optLong("iat", 0);
        if (exp <= 0 || exp < simdiSn - 60) throw new Hata("sure", "Kimlik belgesinin süresi dolmuş. Telefonun tarih ve saatini kontrol edip yeniden dene.");
        if (iat > simdiSn + 300) throw new Hata("sure", "Kimlik belgesinin zamanı geçersiz. Telefonun tarih ve saatini kontrol et.");
        if (nonce == null || nonce.isEmpty() || !nonce.equals(yuk.optString("nonce"))) throw new Hata("nonce", "Giriş isteği eşleşmedi (nonce). Yeniden dene.");
        String sub = yuk.optString("sub");
        if (sub.isEmpty()) throw new Hata("sub", "Kimlik belgesinde hesap kimliği yok.");
        String eposta = yuk.optString("email");
        if (eposta.isEmpty()) throw new Hata("eposta", "Google hesabının e-posta adresi alınamadı.");
        if (!dogrulanmis(yuk.opt("email_verified"))) throw new Hata("eposta", "Google hesabının e-postası doğrulanmamış.");

        Sonuc r = new Sonuc();
        r.sub = sub; r.eposta = eposta; r.ad = yuk.optString("name", ""); r.aud = istemci; r.iss = iss;
        r.nonce = nonce; r.exp = exp; r.iat = iat;
        return r;
    }

    private static boolean audIcerir(Object aud, String istemci) {
        if (aud instanceof String) return istemci.equals(aud);
        if (aud instanceof JSONArray) {
            JSONArray a = (JSONArray) aud;
            for (int i = 0; i < a.length(); i++) if (istemci.equals(a.optString(i))) return true;
        }
        return false;
    }

    private static boolean dogrulanmis(Object v) {
        if (v instanceof Boolean) return (Boolean) v;
        return v instanceof String && "true".equalsIgnoreCase((String) v);
    }

    /** JWKS metnindeki RSA anahtarını kid ile bulur; yoksa null. */
    static PublicKey jwksAnahtar(String jwks, String kid) throws Exception {
        if (jwks == null || jwks.isEmpty()) return null;
        JSONArray keys = new JSONObject(jwks).optJSONArray("keys");
        if (keys == null) return null;
        for (int i = 0; i < keys.length(); i++) {
            JSONObject k = keys.optJSONObject(i);
            if (k == null || !kid.equals(k.optString("kid")) || !"RSA".equals(k.optString("kty"))) continue;
            BigInteger n = new BigInteger(1, b64url(k.optString("n"))), e = new BigInteger(1, b64url(k.optString("e")));
            return KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(n, e));
        }
        return null;
    }

    /** Cache-Control: max-age=N (sn) → ms; bulunamazsa 6 saat. */
    static long azamiYas(String cacheControl) {
        if (cacheControl != null) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("max-age=(\\d+)").matcher(cacheControl);
            if (m.find()) {
                try { return Math.max(60_000L, Math.min(Long.parseLong(m.group(1)) * 1000L, 24L * 3600_000L)); } catch (NumberFormatException ignored) { }
            }
        }
        return 6L * 3600_000L;
    }

    /** base64url (dolgulu ya da dolgusuz). java.util.Base64 API 26 ister; minSdk 24 olduğu için elle. */
    static byte[] b64url(String s) {
        if (s == null) throw new IllegalArgumentException("boş");
        int n = s.length();
        while (n > 0 && s.charAt(n - 1) == '=') n--;
        if (n % 4 == 1) throw new IllegalArgumentException("uzunluk");
        byte[] out = new byte[n * 3 / 4];
        int buf = 0, bit = 0, j = 0;
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            int v;
            if (c >= 'A' && c <= 'Z') v = c - 'A';
            else if (c >= 'a' && c <= 'z') v = c - 'a' + 26;
            else if (c >= '0' && c <= '9') v = c - '0' + 52;
            else if (c == '-' || c == '+') v = 62;
            else if (c == '_' || c == '/') v = 63;
            else throw new IllegalArgumentException("karakter");
            buf = (buf << 6) | v; bit += 6;
            if (bit >= 8) { bit -= 8; out[j++] = (byte) (buf >> bit); buf &= (1 << bit) - 1; }
        }
        if (j == out.length) return out;
        byte[] r = new byte[j];
        System.arraycopy(out, 0, r, 0, j);
        return r;
    }
}
