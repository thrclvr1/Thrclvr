/* ===================== V60.1 (1/3): Altın sınıf ekranı — ünite simgeleri, alt başlıklar, açılan ünite =====================
   1) Her ünitenin kendi resimli simgesi: ünite adından konu grubu bulunur (seccade, Kur'an rahlesi, su damlası, hilal ve fener,
      Kâbe, terazi, kalp, ev, gül…). Simgeler iki katmanlı (yumuşak dolgu + altın çizgi) ve altın madalyon yuvasında; renkler
      temanın --p-* değişkenleriyle (Altın'ın bütün temalarında ve Elmas temasında uyumlu).
   2) Açılan ünite: konu listesi zaman çizelgesi düzeninde (konu numarası, durum noktası, dikey bağlantı çizgisi);
      alt başlıklar ana konunun altında girintili, bağlantı çizgisi ve “Alt başlık” etiketiyle açıkça ayrılır.
      Ünite açılınca satırlar kısa bir sırayla belirir (hareket azaltma ayarında yok).
   Ünite/konu verisi, sıra, bağlantılar ve ilerleme hesapları değişmez (yalnız çizimden sonra görünüm). */
(function () {
  const V60 = window.V60 = window.V60 || {};
  const U = V60.Unite = {};
  const S = (ic) => `<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true" class="u61-s"><g class="u61-d">${ic[0]}</g><g class="u61-c">${ic[1]}</g></svg>`;
  // [dolgu, çizgi] — 48×48
  U.IK = {
    ifade: ['<path d="M8 12c0-3 2-5 5-5h22c3 0 5 2 5 5v14c0 3-2 5-5 5H22l-8 7v-7h-1c-3 0-5-2-5-5z"/>', '<path d="M8 12c0-3 2-5 5-5h22c3 0 5 2 5 5v14c0 3-2 5-5 5H22l-8 7v-7h-1c-3 0-5-2-5-5z"/><path d="M16 17h16M16 23h10"/>'],
    kuran: ['<path d="M24 14c-5-3-11-4-16-3v20c5-1 11 0 16 3 5-3 11-4 16-3V11c-5-1-11 0-16 3z"/>', '<path d="M24 14c-5-3-11-4-16-3v20c5-1 11 0 16 3 5-3 11-4 16-3V11c-5-1-11 0-16 3zM24 14v20"/><path d="M13 39h22M17 39l-3 4M31 39l3 4"/>'],
    gul: ['<path d="M24 10c6 0 10 4 10 9s-4 9-10 9-10-4-10-9 4-9 10-9z"/>', '<path d="M24 28c-6 0-10-4-10-9s4-9 10-9 10 4 10 9-4 9-10 9zM24 13c-3 2-4 5-2 7s6 1 6-3M20 20c1 3 4 5 8 4"/><path d="M24 28v14M24 36c-4-4-9-3-10 0 4 2 8 2 10 0zM24 33c3-3 7-3 9 0-3 2-6 2-9 0"/>'],
    tomar: ['<path d="M12 10h22c2 0 4 2 4 4v24H16c-2 0-4-2-4-4z"/>', '<path d="M12 14c0-2 2-4 4-4h22M16 10c2 0 4 2 4 4v24c0 2-2 4-4 4s-4-2-4-4v-3h24M38 10c2 0 4 2 4 4v3h-4"/><path d="M24 18h10M24 24h10M24 30h6"/>'],
    allah: ['<path d="M24 6 29 13l9-1-1 9 7 5-7 5 1 9-9-1-5 7-5-7-9 1 1-9-7-5 7-5-1-9 9 1z"/>', '<path d="M24 6 29 13l9-1-1 9 7 5-7 5 1 9-9-1-5 7-5-7-9 1 1-9-7-5 7-5-1-9 9 1z"/><circle cx="24" cy="26" r="6"/>'],
    kandil: ['<path d="M10 28c0 6 6 10 14 10s14-4 14-10H10z"/>', '<path d="M10 28h28c0 6-6 10-14 10s-14-4-14-10zM38 28c3 0 5-2 5-4M24 38v4M18 42h12"/><path d="M24 26c-3-3-3-7 0-12 3 5 3 9 0 12z"/>'],
    kum: ['<path d="M14 8h20c0 8-6 12-10 16 4 4 10 8 10 16H14c0-8 6-12 10-16-4-4-10-8-10-16z"/>', '<path d="M12 8h24M12 40h24M14 8c0 8 6 12 10 16-4 4-10 8-10 16M34 8c0 8-6 12-10 16 4 4 10 8 10 16"/><path d="M19 36h10l-5-5z"/>'],
    pusula: ['<circle cx="24" cy="24" r="16"/>', '<circle cx="24" cy="24" r="16"/><path d="m24 12 4 12-4 12-4-12z"/><circle cx="24" cy="24" r="1.5"/>'],
    seccade: ['<path d="M12 6h24v36H12z"/>', '<path d="M12 6h24v36H12z"/><path d="M16 38V20c0-5 4-9 8-9s8 4 8 9v18z"/><path d="M12 12h24M12 36h24"/>'],
    hilal: ['<path d="M26 8a16 16 0 1 0 14 22A13 13 0 1 1 26 8z"/>', '<path d="M26 8a16 16 0 1 0 14 22A13 13 0 1 1 26 8z"/><path d="M34 6v6M34 12c-3 0-4 2-4 4v6h8v-6c0-2-1-4-4-4zM30 22h8"/>'],
    kabe: ['<path d="M24 8 40 15v20l-16 7-16-7V15z"/>', '<path d="M24 8 40 15v20l-16 7-16-7V15zM8 15l16 7 16-7M24 22v20"/><path d="M8 20l16 7 16-7"/>'],
    zekat: ['<circle cx="30" cy="14" r="7"/>', '<circle cx="30" cy="14" r="7"/><path d="M30 11v6M6 30h8l6 2h8c2 0 2 3 0 3h-8M14 30v10h-8M20 36h14l8-6c2-1 0-4-2-3l-8 3"/>'],
    damla: ['<path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z"/>', '<path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z"/><path d="M18 30c0 3 2 6 6 6"/>'],
    kalp: ['<path d="M24 40C10 31 6 24 6 17c0-5 4-9 9-9 4 0 7 2 9 5 2-3 5-5 9-5 5 0 9 4 9 9 0 7-4 14-18 23z"/>', '<path d="M24 40C10 31 6 24 6 17c0-5 4-9 9-9 4 0 7 2 9 5 2-3 5-5 9-5 5 0 9 4 9 9 0 7-4 14-18 23z"/><path d="M16 18c0-3 2-5 5-5"/>'],
    ev: ['<path d="M8 22 24 9l16 13v18H8z"/>', '<path d="M6 23 24 8l18 15M10 20v20h28V20"/><path d="M20 40V30h8v10"/><path d="M24 17a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>'],
    terazi: ['<path d="M6 26h14c0 4-3 6-7 6s-7-2-7-6zM28 26h14c0 4-3 6-7 6s-7-2-7-6z"/>', '<path d="M24 8v32M14 42h20M10 14h28M13 14l-7 12M13 14l7 12M35 14l-7 12M35 14l7 12M6 26h14c0 4-3 6-7 6s-7-2-7-6zM28 26h14c0 4-3 6-7 6s-7-2-7-6z"/>'],
    insan: ['<circle cx="17" cy="16" r="6"/><circle cx="32" cy="18" r="5"/>', '<circle cx="17" cy="16" r="6"/><circle cx="32" cy="18" r="5"/><path d="M6 40c0-7 5-12 11-12s11 5 11 12M26 31c2-2 4-3 6-3 5 0 9 4 9 10"/>'],
    usturlap: ['<circle cx="24" cy="26" r="15"/>', '<circle cx="24" cy="26" r="15"/><circle cx="24" cy="26" r="9"/><path d="M24 11V5M21 5h6M9 26h30M24 11l8 26"/>'],
    kubbe: ['<path d="M10 22c0-8 6-13 14-13s14 5 14 13z"/>', '<path d="M10 22c0-8 6-13 14-13s14 5 14 13M24 9V4M8 22h32M10 22v18M38 22v18M6 40h36"/><path d="M17 40v-8c0-2 3-4 3-4s3 2 3 4v8M25 40v-8c0-2 3-4 3-4s3 2 3 4v8"/>'],
    yaprak: ['<path d="M10 38C8 20 20 8 40 8c0 20-12 32-30 30z"/>', '<path d="M10 38C8 20 20 8 40 8c0 20-12 32-30 30zM10 38 30 18M18 30h8M22 26v-8"/>'],
    kure: ['<circle cx="24" cy="24" r="16"/>', '<circle cx="24" cy="24" r="16"/><path d="M8 24h32M24 8c-5 5-7 10-7 16s2 11 7 16M24 8c5 5 7 10 7 16s-2 11-7 16M11 15h26M11 33h26"/>'],
    lale: ['<path d="M24 26c-7 0-10-6-10-14 4 2 7 4 10 7 3-3 6-5 10-7 0 8-3 14-10 14z"/>', '<path d="M24 26c-7 0-10-6-10-14 4 2 7 4 10 7 3-3 6-5 10-7 0 8-3 14-10 14zM24 19c-2-4-2-9 0-13 2 4 2 9 0 13"/><path d="M24 26v16M24 36c-4-4-8-4-10-2M24 33c3-3 7-3 9-1"/>'],
    cami: ['<path d="M12 26c0-7 5-12 12-12s12 5 12 12z"/>', '<path d="M12 26c0-7 5-12 12-12s12 5 12 12M24 14V9M22 9h4M8 26h32v14H8zM20 40v-7c0-2 2-4 4-4s4 2 4 4v7M42 40V16M40 16h4l-2-5z"/>'],
    ampul: ['<path d="M24 6c-7 0-12 5-12 12 0 5 3 8 5 10v4h14v-4c2-2 5-5 5-10 0-7-5-12-12-12z"/>', '<path d="M24 6c-7 0-12 5-12 12 0 5 3 8 5 10v4h14v-4c2-2 5-5 5-10 0-7-5-12-12-12zM18 36h12M20 41h8M21 24l3-5 3 5"/>'],
    yildiz: ['<path d="M24 6 28 18l12 2-9 9 2 13-9-6-9 6 2-13-9-9 12-2z"/>', '<path d="M24 6 28 18l12 2-9 9 2 13-9-6-9 6 2-13-9-9 12-2z"/>']
  };
  // ünite adı → simge (özelden genele)
  U.KURAL = [
    [/İFADE/, 'ifade'], [/MOTİF|MİMARİ/, 'kubbe'], [/HZ\. MUHAMMED|PEYGAMBER OLARAK|PEYGAMBERLİĞİNDEN/, 'gul'], [/PEYGAMBER/, 'tomar'],
    [/KUR’AN|KUR'AN/, 'kuran'], [/ALLAH/, 'allah'], [/MELEK|AHİRET/, 'kum'], [/KADER/, 'pusula'], [/NAMAZ|İBADET/, 'seccade'],
    [/RAMAZAN|ORUÇ/, 'hilal'], [/HAC|KURBAN|UMRE/, 'kabe'], [/ZEKÂT|ZEKAT|SADAKA/, 'zekat'], [/TEMİZLİK/, 'damla'], [/AİLE/, 'ev'],
    [/HAKLAR|SORUMLULUK/, 'terazi'], [/AHLAK/, 'kalp'], [/ÇEVRE|TEKNOLOJİ/, 'yaprak'], [/YAHUDİ|HRİSTİYAN|HİNT|ÇİN|DÜNYA DİNLERİ/, 'kure'],
    [/TASAVVUF|YORUM|DÜŞÜNCE/, 'kandil'], [/ANADOLU|GÖNÜL COĞRAFYAMIZ/, 'lale'], [/BİLİM|FELSEFE|MEDENİYET|KÜLTÜR|SANAT/, 'usturlap'],
    [/MESELE|VARLIK VE BİLGİ/, 'ampul'], [/İNANÇ|İMAN/, 'kandil'], [/HAYAT|SOSYAL/, 'insan'], [/EVRENSEL/, 'kure'], [/İSLAM/, 'cami']
  ];
  U.sec = (ad) => { const A = String(ad || '').toLocaleUpperCase('tr-TR'); const k = U.KURAL.find(([r]) => r.test(A)); return k ? k[1] : 'yildiz'; };
  U.svg = (ad) => S(U.IK[U.sec(ad)]);

  U.duzenle = function () {
    if (view !== 'psinif') return;
    document.querySelectorAll('#app article.sn55-u').forEach((art) => {
      if (art.dataset.u61) return; art.dataset.u61 = '1';
      const u = Store.get('units', art.dataset.u), ic = art.querySelector('.sn55-ub .un-ic');
      if (u && ic) { ic.classList.add('u61'); ic.dataset.k = U.sec(u.title); ic.innerHTML = U.svg(u.title); }
      const ol = art.querySelector('ol.sn55-tl'); if (!ol) return;
      ol.classList.add('tl61');
      let no = 0, i = 0;
      ol.querySelectorAll(':scope > li').forEach((li) => {
        li.style.setProperty('--i', i++);
        const b = li.querySelector('button'), sp = b && b.querySelector('span');
        if (li.classList.contains('alt')) { if (sp && !sp.querySelector('.u61-alt')) sp.insertAdjacentHTML('afterbegin', '<em class="u61-alt">Alt başlık</em>'); }
        else { no++; if (b && !b.querySelector('.u61-no')) b.insertAdjacentHTML('afterbegin', `<span class="u61-no" aria-hidden="true">${no}</span>`); }
      });
      const nx = ol.nextElementSibling; if (nx && nx.classList.contains('sn55-ua')) nx.classList.add('ua61');
    });
  };
  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { U.duzenle(); } catch (x) { console.warn('[V60.1] ünite', x); } return r; };

  const css = `
.sn55-ub .un-ic.u61{width:52px;height:52px;border-radius:50%;border:0;position:relative;display:grid;place-items:center;
 background:radial-gradient(circle at 32% 28%,color-mix(in srgb,var(--p-gold) 30%,var(--p-card2)),color-mix(in srgb,var(--p-gold) 8%,var(--p-card)) 70%);
 box-shadow:0 0 0 1.5px color-mix(in srgb,var(--p-gold) 55%,transparent),0 0 0 5px color-mix(in srgb,var(--p-gold) 10%,transparent),0 8px 18px -10px rgba(0,0,0,.6),inset 0 1px 0 color-mix(in srgb,#fff 18%,transparent)}
.un-ic.u61 .u61-s{width:30px;height:30px;overflow:visible}
.un-ic.u61 .u61-d *{fill:color-mix(in srgb,var(--p-gold) 26%,transparent);stroke:none}
.un-ic.u61 .u61-c *{fill:none;stroke:var(--p-gold-t,var(--p-gold));stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sn55-u{transition:border-color .3s ease,box-shadow .3s ease}
.sn55-u.ac{border-color:color-mix(in srgb,var(--p-gold) 45%,var(--p-line));box-shadow:0 14px 30px -18px rgba(0,0,0,.55),inset 0 1px 0 color-mix(in srgb,var(--p-gold) 14%,transparent)}
.sn55-u.ac>.sn55-ub{background:linear-gradient(180deg,color-mix(in srgb,var(--p-gold) 7%,transparent),transparent)}
ol.sn55-tl.tl61{position:relative;gap:2px;padding:6px 14px 6px 14px}
ol.tl61::before{content:"";position:absolute;left:33px;top:22px;bottom:22px;width:2px;border-radius:2px;background:linear-gradient(180deg,color-mix(in srgb,var(--p-gold) 45%,transparent),color-mix(in srgb,var(--p-gold) 12%,transparent))}
ol.tl61>li>button{position:relative;background:none;border:1px solid transparent;padding:10px 10px 10px 8px;min-height:54px;gap:12px}
ol.tl61>li>button:hover,ol.tl61>li>button:focus-visible{background:color-mix(in srgb,var(--p-gold) 8%,transparent);border-color:color-mix(in srgb,var(--p-gold) 25%,transparent)}
ol.tl61 .u61-no{position:relative;z-index:1;flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font:700 .82rem/1 var(--sans,system-ui);color:var(--p-gold-t,var(--p-gold));background:var(--p-card);border:1.5px solid color-mix(in srgb,var(--p-gold) 55%,transparent)}
ol.tl61>li:not(.alt)>button .sn55-d{order:3;width:18px;height:18px}
ol.tl61>li:not(.alt)>button>span{font-weight:600}
ol.tl61>li.alt>button{margin-left:34px;width:calc(100% - 34px);min-height:46px;padding:8px 10px;font-size:.92rem}
ol.tl61>li.alt>button::before{content:"";position:absolute;left:-15px;top:-6px;width:13px;height:26px;border-left:2px solid color-mix(in srgb,var(--p-gold) 35%,transparent);border-bottom:2px solid color-mix(in srgb,var(--p-gold) 35%,transparent);border-bottom-left-radius:10px}
ol.tl61>li.alt>button .sn55-d{width:14px;height:14px}
ol.tl61>li.alt>button>span{display:flex;flex-direction:column;gap:2px}
.u61-alt{font-style:normal;font-size:.68rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--p-gold-t,var(--p-gold));opacity:.85}
.sn55-ua.ua61{margin:8px 14px 16px;padding:8px 16px;border-radius:999px;border-color:color-mix(in srgb,var(--p-gold) 40%,transparent);background:color-mix(in srgb,var(--p-gold) 8%,transparent)}
.sn55-u.ac ol.tl61>li{animation:u61i .38s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(min(var(--i,0),10) * 35ms)}
@keyframes u61i{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sn55-u.ac ol.tl61>li{animation:none}}
html.lite .sn55-u.ac ol.tl61>li{animation:none}
`;
  try { const st = document.createElement('style'); st.id = 'v601-unite-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
