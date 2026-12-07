"""V62.5'i V62.4'ten üretir (Google Play öncesi denetim ve düzeltmeler).

Çalıştırma (depo kökünden):  python3 tools/v62_5/build625.py
Girdi : surumler/din-kulturu-platformu-v62.4.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_5/ayar.json (gizli olmayan derleme ayarları: Google Web istemci kimliği, gizlilik adresi, geliştirici, iletişim).
Çıktı : surumler/din-kulturu-platformu-v62.5.html ve index.html; tools/v62_5/.okunur/v62.5-okunur.html (depoya eklenmez);
        gizlilik.html, hesap-silme.html (depo kökü, eski bağlantılar çalışır) ve yayin/gizlilik-sitesi/ (ayrı bir GitHub Pages
        deposuna kopyalanabilecek bağımsız site) — üçü de tools/v62_5/gizlilik/*.html tek kaynağından.

V62.5 (içerik metinleri, veri, oyunlar, ödül kuralları değişmez):
  • v625_google.js    APK'da Google girişi Credential Manager + uygulamada imza doğrulaması (GoogleKimlik.java); V52.1'in
                      doğrulamasız hesap seçici yolu kaldırıldı; doğrulanmamış eski girişler oturumdan çıkarılır (veri kasada kalır).
  • v625_erken.js     V52.0'dan önce: V62.4'ten kalan doğrulanmamış girişi işaretler (giriş ekranında “Güvenlik güncellemesi” notu).
  • v625_gizlilik.js  Gizlilik politikası uygulama içinde (çevrimdışı); veri silmede telefondaki yedek dosyası da silinir.
  • v625.css          Dokunma alanları (≥44 px), giriş/profil notları, uygulama içi politika görünümü.
  • Yazı tipleri      Google Fonts bağlantısı kaldırıldı; Inter ve Literata (OFL 1.1, latin + latin-ext) sayfaya gömüldü:
                      açılışta üçüncü taraf isteği yok.
  • V33 ses paketi    Var olmayan assets/audio/manifest.json her açılışta istenmiyordu → yalnız window.V33_SES_PAKETI ile.
  • Metin             Gizli sunucu ayarındaki örnek adres (onrender.com) nötr örnekle değiştirildi.
Veri, müzik, görsel ve tema blokları değişmez.
"""
import base64, hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.4.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.5.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.5-okunur.html')
SURUM, TARIH = 'V62.5', '7 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.5' not in f]
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in OLD}
h = paket513.ac(open(SRC, encoding='utf-8').read())
LOG = []
AYAR = json.load(open(os.path.join(HERE, 'ayar.json'), encoding='utf-8'))
ISTEMCI = AYAR.get('googleWebIstemci', '').strip()
assert ISTEMCI == '' or re.fullmatch(r'[0-9]{6,}-[a-z0-9]+\.apps\.googleusercontent\.com', ISTEMCI), 'googleWebIstemci biçimi geçersiz (…apps.googleusercontent.com)'
GIZ_URL = AYAR.get('gizlilikUrl', '').strip()
assert GIZ_URL.startswith('https://'), 'gizlilikUrl https:// ile başlamalı'
for k in ('googleWebIstemci', 'gizlilikUrl', 'gelistirici', 'iletisimEposta'):
    assert not re.search(r'(secret|parola|password|AIza|GOCSPX)', str(AYAR.get(k, '')), re.I), 'ayar.json gizli bilgi içeremez: ' + k


def rep(a, b, cnt=1, what=''):
    global h
    n = h.count(a)
    assert n == cnt, (what, n, a[:140])
    h = h.replace(a, b)
    LOG.append(f'{what}: {n} yer')


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


SEED0 = seeds(h)
rep('V31.VER="V62.4"', 'V31.VER="V62.5"', cnt=h.count('V31.VER="V62.4"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.4">', '<meta name="app-version" content="V62.5">', what='sürüm metaverisi')

# --- yazı tipleri: Google Fonts yerine gömülü (OFL 1.1) ---
YZ = json.load(open(os.path.join(HERE, 'yazi', 'yazi.json'), encoding='utf-8'))
ff = ['/* Inter (c) The Inter Project Authors; Literata (c) The Literata Project Authors — SIL Open Font License 1.1 (tools/v62_5/yazi/OFL-*.txt) */']
for y in YZ:
    b = base64.b64encode(open(os.path.join(HERE, 'yazi', y['dosya']), 'rb').read()).decode()
    ff.append("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"
              % (y['aile'], y['stil'], y['agirlik'], b, y['unicodeRange']))
rep('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;0,7..72,800;1,7..72,400&display=swap" media="print" onload="this.media=\'all\'">',
    '<style id="yazi625">' + '\n'.join(ff) + '</style>', what='Google Fonts → gömülü yazı tipleri')
assert 'fonts.googleapis' not in h and 'fonts.gstatic' not in h

# --- V33: var olmayan harici ses paketi her açılışta istenmesin ---
rep('V33.loadExt=async function(){if(V33.ext.loaded)return;V33.ext.loaded=true;try{',
    'V33.loadExt=async function(){if(V33.ext.loaded)return;V33.ext.loaded=true;if(!window.V33_SES_PAKETI)return;try{', what='V33 ses paketi isteği')
# --- gizli sunucu ayarındaki örnek adres ---
rep('(örnek: https://dkab-sunucu.onrender.com)', '(örnek: https://sunucu.ornek.org)', what='örnek sunucu adresi')
rep("// ← kurulumdan sonra Render adresi (https://…onrender.com)", "// ← kurulumdan sonra sunucu adresi (https://…)", what='örnek sunucu adresi (yorum)')
rep('placeholder="https://…onrender.com"', 'placeholder="https://sunucu.ornek.org"', what='örnek sunucu adresi (gizli ayar)')

# --- gizlilik metni (tek kaynak) ---
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EP = AYAR.get('iletisimEposta', '').strip()
assert EP == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EP), 'iletisimEposta biçimi geçersiz'
ILT = (f'<a href="mailto:{H5.escape(EP)}">{H5.escape(EP)}</a>' if EP else
       'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi.')
GOVDE = open(os.path.join(HERE, 'gizlilik', 'govde.html'), encoding='utf-8').read().replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ILT)
SILME = open(os.path.join(HERE, 'gizlilik', 'silme_govde.html'), encoding='utf-8').read().replace('{{ILETISIM}}', ILT)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
UYG = GOVDE.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim')
assert '</script' not in UYG.lower()

js = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() + '\n' for f in ('v625_google.js', 'v625_gizlilik.js'))
js = js.replace("/*GOOGLE625*/''/*GOOGLE625*/", json.dumps(ISTEMCI))
js = js.replace("/*GIZURL625*/''/*GIZURL625*/", json.dumps(GIZ_URL)).replace("/*GIZTARIH625*/''/*GIZTARIH625*/", json.dumps(TARIH))
js = js.replace("/*GIZMETIN625*/''/*GIZMETIN625*/", json.dumps(UYG, ensure_ascii=False).replace('</', '<\\/'))
assert '/*GOOGLE625*/' not in js and '/*GIZ' not in js
assert '</script' not in js.lower()
css = open(os.path.join(HERE, 'v625.css'), encoding='utf-8').read()
assert '</style' not in css.lower()
rep('</head>', '<style id="v625-css">' + css + '</style>\n</head>', what='V62.5 CSS (head sonu)')
erken = open(os.path.join(HERE, 'v625_erken.js'), encoding='utf-8').read()
assert '</script' not in erken.lower()
rep('/* ===================== V52.0: Sunucusuz Google ile giriş', erken + '\n/* ===================== V52.0: Sunucusuz Google ile giriş', what='V62.5 erken işaret (V52.0 öncesi)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v625 js eklendi (%d bayt), css (%d bayt), Google istemci: %s' % (len(js.encode()), len(css.encode()), 'VAR' if ISTEMCI else 'yok (Google girişi “henüz etkin değil”)'))

yeni = seeds(h)
assert yeni == SEED0, 'veri/müzik/görsel/tema blokları değişti!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
assert '030792' not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# --- gizlilik sayfaları (web) ---
STIL = '''<style>
:root{--bg:#F6F4EF;--kart:#FFFFFF;--yazi:#1F1B16;--soluk:#5B5348;--cizgi:#E3DCCF;--vurgu:#7A5A1C;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#141210;--kart:#1E1B17;--yazi:#F1EBE0;--soluk:#B9AE9C;--cizgi:#3A342C;--vurgu:#E2C88C;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--yazi);font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}
main{max-width:760px;margin:0 auto;padding:28px 16px 60px}h1{font-size:1.6rem;line-height:1.25;margin:0 0 6px}h2{font-size:1.15rem;margin:22px 0 8px;color:var(--vurgu)}
.ust{color:var(--soluk);font-size:.9rem;margin:0 0 20px}section{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;padding:4px 18px 14px;margin:14px 0}
ul,ol{padding-left:22px}li{margin:5px 0}a{color:var(--vurgu)}code{font-size:.88em;word-break:break-all}
table{width:100%;border-collapse:collapse;font-size:.92rem}td,th{border-bottom:1px solid var(--cizgi);padding:8px 6px;text-align:left;vertical-align:top}
@media (max-width:600px){thead{display:none}tr{display:block;padding:8px 0;border-bottom:1px solid var(--cizgi)}td{display:block;border:0;padding:2px 0}td:first-child{font-weight:600}
td:nth-child(2)::before{content:"Nerede: ";font-weight:600;color:var(--soluk)}td:nth-child(3)::before{content:"Neden: ";font-weight:600;color:var(--soluk)}}
</style>'''


def sayfa(baslik, aciklama, govde):
    return f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik} — Din Kültürü ve Ahlak Bilgisi</title>
<meta name="description" content="{aciklama}">
<meta name="robots" content="index,follow">
{STIL}
</head>
<body>
<main>
<h1>{baslik}</h1>
<p class="ust">Din Kültürü ve Ahlak Bilgisi — Dijital Öğrenme Platformu (Android uygulaması “Din Kültürü” ve web sürümü) · Yürürlük: {TARIH} · Uygulama sürümü {SURUM[1:]}</p>
{govde}
</main>
</body>
</html>
'''


def yaz(yol, s):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'w', encoding='utf-8').write(s)


for kok, giz, sil in ((ROOT, 'gizlilik.html', 'hesap-silme.html'), (os.path.join(ROOT, 'yayin', 'gizlilik-sitesi'), 'index.html', 'hesap-silme.html')):
    yaz(os.path.join(kok, giz), sayfa('Gizlilik Politikası', 'Din Kültürü ve Ahlak Bilgisi öğrenme uygulamasının gizlilik politikası.', GOVDE.replace('{{SILME}}', sil)))
    yaz(os.path.join(kok, sil), sayfa('Hesap ve Veri Silme', 'Din Kültürü ve Ahlak Bilgisi uygulamasında verilerinizi silme.', SILME.replace('{{GIZLILIK}}', giz if giz != 'index.html' else './')))
for s in (open(os.path.join(ROOT, 'gizlilik.html'), encoding='utf-8').read(), open(os.path.join(ROOT, 'yayin', 'gizlilik-sitesi', 'index.html'), encoding='utf-8').read()):
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower() and not re.search(r'@gmail\.com', s), 'gizlilik sayfasında kullanıcı adı/kişisel adres var'
LOG.append('gizlilik sayfaları: kök gizlilik.html + hesap-silme.html, yayin/gizlilik-sitesi/{index,hesap-silme}.html')

print('V62.5 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
if not ISTEMCI:
    print('UYARI: googleWebIstemci boş → APK\'da Google ile giriş “henüz etkin değil” der (misafir kullanım çalışır).')
