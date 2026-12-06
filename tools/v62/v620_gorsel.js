/* ===================== V62.0 (1/5): koleksiyon görselleri — avatarlar, profil çerçeveleri, madalyalar, isimlikler, unvanlar =====================
   Bütün çizimler satır içi SVG (resim dosyası yok). Metal ve emaye geçişleri sayfaya BİR KEZ eklenen ortak tanımlarda (#g62-tanim):
   altın (au), gümüş (ag), bronz (cu), platin (pt) + ters yönlü kenar geçişleri (…R) ve emayeler (zümrüt, obsidyen, safir, yakut, çini).
   Kabartma: simge üç kez çizilir (gölge, ışık, metal) — filtre kullanılmaz (performans). Haç/artı, altı köşeli biçim ve dinî
   sembol/kutsal yazı kullanılmaz; geometrik desenler sekiz kollu (İslam sanatından esinlenen geçme/yıldız gülü).
   Kimlikler V61 kataloğuyla aynı (kayıtlar değişmez); V62'de 5 yeni avatar: yildizgulu, gecme, cini (Geometrik), altinkapi, kristal (Nadir). */
(function () {
  if (!window.V61 || !V61.KATALOG) return;
  const V62 = window.V62 = window.V62 || {};
  const G = V62.Gorsel = {};
  const lin = (id, st, r) => `<linearGradient id="${id}" x1="${r ? 1 : 0}" y1="${r ? 1 : 0}" x2="${r ? 0 : 1}" y2="${r ? 0 : 1}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rad = (id, st, cx, cy, r) => `<radialGradient id="${id}" cx="${cx || .38}" cy="${cy || .32}" r="${r || .75}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const METAL = {
    au: [[0, '#FFF3C4'], [.22, '#EBCB7C'], [.5, '#B98A35'], [.72, '#F2D892'], [1, '#7E5517']],
    ag: [[0, '#FFFFFF'], [.22, '#E0E5EC'], [.5, '#9CA6B5'], [.74, '#F0F3F7'], [1, '#626C7C']],
    cu: [[0, '#F8D9B4'], [.24, '#CF9058'], [.52, '#8A5126'], [.74, '#E4AA74'], [1, '#55300F']],
    pt: [[0, '#FFFFFF'], [.25, '#E8F1F8'], [.52, '#A8BFD1'], [.76, '#F5F9FC'], [1, '#71889C']]
  };
  const EMAYE = {
    em: [[0, '#5BE0AE'], [.45, '#12865A'], [1, '#04351F']], ob: [[0, '#4A4A54'], [.5, '#1A1A20'], [1, '#050507']],
    sa: [[0, '#8FB4FF'], [.45, '#2E52B8'], [1, '#0C1A4A']], ru: [[0, '#F08AA0'], [.45, '#93213E'], [1, '#420A19']],
    ci: [[0, '#7FE3E6'], [.45, '#1B8FA6'], [1, '#0A3F52']], kr: [[0, '#FFF7DD'], [.5, '#E7C77E'], [1, '#6E4A12']],
    gk: [[0, '#2B3550'], [.6, '#141A2C'], [1, '#080B14']], yb: [[0, '#2E5446'], [.6, '#142A22'], [1, '#07130E']]
  };
  G.tanim = function () {
    if (document.getElementById('g62-tanim')) return;
    let d = Object.entries(METAL).map(([k, s]) => lin('g62-' + k, s) + lin('g62-' + k + 'R', s, 1)).join('');
    d += Object.entries(EMAYE).map(([k, s]) => rad('g62-e' + k, s, .4, .32, .78)).join('');
    d += rad('g62-isik', [[0, '#FFFFFF', .55], [1, '#FFFFFF', 0]], .35, .25, .6) + rad('g62-golge', [[0, '#000', .45], [1, '#000', 0]], .5, .5, .5)
      + rad('g62-inci', [[0, '#FFFFFF'], [.55, '#EEE6D6'], [1, '#A99A80']], .35, .3, .8) + rad('g62-isil', [[0, '#FFF1BF', .95], [.5, '#FFD56A', .55], [1, '#FFB52E', 0]], .5, .5, .55)
      + rad('g62-kagit', [[0, '#FFFDF6'], [1, '#E5D7B5']], .45, .3, .9)
      + '<clipPath id="g62-kirp" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath>';
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('id', 'g62-tanim'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    s.innerHTML = '<defs>' + d + '</defs>';
    (document.body || document.documentElement).appendChild(s);
  };
  const U = (k) => `url(#g62-${k})`;
  const MR = {au: {f: U('au'), r: U('auR'), hi: '#FFF6D8', lo: '#4A2E08'}, ag: {f: U('ag'), r: U('agR'), hi: '#FFFFFF', lo: '#3A4250'}, cu: {f: U('cu'), r: U('cuR'), hi: '#FFE4C6', lo: '#3A1D08'}, pt: {f: U('pt'), r: U('ptR'), hi: '#FFFFFF', lo: '#3D5163'}};
  G.MR = MR;
  // kabartma simge: gölge + ışık + metal
  const kab = (d, m, w) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w || 3}"><path d="${d}" stroke="${m.lo}" stroke-opacity=".6" transform="translate(.7 .9)"/><path d="${d}" stroke="${m.hi}" stroke-opacity=".85" transform="translate(-.5 -.6)"/><path d="${d}" stroke="${m.r}"/></g>`;
  // kenar (bevel) halkası
  const halka = (cx, cy, r, w, m) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${m.f}" stroke-width="${w}"/><circle cx="${cx}" cy="${cy}" r="${r - w / 2 + .6}" fill="none" stroke="${m.lo}" stroke-opacity=".45" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r + w / 2 - .6}" fill="none" stroke="${m.hi}" stroke-opacity=".6" stroke-width=".9"/>`;
  const nokta = (n, r, cx, cy, f, a0) => Array.from({length: n}, (_, i) => { const a = (a0 || 0) + i * 2 * Math.PI / n; return f(cx + r * Math.cos(a), cy + r * Math.sin(a), a, i); }).join('');
  const yildiz8 = (cx, cy, R) => { const p = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? R * .72 : R; p.push((cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2)); } return 'M' + p.join('L') + 'Z'; };
  const kare2 = (cx, cy, R) => { const k = (a0) => 'M' + [0, 1, 2, 3].map((i) => { const a = a0 + i * Math.PI / 2; return (cx + R * Math.cos(a)).toFixed(2) + ' ' + (cy + R * Math.sin(a)).toFixed(2); }).join('L') + 'Z'; return [k(-Math.PI / 4), k(0)]; };
  const cokgen = (n, cx, cy, R, a0) => 'M' + Array.from({length: n}, (_, i) => { const a = (a0 || 0) + i * 2 * Math.PI / n; return (cx + R * Math.cos(a)).toFixed(2) + ' ' + (cy + R * Math.sin(a)).toFixed(2); }).join('L') + 'Z';
  const tirtik = (cx, cy, R, n, d) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? R - d : R; s += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2); } return s + 'Z'; };
  const dilim = (cx, cy, R, n, d) => { let s = ''; for (let i = 0; i < n; i++) { const a1 = i * 2 * Math.PI / n, a2 = (i + 1) * 2 * Math.PI / n, am = (a1 + a2) / 2; const p = (a, r) => (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2); s += (i ? '' : 'M' + p(a1, R)) + 'Q' + p(am, R + d) + ' ' + p(a2, R); } return s + 'Z'; };

  /* ---------- 1. avatarlar (viewBox 0 0 100 100) ---------- */
  const zemin = (e) => `<circle cx="50" cy="50" r="50" fill="${U('e' + e)}"/><circle cx="50" cy="50" r="50" fill="${U('isik')}" opacity=".5"/><ellipse cx="50" cy="80" rx="26" ry="5" fill="#000" opacity=".28"/>`;
  const AV = {
    kitap: {k: 'bilgi', e: 'sa', ad: 'Kitap', ack: 'Açık bir kitap: okumaya ve öğrenmeye açılan kapı.', c: () => `<path d="M50 36C42 30 30 29 21 32v38c9-3 21-2 29 5z" fill="${U('kagit')}" stroke="#B89A5E" stroke-width=".8"/><path d="M50 36c8-6 20-7 29-4v38c-9-3-21-2-29 5z" fill="${U('kagit')}" stroke="#B89A5E" stroke-width=".8"/>
<path d="M19 35v38c10-3 22-2 31 5 9-7 21-8 31-5V35" fill="none" stroke="${MR.au.f}" stroke-width="3.4" stroke-linejoin="round"/><path d="M50 37v38" stroke="#9C7A3A" stroke-width="1.2"/>
<g stroke="#8A7A5E" stroke-width="1.1" stroke-linecap="round" opacity=".55"><path d="M27 42c6-1.5 12-1 17 1M27 49c6-1.5 12-1 17 1M27 56c6-1.5 12-1 17 1M56 43c5-2 11-2.5 17-1M56 50c5-2 11-2.5 17-1M56 57c5-2 11-2.5 17-1"/></g>
<path d="M50 36C42 30 30 29 21 32" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>`},
    kalem: {k: 'bilgi', e: 'gk', ad: 'Kalem', ack: 'Altın gövdeli dolma kalem: yazmanın ve düşünmenin aracı.', c: () => `<g transform="rotate(-42 50 50)"><rect x="44" y="18" width="12" height="44" rx="5" fill="${MR.au.f}"/><rect x="44" y="18" width="4" height="44" rx="2" fill="#FFF3C4" opacity=".55"/>
<rect x="43" y="56" width="14" height="5" rx="1.5" fill="${MR.ag.f}"/><path d="M44 61h12l-6 20z" fill="${MR.ag.f}" stroke="${MR.ag.lo}" stroke-width=".6"/><path d="M50 66v11" stroke="#3A4250" stroke-width="1"/><circle cx="50" cy="66" r="1.4" fill="#3A4250"/>
<rect x="45.5" y="22" width="9" height="3" rx="1.5" fill="#7E5517" opacity=".5"/></g><path d="M30 74c6 2 12 1 18-2" fill="none" stroke="${MR.au.f}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`},
    fener: {k: 'bilgi', e: 'gk', ad: 'Bilgi Feneri', ack: 'Karanlıkta yol gösteren ışık; sandıktan çıkan nadir bir parça.', c: () => `<circle cx="50" cy="54" r="26" fill="${U('isil')}"/><path d="M44 20h12M50 20v6" stroke="${MR.au.f}" stroke-width="2.6" stroke-linecap="round"/><path d="M38 31h24l-4-5H42z" fill="${MR.au.f}"/>
<rect x="38" y="31" width="24" height="34" rx="6" fill="#FFE7A8" fill-opacity=".35" stroke="${MR.au.f}" stroke-width="3"/><path d="M45 32v32M55 32v32" stroke="${MR.au.r}" stroke-width="1.6"/><ellipse cx="50" cy="50" rx="5" ry="8" fill="#FFF6D8"/>
<path d="M36 65h28l-3 6H39z" fill="${MR.au.f}"/><path d="M40 33c0 8 0 20 1 28" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none"/>`},
    yildizgulu: {k: 'geo', e: 'ob', ad: 'Yıldız Gülü', ack: 'Sekiz kollu yıldızdan doğan gül; İslam sanatındaki geometrik düzenden esinlenir.', c: () => { const [a, b] = kare2(50, 50, 31); return `<path d="${a}" fill="${MR.au.f}" stroke="${MR.au.lo}" stroke-width=".8"/><path d="${b}" fill="${MR.au.r}" stroke="${MR.au.lo}" stroke-width=".8"/><path d="${cokgen(8, 50, 50, 21, Math.PI / 8)}" fill="${U('eob')}" stroke="${MR.au.f}" stroke-width="1.8"/><path d="${yildiz8(50, 50, 14)}" fill="${MR.ag.f}" stroke="${MR.ag.lo}" stroke-width=".6"/><circle cx="50" cy="50" r="4" fill="${MR.au.f}"/><path d="${a}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8" transform="translate(-.6 -.6)"/>`; }},
    gecme: {k: 'geo', e: 'gk', ad: 'Geçme', ack: 'İç içe geçen iki kare; birbirine bağlanan bilgilerin simgesi.', c: () => { const [a, b] = kare2(50, 50, 27); return `<path d="${a}" fill="none" stroke="${MR.ag.f}" stroke-width="7" stroke-linejoin="round"/><path d="${b}" fill="none" stroke="${MR.au.f}" stroke-width="7" stroke-linejoin="round"/>
${nokta(4, 27, 50, 50, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="${MR.ag.f}"/>`, -Math.PI / 4)}<path d="${b}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1" stroke-linejoin="round"/><path d="${cokgen(8, 50, 50, 12, Math.PI / 8)}" fill="${U('esa')}" stroke="${MR.au.f}" stroke-width="1.6"/>`; }},
    cini: {k: 'geo', e: 'ci', ad: 'Çini', ack: 'Turkuaz çini karosu üzerinde sekiz yapraklı rozet.', c: () => `<rect x="20" y="20" width="60" height="60" rx="7" fill="#F4FBFB" stroke="${MR.au.f}" stroke-width="3"/><rect x="25" y="25" width="50" height="50" rx="4" fill="none" stroke="#1B8FA6" stroke-width="1.2"/>
${nokta(8, 0, 50, 50, (x, y, a) => `<ellipse cx="50" cy="38" rx="5.2" ry="11" fill="${U('eci')}" stroke="#0A3F52" stroke-width=".6" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} 50 50)"/>`)}<circle cx="50" cy="50" r="6" fill="${MR.au.f}"/><circle cx="50" cy="50" r="2.4" fill="#7E1F2E"/>
${nokta(4, 0, 0, 0, (x, y, a, i) => `<circle cx="${[27, 73, 73, 27][i]}" cy="${[27, 27, 73, 73][i]}" r="2.6" fill="#1B8FA6"/>`)}`},
    yaprak: {k: 'doga', e: 'yb', ad: 'Yaprak', ack: 'Zümrüt yaprak: büyümenin ve sabrın işareti.', c: () => `<path d="M26 74c-2-26 14-46 50-50-2 34-20 52-50 50z" fill="${U('eem')}" stroke="#04351F" stroke-width=".8"/><path d="M26 74c14-14 28-28 44-44" stroke="${MR.au.f}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M38 62l-2-12M46 54l-1-13M54 46h-11M60 40l-9-1M46 54l12 1M38 62l12 2" stroke="${MR.au.f}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/><path d="M30 66c0-18 12-34 38-38" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none"/><ellipse cx="62" cy="36" rx="3" ry="2" fill="#fff" opacity=".7"/>`},
    dag: {k: 'doga', e: 'sa', ad: 'Dağ', ack: 'Güneşin aydınlattığı zirveler: hedefe adım adım yükselmek.', c: () => `<circle cx="64" cy="34" r="9" fill="${MR.au.f}"/><path d="M14 74l22-32 12 15 10-14 28 31z" fill="${MR.ag.f}"/><path d="M36 42l6 8-6-2-5 4z M58 43l6 8-5-1-5 3z" fill="#fff" opacity=".9"/>
<path d="M14 74l22-32 12 15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1"/><path d="M10 74c14-7 26-9 40-6s26 3 40-2v12H10z" fill="#2E52B8" opacity=".85"/><path d="M10 76c14-6 26-7 40-4s26 2 40-2" stroke="#8FB4FF" stroke-width="1" fill="none" opacity=".6"/>`},
    dalga: {k: 'doga', e: 'ci', ad: 'Dalga', ack: 'Ard arda gelen dalgalar: süreklilik ve ritim.', c: () => `<path d="M14 46c9-9 18-9 24 0s15 9 24 0 15-9 24 0v34H14z" fill="#1B8FA6"/><path d="M14 58c9-9 18-9 24 0s15 9 24 0 15-9 24 0v22H14z" fill="#0F6E85"/><path d="M14 70c9-8 18-8 24 0s15 8 24 0 15-8 24 0v10H14z" fill="#0A4F62"/>
<path d="M14 46c9-9 18-9 24 0s15 9 24 0 15-9 24 0M14 58c9-9 18-9 24 0s15 9 24 0 15-9 24 0" fill="none" stroke="${MR.ag.f}" stroke-width="2.2"/><circle cx="64" cy="30" r="7" fill="${MR.ag.f}" opacity=".9"/>`},
    agac: {k: 'doga', e: 'yb', ad: 'Ağaç', ack: 'Kökleri derinde, dalları göğe uzanan ağaç; sandıktan çıkar.', c: () => `<path d="M47 76V54h6v22z" fill="${MR.cu.f}"/><circle cx="50" cy="42" r="18" fill="${U('eem')}"/><circle cx="36" cy="50" r="11" fill="${U('eem')}"/><circle cx="64" cy="50" r="11" fill="${U('eem')}"/>
<circle cx="44" cy="35" r="5" fill="#fff" opacity=".25"/><path d="M40 78h20" stroke="${MR.cu.f}" stroke-width="3" stroke-linecap="round"/>${nokta(5, 12, 50, 44, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="${MR.au.f}"/>`)}`},
    kus: {k: 'doga', e: 'sa', ad: 'Kuş', ack: 'Ufka doğru süzülen kuş: merak ve keşif; sandıktan çıkar.', c: () => `<path d="M18 56c10 4 22 3 32-6 8-8 16-11 26-9l8-2-5 6c0 12-11 22-27 22-15 0-26-4-34-11z" fill="${MR.ag.f}" stroke="${MR.ag.lo}" stroke-width=".6"/><path d="M40 54c-2-12 4-22 18-28-2 12-7 22-18 28z" fill="${MR.au.f}"/>
<path d="M44 52c-1-9 3-16 11-21" stroke="#fff" stroke-opacity=".6" stroke-width="1" fill="none"/><circle cx="74" cy="45" r="1.8" fill="#1A1F2B"/><path d="M22 58c10 3 20 2 28-4" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none"/>`},
    altinkapi: {k: 'nadir', e: 'ob', ad: 'Altın Kapı', ack: 'Altın Yolculuk’u tamamlayanlara: Altın Mod’un kapısı.', c: () => `<circle cx="50" cy="56" r="26" fill="${U('isil')}" opacity=".8"/><path d="M30 80V48a20 20 0 0 1 40 0v32" fill="#140F08" stroke="${MR.au.f}" stroke-width="4.4"/><path d="M38 80V50a12 12 0 0 1 24 0v30" fill="none" stroke="${MR.au.r}" stroke-width="1.6"/>
<rect x="47.5" y="56" width="5" height="16" rx="2.5" fill="#FFF1C9"/><path d="M24 81h52" stroke="${MR.au.f}" stroke-width="4" stroke-linecap="round"/><path d="${yildiz8(50, 22, 5)}" fill="${MR.au.f}"/>`},
    kristal: {k: 'nadir', e: 'gk', ad: 'Kristal', ack: '30 gün art arda girenlere: çok yüzlü, ışığı kıran kristal.', c: () => `<path d="M50 18l24 20-24 44-24-44z" fill="${MR.pt.f}"/><path d="M26 38h48L50 18z" fill="#FFFFFF" opacity=".75"/><path d="M26 38l24 44 6-44z" fill="#A8BFD1" opacity=".75"/><path d="M74 38L50 82l6-44z" fill="#71889C" opacity=".8"/>
<path d="M38 38l12-20 12 20" fill="none" stroke="#fff" stroke-width=".9"/><path d="M26 38l24 44 24-44-24-20z" fill="none" stroke="${MR.pt.lo}" stroke-width="1"/><path d="M33 26l3 3M68 24l-3 3M76 52l-3-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`}
  };
  G.AV = AV;
  G.KAT = [['bilgi', 'Bilgi ve eğitim'], ['geo', 'Geometrik'], ['doga', 'Doğa ve keşif'], ['nadir', 'Özel ve nadir']];
  G.avatarIc = (id) => { const a = AV[id] || AV.kitap; return zemin(a.e) + a.c(); };
  G.avatar = (id, px) => { G.tanim(); return `<svg class="av62" viewBox="0 0 100 100" width="${px || 48}" height="${px || 48}" aria-hidden="true" focusable="false"><g clip-path="url(#g62-kirp)">${G.avatarIc(id)}</g><circle cx="50" cy="50" r="49.3" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.4"/></svg>`; };

  /* ---------- 2. profil çerçeveleri (viewBox 0 0 120 120; avatar merkezde r=40) ---------- */
  const CV = {
    yalin: {ad: 'Yalın', ack: 'İnce fırçalanmış gümüş halka; sade ve zarif.', arka: () => '', on: () => halka(60, 60, 43, 3.4, MR.ag) + `<path d="M28 38a40 40 0 0 1 30-21" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>`},
    altin: {ad: 'İnce Altın', ack: 'Kertikli altın bilezik: on altı ince işleme.', arka: () => '', on: () => halka(60, 60, 44, 7, MR.au) + nokta(16, 44, 60, 60, (x, y, a) => `<path d="M${(60 + 41.4 * Math.cos(a)).toFixed(1)} ${(60 + 41.4 * Math.sin(a)).toFixed(1)}L${(60 + 46.6 * Math.cos(a)).toFixed(1)} ${(60 + 46.6 * Math.sin(a)).toFixed(1)}" stroke="#5A3A0C" stroke-opacity=".55" stroke-width="1"/>`, Math.PI / 16)},
    cift: {ad: 'Çift Halka', ack: 'Gümüş ve altın iki halka, aralarında boncuk dizisi.', arka: () => '', on: () => halka(60, 60, 51, 3, MR.ag) + halka(60, 60, 43.5, 4, MR.au) + nokta(28, 47.3, 60, 60, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.35" fill="${MR.au.f}"/>`)},
    bronz: {ad: 'Bronz', ack: 'Dövme bronz kuşak ve sekiz gümüş perçin.', arka: () => '', on: () => `<circle cx="60" cy="60" r="47" fill="none" stroke="${MR.cu.f}" stroke-width="11"/>` + nokta(40, 47, 60, 60, (x, y, a, i) => `<circle cx="${(x + (i % 3 - 1) * 1.2).toFixed(1)}" cy="${(y + (i % 2 ? 1.4 : -1.2)).toFixed(1)}" r="${(0.7 + (i % 4) * .25).toFixed(2)}" fill="#3A1D08" opacity=".35"/>`) + `<circle cx="60" cy="60" r="41.8" fill="none" stroke="#3A1D08" stroke-opacity=".5" stroke-width="1"/><circle cx="60" cy="60" r="52.3" fill="none" stroke="#FFE4C6" stroke-opacity=".5" stroke-width="1"/>` + nokta(8, 47, 60, 60, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${MR.ag.f}" stroke="#3A4250" stroke-width=".5"/><circle cx="${(x - .9).toFixed(1)}" cy="${(y - .9).toFixed(1)}" r="1" fill="#fff"/>`, Math.PI / 8)},
    hale: {ad: 'Altın Hâle', ack: 'Altın Yolculuk’u tamamlayanlara: on altı dilimli ışın hâlesi.', arka: () => nokta(16, 0, 0, 0, (x, y, a) => `<path d="M60 4l4.2 14h-8.4z" fill="${MR.au.f}" opacity=".95" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} 60 60)"/>`) + `<circle cx="60" cy="60" r="50" fill="${U('isil')}" opacity=".55"/>`, on: () => halka(60, 60, 44, 6, MR.au) + `<circle cx="60" cy="60" r="48.5" fill="none" stroke="${MR.au.r}" stroke-width="1.4"/>`},
    inci: {ad: 'İnci Dizisi', ack: 'Yirmi iki inci tanesi ve gümüş yuva; sandıktan çıkar.', arka: () => '', on: () => halka(60, 60, 41.8, 2, MR.ag) + nokta(22, 47, 60, 60, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.1" fill="${U('inci')}" stroke="#9D8F76" stroke-width=".4"/>`)},
    zumrut: {ad: 'Zümrüt', ack: 'Sekizgen altın yuva ve sekiz zümrüt taş; sandıktan çıkar.', arka: () => `<path d="${cokgen(8, 60, 60, 55, Math.PI / 8)}" fill="${MR.au.f}"/><path d="${cokgen(8, 60, 60, 49, Math.PI / 8)}" fill="${U('eyb')}"/>`, on: () => `<path d="${cokgen(8, 60, 60, 55, Math.PI / 8)}" fill="none" stroke="${MR.au.lo}" stroke-opacity=".5" stroke-width="1"/>` + halka(60, 60, 43, 3.6, MR.au) + nokta(8, 51.5, 60, 60, (x, y) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.4" ry="3.4" fill="${U('eem')}" stroke="${MR.au.f}" stroke-width="1.4"/><circle cx="${(x - 1.2).toFixed(1)}" cy="${(y - 1).toFixed(1)}" r=".9" fill="#fff" opacity=".8"/>`)}
  };
  G.CV = CV;
  G.profil = (av, cv, px) => { G.tanim(); const c = CV[cv] || CV.yalin; return `<svg class="pf62" viewBox="0 0 120 120" width="${px || 64}" height="${px || 64}" aria-hidden="true" focusable="false">${c.arka()}<circle cx="60" cy="60" r="41" fill="#000" opacity=".3"/><g transform="translate(20 20) scale(.8)"><g clip-path="url(#g62-kirp)">${G.avatarIc(av)}</g></g>${c.on()}</svg>`; };

  /* ---------- 3. madalyalar (viewBox 0 0 100 100) ---------- */
  const IK = {
    'ilk-adim': 'M42 30c3 0 5 4 5 9s-2 8-5 8-5-3-5-8 2-9 5-9z M40 51h5v4a2.5 2.5 0 0 1-5 0z M58 38c3 0 5 4 5 9s-2 8-5 8-5-3-5-8 2-9 5-9z M56 59h5v4a2.5 2.5 0 0 1-5 0z',
    istikrar: 'M36 38h28v26H36z M36 46h28 M43 34v7 M57 34v7 M43 55l5 5 9-9',
    'altin-yolcu': 'M38 48a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M50 53l13 13 M58 61l4-4 M54 57l3-3',
    kasif: 'M57 43l-4 11-11 4 4-11z',
    sadik: 'M42 68c3-10 0-16 5-26 M58 68c-3-10 0-16-5-26 M50 62v2 M50 53v3 M50 44v3',
    uzun: 'M34 66l12-18 7 9 4-5 9 14z M46 48V38l7 3-7 3',
    sandikci: 'M36 50h28v14H36z M38 50l3-9h18l3 9 M46 55h8',
    koleksiyoncu: 'M36 48h28v16H36z M36 48l4-7h20l4 7 M46 54h8 M50 36l3 3-3 3-3-3z',
    haftasonu: 'M34 50a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M58 50a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    donus: 'M63 51a13 13 0 1 1-3.8-9.2 M63 37v8h-8',
    kilit: 'M42 50v-5a8 8 0 0 1 16 0v5 M39 50h22v14H39z',
    soru: 'M45 44a5 5 0 1 1 7 4.6c-1.3.6-2 1.8-2 3.2v1 M50 59h.01'
  };
  const serit = (a, b) => `<path d="M34 6h12l8 26H42z" fill="${a}"/><path d="M66 6H54l-8 26h12z" fill="${b}"/><path d="M34 6h12l8 26H42z M66 6H54l-8 26h12z" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".6"/>`;
  const MD = {
    'ilk-adim': {m: 'cu', g: () => serit('#7E1F2E', '#E9DCC4') + halka(50, 58, 31, 5, MR.cu) + `<circle cx="50" cy="58" r="28.5" fill="${MR.cu.f}"/><circle cx="50" cy="58" r="24" fill="none" stroke="${MR.cu.lo}" stroke-opacity=".4" stroke-width="1"/>`, ty: 8},
    istikrar: {m: 'ag', g: () => `<path d="${cokgen(8, 50, 50, 41, Math.PI / 8)}" fill="${MR.ag.r}"/><path d="${cokgen(8, 50, 50, 36, Math.PI / 8)}" fill="${MR.ag.f}"/><path d="${cokgen(8, 50, 50, 30, Math.PI / 8)}" fill="none" stroke="${MR.ag.lo}" stroke-opacity=".4" stroke-width="1"/>`},
    'altin-yolcu': {m: 'au', g: () => { const [a, b] = kare2(50, 50, 43); return `<path d="${a}" fill="${MR.au.f}"/><path d="${b}" fill="${MR.au.r}"/><circle cx="50" cy="50" r="25" fill="${U('eob')}" stroke="${MR.au.f}" stroke-width="3"/>`; }},
    kasif: {m: 'cu', g: () => { let p = ''; for (let i = 0; i < 32; i++) { const a = -Math.PI / 2 + i * Math.PI / 16, r = i % 4 === 0 ? 45 : i % 2 ? 30 : 37; p += (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(2) + ' ' + (50 + r * Math.sin(a)).toFixed(2); } return `<path d="${p}Z" fill="${MR.cu.f}" stroke="${MR.cu.lo}" stroke-width=".6"/><circle cx="50" cy="50" r="24" fill="#2F5A4A" stroke="${MR.cu.f}" stroke-width="2.5"/><circle cx="50" cy="50" r="24" fill="${U('isik')}" opacity=".35"/>`; }},
    sadik: {m: 'ag', g: () => `<path d="M50 8l34 10v26c0 24-16 40-34 48C32 84 16 68 16 44V18z" fill="${MR.au.f}"/><path d="M50 14l28 8v22c0 20-13 33-28 41-15-8-28-21-28-41V22z" fill="${MR.ag.f}"/>`},
    uzun: {m: 'au', g: () => `<path d="${dilim(50, 50, 38, 16, 6)}" fill="${MR.au.f}" stroke="${MR.au.lo}" stroke-width=".6"/><circle cx="50" cy="50" r="31" fill="${MR.au.r}"/><circle cx="50" cy="50" r="27" fill="${MR.au.f}"/>`},
    sandikci: {m: 'cu', g: () => `<rect x="12" y="12" width="76" height="76" rx="18" fill="${MR.cu.r}"/><rect x="17" y="17" width="66" height="66" rx="14" fill="${MR.cu.f}"/>` + [[22, 22], [78, 22], [22, 78], [78, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${MR.ag.f}"/>`).join('')},
    koleksiyoncu: {m: 'pt', g: () => halka(50, 50, 41, 6, MR.pt) + `<circle cx="50" cy="50" r="38" fill="${MR.pt.f}"/>` + halka(50, 50, 31, 3, MR.au) + `<path d="${cokgen(8, 50, 9, 6, Math.PI / 8)}" fill="${U('esa')}" stroke="${MR.au.f}" stroke-width="1.5"/>`},
    haftasonu: {m: 'ag', g: () => `<circle cx="38" cy="50" r="28" fill="${MR.ag.f}" stroke="${MR.ag.lo}" stroke-width=".6"/><circle cx="62" cy="50" r="28" fill="${MR.ag.r}" stroke="${MR.ag.lo}" stroke-width=".6"/><path d="M50 27a28 28 0 0 1 0 46 28 28 0 0 1 0-46z" fill="${MR.au.f}" opacity=".85"/>`},
    donus: {m: 'au', g: () => `<circle cx="50" cy="50" r="42" fill="${MR.au.f}"/><circle cx="50" cy="50" r="36" fill="${U('eob')}"/><circle cx="50" cy="50" r="36" fill="${U('isik')}" opacity=".3"/>${nokta(16, 39, 50, 50, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1" fill="${MR.au.lo}" opacity=".5"/>`)}`}
  };
  G.MD = MD;
  G.madalya = (id, px, durum) => {
    G.tanim();
    const x = MD[id] || MD.uzun, m = MR[x.m], kilit = durum === 'kilit' || durum === 'gizli', ik = durum === 'gizli' ? IK.soru : (IK[id] || IK.uzun), ty = x.ty || 0;
    return `<svg class="md62${kilit ? ' kilit' : ''}" viewBox="0 0 100 100" width="${px || 56}" height="${px || 56}" aria-hidden="true" focusable="false"><ellipse cx="50" cy="94" rx="30" ry="4" fill="#000" opacity=".22"/>${x.g()}<g transform="translate(0 ${ty})">${kab(ik, m, 3.2)}</g>${kilit ? `<g transform="translate(62 62) scale(.42)"><circle cx="50" cy="50" r="40" fill="#1A1F2B" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="${IK.kilit}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''}</svg>`;
  };

  /* ---------- 4. isimlik ve unvan (CSS levhaları) ---------- */
  const motif = (renk) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><path d='M11 2l2.6 6.4L20 11l-6.4 2.6L11 20l-2.6-6.4L2 11l6.4-2.6z' fill='none' stroke='${renk}' stroke-width='.7' opacity='.5'/></svg>`)}")`;
  G.ISIMLIK = {
    sade: {ad: 'Sade', ack: 'Fırçalanmış grafit levha, gümüş kenar.'},
    serit: {ad: 'Altın Şerit', ack: 'Uçları kertikli altın kurdele; kabartma yazı.'},
    parsomen: {ad: 'Parşömen', ack: 'Eski kâğıt dokusu ve bronz köşe işlemeleri.'},
    murekkep: {ad: 'Mürekkep', ack: 'Gece mavisi emaye, altın geometrik kenar; sandıktan çıkar.'}
  };
  G.UNVAN = {
    'bilgi-yolcusu': {ad: 'Bilgi Yolcusu', ack: 'Bronz unvan levhası; ilk girişte.', m: 'cu'},
    istikrarli: {ad: 'İstikrarlı Öğrenci', ack: 'Gümüş unvan levhası; 7 gün art arda.', m: 'ag'},
    'altin-zihin': {ad: 'Altın Zihin', ack: 'Altın unvan levhası; Altın Yolculuk’u tamamlayanlara.', m: 'au'},
    'kavram-ustasi': {ad: 'Kavram Ustası', ack: 'Zümrüt emaye ve altın kenar; sandıktan çıkar.', m: 'em'},
    'basari-pesinde': {ad: 'Başarı Peşinde', ack: 'Obsidyen emaye ve altın kenar; sandıktan çıkar.', m: 'ob'}
  };
  const e = V61.e;
  G.isimlik = (id, metin, cls) => `<span class="is62 is62-${e(id || 'sade')}${cls ? ' ' + cls : ''}"><b>${e(metin)}</b></span>`;
  G.unvan = (id, cls) => { const u = G.UNVAN[id]; return u ? `<span class="un62 un62-${e(id)}${cls ? ' ' + cls : ''}">${e(u.ad)}</span>` : ''; };

  const css = `
.av62,.pf62,.md62{display:block;flex:none;overflow:visible}
.md62.kilit{filter:grayscale(1) brightness(.62) contrast(.9);opacity:.72}
.is62{position:relative;display:inline-flex;align-items:center;max-width:100%;padding:4px 14px;border-radius:9px;font-weight:800;letter-spacing:.02em;line-height:1.25;vertical-align:middle}
.is62 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800}
.is62-sade{background:linear-gradient(180deg,#3A3F48,#1E2128);color:#EEF1F5;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -1px 0 rgba(0,0,0,.5),0 0 0 1.5px #A9B1BE,0 3px 8px -3px rgba(0,0,0,.5);text-shadow:0 1px 0 rgba(0,0,0,.6),0 -1px 0 rgba(255,255,255,.12)}
.is62-serit{padding:4px 22px;color:#3A2606;background:linear-gradient(180deg,#FFF0C0,#E2BC6C 45%,#B8862F 55%,#F0D48C);clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);text-shadow:0 1px 0 rgba(255,246,216,.8),0 -1px 0 rgba(90,58,12,.35);box-shadow:inset 0 0 0 1px rgba(90,58,12,.3)}
.is62-parsomen{color:#3A2A14;background:${motif('#8A5126')},radial-gradient(120% 140% at 30% 20%,#FFFBEE,#EAD9B2 70%,#D7BE88);box-shadow:inset 0 0 0 1px rgba(138,81,38,.45),inset 0 0 10px rgba(138,81,38,.25),0 0 0 2px #C98B52,0 3px 8px -3px rgba(60,30,8,.5);text-shadow:0 1px 0 rgba(255,255,255,.7)}
.is62-murekkep{color:#F0D48C;background:${motif('#E7C77E')},linear-gradient(160deg,#1C2852,#0C1430 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1.5px #C9A05A,0 0 0 3.5px #0C1430,0 0 0 4.5px #8E6A2E,0 4px 10px -3px rgba(0,0,0,.6);text-shadow:0 1px 0 rgba(0,0,0,.7),0 -1px 0 rgba(255,240,190,.25)}
.un62{display:inline-flex;align-items:center;gap:6px;padding:3px 12px 3px 10px;border-radius:999px;font-size:.74rem;font-weight:800;letter-spacing:.03em;font-style:normal;line-height:1.3}
.un62::before{content:"";width:8px;height:8px;flex:none;transform:rotate(45deg);border-radius:1.5px;background:currentColor;box-shadow:0 0 0 1.5px rgba(0,0,0,.25)}
.un62-bilgi-yolcusu{color:#FFE4C6;background:linear-gradient(180deg,#C98B52,#7A4520);box-shadow:inset 0 1px 0 rgba(255,228,198,.5),inset 0 -1px 0 rgba(0,0,0,.35),0 0 0 1px #5E3417;text-shadow:0 1px 0 rgba(0,0,0,.45)}
.un62-istikrarli{color:#1E2633;background:linear-gradient(180deg,#FFFFFF,#C9D0DA 55%,#9AA3B2);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(0,0,0,.25),0 0 0 1px #6E7787;text-shadow:0 1px 0 rgba(255,255,255,.8)}
.un62-altin-zihin{color:#3A2606;background:linear-gradient(180deg,#FFF3C4,#E7C574 45%,#B8862F 60%,#F3D98F);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),inset 0 -1px 0 rgba(90,58,12,.4),0 0 0 1px #8A5E1E,0 0 12px -2px rgba(231,197,116,.7);text-shadow:0 1px 0 rgba(255,246,216,.8)}
.un62-kavram-ustasi{color:#F3DDA6;background:radial-gradient(120% 140% at 30% 20%,#2FA778,#0B4E33 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 0 1.5px #C9A05A,0 0 0 2.5px #0B4E33;text-shadow:0 1px 0 rgba(0,0,0,.5)}
.un62-basari-pesinde{color:#E7C77E;background:radial-gradient(120% 140% at 30% 20%,#3A3A42,#0D0D11 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1.5px #C9A05A,0 0 0 2.5px #0D0D11;text-shadow:0 1px 0 rgba(0,0,0,.7)}
`;
  try { const st = document.createElement('style'); st.id = 'v620-gorsel-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
  if (document.body) G.tanim(); else document.addEventListener('DOMContentLoaded', G.tanim);
})();
