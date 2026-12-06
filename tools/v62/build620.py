"""V62.0'ı V61.0'dan üretir.

Çalıştırma (depo kökünden):  python3 tools/v62/build620.py
Girdi : surumler/din-kulturu-platformu-v61.0.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v62.0.html ve index.html; tools/v62/.okunur/v62.0-okunur.html (depoya eklenmez).

V62.0:
  • v620_gorsel.js   koleksiyon görselleri (SVG metal/emaye tanımları, avatarlar, çerçeveler, madalyalar, isimlik, unvan)
  • v620_zaman.js    güvenilir zaman (internet saati), bekleyen günler, ödül sistemi durdurulduğunda kapalı günler sayılmaz
  • v620_palet.js    paletler Elmas/Altın/Öğretmen'de, editör önizleme çekirdeği, sekme çizgisi bütün modlarda
  • v620_koleksiyon.js  koleksiyon ekranı (7 kategori, büyük önizleme), profil başlığı, editör Tasarım Önizleme stüdyosu
  • V61 kodunda derleme yamaları: ilk gün kaydı V62.Zaman'a taşınır; V61 madalya/avatar yardımcıları yeni çizimlere bağlanır;
    kullanılmayan V61 çerçeve/isimlik CSS'i ve eski avatar çizgi simgeleri çıkarılır.
Veri, müzik, görsel ve tema blokları değişmez.
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v61.0.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.0.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.0-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.0' not in f]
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
rep('V31.VER="V61.0"', 'V31.VER="V62.0"', cnt=h.count('V31.VER="V61.0"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V61.0">', '<meta name="app-version" content="V62.0">', what='sürüm metaverisi')

# ---------------------------------------------------------------- V61 kodunda yamalar
rep("  Y.kaydet(); O.acilis();\n", "  O.acilis();   /* V62: ilk gün kaydı V62.Zaman'da (internet saati ve bekleyen günler) */\n", what='ilk gün kaydı V62.Zaman’a')
rep("  const rozet = (x, r, buyuk) => {\n", "  const rozet = (x, r, buyuk) => {\n    if (window.V62 && V62.Gorsel) return V62.Gorsel.madalya(x.id, buyuk ? 72 : 56, (V62.sahip ? V62.sahip('rozet', x.id) : Y.sahipMi('rozet', x.id, r)) ? '' : (x.gizli ? 'gizli' : 'kilit'));   /* V62 */\n", what='V61 madalya yardımcısı → V62 çizimi')
rep("  const avatar = (a, c, s) => `", "  const avatar = (a, c, s) => (window.V62 && V62.Gorsel) ? V62.Gorsel.profil(a || 'kitap', c, Math.round((s || 26) * 2)) : `", what='V61 avatar yardımcısı → V62 çizimi')
rep("const sh = Y.sahipMi('palet', x.id, r), on = pa === x.id;", "const sh = (window.V62 && V62.sahip) ? V62.sahip('palet', x.id) : Y.sahipMi('palet', x.id, r), on = pa === x.id;", what='Altın tema penceresi: önizlemede paletler açık')
rep("filter((k) => k.offsetParent !== null || k.id === 'bn50')", "filter((k) => k.getClientRects().length > 0)   /* V62: sabit konumlu menüler (Elmas alt menüsü) de */", what='sekme çizgisi: sabit konumlu menüler')
# kullanılmayan V61 görselleri (V62 çizimleri yerine geçti): çerçeve ve isimlik CSS'i, avatar çizgi simgeleri
n0 = len(h)
h, n = re.subn(r'\n\.cv61-(?:yalin|altin|cift|bronz|hale|inci|zumrut)\{[^\n]*', '', h); assert n == 7, n
h, n = re.subn(r'\n\.is61-(?:serit|parsomen|murekkep)\{[^\n]*', '', h); assert n == 3, n
a = h.index('    // avatarlar\n'); b = h.index('    // rozetler\n', a)
h = h[:a] + '    // avatarlar: V62.Gorsel (v620_gorsel.js)\n' + h[b:]
LOG.append(f'kullanılmayan V61 görselleri çıkarıldı: {n0 - len(h)} bayt')

# ---------------------------------------------------------------- JS
js = '\n'.join(open(os.path.join(HERE, f), encoding='utf-8').read() for f in ['v620_gorsel.js', 'v620_zaman.js', 'v620_palet.js', 'v620_koleksiyon.js'])
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v620 js eklendi (%d bayt)' % len(js.encode()))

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
print('V62.0 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
