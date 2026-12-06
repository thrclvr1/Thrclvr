/* ===================== V62.0 (4/5): koleksiyon ekranı, büyük önizleme, profil başlığı, editör Tasarım Önizleme stüdyosu =====================
   • Katalog: V61 öğeleri aynen (kimlik ve kazanma koşulları değişmedi) + 5 yeni avatar mevcut kilometre taşlarında:
     Yıldız Gülü (toplam 7. gün), Geçme (30), Çini (60), Kristal (30 gün art arda), Altın Kapı (Altın Yolculuk tamamlanınca).
     Her öğeye kısa açıklama (ack) eklenir.
   • Profilim › Koleksiyonum (#kol61 yerinde, .ko62): 7 kategori — Avatarlarım, Profil çerçevelerim, Rozetlerim,
     Renk koleksiyonum, İsimliklerim, Unvanlarım, Ödül sandıklarım. Kazanılan/kilitli, koşul ve açıklama; dokununca büyük önizleme.
   • Editör: editör alanında “Tasarım Önizleme” (V38.ES().k='onz62'). Önizleme açıkken bütün ödüller denenebilir; seçimler
     yalnız oturumda (dk-onizleme62), dk-odul61'e yazılmaz. Paletler Elmas/Altın/Öğretmen × gündüz/gece tek dokunuşla. */
(function () {
  if (!window.V62 || !V62.Gorsel || !V61.Odul) return;
  const {Yolculuk: Y, Odul: U, Palet: P, e, KATALOG: KT} = V61, G = V62.Gorsel, O = V62.Onizleme;

  /* ---------- 1. katalog ---------- */
  [['yildizgulu', {tur: 'toplam', n: 7}], ['gecme', {tur: 'toplam', n: 30}], ['cini', {tur: 'toplam', n: 60}], ['kristal', {tur: 'seri', n: 30}], ['altinkapi', {tur: 'altin'}]].forEach(([id, kosul]) => {
    if (!V61.bul('avatar', id)) KT.push({tur: 'avatar', id, ad: G.AV[id].ad, kosul, v62: 1});
  });
  KT.forEach((x) => {
    const k = x.tur === 'avatar' ? G.AV[x.id] : x.tur === 'cerceve' ? G.CV[x.id] : x.tur === 'isimlik' ? G.ISIMLIK[x.id] : x.tur === 'unvan' ? G.UNVAN[x.id] : null;
    if (k) { x.ad = k.ad; x.ack = k.ack; if (x.tur === 'avatar') x.kat = k.k; }
  });
  const kosulMetni = (x) => { const k = x.kosul; if (x.sandik) return 'Ödül sandığından çıkar'; if (!k) return ''; return {baslangic: 'İlk girişte', toplam: `Toplam ${k.n} giriş günü`, seri: `${k.n} gün art arda giriş`, altin: 'Altın Yolculuk’u tamamla', kesif: `${k.n} farklı bölümü ziyaret et`, koleksiyon: `Koleksiyonda ${k.n} ödül`, sandik: 'İlk sandığını aç', haftasonu: 'Sürpriz başarı', donus: 'Sürpriz başarı'}[k.tur] || ''; };
  V62.kosulMetni = kosulMetni;
  const tarihTr = (g) => (g ? g.slice(8, 10) + '.' + g.slice(5, 7) + '.' + g.slice(0, 4) : '');
  const altin = () => { try { return !!V39.on; } catch (x) { return false; } };
  const modAdi = () => { try { return V50.Mod.aktif(); } catch (x) { return altin() ? 'altin' : 'elmas'; } };

  /* ---------- 2. palet önizleme çizimi (küçük arayüz maketi) ---------- */
  V62.paletMaket = (id, m) => {
    const c = (P.BAZ[id] || P.BAZ['p61-obsidyen'])[m], a = (P.PA[id] || {})[m] || [];
    const [bg, s1, s2, s3, ink, mut, line, ac, ac2, pt] = c, gold = a[5] || ac2;
    return `<span class="pm62" style="--b:${bg};--k:${s1};--k2:${s2};--y:${ink};--s:${mut};--c:${line};--v:${ac};--g:${gold}"><i class="pm62-u"><b></b><em></em></i><i class="pm62-kr"><b></b><em></em><em></em></i><i class="pm62-s"><b class="on"></b><b></b><b></b></i><i class="pm62-d">Devam et</i><i class="pm62-n"><b></b><b class="on"></b><b></b><b></b></i></span>`;
  };

  /* ---------- 3. koleksiyon ---------- */
  const K = V62.Koleksiyon = {sk: 'avatar'};
  K.SEKME = [['avatar', 'Avatarlarım'], ['cerceve', 'Çerçevelerim'], ['rozet', 'Rozetlerim'], ['palet', 'Renk koleksiyonum'], ['isimlik', 'İsimliklerim'], ['unvan', 'Unvanlarım'], ['sandik', 'Sandıklarım']];
  const durum = (x, r) => { const on = V62.sahip(x.tur, x.id); return on ? (O.acik() && !Y.sahipMi(x.tur, x.id) ? 'Önizleme' : 'Kazanıldı · ' + tarihTr((r.sahip[x.tur] || {})[x.id])) : (x.gizli ? x.ipucu : kosulMetni(x)); };
  const gorsel = (x, s, boy) => {
    const kil = !V62.sahip(x.tur, x.id);
    if (x.tur === 'avatar') return G.profil(x.id, s.cerceve, boy || 84);
    if (x.tur === 'cerceve') return G.profil(s.avatar, x.id, boy || 84);
    if (x.tur === 'rozet') return G.madalya(x.id, boy || 70, kil ? (x.gizli ? 'gizli' : 'kilit') : '');
    if (x.tur === 'palet') return `<span class="ko62-pm">${V62.paletMaket(x.id, 'gece')}${V62.paletMaket(x.id, 'gunduz')}</span>`;
    if (x.tur === 'isimlik') return G.isimlik(x.id, ad());
    if (x.tur === 'unvan') return G.unvan(x.id);
    return '';
  };
  const ad = () => { try { return V53.Hesap.gorunenAd(); } catch (x) { return 'Öğrenci'; } };
  const secili = (x, s) => (x.tur === 'rozet' ? (s.vitrin || []).includes(x.id) : x.tur === 'palet' ? [s.palet, s.paletE, s.paletO].includes(x.id) : s[x.tur] === x.id);
  K.kart = (x, r, s) => {
    const on = V62.sahip(x.tur, x.id), se = secili(x, s);
    return `<button type="button" class="ko62-k t-${x.tur} ${on ? 'on' : 'kilit'}${se ? ' se' : ''}" onclick="V62.Koleksiyon.onizle('${x.tur}','${x.id}')" aria-label="${e(x.gizli && !on ? 'Sürpriz başarı' : x.ad)}: ${e(durum(x, r))}">
<span class="ko62-g">${gorsel(x, s)}${on ? '' : `<span class="ko62-kl" aria-hidden="true">${U.ik('kilit', 14)}</span>`}</span><b>${e(x.gizli && !on ? 'Sürpriz başarı' : x.ad)}</b><small>${e(durum(x, r))}</small>${se ? `<em>${x.tur === 'rozet' ? 'Sergileniyor' : 'Kullanılıyor'}</em>` : ''}</button>`;
  };
  K.icerik = function (r, s) {
    const sk = K.sk, liste = (t) => KT.filter((x) => x.tur === t);
    if (sk === 'avatar') return G.KAT.map(([k, ad2]) => { const L = liste('avatar').filter((x) => x.kat === k); return L.length ? `<h4 class="ko62-h">${ad2}</h4><div class="ko62-iz">${L.map((x) => K.kart(x, r, s)).join('')}</div>` : ''; }).join('');
    if (sk === 'sandik') { const o = Y.ozet(r); return `<p class="ko62-n">Sandıklar yalnız giriş hedeflerinde gelir; satın alma yoktur, aynı ödül iki kez çıkmaz.</p><div class="ko62-sd">${V61.SANDIK.map((n) => { const x = r.sandik[n], od = x && x.odul ? V61.bul(x.odul[0], x.odul[1]) : null; return `<div class="ko62-c ${x ? (x.acildi ? 'acik' : 'hazir') : 'kilit'}"><span class="ko62-ci">${U.ik('sandik', 26)}</span><span><b>${n}. gün sandığı</b><small>${x ? (x.acildi ? (od ? 'Çıkan: ' + e(od.ad) + ' (' + V61.TURAD[x.odul[0]] + ')' : 'Koleksiyon tamamdı') : 'Hazır — açabilirsin') : Math.max(0, n - o.toplam) + ' gün kaldı'}</small></span>${x && !x.acildi ? `<button type="button" class="p" onclick="V61.Odul.sandik(${n})">Aç</button>` : ''}</div>`; }).join('')}</div>`; }
    const not = {rozet: 'Rozetler giriş devamlılığı ve keşifle kazanılır; ders başarısına bağlı değildir. En çok 3 rozet profilinde sergilenir.', palet: 'Kazandığın paletler Elmas, Altın ve Öğretmen modlarında ayrı ayrı seçilebilir; her modun asıl teması da durur.', unvan: 'Seçtiğin unvan profilinde adının altında görünür.'}[sk];
    return `${not ? `<p class="ko62-n">${not}</p>` : ''}<div class="ko62-iz t-${sk}">${liste(sk).map((x) => K.kart(x, r, s)).join('')}</div>${sk === 'unvan' && s.unvan ? `<button type="button" class="pl61-geri" onclick="V62.Koleksiyon.sec('unvan','')">Unvan gösterme</button>` : ''}`;
  };
  K.html = function () {
    const r = Y.rec(), s = V62.secili(), o = Y.ozet(r), vit = (s.vitrin || []).map((id) => V61.bul('rozet', id)).filter(Boolean);
    return `<section class="kol61 ko62" aria-label="Koleksiyonum" id="kol61">
${O.acik() ? '<p class="ko62-onz" role="note"><b>Tasarım önizlemesi açık.</b> Bütün ödüller denenebilir; seçimler kayıtlara yazılmaz. <button type="button" onclick="V62.Onizleme.bitir()">Bitir</button></p>' : ''}
<div class="ko62-v"><span class="ko62-pf">${G.profil(s.avatar, s.cerceve, 104)}</span><span class="ko62-vt"><small>Koleksiyonum</small>${G.isimlik(s.isimlik, ad())}${s.unvan ? G.unvan(s.unvan) : ''}<span class="ko62-vr">${vit.map((x) => G.madalya(x.id, 40, '')).join('')}</span></span></div>
<div class="kol61-oz"><span><b>${o.toplam}</b><small>giriş günü</small></span><span><b>${o.seri}</b><small>gün seri</small></span><span><b>${o.enUzun}</b><small>en uzun seri</small></span><span><b>${Y.sayi(r)}</b><small>ödül</small></span></div>
<div class="kol61-t cz61-k ko62-t" role="tablist" aria-label="Koleksiyon bölümleri">${K.SEKME.map(([k, t]) => `<button type="button" role="tab" aria-selected="${K.sk === k}" class="${K.sk === k ? 'on' : ''}" onclick="V62.Koleksiyon.sekme('${k}')">${t}</button>`).join('')}</div>
<div class="ko62-ic" role="tabpanel">${K.icerik(r, s)}</div>
<p class="kol61-kod">Kullanıcı kodun: <b>${V61.Kim.kodGoster()}</b> <small>(Altın erişimiyle ilgili bir sorunda editöre bu kodu verebilirsin; kişisel bilgi içermez.)</small></p>
</section>`;
  };
  K.yenile = function () { const k = document.getElementById('kol61'); if (k) { const t = document.createElement('div'); t.innerHTML = K.html(); k.replaceWith(t.firstElementChild); V61.Cizgi.guncelle(); } try { if (view === 'profil46') { const u = document.querySelector('.pr49-ust'); if (u) { const t = document.createElement('div'); t.innerHTML = V49.Profil.ust(); u.replaceWith(t.firstElementChild); } } } catch (x) {} };
  K.sekme = (k) => { K.sk = k; K.yenile(); };
  K.sec = (tur, id) => { if (V62.sec(tur, id)) { K.yenile(); try { UI.close(); } catch (x) {} } else UI.toast('Bu ödül henüz kilitli.'); };
  U.kolHTML = K.html; U.yenile = K.yenile; U.sekme = K.sekme; U.sec = K.sec;

  /* ---------- 4. büyük önizleme ---------- */
  K.onizle = function (tur, id) {
    const x = V61.bul(tur, id); if (!x) return;
    const r = Y.rec(), s = V62.secili(), on = V62.sahip(tur, id), gz = x.gizli && !on, se = secili(x, s);
    let buyuk = '', dugme = '';
    if (tur === 'avatar') buyuk = G.profil(id, s.cerceve, 210);
    else if (tur === 'cerceve') buyuk = G.profil(s.avatar, id, 210);
    else if (tur === 'rozet') buyuk = G.madalya(id, 190, on ? '' : (x.gizli ? 'gizli' : 'kilit'));
    else if (tur === 'isimlik') buyuk = `<span class="ko62-is"><span class="ko62-isk">${G.isimlik(id, ad(), 'b')}</span><span class="ko62-isa">${G.isimlik(id, ad(), 'b')}</span></span>`;
    else if (tur === 'unvan') buyuk = `<span class="ko62-un">${G.unvan(id, 'b')}</span>`;
    else if (tur === 'palet') buyuk = `<span class="ko62-pb"><span><small>Gece</small>${V62.paletMaket(id, 'gece')}</span><span><small>Gündüz</small>${V62.paletMaket(id, 'gunduz')}</span></span>`;
    if (on) {
      if (tur === 'palet') dugme = `<div class="ko62-mod">${[['elmas', 'Elmas'], ['altin', 'Altın'], ['ogretmen', 'Öğretmen']].map(([m, t]) => { const ak = s[V62.ALAN[m]] === id; return `<button type="button" class="${ak ? 'on' : ''}" aria-pressed="${ak}" onclick="V62.paletSec('${m}','${ak ? '' : id}');V62.Koleksiyon.onizle('palet','${id}')">${ak ? '✓ ' : ''}${t}${ak ? ' modunda kullanılıyor' : ' modunda kullan'}</button>`; }).join('')}</div>`;
      else if (tur === 'rozet') dugme = `<button type="button" class="p" onclick="V62.sec('vitrin','${id}');V62.Koleksiyon.yenile();V62.Koleksiyon.onizle('rozet','${id}')">${se ? 'Profilde sergileme' : 'Profilde sergile'}</button>`;
      else dugme = se ? '<p class="ko62-ok">Şu an kullanılıyor.</p>' : `<button type="button" class="p" onclick="V62.Koleksiyon.sec('${tur}','${id}')">${{avatar: 'Avatar olarak kullan', cerceve: 'Çerçeveyi kullan', isimlik: 'İsimliği kullan', unvan: 'Unvanı profilde göster'}[tur]}</button>`;
    }
    const govde = `<div class="ko62-on t-${tur}">${O.acik() && !Y.sahipMi(tur, id) ? '<p class="ko62-onz">Önizleme: bu ödül hesabında kazanılmadı; seçimin yalnız bu oturumda geçerli.</p>' : ''}<div class="ko62-ob">${buyuk}</div>
<p class="ko62-ot"><small>${V61.TURAD[tur]}${tur === 'avatar' && x.kat ? ' · ' + G.KAT.find((k) => k[0] === x.kat)[1] : ''}</small><b>${e(gz ? 'Sürpriz başarı' : x.ad)}</b></p>
<p class="ko62-oa">${e(gz ? x.ipucu : (x.ack || ''))}</p>
<p class="ko62-od ${on ? 'ok' : 'kl'}">${on ? (Y.sahipMi(tur, id) ? 'Kazanıldı · ' + tarihTr((r.sahip[tur] || {})[id]) : 'Önizleme') : `${U.ik('kilit', 14)} Kilitli · ${e(gz ? 'Koşulu sürpriz' : kosulMetni(x))}`}</p>${dugme}</div>`;
    UI.sheet({title: gz ? 'Sürpriz başarı' : x.ad, body: () => govde, footer: () => '<button onclick="UI.close()">Kapat</button>'});
  };

  /* ---------- 5. profil başlığı ---------- */
  try {
    const u0 = V49.Profil.ust;
    V49.Profil.ust = function () {
      let h = u0.apply(this, arguments);
      try {
        const s = V62.secili();
        h = h.replace(/<span class="pr49-av[^"]*" aria-hidden="true">[\s\S]*?<\/svg><\/span>/, `<span class="pr49-av av62w" aria-hidden="true">${G.profil(s.avatar, s.cerceve, 78)}</span>`);
        h = h.replace(/(<span class="pr49-ad"><small>Profilim<\/small>)<b[^>]*>([\s\S]*?)<\/b>(?:<em class="un61">[\s\S]*?<\/em>)?/, (_, a, b) => `${a}<span class="pr62-ad">${G.isimlik(s.isimlik, b.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"))}${s.unvan ? G.unvan(s.unvan) : ''}</span>`);
      } catch (x) {}
      return h;
    };
  } catch (x) {}

  /* ---------- 6. editör: Tasarım Önizleme stüdyosu ---------- */
  const S = V62.Studyo = {};
  S.dene = function (mod, id, m) {
    if (!O.acik() && !O.baslat()) return;
    const r = O.veri(); r.secili[V62.ALAN[mod]] = id; O.yaz(r);
    try {
      if (mod === 'elmas') { V47.Ayar.elmasSec(m === 'gunduz' ? 'acik' : 'koyu'); V50.Mod.gec('elmas'); setTimeout(() => go('home'), 250); }
      else if (mod === 'altin') { V43.ayarla(m); if (!V51.Altin.acikMi()) V53.Onizleme.baslat(); else V50.Mod.gec('altin'); }
      else { V54.Tema.mod('ogretmen', m); V50.Mod.gec('ogretmen'); }
    } catch (x) { console.warn('[V62] stüdyo', x); }
    V62.uygula();
  };
  S.koleksiyon = () => { if (!O.acik()) O.baslat(); go('profil46'); setTimeout(() => { const k = document.getElementById('kol61'); if (k) k.scrollIntoView({block: 'start'}); }, 300); };
  S.html = function () {
    const ac = O.acik();
    const pal = P.liste().map((x) => `<div class="st62-p"><span class="st62-pm">${V62.paletMaket(x.id, 'gece')}${V62.paletMaket(x.id, 'gunduz')}</span><span class="st62-pt"><b>${e(x.ad)}</b><small>${e(x.ack)} · öğrencide ${x.kosul.tur === 'baslangic' ? 'ilk girişte' : x.kosul.n + '. gün'}</small><span class="st62-pd">${[['elmas', 'Elmas'], ['altin', 'Altın'], ['ogretmen', 'Öğretmen']].map(([md, t]) => `<button type="button" onclick="V62.Studyo.dene('${md}','${x.id}','gunduz')">${t} ☀</button><button type="button" onclick="V62.Studyo.dene('${md}','${x.id}','gece')">${t} ☾</button>`).join('')}</span></span></div>`).join('');
    const rz = KT.filter((x) => x.tur === 'rozet').map((x) => `<span class="st62-r">${G.madalya(x.id, 64, '')}${G.madalya(x.id, 64, x.gizli ? 'gizli' : 'kilit')}<small>${e(x.ad)}</small></span>`).join('');
    const avs = G.KAT.map(([k, t]) => `<span class="st62-ak"><small>${t}</small>${KT.filter((x) => x.tur === 'avatar' && x.kat === k).map((x) => `<span title="${e(x.ad)}">${G.avatar(x.id, 56)}</span>`).join('')}</span>`).join('');
    const cvs = KT.filter((x) => x.tur === 'cerceve').map((x) => `<span class="st62-c">${G.profil('kitap', x.id, 76)}<small>${e(x.ad)}</small></span>`).join('');
    const isl = KT.filter((x) => x.tur === 'isimlik').map((x) => G.isimlik(x.id, 'Ayşe Yılmaz')).join('') + KT.filter((x) => x.tur === 'unvan').map((x) => G.unvan(x.id)).join('');
    return `${V38.edHead('Tasarım Önizleme', 'Bütün ödülleri ve paletleri dene — kayıtlar değişmez', "V38.edGo({k:'',cid:'',mode:''})")}
<div class="st62">
<section class="st62-d ${ac ? 'ac' : ''}"><b>${ac ? 'Önizleme açık' : 'Önizleme kapalı'}</b><span>Önizlemede bütün avatar, çerçeve, rozet, isimlik, unvan ve paletler kilitsiz görünür. Seçimler yalnız bu oturumda tutulur (dk-onizleme62); öğrencinin ya da senin gerçek ödül kaydına (dk-odul61) <b>yazılmaz</b>. Editör çıkışında önizleme de kapanır.</span>
<span class="st62-db">${ac ? '<button type="button" onclick="V62.Onizleme.bitir();V61.Editor.ciz()">Önizlemeyi bitir</button>' : '<button type="button" class="p" onclick="V62.Onizleme.baslat();V61.Editor.ciz()">Önizlemeyi başlat</button>'}<button type="button" onclick="V62.Studyo.koleksiyon()">Koleksiyonu önizlemede aç</button></span></section>
<h3>Renk paletleri · üç mod × gündüz/gece</h3><p class="small">Bir düğmeye dokun: o modun gündüz ya da gece görünümüne geçilir ve palet önizlemede uygulanır. (Gündüz/gece seçimi bu cihazın görünüm ayarıdır, ödül kaydı değildir.)</p><div class="st62-pl">${pal}</div>
<h3>Avatarlar</h3><div class="st62-av">${avs}</div>
<h3>Profil çerçeveleri</h3><div class="st62-cv">${cvs}</div>
<h3>Rozetler · kazanılmış ve kilitli</h3><div class="st62-rz">${rz}</div>
<h3>İsimlikler ve unvanlar</h3><div class="st62-is">${isl}</div>
</div>`;
  };
  try {
    const L0 = V38.edListHTML; V38.edListHTML = function () { const s = V38.ES(); if (s.k === 'onz62') return S.html(); return L0.apply(this, arguments); };
    const H0 = V38.edHomeHTML; V38.edHomeHTML = function () {
      const h = H0.apply(this, arguments);
      const kart = `<button class="ed38-cat" onclick="V38.edGo({k:'onz62',cid:'',mode:''})"><span class="ic">${G.avatar('yildizgulu', 26)}</span><span class="tx"><b>Tasarım Önizleme</b><small>Bütün avatar, çerçeve, rozet ve paletleri üç modda dene · ${O.acik() ? 'önizleme açık' : 'kayıtlar değişmez'}</small></span></button>`;
      return h.replace(/(<section class="ed38-info ed61"><h2>Altın Mod ve kullanıcılar<\/h2><div class="ed38-cats">)/, `$1${kart}`);
    };
    const lo0 = V38.edLogout; V38.edLogout = function () { const r = lo0.apply(this, arguments); O.bitir(true); return r; };
  } catch (x) { console.warn('[V62] stüdyo', x); }
  // önizleme açıkken editör alanı dışında küçük şerit
  S.serit = function () {
    let b = document.getElementById('onz62b');
    if (!O.acik() || view === 'editor') { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'onz62b'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = `<span>Tasarım önizlemesi</span><button type="button" onclick="go('editor');V38.edGo({k:'onz62',cid:'',mode:''})">Stüdyo</button><button type="button" onclick="V62.Onizleme.bitir()">Bitir</button>`;
  };
  const d0 = draw;
  window.draw = draw = function () { const r = d0.apply(this, arguments); try { S.serit(); } catch (x) {} return r; };

  const css = `
.ko62 .kol61-v{display:none}
.ko62-v{display:flex;align-items:center;gap:14px}.ko62-pf{flex:none;margin:-6px}.ko62-vt{display:grid;justify-items:start;gap:6px;min-width:0}.ko62-vt>small{color:var(--p-mut,var(--mut));font-size:.74rem}
.ko62-vr{display:flex;gap:2px}
.ko62-t{scroll-snap-type:x proximity}.ko62-t button{scroll-snap-align:start}
.ko62-h{margin:14px 2px 8px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--p-gold-t,var(--pt,var(--mut)))}
.ko62-n{margin:4px 0 10px;color:var(--p-mut,var(--mut));font-size:.8rem}
.ko62-iz{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.ko62-iz.t-isimlik,.ko62-iz.t-unvan{grid-template-columns:1fr}.ko62-iz.t-palet{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.ko62-k{position:relative;display:grid;justify-items:center;align-content:start;gap:5px;padding:14px 10px 12px;border-radius:18px;border:1px solid var(--p-line,var(--line));
 background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--p-gold,var(--pri)) 10%,transparent),transparent 60%),color-mix(in srgb,var(--p-ink,var(--ink)) 3%,var(--p-card,var(--surface)));
 color:inherit;font:inherit;text-align:center;cursor:pointer;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 8%,transparent),0 8px 18px -14px rgba(0,0,0,.6)}
.ko62-iz.t-isimlik .ko62-k,.ko62-iz.t-unvan .ko62-k{grid-template-columns:auto 1fr;justify-items:start;text-align:left;align-items:center;column-gap:14px}
.ko62-iz.t-isimlik .ko62-g,.ko62-iz.t-unvan .ko62-g{grid-row:span 3}
.ko62-k b{font-size:.86rem}.ko62-k small{font-size:.7rem;color:var(--p-mut,var(--mut));line-height:1.3}
.ko62-k em{font-style:normal;font-size:.66rem;font-weight:800;letter-spacing:.03em;color:var(--p-gold-t,var(--pt))}
.ko62-k.se{border-color:color-mix(in srgb,var(--p-gold,var(--pri)) 70%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--p-gold,var(--pri)) 45%,transparent),0 10px 24px -14px color-mix(in srgb,var(--p-gold,var(--pri)) 70%,transparent)}
.ko62-k.kilit .ko62-g>svg,.ko62-k.kilit .ko62-g>.is62,.ko62-k.kilit .ko62-g>.un62,.ko62-k.kilit .ko62-pm{filter:grayscale(.9) brightness(.7);opacity:.62}
.ko62-k.kilit b{color:var(--p-mut,var(--mut))}
.ko62-g{position:relative;display:grid;place-items:center;min-height:70px}
.ko62-kl{position:absolute;right:-4px;bottom:-2px;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#1A1F2B;color:#fff;box-shadow:0 0 0 2px var(--p-card,var(--surface))}
.ko62-pm{display:flex;gap:6px}
.pm62{position:relative;display:grid;gap:4px;width:64px;padding:6px;border-radius:10px;background:var(--b);border:1px solid var(--c);box-shadow:0 4px 10px -6px rgba(0,0,0,.6)}
.pm62 i{display:block;font-style:normal}.pm62-u{display:flex;gap:3px;align-items:center}.pm62-u b{width:9px;height:9px;border-radius:50%;background:var(--g)}.pm62-u em{flex:1;height:4px;border-radius:2px;background:var(--s);opacity:.6}
.pm62-kr{display:grid;gap:3px;padding:5px;border-radius:6px;background:var(--k);border:1px solid color-mix(in srgb,var(--g) 40%,var(--c))}.pm62-kr b{height:4px;width:70%;border-radius:2px;background:var(--y)}.pm62-kr em{height:3px;border-radius:2px;background:var(--s);opacity:.55}
.pm62-s{display:flex;gap:3px}.pm62-s b{flex:1;height:7px;border-radius:3px;background:var(--k2)}.pm62-s b.on{background:var(--k);box-shadow:inset 0 -2px 0 var(--g)}
.pm62-d{padding:2px 0;border-radius:5px;background:var(--v);color:#fff;font-size:6px;font-weight:800;text-align:center;line-height:1.3;filter:saturate(.9)}
.pm62-n{display:flex;justify-content:space-around;padding:3px;border-radius:6px;background:var(--k)}.pm62-n b{width:6px;height:6px;border-radius:2px;background:var(--s);opacity:.5}.pm62-n b.on{background:var(--g);opacity:1;box-shadow:0 2px 0 -1px var(--g)}
.ko62-sd{display:grid;gap:10px}.ko62-c{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;border:1px solid var(--p-line,var(--line));background:color-mix(in srgb,var(--p-ink,var(--ink)) 3%,transparent)}
.ko62-ci{display:grid;place-items:center;width:46px;height:46px;border-radius:12px;color:#F3DDA6;background:linear-gradient(160deg,#8E6A2E,#3A2A14);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 0 1px #C9A05A}
.ko62-c.kilit .ko62-ci{filter:grayscale(1) brightness(.75)}.ko62-c.hazir{border-color:color-mix(in srgb,var(--p-gold,var(--pri)) 60%,transparent)}
.ko62-c>span:nth-child(2){flex:1}.ko62-c b{display:block;font-size:.9rem}.ko62-c small{color:var(--p-mut,var(--mut));font-size:.76rem}.ko62-c button{min-height:40px;padding:0 18px;border-radius:999px}
.ko62-onz{margin:0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,#3B82F6 14%,transparent);border:1px solid color-mix(in srgb,#3B82F6 40%,transparent);font-size:.82rem}
.ko62-onz button{margin-left:6px;min-height:32px;padding:0 12px;border-radius:999px}
.ko62-on{display:grid;justify-items:center;gap:8px;text-align:center}
.ko62-ob{display:grid;place-items:center;min-height:200px;width:100%;border-radius:20px;background:radial-gradient(80% 70% at 50% 30%,color-mix(in srgb,var(--p-gold,var(--pri)) 18%,transparent),transparent 70%)}
.ko62-ot{margin:0;display:grid}.ko62-ot small{color:var(--p-mut,var(--mut));font-size:.76rem;letter-spacing:.04em}.ko62-ot b{font-size:1.25rem}
.ko62-oa{margin:0;max-width:34ch;color:var(--p-mut,var(--mut))}.ko62-od{margin:0;font-size:.82rem;font-weight:700}.ko62-od.ok{color:var(--p-gold-t,var(--ok))}.ko62-od.kl{display:flex;gap:6px;align-items:center;color:var(--p-mut,var(--mut))}
.ko62-on button.p{min-height:46px;padding:0 22px;border-radius:999px}.ko62-ok{margin:0;font-weight:700}
.ko62-mod{display:grid;gap:8px;width:100%}.ko62-mod button{min-height:46px;border-radius:14px;border:1px solid var(--p-line,var(--line));background:var(--p-card,var(--surface));color:var(--p-ink,var(--ink));font:inherit;font-weight:700}
.ko62-mod button.on{border-color:var(--p-gold,var(--pri));box-shadow:inset 0 0 0 1px var(--p-gold,var(--pri))}
.ko62-pb{display:flex;gap:18px}.ko62-pb>span{display:grid;justify-items:center;gap:6px}.ko62-pb small{color:var(--p-mut,var(--mut))}.ko62-pb .pm62{width:118px;gap:7px;padding:10px;border-radius:14px}.ko62-pb .pm62-d{font-size:9px;padding:4px 0}
.ko62-is{display:grid;gap:14px;justify-items:center}.ko62-isk,.ko62-isa{padding:18px 22px;border-radius:14px}.ko62-isk{background:#14161B}.ko62-isa{background:#F4F1EA}
.is62.b{font-size:1.25rem;padding:8px 22px}.un62.b{font-size:1rem;padding:8px 18px 8px 14px}.ko62-un{padding:20px}
.av62w.pr49-av{width:78px;height:78px;background:none!important;border:0!important;box-shadow:none!important;margin:-6px}
.pr62-ad{display:grid;justify-items:start;gap:5px;margin:2px 0 4px}
.st62{display:grid;gap:12px}.st62 h3{margin:10px 0 0;font-size:1rem}
.st62-d{display:grid;gap:6px;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}.st62-d.ac{border-color:#3B82F6;box-shadow:inset 0 0 0 1px #3B82F6}.st62-d span{font-size:.84rem;color:var(--mut)}
.st62-db{display:flex;flex-wrap:wrap;gap:8px}.st62-db button{min-height:42px;padding:0 14px;border-radius:10px}
.st62-pl{display:grid;gap:10px}.st62-p{display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}
.st62-pm{display:flex;gap:6px;flex:none}.st62-pt{display:grid;gap:4px;min-width:0}.st62-pt small{color:var(--mut);font-size:.76rem}
.st62-pd{display:flex;flex-wrap:wrap;gap:6px}.st62-pd button{min-height:36px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:.76rem;font-weight:700}
.st62-av{display:grid;gap:10px}.st62-ak{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.st62-ak small{width:100%;color:var(--mut);font-size:.76rem}
.st62-cv,.st62-rz{display:flex;flex-wrap:wrap;gap:10px}.st62-c,.st62-r{display:grid;justify-items:center;gap:2px}.st62-r{grid-template-columns:auto auto}.st62-r small{grid-column:span 2}.st62-c small,.st62-r small{font-size:.72rem;color:var(--mut)}
.st62-is{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:14px;border-radius:14px;background:linear-gradient(90deg,#14161B 50%,#F4F1EA 50%)}
#onz62b{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:75;display:flex;align-items:center;gap:6px;padding:4px 4px 4px 12px;border-radius:999px;background:#1D4ED8;color:#fff;font:700 .74rem var(--sans);box-shadow:0 8px 20px -8px rgba(0,0,0,.6)}
#onz62b button{min-height:30px;padding:0 10px;border:0;border-radius:999px;background:rgba(255,255,255,.18);color:#fff;font:inherit;cursor:pointer}
body:has(.v-ov) #onz62b{display:none}
`;
  try { const st = document.createElement('style'); st.id = 'v620-koleksiyon-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
