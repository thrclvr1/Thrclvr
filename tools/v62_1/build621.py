"""V62.1'i V62.0'dan üretir.

Çalıştırma (depo kökünden):  python3 tools/v62_1/build621.py
Girdi : surumler/din-kulturu-platformu-v62.0.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v62.1.html ve index.html; tools/v62_1/.okunur/v62.1-okunur.html (depoya eklenmez).

V62.1:
  • v621_gorsel.js  geometrik desenli ödül görselleri kaldırıldı (geometrik avatarlar, yıldız/çokgen/dilimli madalyalar,
                    çerçeve kertik/ışın/sekizgen yuvası, isimlik yıldız deseni, unvan baklava işareti)
  • v621_hizmet.js  DKAB sunucusu (hizmet adresi), editörün sunucuya PIN'le bağlanması, sunucu saati, Profilim › Gizlilik ve verilerim
  • Gömülü hizmet adresi: tools/v62_1/hizmet.json ("adres"; sunucu kurulunca https://… yazılıp yeniden derlenir)
Veri, müzik, görsel ve tema blokları değişmez.
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.0.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.1.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.1-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.1' not in f]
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
rep('V31.VER="V62.0"', 'V31.VER="V62.1"', cnt=h.count('V31.VER="V62.0"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.0">', '<meta name="app-version" content="V62.1">', what='sürüm metaverisi')
hz = json.load(open(os.path.join(HERE, 'hizmet.json'), encoding='utf-8'))
adres = str(hz.get('adres') or '').strip().rstrip('/')
assert adres == '' or re.fullmatch(r'https://[A-Za-z0-9.-]+(:\d+)?', adres), ('hizmet adresi https://alan.adi biçiminde olmalı', adres)
js = '\n'.join(open(os.path.join(HERE, f), encoding='utf-8').read() for f in ['v621_gorsel.js', 'v621_hizmet.js'])
js, n = re.subn(r"/\*HIZMET62\*/'[^']*'/\*HIZMET62\*/", "/*HIZMET62*/" + json.dumps(adres) .replace('"', "'") + "/*HIZMET62*/", js); assert n == 1
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v621 js eklendi (%d bayt); gömülü hizmet adresi: %s' % (len(js.encode()), adres or '(yok)'))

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
print('V62.1 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
