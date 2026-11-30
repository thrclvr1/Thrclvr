/* ===================== V61.0 (2/4): Altın Yolculuk kartı, koleksiyon, ödül sandığı, renk paletleri, altın sekme çizgisi =====================
   • Ana sayfa (Elmas home, Altın koridor altı .ah55): küçük “Altın Yolculuk” kartı .ay61 (seri, toplam gün, sonraki ödül, ilerleme).
   • Profilim: başlıkta seçili avatar/çerçeve/isimlik/unvan; “Koleksiyonum” .kol61 (Rozetler, Renkler, Profil süsleri, Unvanlar,
     Sandıklar). Kilitli öğeler koşuluyla görünür; sürpriz başarılar ipucuyla.
   • Kutlama: yeni ödül kazanılınca, başka pencere açık değilken kısa bir pencere (hareket azaltma ayarına uyar).
   • Renk koleksiyonu: Altın'ın asıl temaları (Altın Mihrap, Gece Lacivert, …) AYNEN kalır; 6 palet ayrı bir seçimdir
     (dk-odul61 › secili.palet). Seçili palet html[data-tema54a="p61-…"] olarak uygulanır; asıl tema seçilince palet bırakılır.
     Palet renkleri: --p-* (aşağıda) + derlemede üretilen --c57-N tabloları (tools/v61/palet61.py; V57 yöntemi).
   • Altın sekme çizgisi .cz61: aktif sekmenin altında ince metalik çizgi; sekme değişince kayarak gider (yalnız transform).
     Altın alt menüsü #bn50, koridor menüsü .nv40, konu alt sekmeleri .tab57, konu bölümleri .seg57 (CSS), koleksiyon sekmeleri. */
(function () {
  if (!window.V61 || !V61.Yolculuk) return;
  const {e, Yolculuk: Y, Erisim: E, Kim: K, Olcum: O} = V61;
  const U = V61.Odul = {};
  const svg = (d, s, c) => `<svg ${c ? `class="${c}" ` : ''}width="${s || 24}" height="${s || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const IK = V61.IK = {
    // avatarlar
    kitap: 'M4 5.5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z M12 6v13.5',
    kalem: 'M5 19l1-4 9.5-9.5a2.1 2.1 0 0 1 3 3L9 18z M14 7l3 3',
    yaprak: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14z M5 19l8-8',
    dag: 'M3 19l6-9 4 5 2.5-3L21 19z',
    dalga: 'M3 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0 M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
    agac: 'M12 21v-6 M12 15c-4 0-7-2.5-7-6.5a7 7 0 0 1 14 0c0 4-3 6.5-7 6.5z',
    kus: 'M3 13.5c3 1 6 .5 8-2 1.5-2 3.5-3 6-2.5l3-.5-2 2.2c0 4.3-3.7 7.3-8.5 7.3C6.3 18 4 16.2 3 13.5z M17 9.5h.01 M9 12.5c1 2 3 3 5 2.6',
    fener: 'M9.5 4h5 M12 4v2.5 M8 9c1-2 7-2 8 0v8.5H8z M8 9h8 M10.5 17.5V20h3v-2.5 M12 12v2.5',
    // rozetler
    'ilk-adim': 'M8 3.5c1.6 0 2.6 2 2.6 4.6S9.6 12.5 8 12.5 5.4 10.7 5.4 8.1 6.4 3.5 8 3.5z M6.6 14.5h2.8V17a1.4 1.4 0 0 1-2.8 0z M16 7.5c1.6 0 2.6 2 2.6 4.6s-1 4.4-2.6 4.4-2.6-1.8-2.6-4.4 1-4.6 2.6-4.6z',
    istikrar: 'M5 6h14v13H5z M5 10h14 M9 4v4 M15 4v4 M9 14.5l2 2 4-4',
    'altin-yolcu': 'M5 9a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M12 12l8 8 M17 17l2-2 M14.6 14.6l1.6-1.6',
    kasif: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M15.5 8.5l-2 5-5 2 2-5z',
    sadik: 'M7 21c2-6 0-10 3-15 M17 21c-2-6 0-10-3-15 M12 18.5v1 M12 13.5v1.5 M12 8.5v1.5',
    uzun: 'M3 20l7-11 4 6 2-3 5 8z M10 9V4l4 1.5L10 7',
    sandikci: 'M4 11h16v8H4z M5 11l1.5-5h11l1.5 5 M10 14h4',
    koleksiyoncu: 'M4 9h16v10H4z M4 9l2-4h12l2 4 M10 13h4 M8 9v10 M16 9v10',
    haftasonu: 'M5 6h14v13H5z M5 10h14 M9 4v4 M15 4v4 M9 15h.01 M15 15h.01',
    donus: 'M20 12a8 8 0 1 1-2.3-5.7 M20 4v5h-5',
    // arayüz
    kilit: 'M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v9H5z',
    sandik: 'M4 11h16v8H4z M4 11l1.5-5h13L20 11 M10 14h4',
    yol: 'M12 3l2.4 5.2 5.6.7-4.1 3.8 1.1 5.6L12 15.6 7 18.3l1.1-5.6L4 8.9l5.6-.7z',
    ok: 'M9 6l6 6-6 6', yildiz5: 'M12 4l2.2 4.6 5 .7-3.6 3.5.9 5L12 15.5 7.5 17.8l.9-5L4.8 9.3l5-.7z'
  };
  U.ik = (k, s, c) => svg(IK[k] || IK.yildiz5, s, c);
  const tarihTr = (g) => (g ? g.slice(8, 10) + '.' + g.slice(5, 7) + '.' + g.slice(0, 4) : '');
  const altin = () => { try { return !!V39.on; } catch (x) { return false; } };
  const rozet = (x, r, buyuk) => {
    const on = Y.sahipMi('rozet', x.id, r), gz = x.gizli && !on;
    return `<span class="rz61 ${on ? 'on' : 'kilit'}${buyuk ? ' b' : ''}" aria-hidden="true"><svg viewBox="0 0 48 48" width="${buyuk ? 64 : 52}" height="${buyuk ? 64 : 52}"><circle cx="24" cy="24" r="21.5" class="rz61-d"/><circle cx="24" cy="24" r="17" class="rz61-i"/><g transform="translate(12 12)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${gz ? 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7v.5 M12 16.5h.01' : (IK[x.id] || IK.yildiz5)}"/></g></svg></span>`;
  };
  const avatar = (a, c, s) => `<span class="av61 cv61-${e(c || 'yalin')}" aria-hidden="true">${U.ik(a || 'kitap', s || 26)}</span>`;

  /* ---------- 1. Altın Yolculuk kartı ---------- */
  U.kartHTML = function () {
    const r = Y.rec(), o = Y.ozet(r), p = E.pol(), d = E.durum(), sn = Y.sonraki(r), hz = Y.hazirSandik(r);
    let durum, bar = '', not = '';
    const seg = (n, dolu) => `<span class="ay61-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Math.min(n, dolu)}" aria-label="İlerleme ${Math.min(n, dolu)} / ${n}">${Array.from({length: n}, (_, i) => `<i class="${i < dolu ? 'on' : ''}${i === n - 1 ? ' son' : ''}"></i>`).join('')}</span>`;
    if (!p.odulSistemi) { durum = 'Ödül sistemi şu an durduruldu. Kazandığın ödüller saklı.'; }
    else if (r.altin.kazan) {
      durum = d.izin ? 'Altın Mod senin · yolculuk sürüyor' : (d.neden === 'kilit' ? 'Altın Mod hakkın saklı · editör geçici olarak kapattı' : 'Altın Mod hakkın saklı');
      if (sn) { const top = sn.kalan + o.toplam; bar = `<span class="ay61-ilr"><i style="width:${Math.round(100 * o.toplam / Math.max(1, top))}%"></i></span>`; }
    } else if (d.neden === 'genel') { durum = 'Altın Mod şu an herkese açık · ödüller yolculukla gelir'; }
    else if (!p.odulAltin) { durum = 'Altın Mod ödülü şu an verilmiyor · diğer ödüller sürüyor'; }
    else if (o.hak) { durum = o.bugun === o.hak ? '15 gün tamam! Yarın gir, Altın Mod açılsın.' : 'Hakkın hazır: bir sonraki girişinde Altın Mod açılır.'; bar = seg(Y.ESIK, Y.ESIK); }
    else { durum = `15 gün art arda gir; 16. gün Altın Mod açılır. Altın Mod’a ${Y.ESIK - o.seri + 1} gün.`; bar = seg(Y.ESIK, o.seri); }
    if (Y.durumSaat) not = '<small class="ay61-uy">Cihaz saati geri alınmış görünüyor; bugünkü giriş saat düzelince sayılır.</small>';
    const sonraki = sn ? `<small>Sonraki ödül: <b>${e(sn.ad)}</b> · ${sn.kalan} gün</small>` : '<small>Bütün giriş ödülleri alındı</small>';
    return `<section class="ay61${r.altin.kazan ? ' kaz' : ''}" aria-label="Altın Yolculuk">
<div class="ay61-u"><span class="ay61-m" aria-hidden="true">${U.ik('yol', 22)}</span><span class="ay61-t"><b>Altın Yolculuk</b><small>${e(durum)}</small></span><span class="ay61-s" aria-label="Seri ${o.seri} gün"><b>${o.seri}</b><small>gün seri</small></span></div>
${bar}${not}
<div class="ay61-a"><small>Toplam <b>${o.toplam}</b> gün</small>${sonraki}</div>
<div class="ay61-d">${hz.length ? `<button type="button" class="ay61-sd" onclick="V61.Odul.sandik(${hz[0]})">${U.ik('sandik', 18)}Sandığın hazır</button>` : ''}<button type="button" class="ay61-k" onclick="V61.Odul.koleksiyon()">Ödüllerim · ${Y.sayi(r)}</button></div>
</section>`;
  };
  U.kart = function () {
    const app = document.getElementById('app'); if (!app) return;
    const var0 = app.querySelector(':scope .ay61');
    let yer = null, once = false;
    if (view === 'home' && !altin()) { yer = app.querySelector('.dv54'); if (!yer) { yer = app.querySelector('.h46-k, section'); once = true; } }
    else if (view === 'pdunya' && altin()) { yer = app.querySelector('.ah55'); once = true; }
    if (!yer) { if (var0) var0.remove(); return; }
    const t = document.createElement('div'); t.innerHTML = U.kartHTML(); const k = t.firstElementChild;
    if (var0) var0.replaceWith(k); else if (once && yer.classList.contains('ah55')) yer.prepend(k); else if (once) yer.before(k); else yer.after(k);
  };

  /* ---------- 2. kutlama ---------- */
  const ENGEL = ['#uye39', '#sn53', '#gir523', '#rh517-m', '#yk518', '.v-ov', '#gg54', '#boot36', '#sc57-ov'];
  const SESSIZ = ['ogretmen', 'editor', 'admin', 'bildirim48', 'game', 'poyna', 'aoyun53', 'ogara', 'exam', 'test'];
  U.kutla = function () {
    if (SESSIZ.includes(view) || ENGEL.some((s) => document.querySelector(s))) return;
    const r = Y.rec(); if (!r.yeni.length) return;
    const L = r.yeni.slice(); r.yeni = []; Y.yaz(r);
    const alt = L.find((x) => x[0] === 'altin'), sd = L.filter((x) => x[0] === 'sandik'), ogeler = L.filter((x) => V61.bul(x[0], x[1]));
    const kalem = ogeler.map(([t, id]) => { const x = V61.bul(t, id); return `<li class="od61-o">${t === 'rozet' ? rozet(x, Y.rec()) : t === 'avatar' ? avatar(id, 'altin', 24) : t === 'cerceve' ? avatar('kitap', id, 22) : t === 'palet' ? U.paletKutu(id) : `<span class="od61-i">${U.ik(t === 'unvan' ? 'yildiz5' : t === 'cerceve' ? 'kasif' : 'yol', 22)}</span>`}<span><b>${e(x.ad)}</b><small>${V61.TURAD[t]}</small></span></li>`; }).join('');
    const govde = `<div class="od61${alt ? ' alt' : ''}">${alt ? `<div class="od61-m" aria-hidden="true">${U.madalyon()}</div><h3>Altın Mod açıldı!</h3><p>15 gün art arda geldin. Altın Mod artık senin; bu hak kalıcı olarak kaydedildi.</p>` : '<h3>Yeni ödül</h3>'}
${kalem ? `<ul class="od61-l">${kalem}</ul>` : ''}${sd.length ? `<p class="od61-s">${U.ik('sandik', 20)} ${sd.length > 1 ? sd.length + ' ödül sandığı' : 'Bir ödül sandığı'} kazandın.</p>` : ''}
<p class="od61-n">Giriş ödülleri yalnız koleksiyonun içindir; ders başarına ve puanına etki etmez.</p></div>`;
    const ayak = () => `${alt && E.izin() ? '<button class="p" onclick="UI.close();setTimeout(()=>V50.Mod.gec(\'altin\'),60)">Altın Mod’a geç</button>' : ''}${sd.length ? `<button onclick="UI.close();setTimeout(()=>V61.Odul.sandik(${sd[0][1]}),80)">Sandığı aç</button>` : ''}<button onclick="UI.close()">${alt ? 'Sonra' : 'Tamam'}</button>`;
    UI.sheet({title: alt ? 'Altın Yolculuk tamamlandı' : 'Tebrikler', body: () => govde, footer: ayak});
  };
  U.madalyon = () => `<svg viewBox="0 0 120 120" width="112" height="112"><defs><linearGradient id="od61g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DDA6"/><stop offset=".5" stop-color="#C9A05A"/><stop offset="1" stop-color="#8E6A2E"/></linearGradient></defs><circle cx="60" cy="60" r="52" fill="none" stroke="url(#od61g)" stroke-width="4"/><circle cx="60" cy="60" r="42" fill="color-mix(in srgb,#C9A05A 14%,transparent)" stroke="url(#od61g)" stroke-width="1.5"/><path d="M44 84V60a16 16 0 0 1 32 0v24" fill="color-mix(in srgb,#1a1208 70%,transparent)" stroke="url(#od61g)" stroke-width="3" stroke-linejoin="round"/><path d="M60 46v38" stroke="url(#od61g)" stroke-width="1.5" opacity=".7"/><rect x="57.5" y="66" width="5" height="12" rx="2.5" fill="#F3DDA6"/><path d="M38 86h44" stroke="url(#od61g)" stroke-width="3" stroke-linecap="round"/></svg>`;

  /* ---------- 3. ödül sandığı ---------- */
  U.sandik = function (n) {
    const r = Y.rec(), s = r.sandik[n]; if (!s) return;
    const govde = () => `<div class="sd61${s.acildi ? ' acik' : ''}" data-n="${n}"><div class="sd61-k" aria-hidden="true"><svg viewBox="0 0 120 100" width="150" height="125"><rect x="18" y="46" width="84" height="44" rx="6" class="sd61-g"/><path class="sd61-c" d="M14 46q46-30 92 0z"/><rect x="54" y="52" width="12" height="16" rx="3" class="sd61-kl"/><path d="M18 62h84" class="sd61-s"/></svg><span class="sd61-isik"></span></div>
<div class="sd61-o" aria-live="polite">${s.acildi ? U.sandikSonuc(s) : `<p>Toplam ${n}. giriş gününün ödül sandığı. İçinden koleksiyonuna yeni bir öğe çıkar.</p>`}</div></div>`;
    UI.sheet({title: 'Ödül sandığı', body: govde, footer: () => s.acildi ? '<button onclick="UI.close()">Kapat</button>' : `<button class="p" onclick="V61.Odul.sandikAc(${n},this)">Sandığı aç</button><button onclick="UI.close()">Sonra</button>`});
  };
  U.sandikSonuc = (s) => { if (!s.odul) return '<p><b>Koleksiyonun tamam!</b> Bu sandıktan yeni bir öğe çıkmadı; bütün sandık ödüllerine zaten sahipsin.</p>'; const x = V61.bul(s.odul[0], s.odul[1]); return `<p class="sd61-y">${s.odul[0] === 'palet' ? U.paletKutu(x.id) : s.odul[0] === 'rozet' ? rozet(x, Y.rec(), true) : s.odul[0] === 'avatar' ? avatar(x.id, 'altin', 30) : ''}<span><small>${V61.TURAD[s.odul[0]]}</small><b>${e(x.ad)}</b></span></p><p class="sd61-n">Koleksiyonuna eklendi (Profilim › Koleksiyonum).</p>`; };
  U.sandikAc = function (n, b) {
    const s = Y.sandikAc(n); const k = document.querySelector('.sd61[data-n="' + n + '"]'); if (!k) return;
    if (!s) { UI.toast('Ödül sistemi şu an durduruldu.'); return; }
    if (b) b.disabled = true;
    k.classList.add('aciliyor');
    setTimeout(() => { k.classList.add('acik'); k.querySelector('.sd61-o').innerHTML = U.sandikSonuc(s); if (b) { b.textContent = 'Tamam'; b.disabled = false; b.onclick = () => UI.close(); } }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650);
    try { U.yenile(); } catch (x) {}
  };

  /* ---------- 4. renk paletleri ---------- */
  const P = V61.Palet = {};
  // --p-* [bg, card, card2, sheet, line, gold, gold2, gold-t, ink, ink2, mut, on-gold]
  P.PA = {
    'p61-obsidyen': {gece: ['#141312', '#1C1B19', '#242220', '#181715', 'rgba(201,170,110,.2)', '#C9A96A', '#9C7E45', '#DCC28E', '#EEE9E1', '#D9D2C6', '#A8A096', '#17130C'], gunduz: ['#EFEDEA', '#FFFFFF', '#E6E3DE', '#F7F6F3', 'rgba(60,50,40,.16)', '#7A5E28', '#9C7E45', '#6A5022', '#1E1C1A', '#2E2B28', '#5B5650', '#FFFFFF']},
    'p61-inci': {gece: ['#24211C', '#2E2A24', '#38332B', '#29261F', 'rgba(230,214,180,.18)', '#E0C890', '#B89E66', '#EBDDB4', '#F4EFE6', '#E3DCCF', '#BDB4A4', '#221C12'], gunduz: ['#F6F1E6', '#FFFDF8', '#EFE7D7', '#FBF8F1', 'rgba(150,120,70,.2)', '#8A6A2E', '#B08D4F', '#7A5C24', '#2B241A', '#3A3225', '#6B604F', '#FFFFFF']},
    'p61-zumrut': {gece: ['#0A1C15', '#10261D', '#163126', '#0D2119', 'rgba(201,169,98,.22)', '#CFAE66', '#A3843F', '#E2C88C', '#ECF4EF', '#D3E3DA', '#9EBBAD', '#0D1A12'], gunduz: ['#EAF2EC', '#FFFFFF', '#DDEAE1', '#F4F8F5', 'rgba(20,80,55,.18)', '#6E5418', '#A3843F', '#5E470F', '#10241B', '#1C3328', '#45604F', '#FFFFFF']},
    'p61-gece': {gece: ['#0B1224', '#121B33', '#18233F', '#0F172C', 'rgba(198,170,110,.22)', '#D2B472', '#A08648', '#E3CD98', '#EEF1F8', '#D6DCEA', '#A3ADC6', '#0E1220'], gunduz: ['#ECEFF6', '#FFFFFF', '#E0E5F0', '#F5F7FB', 'rgba(30,45,90,.16)', '#745A22', '#A08648', '#644C18', '#121A33', '#1E2844', '#4B5572', '#FFFFFF']},
    'p61-bordo': {gece: ['#1E0E12', '#2A141A', '#351A21', '#241117', 'rgba(206,160,100,.22)', '#CFA568', '#A07A44', '#E2C08E', '#F6ECEC', '#E6D6D7', '#C2A7AA', '#1E0E0E'], gunduz: ['#F5ECEC', '#FFFDFC', '#ECDDDD', '#FAF5F4', 'rgba(110,30,40,.16)', '#7E4F22', '#A07A44', '#6E431B', '#2A1216', '#3A1D22', '#6A4C50', '#FFFFFF']},
    'p61-bronz': {gece: ['#1C140E', '#261B13', '#31231A', '#211811', 'rgba(205,150,95,.22)', '#CD9A62', '#A0703F', '#E2B68A', '#F5EDE5', '#E5D7CA', '#C0AC98', '#1C120A'], gunduz: ['#F4ECE3', '#FFFCF8', '#EADCCD', '#FAF5EF', 'rgba(110,70,35,.18)', '#84501F', '#A0703F', '#74461A', '#2A1D12', '#3A2A1C', '#62503E', '#FFFFFF']}
  };
  const PK = ['bg', 'card', 'card2', 'sheet', 'line', 'gold', 'gold2', 'gold-t', 'ink', 'ink2', 'mut', 'on-gold'];
  P.liste = () => V61.KATALOG.filter((x) => x.tur === 'palet');
  P.aktif = () => { const r = Y.rec(), p = r.secili.palet; return p && P.PA[p] && Y.sahipMi('palet', p, r) ? p : ''; };
  P.uygula = function () {
    const d = document.documentElement, p = P.aktif(), ist = p || (() => { try { return V54.Tema.oku().altin || 'altin'; } catch (x) { return 'altin'; } })();
    if (d.getAttribute('data-tema54a') !== ist) d.setAttribute('data-tema54a', ist);
  };
  U.paletKutu = (id, m) => { const c = (P.PA[id] || P.PA['p61-obsidyen'])[m || (document.documentElement.getAttribute('data-pt43') === 'gunduz' ? 'gunduz' : 'gece')]; return `<span class="pl61-o" aria-hidden="true" style="background:${c[0]}"><i style="background:${c[1]};border-color:${c[5]}"></i><b style="background:linear-gradient(135deg,${c[7]},${c[5]} 55%,${c[6]})"></b></span>`; };
  P.sec = function (id) {
    if (id && !Y.sahipMi('palet', id)) { const x = V61.bul('palet', id); UI.toast(x ? `${x.ad} paleti ${x.kosul.n || 1}. giriş gününde açılır.` : 'Bu palet kilitli.'); return; }
    Y.sec('palet', id || ''); P.uygula();
    UI.toast(id ? V61.bul('palet', id).ad + ' paleti uygulandı.' : 'Asıl temana dönüldü.');
    try { if (document.querySelector('.tm57-m')) V54.Tema.yenile('altin'); } catch (x) {}
    U.yenile();
  };
  try {
    const TM = V54.Tema, uy0 = TM.uygula, sec0 = TM.sec, ic0 = TM.icerik;
    TM.uygula = function () { const r = uy0.apply(this, arguments); try { P.uygula(); } catch (x) {} return r; };
    TM.sec = function (yer, k) { if (yer === 'altin' && P.aktif()) Y.sec('palet', ''); return sec0.apply(this, arguments); };
    TM.icerik = function (yer) {
      let h = ic0.apply(this, arguments); if (yer !== 'altin') return h;
      const pa = P.aktif(), r = Y.rec(), m = document.documentElement.getAttribute('data-pt43') === 'gunduz' ? 'gunduz' : 'gece';
      if (pa) h = h.replace(/(<div class="tm54" role="radiogroup" aria-label="Altın temaları">)([\s\S]*?)(<\/div>\s*<h4)/, (_, a, b, c) => a + b.replace(/ on"/g, '"').replace(/aria-checked="true"/g, 'aria-checked="false"') + c);
      const kart = P.liste().map((x) => { const sh = Y.sahipMi('palet', x.id, r), on = pa === x.id; return `<button type="button" role="radio" aria-checked="${on}" class="tm54-k tm57-k pl61-k ${on ? 'on' : ''} ${sh ? '' : 'kilit'}" onclick="V61.Palet.sec('${x.id}')">${U.paletKutu(x.id, m)}<span><b>${e(x.ad)}</b><small>${sh ? e(x.ack) : `${U.ik('kilit', 13)} ${x.kosul.tur === 'baslangic' ? 'İlk girişte' : x.kosul.n + '. giriş gününde'} açılır`}</small></span></button>`; }).join('');
      const blok = `<h4 class="tm57-h">Renk koleksiyonu <small class="pl61-n">Altın Yolculuk ile açılır · asıl temaların aynen durur</small></h4><div class="tm54 pl61" role="radiogroup" aria-label="Renk koleksiyonu">${kart}</div>${pa ? '<button type="button" class="pl61-geri" onclick="V61.Palet.sec(\'\')">Asıl temama dön</button>' : ''}`;
      const i = h.indexOf('<h4 class="tm57-h">Elmas temaları</h4>');
      return i > 0 ? h.slice(0, i) + blok + h.slice(i) : h + blok;
    };
  } catch (x) { console.warn('[V61] palet', x); }
  let css = '';
  Object.entries(P.PA).forEach(([k, m]) => {
    css += `html:not([data-pt43="gunduz"])[data-tema54a="${k}"] body[data-prem39][data-prem39]{${m.gece.map((v, i) => `--p-${PK[i]}:${v}`).join(';')}}\n`;
    css += `html[data-pt43="gunduz"][data-tema54a="${k}"] body[data-prem39][data-prem39]{${m.gunduz.map((v, i) => `--p-${PK[i]}:${v}`).join(';')}}\n`;
  });

  /* ---------- 5. koleksiyon (Profilim) ---------- */
  U.SEKME = [['rozet', 'Rozetler'], ['palet', 'Renkler'], ['sus', 'Profil süsleri'], ['unvan', 'Unvanlar'], ['sandik', 'Sandıklar']];
  U.sk = 'rozet';
  const kosulMetni = (x) => { const k = x.kosul; if (x.sandik) return 'Ödül sandığından çıkar'; if (!k) return ''; return {baslangic: 'İlk girişte', toplam: `Toplam ${k.n} giriş günü`, seri: `${k.n} gün art arda giriş`, altin: 'Altın Yolculuk’u tamamla', kesif: `${k.n} farklı bölümü ziyaret et`, koleksiyon: `Koleksiyonda ${k.n} ödül`, sandik: 'İlk sandığını aç'}[k.tur] || x.ack || ''; };
  U.icerik = function (r) {
    const sk = U.sk;
    if (sk === 'rozet') return `<p class="kol61-n">Rozetler giriş devamlılığı ve keşifle kazanılır; ders başarısına bağlı değildir. Kazanılmış bir rozete dokun: profilinde sergilensin (en çok 3).</p><div class="kol61-rz">${V61.KATALOG.filter((x) => x.tur === 'rozet').map((x) => { const on = Y.sahipMi('rozet', x.id, r), gz = x.gizli && !on, vt = r.secili.vitrin.includes(x.id); return `<button type="button" class="kol61-r ${on ? 'on' : 'kilit'}${vt ? ' vt' : ''}" ${on ? `onclick="V61.Odul.sec('vitrin','${x.id}')" aria-pressed="${vt}"` : 'aria-disabled="true"'}>${rozet(x, r)}<b>${gz ? 'Sürpriz başarı' : e(x.ad)}</b><small>${gz ? e(x.ipucu) : e(on ? 'Kazanıldı · ' + tarihTr(r.sahip.rozet[x.id]) : (x.ack || kosulMetni(x)))}</small>${vt ? '<em>Sergileniyor</em>' : ''}</button>`; }).join('')}</div>`;
    if (sk === 'palet') { const pa = P.aktif(); return `<p class="kol61-n">Renk paletleri Altın Mod’da görünür; Altın’ın asıl temaları ayrıca durur.${altin() ? '' : ' Şu an Elmas Mod’dasın.'}</p><div class="kol61-pl">${P.liste().map((x) => { const sh = Y.sahipMi('palet', x.id, r); return `<button type="button" class="kol61-p ${sh ? '' : 'kilit'} ${pa === x.id ? 'on' : ''}" onclick="V61.Palet.sec('${x.id}')" aria-pressed="${pa === x.id}"><span class="kol61-pk">${U.paletKutu(x.id, 'gece')}${U.paletKutu(x.id, 'gunduz')}</span><b>${e(x.ad)}</b><small>${sh ? (pa === x.id ? 'Kullanılıyor' : e(x.ack)) : U.ik('kilit', 12) + ' ' + e(kosulMetni(x))}</small></button>`; }).join('')}</div>${pa ? '<button type="button" class="pl61-geri" onclick="V61.Palet.sec(\'\')">Asıl temama dön</button>' : ''}`; }
    if (sk === 'sus') {
      const grup = (tur, ad, ciz) => `<h4 class="kol61-h">${ad}</h4><div class="kol61-sg">${V61.KATALOG.filter((x) => x.tur === tur).map((x) => { const sh = Y.sahipMi(tur, x.id, r), on = r.secili[tur] === x.id; return `<button type="button" class="kol61-s ${sh ? '' : 'kilit'} ${on ? 'on' : ''}" ${sh ? `onclick="V61.Odul.sec('${tur}','${x.id}')"` : 'aria-disabled="true"'} aria-pressed="${on}">${ciz(x)}<b>${e(x.ad)}</b><small>${sh ? (on ? 'Seçili' : 'Seç') : e(kosulMetni(x))}</small></button>`; }).join('')}</div>`;
      return grup('avatar', 'Avatarlar', (x) => avatar(x.id, r.secili.cerceve, 24)) + grup('cerceve', 'Profil çerçeveleri', (x) => avatar(r.secili.avatar, x.id, 24)) + grup('isimlik', 'İsimlikler', (x) => `<span class="is61 is61-${x.id} kol61-is">${e(V53.Hesap.gorunenAd ? V53.Hesap.gorunenAd() : 'Adın')}</span>`);
    }
    if (sk === 'unvan') return `<div class="kol61-un">${V61.KATALOG.filter((x) => x.tur === 'unvan').map((x) => { const sh = Y.sahipMi('unvan', x.id, r), on = r.secili.unvan === x.id; return `<button type="button" class="kol61-u ${sh ? '' : 'kilit'} ${on ? 'on' : ''}" ${sh ? `onclick="V61.Odul.sec('unvan','${x.id}')"` : 'aria-disabled="true"'} aria-pressed="${on}"><span class="un61">${e(x.ad)}</span><small>${sh ? (on ? 'Profilinde görünüyor' : 'Seç') : e(kosulMetni(x))}</small></button>`; }).join('')}</div>`;
    const o = Y.ozet(r);
    return `<p class="kol61-n">Sandıklar yalnız giriş hedeflerinde gelir; satın alma yoktur. Aynı ödül iki kez çıkmaz.</p><div class="kol61-sd">${V61.SANDIK.map((n) => { const s = r.sandik[n]; const x = s && s.odul ? V61.bul(s.odul[0], s.odul[1]) : null; return `<div class="kol61-c ${s ? (s.acildi ? 'acik' : 'hazir') : 'kilit'}">${U.ik('sandik', 22)}<span><b>${n}. gün sandığı</b><small>${s ? (s.acildi ? (x ? 'Çıkan: ' + e(x.ad) + ' (' + V61.TURAD[s.odul[0]] + ')' : 'Koleksiyon tamamdı') : 'Hazır') : (n - o.toplam) + ' gün kaldı'}</small></span>${s && !s.acildi ? `<button type="button" class="p" onclick="V61.Odul.sandik(${n})">Aç</button>` : ''}</div>`; }).join('')}</div>`;
  };
  U.kolHTML = function () {
    const r = Y.rec(), o = Y.ozet(r), un = V61.bul('unvan', r.secili.unvan), vit = r.secili.vitrin.map((id) => V61.bul('rozet', id)).filter(Boolean);
    let ad = 'Öğrenci'; try { ad = V53.Hesap.gorunenAd(); } catch (x) {}
    return `<section class="kol61" aria-label="Koleksiyonum" id="kol61">
<div class="kol61-v">${avatar(r.secili.avatar, r.secili.cerceve, 30)}<span class="kol61-vt"><small>Koleksiyonum</small><b class="is61 is61-${e(r.secili.isimlik || 'sade')}">${e(ad)}</b>${un ? `<span class="un61">${e(un.ad)}</span>` : ''}</span><span class="kol61-vr">${vit.map((x) => rozet(x, r)).join('')}</span></div>
<div class="kol61-oz"><span><b>${o.toplam}</b><small>giriş günü</small></span><span><b>${o.seri}</b><small>gün seri</small></span><span><b>${o.enUzun}</b><small>en uzun seri</small></span><span><b>${Y.sayi(r)}</b><small>ödül</small></span></div>
<div class="kol61-t cz61-k" role="tablist" aria-label="Koleksiyon bölümleri">${U.SEKME.map(([k, t]) => `<button type="button" role="tab" aria-selected="${U.sk === k}" class="${U.sk === k ? 'on' : ''}" onclick="V61.Odul.sekme('${k}')">${t}</button>`).join('')}</div>
<div class="kol61-g" role="tabpanel">${U.icerik(r)}</div>
<p class="kol61-kod">Kullanıcı kodun: <b>${K.kodGoster()}</b> <small>(Altın erişimiyle ilgili bir sorunda editöre bu kodu verebilirsin; kişisel bilgi içermez.)</small></p>
</section>`;
  };
  U.sekme = (k) => { U.sk = k; U.yenile(); };
  U.sec = (tur, id) => { if (Y.sec(tur, id)) { U.yenile(); if (view === 'profil46') { try { draw(); } catch (x) {} } } };
  U.yenile = function () { const k = document.getElementById('kol61'); if (k) { const t = document.createElement('div'); t.innerHTML = U.kolHTML(); k.replaceWith(t.firstElementChild); C.guncelle(); } const a = document.querySelector('#app .ay61'); if (a) U.kart(); };
  U.koleksiyon = function () { if (view !== 'profil46') go('profil46'); setTimeout(() => { const k = document.getElementById('kol61'); if (k) k.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }, 120); };
  U.profil = function () {
    if (view !== 'profil46') return; const app = document.getElementById('app'); if (!app || app.querySelector('#kol61')) return;
    const ust = app.querySelector('.pr49-ust'); const t = document.createElement('div'); t.innerHTML = U.kolHTML();
    if (ust) ust.after(t.firstElementChild); else app.prepend(t.firstElementChild);
  };
  try {   // profil başlığı: avatar, çerçeve, isimlik, unvan
    const u0 = V49.Profil.ust;
    V49.Profil.ust = function () {
      let h = u0.apply(this, arguments); try {
        const r = Y.rec(), un = V61.bul('unvan', r.secili.unvan);
        h = h.replace(/<span class="pr49-av" aria-hidden="true">[\s\S]*?<\/svg><\/span>/, `<span class="pr49-av av61 cv61-${e(r.secili.cerceve || 'yalin')}" aria-hidden="true">${U.ik(r.secili.avatar || 'kitap', 30)}</span>`);
        h = h.replace(/(<span class="pr49-ad"><small>Profilim<\/small>)<b>([\s\S]*?)<\/b>/, `$1<b class="is61 is61-${e(r.secili.isimlik || 'sade')}">$2</b>${un ? `<em class="un61">${e(un.ad)}</em>` : ''}`);
      } catch (x) {} return h;
    };
  } catch (x) {}

  /* ---------- 6. “Çok yakında” ekranı: nedenine göre metin ---------- */
  U.yakinda = function (o) {
    try {
      const d = E.durum(), p = d.p, r = Y.rec(), z = Y.ozet(r), h = o.querySelector('.yk518-h'), m = o.querySelector('.yk518-m'), b = o.querySelector('.yk518-e');
      if (d.neden === 'kilit' || d.neden === 'engel') { b.textContent = 'ALTIN MOD'; h.textContent = 'ŞU AN KAPALI'; m.textContent = r.altin.kazan ? 'Altın Mod editör tarafından geçici olarak kapatıldı. Kazandığın hak saklı; açıldığında kaldığın yerden devam edersin.' : 'Altın Mod editör tarafından geçici olarak kapatıldı. Altın Yolculuk ilerlemen saklı.'; return; }
      if (!p.odulAltin || !p.odulSistemi) return;
      b.textContent = 'ALTIN YOLCULUK'; h.textContent = z.hak ? 'YARIN SENİN!' : `ALTIN MOD’A ${Y.ESIK - z.seri + 1} GÜN`;
      m.textContent = z.hak ? '15 gün tamam. Bir sonraki girişinde Altın Mod açılır.' : `15 gün art arda uygulamaya gir; 16. gün Altın Mod senin olsun. Şu anki serin: ${z.seri} gün.`;
      if (!o.querySelector('.ay61-bar')) m.insertAdjacentHTML('afterend', `<span class="ay61-bar yk61" aria-hidden="true">${Array.from({length: Y.ESIK}, (_, i) => `<i class="${i < (z.hak ? Y.ESIK : z.seri) ? 'on' : ''}"></i>`).join('')}</span>`);
    } catch (x) {}
  };
  try { new MutationObserver((ms) => ms.forEach((mm) => mm.addedNodes.forEach((n) => { if (n.id === 'yk518') U.yakinda(n); }))).observe(document.body, {childList: true}); } catch (x) {}

  /* ---------- 7. altın sekme çizgisi ---------- */
  const C = V61.Cizgi = {SEC: '#bn50, .nv40, .tab57, .kol61-t'};
  C.aktif = (k) => k.querySelector(':scope > .on, :scope > [aria-current="page"], :scope > [aria-selected="true"]');
  C.guncelle = function () {
    if (C._r) return; C._r = requestAnimationFrame(() => {
      C._r = 0;
      const L = [...document.querySelectorAll(C.SEC)].filter((k) => k.offsetParent !== null || k.id === 'bn50');
      const olc = L.map((k) => { const a = C.aktif(k); return {k, a, x: a ? a.offsetLeft : 0, w: a ? a.offsetWidth : 0, alt: k.id === 'bn50', sabit: k.classList.contains('cz61-k') || getComputedStyle(k).position === 'static'}; });   // önce okunur (konumu sabit/mutlak olan menüye dokunulmaz)
      olc.forEach(({k, a, x, w, alt, sabit}) => {                                                                                                  // sonra yazılır
        if (sabit) k.classList.add('cz61-k');
        let b = k.querySelector(':scope > i.cz61'); const yeni = !b;
        if (!b) { b = document.createElement('i'); b.className = 'cz61'; b.setAttribute('aria-hidden', 'true'); k.appendChild(b); }
        if (!a || !w) { b.style.opacity = '0'; return; }
        const bx = alt ? x + w * 0.28 : x + 10, bw = alt ? w * 0.44 : Math.max(12, w - 20), tr = `translateX(${bx.toFixed(1)}px) scaleX(${(bw / 100).toFixed(3)})`;
        if (yeni && k.dataset.cz61) { b.classList.add('ilk'); b.style.transform = k.dataset.cz61; b.offsetWidth; b.classList.remove('ilk'); }        // yeniden çizilen menüde eski yerinden kayar
        else if (yeni) { b.classList.add('ilk'); requestAnimationFrame(() => b.classList.remove('ilk')); }
        b.style.opacity = '1'; b.style.transform = tr; k.dataset.cz61 = tr;
      });
    });
  };
  document.addEventListener('click', (ev) => { if (ev.target.closest && ev.target.closest('#bn50, .nv40, .tab57, .kol61-t, .seg57')) { setTimeout(C.guncelle, 30); setTimeout(C.guncelle, 260); } }, true);
  addEventListener('resize', () => C.guncelle());

  /* ---------- 8. çizim kancası ---------- */
  const d0 = draw;
  window.draw = draw = function () {
    const r = d0.apply(this, arguments);
    try { Y.kesif(view); O.bolum(view); } catch (x) {}
    try { P.uygula(); } catch (x) {}
    try { U.kart(); U.profil(); } catch (x) { console.warn('[V61] kart', x); }
    try { C.guncelle(); } catch (x) {}
    clearTimeout(U._kt); U._kt = setTimeout(() => { try { U.kutla(); } catch (x) {} }, 700);
    return r;
  };
  if (typeof tabTo === 'function') { const t0 = tabTo; tabTo = function () { const r = t0.apply(this, arguments); C.guncelle(); return r; }; }
  if (V39.tab) { const t1 = V39.tab; V39.tab = function () { const r = t1.apply(this, arguments); C.guncelle(); return r; }; }

  css += `
/* Altın Yolculuk kartı */
.ay61{--a61-g:var(--p-gold,#B8893A);--a61-gt:var(--p-gold-t,#9A6F2A);--a61-c:var(--p-card,var(--surface,#fff));--a61-i:var(--p-ink,var(--ink,#1b1b1b));--a61-m:var(--p-mut,var(--mut,#666));--a61-l:var(--p-line,var(--line,#ddd));
 position:relative;display:grid;gap:10px;margin:12px 0;padding:14px 16px;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--a61-g) 9%,var(--a61-c)),var(--a61-c) 55%);border:1px solid color-mix(in srgb,var(--a61-g) 38%,var(--a61-l));color:var(--a61-i);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent),0 10px 24px -18px rgba(0,0,0,.55)}
.ay61-u{display:flex;align-items:center;gap:12px}
.ay61-m{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;color:var(--a61-g);background:color-mix(in srgb,var(--a61-g) 14%,transparent);border:1px solid color-mix(in srgb,var(--a61-g) 45%,transparent)}
.ay61-t{flex:1;min-width:0}.ay61-t b{display:block;font-size:1rem}.ay61-t small{display:block;color:var(--a61-m);font-size:.8rem;line-height:1.35}
.ay61-s{display:grid;justify-items:center;flex:none;min-width:52px}.ay61-s b{font-size:1.45rem;line-height:1;color:var(--a61-gt)}.ay61-s small{font-size:.66rem;color:var(--a61-m)}
.ay61-bar{display:grid;grid-template-columns:repeat(15,1fr);gap:3px}.ay61-bar i{height:7px;border-radius:4px;background:color-mix(in srgb,var(--a61-i) 12%,transparent)}
.ay61-bar i.on{background:linear-gradient(180deg,color-mix(in srgb,var(--a61-g) 70%,#fff),var(--a61-g))}.ay61-bar i.son{box-shadow:0 0 0 1px color-mix(in srgb,var(--a61-g) 55%,transparent)}
.ay61-ilr{display:block;height:7px;border-radius:4px;background:color-mix(in srgb,var(--a61-i) 12%,transparent);overflow:hidden}.ay61-ilr i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--a61-gt),var(--a61-g))}
.ay61-a{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;color:var(--a61-m);font-size:.78rem}.ay61-a b{color:var(--a61-i)}
.ay61-d{display:flex;gap:8px;flex-wrap:wrap}.ay61-d button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--a61-g) 40%,var(--a61-l));background:transparent;color:var(--a61-i);font:inherit;font-size:.82rem;font-weight:600;cursor:pointer}
.ay61-d .ay61-sd{background:color-mix(in srgb,var(--a61-g) 18%,transparent);color:var(--a61-i)}
.ay61-uy{color:#B45309}
#yk518 .yk61{display:grid;width:min(280px,100%);margin:4px auto 18px;--a61-g:#D4A548;--a61-i:#F3EADB}
/* kutlama ve sandık */
.od61{display:grid;gap:12px;text-align:center}.od61 h3{margin:0}.od61 p{margin:0;color:var(--p-mut,var(--mut))}
.od61-m{display:grid;place-items:center;animation:od61 .7s cubic-bezier(.2,.8,.2,1) both}.od61-m svg{filter:drop-shadow(0 6px 18px rgba(201,160,90,.45))}
.od61-l{list-style:none;margin:0;padding:0;display:grid;gap:8px;text-align:left}.od61-o{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;border:1px solid var(--p-line,var(--line));animation:od61 .45s ease both}
.od61-o:nth-child(2){animation-delay:.08s}.od61-o:nth-child(3){animation-delay:.16s}.od61-o b{display:block}.od61-o small{color:var(--p-mut,var(--mut))}
.od61-i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;color:var(--p-gold,#B8893A);border:1px solid color-mix(in srgb,var(--p-gold,#B8893A) 45%,transparent)}
.od61-s{display:flex;align-items:center;justify-content:center;gap:8px}.od61-n{font-size:.76rem}
@keyframes od61{from{opacity:0;transform:scale(.92) translateY(6px)}to{opacity:1;transform:none}}
.sd61{display:grid;justify-items:center;gap:10px;text-align:center}.sd61-k{position:relative}.sd61-g{fill:color-mix(in srgb,#8E6A2E 55%,var(--p-card,#2a2016));stroke:#C9A05A;stroke-width:2}
.sd61-c{fill:color-mix(in srgb,#C9A05A 40%,var(--p-card,#2a2016));stroke:#C9A05A;stroke-width:2;transform-origin:18px 46px;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}.sd61-kl{fill:#E8CF95}.sd61-s{stroke:#C9A05A;stroke-width:1.5;opacity:.6}
.sd61.aciliyor .sd61-c,.sd61.acik .sd61-c{transform:rotate(-24deg) translate(-4px,-6px)}
.sd61-isik{position:absolute;left:50%;top:38%;width:10px;height:10px;border-radius:50%;opacity:0;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,236,190,.95),rgba(255,236,190,0) 70%);transition:opacity .4s ease,width .5s ease,height .5s ease}
.sd61.acik .sd61-isik{opacity:.9;width:140px;height:140px}
.sd61-y{display:flex;align-items:center;justify-content:center;gap:12px;text-align:left}.sd61-y b{display:block;font-size:1.05rem}.sd61-y small{color:var(--p-mut,var(--mut))}.sd61-n{font-size:.8rem;color:var(--p-mut,var(--mut))}
/* rozet madalyonu */
.rz61{display:inline-grid;place-items:center;color:var(--p-gold,#B8893A)}.rz61-d{fill:color-mix(in srgb,currentColor 12%,transparent);stroke:currentColor;stroke-width:1.6}.rz61-i{fill:none;stroke:currentColor;stroke-width:.8;opacity:.55}
.rz61.kilit{color:color-mix(in srgb,var(--p-mut,var(--mut,#888)) 80%,transparent)}.rz61.kilit .rz61-d{fill:none;stroke-dasharray:3 3}
/* avatar ve çerçeveler */
.av61{display:inline-grid;place-items:center;flex:none;width:52px;height:52px;border-radius:50%;color:var(--p-gold-t,var(--pri,#7A5012));background:color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 12%,var(--p-card,var(--surface,#fff)))}
.cv61-yalin{box-shadow:0 0 0 1px var(--p-line,var(--line,#ccc))}
.cv61-altin{box-shadow:0 0 0 2px var(--p-gold,#C9A05A),0 0 12px -2px color-mix(in srgb,var(--p-gold,#C9A05A) 60%,transparent)}
.cv61-cift{box-shadow:0 0 0 2px var(--p-gold,#C9A05A),0 0 0 4px var(--p-card,#fff),0 0 0 5.5px var(--p-gold,#C9A05A)}
.cv61-bronz{box-shadow:0 0 0 3px #A0703F,inset 0 0 0 1px #E2B68A}
.cv61-hale{box-shadow:0 0 0 2px #E2C88C,0 0 0 5px color-mix(in srgb,#C9A05A 35%,transparent),0 0 18px 2px color-mix(in srgb,#C9A05A 45%,transparent)}
.cv61-inci{box-shadow:0 0 0 2px #EFE6D2,0 0 0 4px color-mix(in srgb,#EFE6D2 30%,transparent);outline:2px dotted #F7F0E0;outline-offset:3px}
.cv61-zumrut{box-shadow:0 0 0 3px #1E6B50,0 0 0 5px #CFAE66}
.pr49-av.av61{width:58px;height:58px}
/* isimlik ve unvan */
.is61-serit{padding:0 8px 2px;border-bottom:2px solid var(--p-gold,#C9A05A);border-radius:2px}
.is61-parsomen{padding:1px 10px;border-radius:8px;background:#F3E7CC;color:#3A2A14!important;box-shadow:inset 0 0 0 1px #D8C292}
.is61-murekkep{padding:1px 10px;border-radius:8px;background:#1A1622;color:#E8CF95!important;box-shadow:inset 0 0 0 1px #6F5A86}
.un61{display:inline-block;margin-top:3px;padding:2px 10px;border-radius:999px;font-size:.72rem;font-style:normal;font-weight:700;letter-spacing:.02em;color:var(--p-gold-t,var(--pri,#7A5012));background:color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 14%,transparent);border:1px solid color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 40%,transparent)}
.pr49-ad .un61{display:table}
/* koleksiyon */
.kol61{display:grid;gap:12px;margin:14px 0;padding:16px;border-radius:20px;background:var(--p-card,var(--surface));border:1px solid color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 26%,var(--p-line,var(--line)));color:var(--p-ink,var(--ink))}
.kol61-v{display:flex;align-items:center;gap:14px}.kol61-vt{flex:1;min-width:0}.kol61-vt small{display:block;color:var(--p-mut,var(--mut));font-size:.74rem}.kol61-vt b{display:inline-block;font-size:1.05rem;margin:2px 0}
.kol61-vt .un61{display:table}.kol61-vr{display:flex;gap:2px}.kol61-vr .rz61 svg{width:36px;height:36px}
.kol61-oz{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.kol61-oz span{display:grid;justify-items:center;padding:8px 4px;border-radius:12px;background:color-mix(in srgb,var(--p-ink,var(--ink)) 5%,transparent)}.kol61-oz b{font-size:1.15rem}.kol61-oz small{font-size:.66rem;color:var(--p-mut,var(--mut));text-align:center}
.kol61-t{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;border-bottom:1px solid var(--p-line,var(--line))}.kol61-t::-webkit-scrollbar{display:none}
.kol61-t button{flex:none;min-height:42px;padding:0 12px;border:0;background:none;color:var(--p-mut,var(--mut));font:inherit;font-weight:600;font-size:.86rem;cursor:pointer}
.kol61-t button.on{color:var(--p-ink,var(--ink))}
.kol61-n{margin:0;color:var(--p-mut,var(--mut));font-size:.8rem}
.kol61-rz{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}
.kol61-r,.kol61-p,.kol61-s,.kol61-u{display:grid;justify-items:center;gap:4px;padding:10px 8px;border-radius:14px;border:1px solid var(--p-line,var(--line));background:color-mix(in srgb,var(--p-ink,var(--ink)) 3%,transparent);color:inherit;font:inherit;text-align:center;cursor:pointer}
.kol61-r b,.kol61-p b,.kol61-s b{font-size:.84rem}.kol61-r small,.kol61-p small,.kol61-s small,.kol61-u small{font-size:.7rem;color:var(--p-mut,var(--mut));line-height:1.3}
.kol61-r.vt,.kol61-p.on,.kol61-s.on,.kol61-u.on{border-color:color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 70%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 45%,transparent)}
.kol61-r em{font-style:normal;font-size:.66rem;font-weight:700;color:var(--p-gold-t,var(--pri))}
.kol61 .kilit{cursor:default;opacity:.72}.kol61 .kilit b{color:var(--p-mut,var(--mut))}
.kol61-pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}.kol61-pk{display:flex;gap:4px}
.kol61-h{margin:6px 0 0;font-size:.84rem;color:var(--p-mut,var(--mut))}.kol61-sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.kol61-is{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;font-size:.8rem}
.kol61-un{display:grid;gap:8px}.kol61-u{grid-template-columns:auto 1fr;justify-items:start;align-items:center;text-align:left}
.kol61-sd{display:grid;gap:8px}.kol61-c{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid var(--p-line,var(--line));color:var(--p-gold,var(--pri))}
.kol61-c span{flex:1;color:var(--p-ink,var(--ink))}.kol61-c b{display:block;font-size:.88rem}.kol61-c small{color:var(--p-mut,var(--mut));font-size:.74rem}.kol61-c.kilit{opacity:.7}
.kol61-c button{min-height:38px;padding:0 16px;border-radius:999px}
.kol61-kod{margin:0;font-size:.76rem;color:var(--p-mut,var(--mut))}.kol61-kod b{letter-spacing:.08em;color:var(--p-ink,var(--ink))}
/* palet kutusu ve tema penceresi */
.pl61-o{position:relative;display:inline-block;flex:none;width:44px;height:34px;border-radius:9px;overflow:hidden;border:1px solid rgba(127,127,127,.35)}
.pl61-o i{position:absolute;left:6px;right:6px;bottom:5px;height:12px;border-radius:4px;border:1px solid}.pl61-o b{position:absolute;right:5px;top:5px;width:11px;height:11px;border-radius:50%}
.pl61-k.kilit{opacity:.66}.pl61-k.kilit small{display:flex;align-items:center;gap:4px}.pl61-n{display:block;font-weight:400;font-size:.72rem;margin-top:2px}
.pl61-geri{margin-top:8px;min-height:42px;padding:0 16px;border-radius:999px;border:1px solid var(--p-line,var(--line));background:none;color:var(--p-ink,var(--ink));font:inherit;cursor:pointer}
/* altın sekme çizgisi */
.cz61-k{position:relative}
.cz61{position:absolute;left:0;bottom:2px;width:100px;height:2px;border-radius:2px;pointer-events:none;transform-origin:0 50%;z-index:2;
 background:linear-gradient(90deg,transparent,var(--cz61-a,var(--p-gold-t,var(--pri,#C9A05A))) 18%,var(--cz61-b,var(--p-gold,var(--pri,#B8893A))) 50%,var(--cz61-a,var(--p-gold-t,var(--pri,#C9A05A))) 82%,transparent);
 box-shadow:0 0 8px color-mix(in srgb,var(--p-gold,var(--pri,#B8893A)) 55%,transparent);transition:transform .32s cubic-bezier(.2,.8,.2,1),opacity .2s ease;will-change:transform}
.cz61.ilk{transition:none}
#bn50 .cz61{bottom:3px}.kol61-t .cz61{bottom:0}.tab57 .cz61{bottom:6px}.nv40 .cz61{bottom:1px}
body:not([data-prem39]) #bn50 .cz61,body:not([data-prem39]) .nv40 .cz61{display:none}
html body[data-prem39] #bn50.bn50 button.on{background:color-mix(in srgb,var(--p-gold) 14%,var(--p-card2,#241b12))!important;color:var(--p-ink)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--p-gold) 34%,transparent)!important}
html body[data-prem39] #bn50.bn50 button.on svg,html body[data-prem39] .nv40 button.on svg{color:var(--p-gold)!important}
.seg57::after{content:"";position:absolute;z-index:2;bottom:4px;left:5px;width:calc((100% - 10px) / var(--n,3));height:2px;border-radius:2px;pointer-events:none;
 background:linear-gradient(90deg,transparent,var(--p-gold-t,#E2C88C) 20%,var(--p-gold,#C9A05A) 50%,var(--p-gold-t,#E2C88C) 80%,transparent);transform:translateX(calc(var(--i,0) * 100%)) scaleX(.42);transition:transform .34s cubic-bezier(.2,.8,.2,1)}
.seg57 button.on svg,.tab57 button.on svg{color:var(--p-gold)}
@media (prefers-reduced-motion:reduce){.cz61,.seg57::after,.sd61-c,.sd61-isik{transition:none}.od61-m,.od61-o{animation:none}}
html.lite .od61-m,html.lite .od61-o{animation:none}
`;
  try { const st = document.createElement('style'); st.id = 'v610-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
  try { P.uygula(); } catch (x) {}
})();
