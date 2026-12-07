"""V62.6'yı V62.5'ten üretir (editör e-posta + şifre girişi; editör verisi ↔ kullanıcı verisi ayrımı; içerik havuzu / onaylı / yayımlanmış).

Çalıştırma (depo kökünden):  python3 tools/v62_6/build626.py
Girdi : surumler/din-kulturu-platformu-v62.5.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_6/yayin626.json (merkezi yayın paketi; boşsa içerik değişmez), tools/v62_6/gizlilik/*.html (politika tek kaynağı).
Çıktı : surumler/din-kulturu-platformu-v62.6.html ve index.html; tools/v62_6/.okunur/v62.6-okunur.html (depoya eklenmez);
        gizlilik.html, hesap-silme.html (depo kökü) ve yayin/gizlilik-sitesi/{index,hesap-silme}.html.

V62.6 (ders içerikleri, kazanımlar, gömülü onay durumları değişmez):
  • v626_editor.js  Editör girişi = editör e-postası (yalnız SHA-256 özetiyle karşılaştırılır, V52.2 T.YONETICI) + mevcut editör şifresi
                    (dk-editor-pin38, değiştirilmez). Öğrenci Google/misafir girişinden ayrı; Google girişi editör yetkisi vermez.
  • v626_veri.js    “Bütün verilerimi sil” editör verisini silmez; editör için ayrı “Onay ve yayın kayıtlarını sıfırla”;
                    editör ana sayfasında üç katman; yayın paketi dışa aktarma ve derlemede gömme (seed-yayin626).
  • Derleme yaması  V62.1 cihazSilOnay: korunan anahtarlar silinmez, dk2'nin içerik yamaları geri yazılır, IndexedDB › ed silinmez.
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.5.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.6.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.6-okunur.html')
SURUM, TARIH = 'V62.6', '7 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.6' not in f]
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in OLD}
h = paket513.ac(open(SRC, encoding='utf-8').read())
LOG = []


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
YON0 = re.findall(r"YONETICI: \[([^\]]*)\]", h)
assert len(YON0) == 1, 'T.YONETICI bulunamadı'
rep('V31.VER="V62.5"', 'V31.VER="V62.6"', cnt=h.count('V31.VER="V62.5"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.5">', '<meta name="app-version" content="V62.6">', what='sürüm metaverisi')

# --- V62.1 “Bu cihazdaki bütün verilerimi sil”: editör verisi korunur ---
rep("if (k && !k.startsWith('__')) sil.push(k);",
    "if (k && !k.startsWith('__') && !(window.V62 && V62.EdVeri && V62.EdVeri.korunur(k))) sil.push(k);",
    what='veri silme: editör anahtarları korunur')
rep("sil.forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });",
    "const kor626 = (window.V62 && V62.EdVeri) ? V62.EdVeri.oncesi() : null;\n    sil.forEach((k) => { try { localStorage.removeItem(k); } catch (x) {} });\n    if (kor626) V62.EdVeri.sonrasi(kor626);   // V62.6: dk2'nin yalnız içerik yamaları (editör/yönetim) geri yazılır",
    what='veri silme: dk2 içerik yamaları korunur')
rep("for (const k of V38.KEYS) { V38.mem[k] = null;",
    "for (const k of V38.KEYS) { if (k === 'ed') continue; V38.mem[k] = null;",
    what='veri silme: IndexedDB › ed (onay kayıtları) korunur')

# --- gizlilik metni (tek kaynak tools/v62_6/gizlilik) ---
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EPI = AYAR.get('iletisimEposta', '').strip()
assert EPI == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EPI), 'iletisimEposta biçimi geçersiz'
ILT = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
       'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi.')


def govde(kok):
    g = open(os.path.join(kok, 'gizlilik', 'govde.html'), encoding='utf-8').read().replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ILT)
    s = open(os.path.join(kok, 'gizlilik', 'silme_govde.html'), encoding='utf-8').read().replace('{{ILETISIM}}', ILT)
    return g, s


def uyg(g):
    return json.dumps(g.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim'), ensure_ascii=False).replace('</', '<\\/')


G5, _ = govde(os.path.join(ROOT, 'tools', 'v62_5'))
GOVDE, SILME = govde(HERE)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
rep('METIN: ' + uyg(G5) + ',', 'METIN: ' + uyg(GOVDE) + ',', what='uygulama içi gizlilik metni')

# --- merkezi yayın paketi (derlemede gömülü; boşsa içerik değişmez) ---
YP = json.load(open(os.path.join(HERE, 'yayin626.json'), encoding='utf-8'))
assert YP.get('v') == 1 and isinstance(YP.get('kayitlar'), list), 'yayin626.json biçimi'
ALAN = {'topics': {'title', 'subtitle', 'description', 'sections'}, 'questions': {'text', 'options', 'answer', 'explanation', 'optionNotes'},
        'flashcards': {'question', 'answer', 'explanation'}, 'outcomeLinks': {'reviewNote', 'notes'}}
CUR = json.loads(re.search(r'<script type="application/json" id="seed-curriculum">(.*?)</script>', h, flags=re.S).group(1))
for k in YP['kayitlar']:
    assert k.get('c') in ALAN, ('yayın paketi: bilinmeyen koleksiyon', k.get('c'))
    assert set((k.get('fields') or {}).keys()) <= ALAN[k['c']], ('yayın paketi: izinsiz alan', k.get('id'))
    assert any(isinstance(v, list) and any(isinstance(x, dict) and x.get('id') == k.get('id') for x in v) for v in CUR.values()), ('yayın paketi: kayıt havuzda yok', k.get('id'))
blok = json.dumps({'v': 1, 'kayitlar': YP['kayitlar']}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
rep('<script type="application/json" id="seed-curriculum">', '<script type="application/json" id="seed-yayin626">' + blok + '</script>\n<script type="application/json" id="seed-curriculum">', what='merkezi yayın bloğu (%d kayıt)' % len(YP['kayitlar']))

# --- kod ---
js = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() + '\n' for f in ('v626_editor.js', 'v626_veri.js'))
assert '</script' not in js.lower()
css = open(os.path.join(HERE, 'v626.css'), encoding='utf-8').read()
assert '</style' not in css.lower()
rep('</head>', '<style id="v626-css">' + css + '</style>\n</head>', what='V62.6 CSS (head sonu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v626 js eklendi (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

yeni = seeds(h)
assert yeni.pop('seed-yayin626', None) is not None
assert yeni == SEED0, 'veri/müzik/görsel/tema blokları değişti!'
assert re.findall(r"YONETICI: \[([^\]]*)\]", h) == YON0, 'editör hesabı özeti değişti!'
assert '030792' not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# --- gizlilik sayfaları (web), V62.5 ile aynı biçim ---
sys.argv = [sys.argv[0]]
b5 = open(os.path.join(ROOT, 'tools', 'v62_5', 'build625.py'), encoding='utf-8').read()
STIL = re.search(r"STIL = '''(.*?)'''", b5, flags=re.S).group(1)


def sayfa(baslik, aciklama, gv):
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
{gv}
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
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_6/gizlilik)')

print('V62.6 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
