package tr.dkab.platform;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/** V62.5 GoogleKimlik masaüstü testi: test anahtarıyla imzalanmış sahte belgeler (gerçek Google belgesi DEĞİL). */
public class KimlikTest {
    static final List<String> SONUC = new ArrayList<>();
    static int hata = 0;
    static final String ISTEMCI = "123456789012-abcdefghijklmnop.apps.googleusercontent.com";
    static final String NONCE = "Qm9uY2UtdGVzdC0xMjM0NTY3ODkw";
    static final long SIMDI = 1_800_000_000L;

    static void ok(String ad, boolean k, String a) {
        System.out.println((k ? "✔ " : "✘ ") + ad + (a == null || a.isEmpty() ? "" : "  — " + a));
        SONUC.add("{\"ad\":" + JSONObject.quote(ad) + ",\"ok\":" + k + "}");
        if (!k) hata++;
    }

    static String b64(byte[] b) { return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }

    static String belge(JSONObject bas, JSONObject yuk, PrivateKey k) throws Exception {
        String g = b64(bas.toString().getBytes(StandardCharsets.UTF_8)) + "." + b64(yuk.toString().getBytes(StandardCharsets.UTF_8));
        Signature s = Signature.getInstance("SHA256withRSA"); s.initSign(k); s.update(g.getBytes(StandardCharsets.US_ASCII));
        return g + "." + b64(s.sign());
    }

    static JSONObject yuk() throws Exception {
        return new JSONObject().put("iss", "https://accounts.google.com").put("aud", ISTEMCI).put("azp", "android-istemci")
                .put("sub", "110169484474386276334").put("email", "ogrenci@example.com").put("email_verified", true)
                .put("name", "Deneme Öğrenci").put("iat", SIMDI - 10).put("exp", SIMDI + 3590).put("nonce", NONCE);
    }

    static String sonuc(String jwt, GoogleKimlik.Anahtarlar a) { return sonuc(jwt, a, ISTEMCI, NONCE); }
    static String sonuc(String jwt, GoogleKimlik.Anahtarlar a, String ist, String nonce) {
        try { GoogleKimlik.Sonuc r = GoogleKimlik.dogrula(jwt, ist, nonce, a, SIMDI); return "OK " + r.eposta + " " + r.sub + " " + r.ad; }
        catch (GoogleKimlik.Hata h) { return "HATA " + h.kod; }
    }

    public static void main(String[] args) throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("RSA"); g.initialize(2048);
        KeyPair kp = g.generateKeyPair(), baska = g.generateKeyPair();
        RSAPublicKey pub = (RSAPublicKey) kp.getPublic();
        String jwks = new JSONObject().put("keys", new JSONArray()
                .put(new JSONObject().put("kty", "RSA").put("alg", "RS256").put("use", "sig").put("kid", "eski").put("n", b64(((RSAPublicKey) baska.getPublic()).getModulus().toByteArray())).put("e", "AQAB"))
                .put(new JSONObject().put("kty", "RSA").put("alg", "RS256").put("use", "sig").put("kid", "k1").put("n", b64(pub.getModulus().toByteArray())).put("e", b64(pub.getPublicExponent().toByteArray())))).toString();
        final int[] indirme = {0};
        GoogleKimlik.Anahtarlar A = (kid, yenile) -> { if (yenile) indirme[0]++; return GoogleKimlik.jwksAnahtar(jwks, kid); };
        JSONObject bas = new JSONObject().put("alg", "RS256").put("kid", "k1").put("typ", "JWT");

        String r = sonuc(belge(bas, yuk(), kp.getPrivate()), A);
        ok("K1 geçerli belge (RS256, JWKS'teki kid, doğru iss/aud/exp/nonce, doğrulanmış e-posta) kabul edilir; e-posta, sub, ad döner", r.equals("OK ogrenci@example.com 110169484474386276334 Deneme Öğrenci"), r);
        ok("K2 iss 'accounts.google.com' (https'siz) da kabul", sonuc(belge(bas, yuk().put("iss", "accounts.google.com"), kp.getPrivate()), A).startsWith("OK"), "");
        ok("K3 aud dizi olarak ve istemciyi içeriyorsa kabul", sonuc(belge(bas, yuk().put("aud", new JSONArray().put("baska").put(ISTEMCI)), kp.getPrivate()), A).startsWith("OK"), "");
        ok("K4 başka anahtarla imzalanmış belge (aynı kid) reddedilir: imza", sonuc(belge(bas, yuk(), baska.getPrivate()), A).equals("HATA imza"), sonuc(belge(bas, yuk(), baska.getPrivate()), A));
        String gecerli = belge(bas, yuk(), kp.getPrivate()); String[] p = gecerli.split("\\.");
        String degisik = p[0] + "." + b64(yuk().put("email", "saldirgan@example.com").toString().getBytes(StandardCharsets.UTF_8)) + "." + p[2];
        ok("K5 içerik (e-posta) değiştirilmiş belge reddedilir: imza", sonuc(degisik, A).equals("HATA imza"), sonuc(degisik, A));
        indirme[0] = 0;
        String bilinmeyen = belge(new JSONObject().put("alg", "RS256").put("kid", "yok"), yuk(), kp.getPrivate());
        String r6 = sonuc(bilinmeyen, A);
        ok("K6 bilinmeyen kid: anahtarlar bir kez yeniden indirilir, yine yoksa reddedilir", r6.equals("HATA anahtar") && indirme[0] == 1, r6 + " indirme=" + indirme[0]);
        ok("K7 alg 'none' / HS256 reddedilir", sonuc(b64("{\"alg\":\"none\",\"kid\":\"k1\"}".getBytes()) + "." + p[1] + ".eA", A).equals("HATA alg")
                && sonuc(b64("{\"alg\":\"HS256\",\"kid\":\"k1\"}".getBytes()) + "." + p[1] + "." + p[2], A).equals("HATA alg"), "");
        ok("K8 başka yayıncı (iss) reddedilir", sonuc(belge(bas, yuk().put("iss", "https://evil.example.com"), kp.getPrivate()), A).equals("HATA iss"), "");
        ok("K9 başka uygulamanın istemci kimliği (aud) reddedilir", sonuc(belge(bas, yuk().put("aud", "999-x.apps.googleusercontent.com"), kp.getPrivate()), A).equals("HATA aud")
                && sonuc(gecerli, A, "999-x.apps.googleusercontent.com", NONCE).equals("HATA aud"), "");
        ok("K10 süresi dolmuş belge (exp 61 sn önce) reddedilir; 59 sn önce tolerans içinde",
                sonuc(belge(bas, yuk().put("exp", SIMDI - 61), kp.getPrivate()), A).equals("HATA sure") && sonuc(belge(bas, yuk().put("exp", SIMDI - 59), kp.getPrivate()), A).startsWith("OK"), "");
        ok("K11 ileri tarihli iat (+6 dk) reddedilir", sonuc(belge(bas, yuk().put("iat", SIMDI + 360), kp.getPrivate()), A).equals("HATA sure"), "");
        ok("K12 nonce farklı / belgede yok / istekte boş → reddedilir (yeniden oynatma)",
                sonuc(gecerli, A, ISTEMCI, "baska-nonce-degeri-1234").equals("HATA nonce") && sonuc(belge(bas, yuk().put("nonce", JSONObject.NULL), kp.getPrivate()), A).equals("HATA nonce") && sonuc(gecerli, A, ISTEMCI, "").equals("HATA nonce"), "");
        ok("K13 e-posta doğrulanmamış (false / \"false\") ya da e-posta yok → reddedilir",
                sonuc(belge(bas, yuk().put("email_verified", false), kp.getPrivate()), A).equals("HATA eposta") && sonuc(belge(bas, yuk().put("email_verified", "false"), kp.getPrivate()), A).equals("HATA eposta")
                        && sonuc(belge(bas, yuk().put("email", JSONObject.NULL), kp.getPrivate()), A).equals("HATA eposta") && sonuc(belge(bas, yuk().put("email_verified", "true"), kp.getPrivate()), A).startsWith("OK"), "");
        ok("K14 sub yok → reddedilir", sonuc(belge(bas, yuk().put("sub", JSONObject.NULL), kp.getPrivate()), A).equals("HATA sub"), "");
        ok("K15 bozuk biçim (2 parça, boş, base64 değil) → reddedilir", sonuc("a.b", A).equals("HATA bicim") && sonuc("", A).equals("HATA bicim") && sonuc("@@.@@.@@", A).equals("HATA bicim") && sonuc(null, A).equals("HATA bicim"), "");
        GoogleKimlik.Anahtarlar agYok = (kid, y) -> { throw new java.io.IOException("ağ yok"); };
        ok("K16 Google anahtarları alınamazsa (ağ yok) giriş yapılmaz: ag", sonuc(gecerli, agYok).equals("HATA ag"), "");
        ok("K17 boş istemci kimliği → reddedilir", sonuc(gecerli, A, "", NONCE).equals("HATA bicim"), "");
        // base64url çözücü (API 24 için elle yazıldı) java.util.Base64 ile aynı sonucu verir
        boolean b = true; java.util.Random rnd = new java.util.Random(7);
        for (int i = 0; i < 400; i++) { byte[] x = new byte[rnd.nextInt(80)]; rnd.nextBytes(x); if (!java.util.Arrays.equals(x, GoogleKimlik.b64url(b64(x))) || !java.util.Arrays.equals(x, GoogleKimlik.b64url(Base64.getUrlEncoder().encodeToString(x)))) b = false; }
        ok("K18 base64url çözücü 400 rastgele dizide java.util.Base64 ile aynı (dolgulu/dolgusuz)", b, "");
        PublicKey jk = GoogleKimlik.jwksAnahtar(jwks, "k1");
        ok("K19 JWKS'ten RSA anahtarı (n, e) kurulur; bilinmeyen kid → null", jk != null && jk.equals(pub) && GoogleKimlik.jwksAnahtar(jwks, "zzz") == null, "");
        ok("K20 Cache-Control max-age önbellek süresi (sınırlı 1 dk – 24 sa; yoksa 6 sa)", GoogleKimlik.azamiYas("public, max-age=20916, must-revalidate") == 20916000L && GoogleKimlik.azamiYas(null) == 6 * 3600_000L && GoogleKimlik.azamiYas("max-age=5") == 60_000L && GoogleKimlik.azamiYas("max-age=999999") == 24 * 3600_000L, "");
        if (args.length > 0 && new java.io.File(args[0]).isFile()) {
            String g2 = new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(args[0])), StandardCharsets.UTF_8);
            JSONArray ks = new JSONObject(g2).getJSONArray("keys"); int n = 0;
            for (int i = 0; i < ks.length(); i++) { PublicKey x = GoogleKimlik.jwksAnahtar(g2, ks.getJSONObject(i).getString("kid")); if (x instanceof RSAPublicKey && ((RSAPublicKey) x).getModulus().bitLength() >= 2048) n++; }
            ok("K21 Google'ın GERÇEK anahtar listesi (" + GoogleKimlik.JWKS_ADRESI + ", bu çalıştırmada indirildi) okunur: " + n + "/" + ks.length() + " RSA anahtarı ≥2048 bit", n == ks.length() && n > 0, "");
        } else System.out.println("– K21 atlandı: Google anahtar listesi indirilemedi");
        System.out.println("JSON [" + String.join(",", SONUC) + "]");
        System.exit(hata == 0 ? 0 : 1);
    }
}
