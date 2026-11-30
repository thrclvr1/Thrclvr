"""V61.0'ı V60.1'den üretir.

Çalıştırma (depo kökünden):  python3 tools/v61/build610.py
Girdi : surumler/din-kulturu-platformu-v60.1.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v61.0.html ve index.html; tools/v61/.okunur/v61.0-okunur.html (depoya eklenmez).

V61.0:
  • Altın Mod erişim yönetimi (editör: herkese aç, genel kilit, ödülle kazanma, ödül sistemi, kullanıcıya özel) — v610_cekirdek.js
  • 15 günlük Altın Yolculuk, rozetler, renk paletleri, profil süsleri, unvanlar, ödül sandığı — v610_cekirdek.js, v610_arayuz.js
  • Altın renk koleksiyonu: 6 palet (Obsidyen, İnci, Zümrüt, Gece, Bordo, Bronz) gündüz/gece; --c57-N tabloları palet61.py ile
    (V57 yöntemi), tema57-css bloğuna eklenir. Asıl Altın temaları değişmez.
  • Altın sekme çizgisi (aktif sekme göstergesi).
  • Editör: Altın Mod Yönetimi, İstatistikler ve Kullanıcı Analizi — v610_editor.js. Sunucu uç noktaları sunucu/altin_istatistik.js.
  • Gömülü erişim politikası: tools/v61/politika.json (editörün “Derleme için dışa aktar” çıktısı buraya konur).
Ders verisi, müzik ve görsel blokları değişmez; yalnız tema57-css bloğuna 12 palet tablosu eklenir.
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
sys.path.insert(0, HERE)
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v60.1.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v61.0.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v61.0-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v61.0' not in f]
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
rep('V31.VER="V60.1"', 'V31.VER="V61.0"', cnt=h.count('V31.VER="V60.1"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V60.1">', '<meta name="app-version" content="V61.0">', what='sürüm metaverisi')

# ---------------------------------------------------------------- renk koleksiyonu tabloları
import palet61  # noqa: E402  (V57 renk sırasını yeniden kurar ve “lacivert” tablosuyla doğrular)
tablolar = palet61.uret(h)
i = h.index('<script type="text/plain" id="tema57-css">')
j = h.index('</script>', i)
h = h[:j] + '\n/* ===== V61.0 üretilmiş: renk koleksiyonu (Obsidyen, İnci, Zümrüt, Gece, Bordo, Bronz) · tools/v61/palet61.py ===== */\n' + tablolar + '\n' + h[j:]
LOG.append(f'renk koleksiyonu: 6 palet × 2 görünüm, {len(palet61.SIRA)} değişken, {len(tablolar.encode())} bayt')

# ---------------------------------------------------------------- JS
pol = json.load(open(os.path.join(HERE, 'politika.json'), encoding='utf-8'))
assert pol.get('genel') in ('acik', 'kapali') and isinstance(pol.get('kullanicilar', {}), dict)
pol_js = json.dumps({'v': 1, 't': int(pol.get('t') or 0), 'genel': pol['genel'], 'kilit': bool(pol.get('kilit')), 'odulAltin': pol.get('odulAltin') is not False,
                     'odulSistemi': pol.get('odulSistemi') is not False, 'kullanicilar': pol.get('kullanicilar') or {}}, ensure_ascii=False, separators=(',', ':'))
js = '\n'.join(open(os.path.join(HERE, f), encoding='utf-8').read() for f in ['v610_cekirdek.js', 'v610_arayuz.js', 'v610_editor.js'])
js, n = re.subn(r'/\*POLITIKA61\*/.*?/\*POLITIKA61\*/', '/*POLITIKA61*/' + pol_js.replace('\\', '\\\\') + '/*POLITIKA61*/', js, flags=re.S)
assert n == 1
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v610 js eklendi (%d bayt); gömülü politika: %s' % (len(js.encode()), pol_js))

yeni = seeds(h)
assert {a: b for a, b in yeni.items() if a != 'tema57-css'} == {a: b for a, b in SEED0.items() if a != 'tema57-css'}, 'veri/müzik/görsel blokları değişti!'
assert yeni['tema57-css'] != SEED0['tema57-css']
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
print('V61.0 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0) - 1, '+ tema57-css (palet tabloları) | eski sürüm dosyaları değişmedi:', len(keep))
