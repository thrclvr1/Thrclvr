"""V62.4'ü V62.3'ten üretir.

Çalıştırma (depo kökünden):  python3 tools/v62_4/build624.py
Girdi : surumler/din-kulturu-platformu-v62.3.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v62.4.html ve index.html; tools/v62_4/.okunur/v62.4-okunur.html (depoya eklenmez).

V62.4 (sadeleştirme + yerel bildirim; içerik metinleri, veri, oyunlar, ödül/Altın Yolculuk kuralları değişmez):
  • v624_duzen.js     Ana sayfa: Öğren ve Oyunlar kartları yok, tek “Kaldığın yerden devam et” (son konu); Pekiştir'de
                      Tekrar Planı, Kart durumum ve Oyunlarla pekiştir yok.
  • v624_bildirim.js  Günlük hatırlatma tercihi ve Android köprüsü (bildirimi uygulama kurar), bildirimden Altın Yolculuk'a.
  • v624_ayar.js      Ayarlar › Bildirimler ve Verilerim (onaylı silme, gizlilik bağlantısı); Profilim'den Gizlilik kartı kalktı.
  • v624.css          Alt menü kenardan kenara dört eşit sekme; yeni bölümlerin görünümü.
Veri, müzik, görsel ve tema blokları değişmez.
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.3.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.4.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.4-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.4' not in f]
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
rep('V31.VER="V62.3"', 'V31.VER="V62.4"', cnt=h.count('V31.VER="V62.3"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.3">', '<meta name="app-version" content="V62.4">', what='sürüm metaverisi')
css = open(os.path.join(HERE, 'v624.css'), encoding='utf-8').read()
assert '</style' not in css.lower()
rep('</head>', '<style id="v624-css">' + css + '</style>\n</head>', what='V62.4 CSS (head sonu)')
js = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() + '\n' for f in ('v624_duzen.js', 'v624_bildirim.js', 'v624_ayar.js'))
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v624 js eklendi (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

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
print('V62.4 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
