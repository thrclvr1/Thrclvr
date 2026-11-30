"""V61.0 renk koleksiyonu: Altın'ın 6 yeni paleti (Obsidyen, İnci, Zümrüt, Gece, Bordo, Bronz) için --c57-N değişken tabloları.

Yöntem V57 ile aynı: tools/v57/build570.py'nin renk sırası (SIRA = Altın CSS'indeki her sabit renk × tür × kip) aynen yeniden
kurulur (build570'in derleme öncesi bölümü bellekte çalıştırılır; dosya yazmaz). Doğrulama: aynı yöntemle hesaplanan
“lacivert” tablosu, yayındaki V60.1 dosyasındaki tabloyla birebir aynı olmalı. Sonra her palet için gündüz/gece tablosu üretilir.
Kurallar (var(--c57-N) kullanan seçiciler) V57'den beri dosyada; yalnız yeni tablolar eklenir. Asıl temalara dokunulmaz.
"""
import math, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
_src = open(os.path.join(ROOT, 'tools', 'v57', 'build570.py'), encoding='utf-8').read()
_src = _src[:_src.index('\ndef bicim(k):')]
NS = {'__file__': os.path.join(ROOT, 'tools', 'v57', 'build570.py'), '__name__': 'build570_sira'}
exec(compile(_src, 'build570.py', 'exec'), NS)
SIRA, parse, donustur, lch, yaz, T55, bicim0 = NS['SIRA'], NS['parse'], NS['donustur'], NS['lch'], NS['yaz'], NS['T55'], None


def bicim(k):
    return (f'rgba({int(k[0])},{int(k[1])},{int(k[2])},{k[3]:g})' if k[3] < 1 else '#%02x%02x%02x' % tuple(int(round(x)) for x in k[:3]))


# Palet parametreleri (OKLCh):
#   hs/cs/cmax = yüzey tonu, renk çarpanı, en çok doygunluk; L = yüzey açıklığı ayarı (gece/gündüz);
#   ak/ac = altın vurgu tonu kayması ve doygunluk çarpanı (<1: ölçülü, parlak sarı değil).
PALET = {
    'p61-obsidyen': dict(ad='Obsidyen', hs=70, cs=0.35, cmax=0.006, ak=-3, ac=0.74, Lg=-0.006, Ln=0.018),
    'p61-inci':     dict(ad='İnci', hs=86, cs=1.5, cmax=0.03, ak=-8, ac=0.7, Lg=0.014, Ln=0.13),
    'p61-zumrut':   dict(ad='Zümrüt', hs=160, cs=2.9, cmax=0.064, ak=2, ac=0.9, Lg=0.0, Ln=0.0),
    'p61-gece':     dict(ad='Gece', hs=266, cs=3.0, cmax=0.07, ak=4, ac=0.82, Lg=0.0, Ln=-0.008),
    'p61-bordo':    dict(ad='Bordo', hs=12, cs=2.7, cmax=0.068, ak=-14, ac=0.86, Lg=0.0, Ln=0.0),
    'p61-bronz':    dict(ad='Bronz', hs=64, cs=1.7, cmax=0.048, ak=-22, ac=0.84, Lg=-0.01, Ln=0.012),
}


def P61(c, tema, mod):
    p = PALET[tema]
    L, C, H = lch(c)
    if C < 0.004:                       # saf gri/siyah/beyaz: yüzey ise palet tonuna (saf siyah kalmasın), değilse dokunma
        if L < 0.3 and mod == 'gece':
            return yaz(max(L, 0.16) + p['Ln'], min(0.012 * p['cs'], p['cmax']), p['hs'], c[3])
        return None
    sicak = 25 <= H <= 115
    if not sicak and C >= 0.03:         # durum renkleri (yeşil/kırmızı/mavi) korunur
        return None
    if C >= 0.06 and sicak:             # altın vurgu: ölçülü
        return yaz(min(L, 0.86), C * p['ac'], H + p['ak'], c[3])
    C2 = min(max(C, 0.008) * p['cs'], p['cmax'])
    if L > 0.9:
        C2 = min(C2, 0.022)
    dL = p['Ln'] if mod == 'gece' else p['Lg']
    L2 = L + dL if L < 0.5 else L + dL * 0.4
    return yaz(max(0.0, min(1.0, L2)), C2, p['hs'], c[3])


def tablo(tema, fn, mod):
    satir = []
    for idx, (c, tur, kip) in enumerate(SIRA):
        if (mod == 'gece' and kip == 'g') or (mod == 'gunduz' and kip == 'n'):
            continue
        rgb = parse(c)
        kay = rgb
        if mod == 'gunduz' and kip == 'b' and tur in ('yazi', 'zemin', 'cizgi'):
            v = donustur(rgb, tur)
            if v:
                kay = parse(v)
        y = fn(kay, tema, mod)
        if y is None:
            y = c if kay is rgb else bicim(kay)
        satir.append(f'--c57-{idx}:{y}')
    return f'html[data-pt43="{mod}"][data-tema54a="{tema}"]{{{";".join(satir)}}}'


def uret(h):
    """h = okunur HTML (tema57-css bloğu içinde). Doğrulama + yeni tablolar."""
    for mod in ('gece', 'gunduz'):
        beklenen = tablo('lacivert', T55, mod)
        assert beklenen in h, ('renk sırası (SIRA) yeniden kurulamadı', mod)
    return '\n'.join(tablo(t, P61, m) for t in PALET for m in ('gece', 'gunduz'))


if __name__ == '__main__':
    import sys
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
    h = open(os.path.join(ROOT, 'tools', 'v60_1', '.okunur', 'v60.1-okunur.html'), encoding='utf-8').read()
    t = uret(h)
    print(len(SIRA), 'renk;', len(t), 'bayt')
