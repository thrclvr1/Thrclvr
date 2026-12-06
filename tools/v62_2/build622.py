"""V62.2'yi V62.1'den üretir.

Çalıştırma (depo kökünden):  python3 tools/v62_2/build622.py
Girdi : surumler/din-kulturu-platformu-v62.1.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v62.2.html ve index.html; tools/v62_2/.okunur/v62.2-okunur.html (depoya eklenmez).

V62.2 (veri kayıtlarını sadeleştirme; yeni özellik yok):
  • v622_sade.js  Çalışmam ve ilerleme ekranları kaldırıldı; takip kayıtları donduruldu (diskte kalır, okunmaz/yazılmaz);
                  sunucu arayüzü gizlendi; Profilim › Gizlilik ve verilerim yalnız cihaz verisi.
  • Derleme yamaları: Store.save takip alanlarını diskteki (dondurulmuş) değerleriyle yazar; açılışta kullanım ölçümü yazılmaz.
Veri, müzik, görsel ve tema blokları değişmez.
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.1.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.2.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.2-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.2' not in f]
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
rep('V31.VER="V62.1"', 'V31.VER="V62.2"', cnt=h.count('V31.VER="V62.1"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.1">', '<meta name="app-version" content="V62.2">', what='sürüm metaverisi')
rep('save(){this._v++;try{localStorage.setItem("dk2",JSON.stringify(this.ov))}catch(e){}}',
    'save(){this._v++;try{localStorage.setItem("dk2",JSON.stringify(window.V62&&V62.Sade?V62.Sade.disk(this.ov):this.ov))}catch(e){}}',
    what='Store.save: takip alanları dondurulmuş değerleriyle')
rep("  O.acilis();   /* V62: ilk gün kaydı V62.Zaman'da (internet saati ve bekleyen günler) */",
    "  /* V62.2: kullanım ölçümü (dk-olcum61) kaydedilmez; ilk gün kaydı V62.Zaman'da */",
    what='açılışta kullanım ölçümü yazılmaz')
js = open(os.path.join(HERE, 'v622_sade.js'), encoding='utf-8').read()
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v622 js eklendi (%d bayt)' % len(js.encode()))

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
print('V62.2 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
