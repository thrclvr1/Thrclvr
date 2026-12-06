/* ===================== V62.0 (3/5): renk paletleri üç modda + editör önizleme çekirdeği + sekme çizgisi =====================
   • Seçim mod başına ayrı ve hesaba bağlı: dk-odul61 › secili.palet (Altın, V61), secili.paletE (Elmas), secili.paletO (Öğretmen).
     Yalnız kazanılmış palet seçilebilir (V61.Yolculuk.sahipMi('palet', …)). Asıl temalar korunur; palet ayrı bir katman.
   • Uygulama — her mod kendi değişkenleriyle, o modun tasarım kimliğine uyarlanmış karşılık:
       Altın    html[data-tema54a="p61-…"] (V61; --p-* + --c57-N tabloları)
       Elmas    html[data-alan49="elmas"][data-p62e="p61-…"][data-p62m="gece|gunduz"] → --bg, --surface*, --ink, --mut, --line,
                --pri*, --btn, --pt, --soft*, --glow, --v-* (cam, kart, menü, alt gezinme, düğme, sekme renkleri bunlardan)
       Öğretmen html[data-tema54o="p61-…"][data-tema54om=…] → --t37-*, --t38-* ve kazanım kartı --kz59-* (V57/V59.1 yöntemi)
     Gündüz/gece: her mod kendi ayarını izler (Altın dk-ptema43, Elmas dk-theme/otomatik, Öğretmen ogretmenMod).
   • Editör önizlemesi (V62.Onizleme): yalnız editör oturumunda (V38.edOk). Seçimler sessionStorage dk-onizleme62'de tutulur;
     dk-odul61'e HİÇ yazılmaz, kazanılmış haklar değişmez. Önizleme açıkken bütün ödüller seçilebilir görünür.
   • Altın sekme çizgisi (V61.Cizgi) Elmas alt menüsü, ayar sekmeleri ve öğretmen sekmelerine de uygulanır; renk o modun
     vurgusu (Altın --p-gold, Elmas --pri, Öğretmen --t37-act) — palet seçilince palete uyar. */
(function () {
  if (!window.V61 || !V61.Palet) return;
  const V62 = window.V62 = window.V62 || {};
  const {Yolculuk: Y, Palet: P, e} = V61;

  /* ---------- 1. etkin seçim: gerçek kayıt ya da editör önizlemesi ---------- */
  const O = V62.Onizleme = {K: 'dk-onizleme62'};
  const edOk = () => { try { return typeof V38 !== 'undefined' && !!V38.edOk(); } catch (x) { return false; } };
  O.veri = () => { try { const r = JSON.parse(sessionStorage.getItem(O.K) || 'null'); return r && r.v === 1 ? r : null; } catch (x) { return null; } };
  O.acik = () => edOk() && !!O.veri();
  O.yaz = (r) => { try { sessionStorage.setItem(O.K, JSON.stringify(r)); } catch (x) {} V61.surum++; };
  O.baslat = function () {
    if (!edOk()) { UI.toast('Tasarım önizlemesi yalnız editör oturumunda açılır.'); return false; }
    const s = Object.assign({paletE: '', paletO: ''}, JSON.parse(JSON.stringify(Y.rec().secili)));
    O.yaz({v: 1, t: Date.now(), secili: s}); V62.uygula(); return true;
  };
  O.bitir = function (sessiz) { try { sessionStorage.removeItem(O.K); } catch (x) {} V61.surum++; V62.uygula(); if (!sessiz) { try { draw(); } catch (x) {} } };
  V62.secili = () => { const s = O.acik() ? O.veri().secili : Y.rec().secili; return Object.assign({palet: '', paletE: '', paletO: '', avatar: 'kitap', cerceve: 'yalin', isimlik: 'sade', unvan: 'bilgi-yolcusu', vitrin: []}, s); };
  V62.sahip = (tur, id) => (O.acik() ? !!V61.bul(tur, id) : Y.sahipMi(tur, id));
  V62.sec = function (tur, id) {
    const PT = tur === 'palet' || tur === 'paletE' || tur === 'paletO';
    if (O.acik()) {
      const r = O.veri(), s = r.secili;
      if (tur === 'vitrin') { const v = (s.vitrin || []).filter((x) => x !== id); if (v.length === (s.vitrin || []).length) v.push(id); s.vitrin = v.slice(-3); }
      else s[tur] = id;
      O.yaz(r); V62.uygula(); return true;
    }
    if (PT) { if (id && !Y.sahipMi('palet', id)) return false; const r = Y.rec(); r.secili[tur] = id || ''; Y.yaz(r); V62.uygula(); return true; }
    const ok = Y.sec(tur, id); V62.uygula(); return ok;
  };

  /* ---------- 2. palet tanımları (her mod için ayrı karşılık) ---------- */
  // [bg, s1, s2, s3, ink, mut, line, vurgu, ikincil, vurgu-yazı, vurgu-üstü, sıcak]
  P.BAZ = {
    'p61-obsidyen': {gece: ['#121314', '#1B1C1F', '#232428', '#2C2D32', '#ECEDEF', '#A3A6AD', '#31333A', '#C9A96A', '#8E95A3', '#E2C88C', '#17130C', '#C9A96A'], gunduz: ['#F1F1F2', '#FFFFFF', '#EAEAEC', '#E0E1E4', '#17181B', '#55585F', '#D9DADE', '#6E5420', '#4B505A', '#5E4718', '#FFFFFF', '#8A6A2E']},
    'p61-inci': {gece: ['#26231E', '#312D27', '#3A352E', '#443E35', '#F5F0E7', '#C2B9A9', '#4A443A', '#E0C890', '#B9A88A', '#EBDDB4', '#241D12', '#E0C890'], gunduz: ['#F8F3E8', '#FFFDF8', '#F1E9D9', '#E9DFCB', '#2B241A', '#6B604F', '#E2D7C2', '#8A6A2E', '#A08A62', '#7A5C24', '#FFFFFF', '#9C7A3A']},
    'p61-zumrut': {gece: ['#081A13', '#0F241B', '#152F24', '#1C3A2D', '#EAF4EE', '#9DBAAB', '#22412F', '#3FBF8A', '#CFAE66', '#8FE0BC', '#04140D', '#CFAE66'], gunduz: ['#ECF4EF', '#FFFFFF', '#DFEDE5', '#D2E5DA', '#0F241A', '#42604F', '#CFE0D6', '#0F7A55', '#6E5418', '#0B6346', '#FFFFFF', '#8A6A2E']},
    'p61-gece': {gece: ['#0A1022', '#121A33', '#18223F', '#1F2B4C', '#EDF0F8', '#A2ACC5', '#26314F', '#8D9BFF', '#D2B472', '#B9C2FF', '#0A1022', '#D2B472'], gunduz: ['#EEF0F8', '#FFFFFF', '#E3E7F4', '#D8DEEF', '#121A33', '#4B5572', '#D5DBEA', '#3D4BB8', '#745A22', '#2F3B9A', '#FFFFFF', '#8A6A2E']},
    'p61-bordo': {gece: ['#1C0D11', '#281318', '#331920', '#3D2028', '#F7ECEE', '#C6A9AE', '#44252D', '#E07A92', '#CFA568', '#F2A9BA', '#1C0D11', '#CFA568'], gunduz: ['#F7EEEF', '#FFFDFC', '#F0E0E2', '#E8D3D6', '#2A1216', '#6A4C50', '#E6D3D6', '#9B2C45', '#7E4F22', '#84223A', '#FFFFFF', '#8A5A28']},
    'p61-bronz': {gece: ['#1A130D', '#251B13', '#30231A', '#3A2B20', '#F6EDE4', '#C3AE9A', '#43322A', '#D49660', '#CFAE7A', '#EBBB8C', '#1A110A', '#D49660'], gunduz: ['#F6EEE5', '#FFFCF8', '#EEE1D3', '#E6D6C4', '#2A1D12', '#62503E', '#E3D3C1', '#8A4F1C', '#6E5418', '#74421A', '#FFFFFF', '#8A5A28']}
  };
  const mix = (a, p, b) => `color-mix(in srgb,${a} ${p}%,${b || 'transparent'})`;
  const elmas = (c, m) => {
    const [bg, s1, s2, s3, ink, mut, line, ac, ac2, pt, on, acc] = c, gece = m === 'gece';
    const btn = gece ? mix(ac, 70, '#000') : ac;
    return {'bg': bg, 'surface': s1, 'surface2': s2, 'surface3': s3, 'ink': ink, 'mut': mut, 'line': line, 'pri': ac, 'pri2': ac2, 'btn': btn, 'pt': pt,
      'soft': mix(ac, gece ? 15 : 10), 'soft2': mix(ac, gece ? 30 : 20), 'acc': acc, 'ca': ac2, 'cb': ac,
      'glow': `0 0 0 1px ${mix(ac, 50)},0 2px 14px ${mix(ac, 26)}`, 'v-navy': bg, 'v-s2': s1, 'v-s3': s2, 'v-blue': ac, 'v-purple': ac2,
      'gl1': mix(s1, 68), 'gl2': mix(s1, 78), 'gl3': mix(s2, 84), 'glnav': mix(s1, gece ? 62 : 70)};
  };
  const ogretmen = (c, m) => {
    const [bg, s1, s2, s3, ink, mut, line, ac, ac2, pt, on, acc] = c, gece = m === 'gece', act = gece ? pt : ac;
    return {'t37-bg': bg, 't37-card': s1, 't37-card2': s2, 't37-line': line, 't37-line2': mix(ink, 18, line), 't37-ink': ink, 't37-mut': mut, 't37-act': act, 't37-on': gece ? bg : '#FFFFFF',
      't37-steel': act, 't37-steel2': ac, 't37-soft': mix(ac, gece ? 16 : 10, s1), 't37-bas': mut, 't37-plan': act, 't37-ok': gece ? '#4ADE80' : '#15803D', 't37-tek': gece ? '#F6D58B' : '#92400E',
      't37-kz-bg': mix(ac, 8, s1), 't37-kz-line': ac, 't37-kz-ink': ink, 't37-kz-code': mix(ac, 20, s1),
      't38-g1': gece ? mix(ac, 80, '#000') : ac, 't38-g2': gece ? mix(ac, 60, '#000') : mix(ac, 80, '#000'), 't38-gt': '#FFFFFF', 't38-gold': ac2, 't38-ring': mix(ac, 30),
      't38-sh': gece ? '0 1px 2px rgba(0,0,0,.4),0 8px 22px rgba(0,0,0,.3)' : '0 1px 2px rgba(15,23,42,.06),0 6px 18px rgba(15,23,42,.08)'};
  };
  const kazanim = (c, m) => { const [bg, s1, s2, s3, ink, mut, line, ac, ac2, pt, on, acc] = c, gece = m === 'gece'; return {z1: gece ? mix(ac, 22, bg) : mix(ac, 22, s1), z2: gece ? mix(ac, 8, bg) : mix(ac, 10, s1), line: gece ? mix(ac, 70, '#fff') : ac, ink, mut, g1: ac2, g2: mix(ac2, 75, '#000'), gt: '#FFFFFF'}; };
  let css = '';
  const B5 = 'body[data-ogrt37][data-ogrt37][data-ogrt37][data-ogrt37][data-ogrt37]', KZ = 'body[data-ogrt37][data-ogrt37] .ogw-c.c-kaz';
  Object.entries(P.BAZ).forEach(([k, mm]) => ['gece', 'gunduz'].forEach((m) => {
    const sel = `html[data-alan49="elmas"][data-p62e="${k}"][data-p62m="${m}"]`;
    css += `${sel},${sel} body{${Object.entries(elmas(mm[m], m)).map(([a, b]) => `--${a}:${b}`).join(';')};color-scheme:${m === 'gece' ? 'dark' : 'light'}}\n`;
    css += `html[data-tema54o="${k}"][data-tema54om="${m}"] ${B5}{${Object.entries(ogretmen(mm[m], m)).map(([a, b]) => `--${a}:${b}`).join(';')}}\n`;
    const z = kazanim(mm[m], m);
    css += `html[data-tema54o="${k}"][data-tema54om="${m}"] ${KZ}{--kz59-z1:${z.z1};--kz59-z2:${z.z2};--kz59-line:${z.line};--kz59-ink:${z.ink};--kz59-mut:${z.mut};--kz59-g1:${z.g1};--kz59-g2:${z.g2};--kz59-gt:${z.gt};--t37-kz-code:${z.g2}}\n`;
  }));
  css += `html[data-tema54om="gunduz"][data-tema54o^="p61-"] body[data-ogrt37]{color-scheme:light}
html[data-alan49="elmas"][data-p62e] body{background:var(--bg)}
html[data-alan49="elmas"][data-p62e] nav.bnav button.on,html[data-alan49="elmas"][data-p62e] nav.bnav button[aria-current="page"]{color:var(--pt)!important}
`;

  /* ---------- 3. uygulama ---------- */
  const sahipPalet = (p) => !!(p && P.BAZ[p] && V62.sahip('palet', p));
  P.aktif = () => { const p = V62.secili().palet; return sahipPalet(p) ? p : ''; };
  P.aktifE = () => { const p = V62.secili().paletE; return sahipPalet(p) ? p : ''; };
  P.aktifO = () => { const p = V62.secili().paletO; return sahipPalet(p) ? p : ''; };
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : {matches: false};
  P.elmasMod = () => { const t = document.documentElement.getAttribute('data-theme'); return t === 'light' ? 'gunduz' : t === 'dark' ? 'gece' : (mq.matches ? 'gunduz' : 'gece'); };
  V62.uygula = function () {
    const d = document.documentElement;
    try { P.uygula(); } catch (x) {}                                  // Altın (V61)
    const pe = P.aktifE(), m = P.elmasMod();
    if (pe) { if (d.getAttribute('data-p62e') !== pe) d.setAttribute('data-p62e', pe); if (d.getAttribute('data-p62m') !== m) d.setAttribute('data-p62m', m); }
    else { d.removeAttribute('data-p62e'); d.removeAttribute('data-p62m'); }
    try { const TM = V54.Tema, po = P.aktifO(), ist = po || TM.oku().ogretmen || 'altin'; if (d.getAttribute('data-tema54o') !== ist) d.setAttribute('data-tema54o', ist); } catch (x) {}
    d.toggleAttribute('data-onz62', O.acik());
  };
  try {
    const TM = V54.Tema, uy0 = TM.uygula, sec0 = TM.sec, ic0 = TM.icerik;
    TM.uygula = function () { const r = uy0.apply(this, arguments); try { V62.uygula(); } catch (x) {} return r; };
    TM.sec = function (yer, k) { if (yer === 'ogretmen' && P.aktifO()) V62.sec('paletO', ''); if (yer === 'altin' && P.aktif()) V62.sec('palet', ''); return sec0.apply(this, arguments); };
    TM.icerik = function (yer) {
      let h = ic0.apply(this, arguments); if (yer !== 'ogretmen') return h;
      const pa = P.aktifO(), m = TM.oku().ogretmenMod === 'gunduz' ? 'gunduz' : 'gece';
      if (pa) h = h.replace(/(<div class="tm54" role="radiogroup" aria-label="Öğretmen temaları">)([\s\S]*?)(<\/div>\s*<h4)/, (_, a, b, c) => a + b.replace(/ on"/g, '"').replace(/aria-checked="true"/g, 'aria-checked="false"') + c);
      const blok = `<h4 class="tm57-h">Renk koleksiyonu <small class="pl61-n">Kazandığın paletler · asıl temaların aynen durur</small></h4><div class="tm54 pl61" role="radiogroup" aria-label="Renk koleksiyonu">${P.liste().map((x) => { const sh = V62.sahip('palet', x.id), on = pa === x.id; return `<button type="button" role="radio" aria-checked="${on}" class="tm54-k tm57-k pl61-k ${on ? 'on' : ''} ${sh ? '' : 'kilit'}" onclick="V62.paletSec('ogretmen','${x.id}')">${V61.Odul.paletKutu(x.id, m)}<span><b>${e(x.ad)}</b><small>${sh ? e(x.ack) : 'Kilitli · ' + (x.kosul.n || 1) + '. giriş gününde'}</small></span></button>`; }).join('')}</div>${pa ? `<button type="button" class="pl61-geri" onclick="V62.paletSec('ogretmen','')">Asıl temama dön</button>` : ''}`;
      const i = h.indexOf('<h4 class="tm57-h">Elmas temaları</h4>');
      return i > 0 ? h.slice(0, i) + blok + h.slice(i) : h + blok;
    };
  } catch (x) { console.warn('[V62] tema', x); }
  // tek giriş: mod adı → kayıt alanı
  V62.ALAN = {altin: 'palet', elmas: 'paletE', ogretmen: 'paletO'};
  V62.paletSec = function (mod, id) {
    const tur = V62.ALAN[mod]; if (!tur) return;
    if (id && !V62.sahip('palet', id)) { const x = V61.bul('palet', id); UI.toast(x ? `${x.ad} paleti ${x.kosul.n || 1}. giriş gününde açılır.` : 'Bu palet kilitli.'); return; }
    V62.sec(tur, id || '');
    UI.toast(id ? `${V61.bul('palet', id).ad} paleti ${{altin: 'Altın', elmas: 'Elmas', ogretmen: 'Öğretmen'}[mod]} modunda uygulandı.` : 'Asıl renklere dönüldü.');
    try { if (document.querySelector('.tm57-m')) V54.Tema.yenile(mod === 'ogretmen' ? 'ogretmen' : 'altin'); } catch (x) {}
    try { if (V62.Koleksiyon) V62.Koleksiyon.yenile(); } catch (x) {}
    try { V62.elmasAyar(); } catch (x) {}
  };
  P.sec = (id) => V62.paletSec('altin', id);                         // V61 çağrıları (Altın tema penceresi, eski koleksiyon)

  /* ---------- 4. Elmas ayarlar › Tema: renk koleksiyonu ---------- */
  V62.elmasAyar = function () {
    if (view !== 'ayar47') return; const b = document.getElementById('a47b'); if (!b || b.getAttribute('aria-label') !== 'Tema') return;
    let k = b.querySelector('.pl62e'); const pa = P.aktifE(), m = P.elmasMod();
    const h = `<h3 class="a47-h">Renk koleksiyonu</h3><p class="pl62e-n">Altın Yolculuk ile kazandığın paletler Elmas’ta da kullanılabilir. Gündüz/gece seçimin aynen geçerli.</p><div class="tm54 pl61">${P.liste().map((x) => { const sh = V62.sahip('palet', x.id), on = pa === x.id; return `<button type="button" aria-pressed="${on}" class="tm54-k pl61-k ${on ? 'on' : ''} ${sh ? '' : 'kilit'}" onclick="V62.paletSec('elmas','${x.id}')">${V61.Odul.paletKutu(x.id, m)}<span><b>${e(x.ad)}</b><small>${sh ? (on ? 'Kullanılıyor' : e(x.ack)) : 'Kilitli · ' + (x.kosul.n || 1) + '. giriş gününde'}</small></span></button>`; }).join('')}</div>${pa ? `<button type="button" class="pl61-geri" onclick="V62.paletSec('elmas','')">Elmas’ın asıl renklerine dön</button>` : ''}`;
    if (!k) { k = document.createElement('div'); k.className = 'pl62e'; b.appendChild(k); }
    k.innerHTML = h;
  };
  try { if (V47.Ayar && V47.Ayar.sekme) { const s0 = V47.Ayar.sekme; V47.Ayar.sekme = function () { const r = s0.apply(this, arguments); try { V62.elmasAyar(); V61.Cizgi.guncelle(); } catch (x) {} return r; }; } } catch (x) {}

  /* ---------- 5. sekme çizgisi bütün modlarda ---------- */
  try {
    const C = V61.Cizgi; C.SEC += ', nav.bnav, .a47-sek, .og-tabs';
    document.addEventListener('click', (ev) => { if (ev.target.closest && ev.target.closest('nav.bnav, .a47-sek, .og-tabs')) { setTimeout(C.guncelle, 40); setTimeout(C.guncelle, 280); } }, true);
    if (typeof OGRT !== 'undefined' && OGRT.render) { const r0 = OGRT.render; OGRT.render = function () { const r = r0.apply(this, arguments); try { C.guncelle(); } catch (x) {} return r; }; }
  } catch (x) {}
  css += `
body:not([data-prem39]):not([data-ogrt37]) .cz61{--cz61-a:color-mix(in srgb,var(--pri) 55%,#fff);--cz61-b:var(--pri);box-shadow:0 0 8px color-mix(in srgb,var(--pri) 50%,transparent)}
body[data-ogrt37] .cz61{--cz61-a:color-mix(in srgb,var(--t37-act) 60%,#fff);--cz61-b:var(--t37-act);box-shadow:0 0 8px color-mix(in srgb,var(--t37-act) 45%,transparent)}
nav.bnav .cz61{bottom:3px}.a47-sek .cz61{bottom:0}.og-tabs .cz61{bottom:0}
body:not([data-prem39]) #bn50 .cz61{display:none}
.pl62e{margin-top:16px}.pl62e-n{margin:0 0 10px;color:var(--mut);font-size:.82rem}
`;
  try { const st = document.createElement('style'); st.id = 'v620-palet-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}

  /* ---------- 6. kancalar ---------- */
  try { new MutationObserver(() => { const pe = P.aktifE(); if (pe) { const m = P.elmasMod(); if (document.documentElement.getAttribute('data-p62m') !== m) document.documentElement.setAttribute('data-p62m', m); } }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']}); } catch (x) {}
  try { mq.addEventListener('change', () => V62.uygula()); } catch (x) {}
  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { V62.uygula(); V62.elmasAyar(); } catch (x) {} return r; };
  V62.uygula();
})();
