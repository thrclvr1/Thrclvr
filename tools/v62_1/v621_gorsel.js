/* ===================== V62.1 (1/2): geometrik desenli ödül görselleri kaldırıldı =====================
   Kullanıcı isteği: geometrik düzende (yıldız, çokgen, dilimli/ışınlı) rozet ve süsler istenmiyor.
   • Avatarlar: Geometrik kategori (Yıldız Gülü, Geçme, Çini) katalogdan çıkarıldı. Bunlara sahip/seçmiş kayıt silinmez; seçiliyse
     görünüm Kitap'a düşer (V62.Gorsel.avatarIc varsayılanı). Altın Kapı'nın tepesindeki yıldız yerine yuvarlak taş.
   • Madalyalar: sekizgen, sekiz kollu yıldız, 32 uçlu gül ve dilimli kenar yerine yuvarlak madalyalar (İstikrar, Altın Yolcu,
     Kâşif, Uzun Yolcu — defne dallı); Koleksiyoncu taşı yuvarlak; Yeniden Merhaba'nın noktalı kenarı kaldırıldı.
   • Çerçeveler: İnce Altın'ın kertikleri, Altın Hâle'nin ışınları, Zümrüt'ün sekizgen yuvası kaldırıldı (düz halkalar).
   • İsimlik zeminlerindeki yıldız deseni ve unvanların baklava işareti kaldırıldı.
   Kimlikler ve kazanma koşulları değişmedi (yalnız 3 avatar katalogdan çıktı). */
(function () {
  if (!window.V62 || !V62.Gorsel) return;
  const G = V62.Gorsel, MR = G.MR, KT = V61.KATALOG;
  const U = (k) => `url(#g62-${k})`;
  const halka = (cx, cy, r, w, m) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${m.f}" stroke-width="${w}"/><circle cx="${cx}" cy="${cy}" r="${r - w / 2 + .6}" fill="none" stroke="${m.lo}" stroke-opacity=".45" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="${r + w / 2 - .6}" fill="none" stroke="${m.hi}" stroke-opacity=".6" stroke-width=".9"/>`;
  const yuvarlak = (m, ic) => halka(50, 50, 40, 6, m) + `<circle cx="50" cy="50" r="37" fill="${m.f}"/>` + (ic || '') + `<circle cx="50" cy="50" r="31" fill="none" stroke="${m.lo}" stroke-opacity=".35" stroke-width="1"/>`;

  /* avatarlar */
  G.GEOMETRIK_KALDIRILDI = ['yildizgulu', 'gecme', 'cini'];
  G.GEOMETRIK_KALDIRILDI.forEach((id) => { delete G.AV[id]; const i = KT.findIndex((x) => x.tur === 'avatar' && x.id === id); if (i >= 0) KT.splice(i, 1); });
  G.KAT = G.KAT.filter((k) => k[0] !== 'geo');
  const ak = G.AV.altinkapi.c;
  G.AV.altinkapi.c = () => ak().replace(/<path d="M[^"]*Z" fill="url\(#g62-au\)"\/>$/, `<circle cx="50" cy="22" r="4.2" fill="${MR.au.f}"/><circle cx="48.8" cy="20.8" r="1.2" fill="#fff" opacity=".8"/>`);

  /* madalyalar */
  G.MD.istikrar = {m: 'ag', g: () => yuvarlak(MR.ag)};
  G.MD['altin-yolcu'] = {m: 'au', g: () => yuvarlak(MR.au, `<circle cx="50" cy="50" r="26" fill="${U('eob')}" stroke="${MR.au.r}" stroke-width="2"/>`)};
  G.MD.kasif = {m: 'cu', g: () => yuvarlak(MR.cu, `<circle cx="50" cy="50" r="26" fill="#2F5A4A" stroke="${MR.cu.r}" stroke-width="2"/><circle cx="50" cy="50" r="26" fill="${U('isik')}" opacity=".35"/>`)};
  G.MD.uzun = {m: 'au', g: () => {
    const dal = (s) => `<g transform="${s}"><path d="M30 76c-12-10-16-26-10-42" fill="none" stroke="${MR.au.r}" stroke-width="2.2" stroke-linecap="round"/>${[[23, 66, -40], [19, 56, -60], [18, 45, -80], [20, 35, -100]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="2.6" fill="${MR.au.f}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
    return yuvarlak(MR.au) + dal('') + dal('translate(100 0) scale(-1 1)');
  }};
  G.MD.koleksiyoncu = {m: 'pt', g: () => halka(50, 50, 41, 6, MR.pt) + `<circle cx="50" cy="50" r="38" fill="${MR.pt.f}"/>` + halka(50, 50, 31, 3, MR.au) + `<circle cx="50" cy="9" r="6" fill="${U('esa')}" stroke="${MR.au.f}" stroke-width="1.5"/><circle cx="48.4" cy="7.4" r="1.6" fill="#fff" opacity=".8"/>`};
  G.MD.donus = {m: 'au', g: () => `<circle cx="50" cy="50" r="42" fill="${MR.au.f}"/><circle cx="50" cy="50" r="36" fill="${U('eob')}"/><circle cx="50" cy="50" r="36" fill="${U('isik')}" opacity=".3"/>`};

  /* çerçeveler */
  G.CV.altin.on = () => halka(60, 60, 44, 7, MR.au) + `<circle cx="60" cy="60" r="44" fill="none" stroke="${MR.au.r}" stroke-width="1.2" stroke-opacity=".7"/>`;
  G.CV.altin.ack = 'Pürüzsüz altın bilezik; ince kabartma çizgisiyle.';
  G.CV.hale.arka = () => `<circle cx="60" cy="60" r="56" fill="${U('isil')}" opacity=".6"/>`;
  G.CV.hale.on = () => halka(60, 60, 44, 6, MR.au) + halka(60, 60, 52, 2.4, MR.au);
  G.CV.hale.ack = 'Altın Yolculuk’u tamamlayanlara: ışıyan çift altın halka.';
  G.CV.zumrut.arka = () => `<circle cx="60" cy="60" r="54" fill="${MR.au.f}"/><circle cx="60" cy="60" r="49" fill="${U('eem')}"/><circle cx="60" cy="60" r="49" fill="${U('isik')}" opacity=".3"/>`;
  G.CV.zumrut.on = () => halka(60, 60, 43, 3.6, MR.au) + `<circle cx="60" cy="60" r="54" fill="none" stroke="${MR.au.lo}" stroke-opacity=".5" stroke-width="1"/>`;
  G.CV.zumrut.ack = 'Altın yuvada zümrüt emaye kuşak; sandıktan çıkar.';
  ['altin', 'hale', 'zumrut'].forEach((id) => { const x = V61.bul('cerceve', id); if (x) x.ack = G.CV[id].ack; });

  /* isimlik ve unvan: desensiz */
  G.ISIMLIK.murekkep.ack = 'Gece mavisi emaye, ince altın kenar; sandıktan çıkar.';
  G.ISIMLIK.parsomen.ack = 'Eski kâğıt dokusu ve bronz kenar.';
  ['murekkep', 'parsomen'].forEach((id) => { const x = V61.bul('isimlik', id); if (x) x.ack = G.ISIMLIK[id].ack; });
  const css = `
.is62-parsomen{background:radial-gradient(120% 140% at 30% 20%,#FFFBEE,#EAD9B2 70%,#D7BE88)!important}
.is62-murekkep{background:linear-gradient(160deg,#1C2852,#0C1430 70%)!important}
.un62::before{transform:none!important;border-radius:50%!important;width:7px!important;height:7px!important}
`;
  try { const st = document.createElement('style'); st.id = 'v621-gorsel-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
