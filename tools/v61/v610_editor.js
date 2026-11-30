/* ===================== V61.0 (3/4): editör — Altın Mod Yönetimi ve İstatistikler =====================
   Editör alanında (V38 PIN + V51.9/V52 yönetici girişi) iki yeni araç: V38.ES().k = 'altin61' | 'ist61'.
   • Altın Mod Yönetimi: herkese aç / genel kilit / ödülle kazanma / ödül sistemi / kullanıcıya özel izin–engel (kullanıcı kodu).
     Kaydet: bu cihaz (dk-altinpol61) + sunucu varsa PUT /api/altin/politika. Sunucu yokken karar yalnız bu cihazda geçerlidir
     ve ekranda açıkça yazar; “Derleme için dışa aktar” dosyası (tools/v61/politika.json) sonraki sürümle herkese ulaşır.
   • İstatistikler: sunucu + editör Google oturumu varsa GET /api/istatistik (bütün kullanıcılar); yoksa YALNIZ BU CİHAZIN
     kayıtları (dk-olcum61) “Bu cihaz” etiketiyle. Örnek ya da sabit sayı gösterilmez. */
(function () {
  if (!window.V61 || typeof V38 === 'undefined' || !V38.edListHTML) return;
  const {e, Erisim: E, Kim: K, Olcum: O, Yolculuk: Y, gn, ga, gunStr} = V61;
  const Ed = V61.Editor = {ist: {aralik: 30, bas: '', bit: '', veri: null, kaynak: '', hata: '', yuk: false}, taslak: null, mesaj: ''};

  /* ---------- Altın Mod Yönetimi ---------- */
  Ed.taslakAl = () => { if (!Ed.taslak) { const p = E.pol(); Ed.taslak = {genel: p.genel, kilit: p.kilit, odulAltin: p.odulAltin, odulSistemi: p.odulSistemi, kullanicilar: Object.assign({}, p.kullanicilar)}; } return Ed.taslak; };
  const anahtar = (k, ad, ack, deger, tehlike) => `<label class="ae61-a${tehlike ? ' t' : ''}"><span><b>${ad}</b><small>${ack}</small></span><input type="checkbox" role="switch" ${deger ? 'checked' : ''} onchange="V61.Editor.ayar('${k}',this.checked)"></label>`;
  Ed.ayar = (k, v) => { const t = Ed.taslakAl(); if (k === 'genel') t.genel = v ? 'acik' : 'kapali'; else t[k] = !!v; Ed.mesaj = ''; Ed.ciz(); };
  Ed.kullanici = (islem) => {
    const i = document.getElementById('ae61-kod'), kod = String(i && i.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z2-9]{8}$/.test(kod)) { UI.toast('Kullanıcı kodu 8 karakter olmalı (örnek: AB2C-D3EF).'); return; }
    const t = Ed.taslakAl(); t.kullanicilar[kod] = islem; Ed.mesaj = ''; Ed.ciz();
  };
  Ed.kaldir = (kod) => { delete Ed.taslakAl().kullanicilar[kod]; Ed.ciz(); };
  Ed.kaydet = async () => {
    const r = await E.kaydet(Ed.taslakAl()); Ed.taslak = null;
    Ed.mesaj = !r.ok ? r.neden : r.sunucu.ok ? 'Kaydedildi: sunucuya yazıldı; bütün kullanıcılar bir sonraki açılışta (en geç 10 dk içinde) bu kararla çalışır.' : 'Bu cihazda kaydedildi. ' + r.sunucu.neden;
    Ed.ciz();
  };
  Ed.vazgec = () => { Ed.taslak = null; Ed.mesaj = ''; Ed.ciz(); };
  Ed.disa = () => {
    const p = E.pol(), j = JSON.stringify({v: 1, t: Date.now(), genel: p.genel, kilit: p.kilit, odulAltin: p.odulAltin, odulSistemi: p.odulSistemi, kullanicilar: p.kullanicilar}, null, 2);
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j], {type: 'application/json'})); a.download = 'politika.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (x) {}
    UI.sheet({title: 'Derleme için politika', body: () => `<p class="small">Bu metni <code>tools/v61/politika.json</code> dosyasına koyup yeni sürüm derlenince karar bütün kullanıcılara uygulanır (sunucu olmadan tek yol).</p><textarea class="ae61-j" readonly rows="10">${e(j)}</textarea>`, footer: () => '<button onclick="UI.close()">Kapat</button>'});
  };
  const KAYNAK = {gomulu: 'uygulamaya gömülü ayar (derleme)', sunucu: 'sunucu', cihaz: 'bu cihazda editör kararı'};
  Ed.altinHTML = function () {
    const p = E.pol(), t = Ed.taslakAl(), d = E.durum(), u = E.adres(), deg = JSON.stringify(t) !== JSON.stringify({genel: p.genel, kilit: p.kilit, odulAltin: p.odulAltin, odulSistemi: p.odulSistemi, kullanicilar: p.kullanicilar});
    const L = Object.entries(t.kullanicilar);
    return `${V38.edHead('Altın Mod Yönetimi', 'Erişim, kilit ve ödül sistemi', "V38.edGo({k:'',cid:'',mode:''})")}
<div class="ae61">
<section class="ae61-d"><b>Şu an geçerli</b><span>Kaynak: ${KAYNAK[p.kaynak] || p.kaynak}${p.t ? ' · ' + new Date(p.t).toLocaleString('tr-TR') : ''}</span>
<span>Sunucu: ${u ? 'bağlı (' + e(u.replace(/^https?:\/\//, '')) + ')' : '<b class="ae61-u">bağlı değil</b> — kararlar yalnız bu cihazda geçerli'}</span>
<span>Bu cihazdaki hesap için Altın: <b>${d.izin ? 'açık' : 'kapalı'}</b> (${{kilit: 'genel kilit', engel: 'kullanıcıya özel engel', genel: 'herkese açık', ozel: 'kullanıcıya özel izin', odul: '15 günlük ödül hakkı', abonelik: 'abonelik', yok: 'hak yok'}[d.neden]})</span></section>
<section class="ae61-k"><h3>Genel erişim</h3>
${anahtar('genel', 'Altın Mod herkese açık', 'Açıkken bütün kullanıcılar Altın Mod’a girer.', t.genel === 'acik')}
${anahtar('kilit', 'Genel kilit', 'Açıkken kimse Altın Mod’a giremez — ödülle hak kazananlar da. Kazanılmış haklar SİLİNMEZ; kilit kalkınca geri gelir.', t.kilit, true)}
<h3>Ödül sistemi</h3>
${anahtar('odulAltin', 'Ödülle Altın Mod kazanma', '15 gün art arda giriş → 16. gün Altın Mod. Kapalıyken yeni kullanıcılar ödülle kazanamaz; kazanmış olanların hakkı durur.', t.odulAltin)}
${anahtar('odulSistemi', 'Ödül sistemi çalışsın', 'Kapalıyken hiçbir ödül (palet, rozet, sandık, Altın) verilmez; giriş günleri yine kaydedilir, kazanılanlar saklı kalır.', t.odulSistemi)}
<h3>Kullanıcıya özel</h3>
<p class="small">Öğrencinin kullanıcı kodu Profilim › Koleksiyonum’un altında yazar. Özel engel genel açıklığı da geçersiz kılar; genel kilit her şeyden önce gelir.</p>
<div class="ae61-ku"><input id="ae61-kod" maxlength="9" placeholder="AB2C-D3EF" aria-label="Kullanıcı kodu" autocomplete="off" spellcheck="false"><button type="button" onclick="V61.Editor.kullanici('ver')">Erişim ver</button><button type="button" onclick="V61.Editor.kullanici('engel')">Engelle</button></div>
${L.length ? `<ul class="ae61-l">${L.map(([k, v]) => `<li><b>${k.slice(0, 4)}-${k.slice(4)}</b><span class="${v}">${v === 'ver' ? 'Erişim verildi' : 'Engellendi'}</span><button type="button" onclick="V61.Editor.kaldir('${k}')">Kaldır</button></li>`).join('')}</ul>` : '<p class="small mut">Kullanıcıya özel kayıt yok.</p>'}
<div class="ae61-b"><button type="button" class="p" ${deg ? '' : 'disabled'} onclick="V61.Editor.kaydet()">Kaydet</button>${deg ? '<button type="button" onclick="V61.Editor.vazgec()">Vazgeç</button>' : ''}<button type="button" onclick="V61.Editor.disa()">Derleme için dışa aktar</button></div>
${Ed.mesaj ? `<p class="ae61-m" role="status">${e(Ed.mesaj)}</p>` : ''}</section>
<section class="ae61-d"><b>Erişim türleri ayrı tutulur</b><span>1) genel kilit · 2) kullanıcıya özel engel · 3) herkese açık · 4) kullanıcıya özel izin · 5) 15 günlük ödül hakkı (kalıcı) · 6) abonelik (henüz yok; ileride eklenecek, ödül haklarından ayrı).</span>
<span>Ödül hakkı öğrencinin kendi kaydındadır (dk-odul61; Google hesabı ve sunucu varsa hesaba bağlı).</span></section>
<section class="ae61-d"><b>Önemli: güvenlik sınırı</b><span>Bu uygulama sunucusuz çalışırken kilit ve ödüller cihaz üzerinde denetlenir; kararlılığı ve hile koruması sınırlıdır (ayrıntı: V61.0 raporu). Bütün kullanıcılara anında uygulanan kilit ve güvenilir istatistik için sunucu kurulmalıdır (docs/KURULUM_SUNUCU_VE_APK.md).</span></section>
</div>`;
  };

  /* ---------- İstatistikler ---------- */
  // yerel (bu cihaz) istatistik — sunucu yanıtıyla aynı biçim
  Ed.yerel = function (bas, bit) {
    const r = O.oku(), bg = gunStr(), bn = gn(bg), G = [];
    for (let n = gn(bas); n <= gn(bit); n++) { const g = ga(n), d = r.g[g]; G.push({gun: g, aktif: d ? 1 : 0, yeni: 0, acilis: d ? d.a : 0, oturum: d ? d.o : 0, sure: d ? d.s : 0}); }
    const tum = Object.keys(r.g).sort(), ilk = tum[0] || bg; const yG = G.find((x) => x.gun === ilk); if (yG && yG.aktif) yG.yeni = 1;
    const ara = (a, b) => tum.some((g) => gn(g) >= a && gn(g) <= b) ? 1 : 0;
    const bol = {}; let se = 0, sa = 0; tum.filter((g) => g >= bas && g <= bit).forEach((g) => { const d = r.g[g]; Object.entries(d.b || {}).forEach(([k, n]) => { bol[k] = (bol[k] || 0) + n; }); se += d.se; sa += d.sa; });
    const top = G.reduce((s, g) => ({o: s.o + g.oturum, s: s.s + g.sure}), {o: 0, s: 0}), gunSay = G.filter((x) => x.aktif).length;
    let sn = 0; try { sn = V53.Hesap.sinif(); } catch (x) {}
    return {bugun: bg, aralik: {bas, bit}, genel: {toplam: tum.length ? 1 : 0, kayitli: K.hesap() !== 'misafir' ? 1 : 0, bugunAktif: r.g[bg] ? 1 : 0, bugunYeni: ilk === bg ? 1 : 0, aktif7: ara(bn - 6, bn), aktif30: ara(bn - 29, bn)},
      gunluk: G, ortalamaSure: top.o ? Math.round(top.s / top.o) : 0, bolumler: bol, mod: {elmasSure: se, altinSure: sa, kullaniciElmas: se ? 1 : 0, kullaniciAltin: sa ? 1 : 0},
      sinif: sn && gunSay ? {[sn]: 1} : {}, geriDonus: {kullanici: gunSay ? 1 : 0, ikiGunVeFazla: gunSay >= 2 ? 1 : 0, oran: gunSay ? (gunSay >= 2 ? 100 : 0) : 0},
      karsilastir: {son7: ara(bn - 6, bn), onceki7: ara(bn - 13, bn - 7), son30: ara(bn - 29, bn), onceki30: ara(bn - 59, bn - 30)}};
  };
  Ed.aralikHesap = () => { const s = Ed.ist, bg = gunStr(); if (s.aralik === 'ozel' && s.bas && s.bit) return [s.bas, s.bit]; const n = +s.aralik || 30; return [ga(gn(bg) - n + 1), bg]; };
  Ed.yukle = async function () {
    const s = Ed.ist, [bas, bit] = Ed.aralikHesap(), u = E.adres(); let o = {}; try { o = V46.Hesap.oku(); } catch (x) {}
    s.hata = '';
    if (u && o.oturum) {
      s.yuk = true; Ed.ciz();
      try { const r = await fetch(u + '/api/istatistik?bas=' + bas + '&bit=' + bit, {headers: {Authorization: 'Bearer ' + o.oturum}}); const j = await r.json(); if (r.status !== 200) throw new Error(j.hata || r.status); s.veri = j; s.kaynak = 'sunucu'; }
      catch (x) { s.hata = 'Sunucudan alınamadı: ' + (x.message || x) + ' — aşağıda yalnız bu cihazın kayıtları var.'; s.veri = Ed.yerel(bas, bit); s.kaynak = 'cihaz'; }
      s.yuk = false;
    } else { s.veri = Ed.yerel(bas, bit); s.kaynak = 'cihaz'; }
    Ed.ciz();
  };
  Ed.aralik = (a) => { Ed.ist.aralik = a; if (a !== 'ozel') Ed.yukle(); else Ed.ciz(); };
  Ed.ozelUygula = () => { const b = document.getElementById('ist61-b').value, t = document.getElementById('ist61-t').value; if (!b || !t || b > t) { UI.toast('Başlangıç bitişten önce olmalı.'); return; } Ed.ist.bas = b; Ed.ist.bit = t; Ed.yukle(); };
  const sn = (s) => (s < 60 ? s + ' sn' : s < 3600 ? Math.round(s / 60) + ' dk' : (s / 3600).toFixed(1).replace('.', ',') + ' sa');
  const kut = (ad, v, alt) => `<div class="is61-k"><small>${ad}</small><b>${v}</b>${alt ? `<span>${alt}</span>` : ''}</div>`;
  // tek seri sütun grafiği (tek renk; değerler ipucunda ve tabloda)
  const sutun = (baslik, G, alan, bicim) => {
    const W = 600, H = 150, n = G.length, mx = Math.max(1, ...G.map((g) => g[alan])), bw = W / n, f = bicim || ((v) => v);
    const t = (g) => g.gun.slice(8, 10) + '.' + g.gun.slice(5, 7);
    const ad = Math.ceil(n / 8), etk = G.map((g, i) => (n <= 10 || (i % ad === 0 && n - 1 - i >= ad * 0.6) || i === n - 1) ? `<text x="${(i + 0.5) * bw}" y="${H + 14}" text-anchor="middle">${t(g)}</text>` : '').join('');
    const bar = G.map((g, i) => { const h = g[alan] ? Math.max(2, (H - 4) * g[alan] / mx) : 0; return `<g class="is61-c"><rect class="is61-h" x="${i * bw}" y="0" width="${bw}" height="${H}"/>${h ? `<rect class="is61-b" x="${i * bw + Math.min(2, bw * 0.15)}" y="${H - h}" width="${Math.max(1, bw - Math.min(4, bw * 0.3))}" height="${h}" rx="${Math.min(4, bw / 3)}"/>` : ''}<title>${t(g)}: ${f(g[alan])}</title></g>`; }).join('');
    return `<figure class="is61-g"><figcaption><b>${baslik}</b><small>en yüksek ${f(mx === 1 && !G.some((g) => g[alan]) ? 0 : mx)}</small></figcaption><svg viewBox="0 -6 ${W} ${H + 22}" preserveAspectRatio="none" role="img" aria-label="${baslik}"><line class="is61-ax" x1="0" y1="${H}" x2="${W}" y2="${H}"/>${bar}${etk}</svg>
<details><summary>Tablo</summary><table><thead><tr><th>Gün</th><th>${baslik}</th></tr></thead><tbody>${G.map((g) => `<tr><td>${t(g)}</td><td>${f(g[alan])}</td></tr>`).join('')}</tbody></table></details></figure>`;
  };
  const yatay = (baslik, L, bicim) => { const mx = Math.max(1, ...L.map((x) => x[1])), f = bicim || ((v) => v); return `<figure class="is61-y"><figcaption><b>${baslik}</b></figcaption>${L.length ? L.map(([a, v]) => `<div class="is61-yr"><span>${e(a)}</span><i><b style="width:${(100 * v / mx).toFixed(1)}%"></b></i><em>${f(v)}</em></div>`).join('') : '<p class="small mut">Bu aralıkta kayıt yok.</p>'}</figure>`; };
  const BOLAD = {ana: 'Ana sayfa', ders: 'Dersler', oyun: 'Oyunlar', calis: 'Çalışma', atlas: 'Bilgi Atlası / Bağlantılar', sd: 'Sureler ve Dualar', profil: 'Profil ve ayarlar', arama: 'Arama'};
  Ed.istHTML = function () {
    const s = Ed.ist; if (!s.veri && !s.yuk) { setTimeout(Ed.yukle, 0); }
    const v = s.veri, sec = (a, t) => `<button type="button" aria-pressed="${String(s.aralik) === String(a)}" class="${String(s.aralik) === String(a) ? 'on' : ''}" onclick="V61.Editor.aralik(${a === 'ozel' ? "'ozel'" : a})">${t}</button>`;
    let govde = '<p class="small">Yükleniyor…</p>';
    if (v) {
      const g = v.genel, toplamMod = v.mod.elmasSure + v.mod.altinSure, ust = Object.entries(v.bolumler).sort((a, b) => b[1] - a[1]).map(([k, n]) => [BOLAD[k] || k, n]);
      const kars = (a, b) => (b ? (a >= b ? '+' : '') + Math.round(100 * (a - b) / b) + '%' : (a ? 'önceki dönem 0' : '—'));
      govde = `<section class="is61-ks">${kut(s.kaynak === 'sunucu' ? 'Toplam kayıtlı kullanıcı' : 'Bu cihazda Google hesabı', g.kayitli)}${kut('Toplam kullanıcı', g.toplam)}${kut('Bugün aktif', g.bugunAktif)}${kut('Bugün yeni', g.bugunYeni)}${kut('Son 7 gün aktif', g.aktif7)}${kut('Son 30 gün aktif', g.aktif30)}</section>
<h3 class="is61-bs">Günlük kullanım</h3>
${sutun('Günlük aktif kullanıcı (tekil)', v.gunluk, 'aktif')}${sutun('Günlük yeni kullanıcı', v.gunluk, 'yeni')}${sutun('Uygulama açılışı', v.gunluk, 'acilis')}${sutun('Oturum', v.gunluk, 'oturum')}
<section class="is61-ks">${kut('Ortalama oturum süresi', sn(v.ortalamaSure), 'toplam süre ÷ oturum')}${kut('Tekrar dönme oranı', v.geriDonus.oran + '%', `${v.geriDonus.ikiGunVeFazla} / ${v.geriDonus.kullanici} kullanıcı en az 2 farklı günde`)}${kut('Son 7 gün / önceki 7', `${v.karsilastir.son7} / ${v.karsilastir.onceki7}`, kars(v.karsilastir.son7, v.karsilastir.onceki7))}${kut('Son 30 gün / önceki 30', `${v.karsilastir.son30} / ${v.karsilastir.onceki30}`, kars(v.karsilastir.son30, v.karsilastir.onceki30))}</section>
<h3 class="is61-bs">Kullanıcı davranışları</h3>
${yatay('En çok kullanılan bölümler (giriş sayısı)', ust)}
${yatay('Elmas ve Altın kullanım süresi', toplamMod ? [['Elmas Mod', v.mod.elmasSure], ['Altın Mod', v.mod.altinSure]] : [], (x) => sn(x) + ' · %' + Math.round(100 * x / toplamMod))}
<p class="small mut">Altın’ı kullanan kullanıcı: ${v.mod.kullaniciAltin} · Elmas’ı kullanan: ${v.mod.kullaniciElmas}</p>
${yatay('Sınıflara göre kullanıcı (seçilen sınıf)', Object.entries(v.sinif).sort((a, b) => a[0] - b[0]).map(([k, n]) => [k + '. sınıf', n]))}`;
    }
    const [bas, bit] = Ed.aralikHesap();
    return `${V38.edHead('İstatistikler ve Kullanıcı Analizi', s.kaynak === 'sunucu' ? 'Kaynak: sunucu veritabanı (bütün kullanıcılar)' : 'Kaynak: yalnız bu cihaz', "V38.edGo({k:'',cid:'',mode:''})")}
<div class="is61">
${s.kaynak !== 'sunucu' ? `<p class="is61-u" role="note"><b>Sunucu bağlı değil.</b> Bütün kullanıcıların istatistiği yalnız merkezi bir sunucuyla toplanabilir. Aşağıdaki sayılar YALNIZ BU CİHAZIN gerçek kayıtlarıdır (bir cihaz = bir kullanıcı).</p>` : ''}
${s.hata ? `<p class="is61-u">${e(s.hata)}</p>` : ''}
<div class="is61-a" role="group" aria-label="Tarih aralığı">${sec(7, '7 gün')}${sec(30, '30 gün')}${sec(90, '90 gün')}${sec('ozel', 'Özel')}</div>
${s.aralik === 'ozel' ? `<div class="is61-o"><label>Başlangıç <input type="date" id="ist61-b" value="${e(s.bas || bas)}"></label><label>Bitiş <input type="date" id="ist61-t" value="${e(s.bit || bit)}"></label><button type="button" onclick="V61.Editor.ozelUygula()">Uygula</button></div>` : ''}
<p class="small mut">${bas.split('-').reverse().join('.')} – ${bit.split('-').reverse().join('.')} · Günlük aktif kullanıcı tekildir: aynı kullanıcının aynı gün birden çok girişi bir sayılır; açılışlar ayrı gösterilir.</p>
${govde}
<p class="small mut">Toplanan veri anonimdir: hesap özeti ya da cihazın rastgele kimliği, gün, açılış/oturum sayısı, süre, bölüm sayıları, seçilen sınıf. Ad, e-posta, konum toplanmaz.</p>
</div>`;
  };

  Ed.ciz = () => { try { if (view === 'editor') draw(); } catch (x) {} };
  const L0 = V38.edListHTML;
  V38.edListHTML = function () { const s = V38.ES(); if (s.k === 'altin61') return Ed.altinHTML(); if (s.k === 'ist61') return Ed.istHTML(); return L0.apply(this, arguments); };
  const H0 = V38.edHomeHTML;
  V38.edHomeHTML = function () {
    let h = H0.apply(this, arguments);
    h = h.replace('Altın henüz öğrencilere ve öğretmenlere açık değil (“Çok yakında”).', 'Öğrenci erişimi Altın Mod Yönetimi’nden yönetilir (15 günlük Altın Yolculuk, genel açma ve kilit).');
    const d = E.pol();
    return h + `<section class="ed38-info ed61"><h2>Altın Mod ve kullanıcılar</h2><div class="ed38-cats">
<button class="ed38-cat" onclick="V61.Editor.taslak=null;V38.edGo({k:'altin61',cid:'',mode:''})"><span class="ic">${V61.Odul.ik('kilit', 22)}</span><span class="tx"><b>Altın Mod Yönetimi</b><small>${d.kilit ? 'GENEL KİLİT AÇIK' : d.genel === 'acik' ? 'Herkese açık' : 'Ödülle açılıyor'} · ödül sistemi ${d.odulSistemi ? 'çalışıyor' : 'durduruldu'}</small></span></button>
<button class="ed38-cat" onclick="V61.Editor.ist.veri=null;V38.edGo({k:'ist61',cid:'',mode:''})"><span class="ic">${V61.Odul.ik('istikrar', 22)}</span><span class="tx"><b>İstatistikler ve Kullanıcı Analizi</b><small>${E.adres() ? 'Sunucu verisi' : 'Sunucu bağlı değil · yalnız bu cihaz'}</small></span></button>
</div></section>`;
  };

  const css = `
.ae61,.is61{display:grid;gap:14px}
.ae61-d{display:grid;gap:4px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}.ae61-d span{font-size:.84rem;color:var(--mut)}.ae61-u{color:#B45309}
.ae61-k{display:grid;gap:8px;padding:14px;border-radius:16px;border:1px solid var(--line);background:var(--surface)}.ae61-k h3{margin:8px 0 0;font-size:.95rem}
.ae61-a{display:flex;align-items:center;gap:14px;min-height:56px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);cursor:pointer}.ae61-a span{flex:1}.ae61-a b{display:block}.ae61-a small{display:block;color:var(--mut);font-size:.78rem}
.ae61-a.t{border-color:color-mix(in srgb,#B91C1C 40%,var(--line))}.ae61-a input{width:46px;height:26px;flex:none;accent-color:var(--pri)}
.ae61-ku{display:flex;flex-wrap:wrap;gap:8px}.ae61-ku input{flex:1 1 180px;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;letter-spacing:.06em;text-transform:uppercase}
.ae61-ku button,.ae61-b button{min-height:44px;padding:0 14px;border-radius:10px}
.ae61-l{list-style:none;margin:0;padding:0;display:grid;gap:6px}.ae61-l li{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:10px;border:1px solid var(--line)}.ae61-l b{letter-spacing:.06em}.ae61-l span{flex:1;font-size:.8rem}.ae61-l .engel{color:#B91C1C}.ae61-l .ver{color:#15803D}
.ae61-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.ae61-m{margin:0;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--pri) 10%,transparent);font-size:.86rem}
.ae61-j{width:100%;font:.8rem ui-monospace,monospace}
.is61-u{margin:0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,#F59E0B 14%,var(--surface));border:1px solid color-mix(in srgb,#F59E0B 40%,var(--line));font-size:.86rem}
.is61-a{display:flex;gap:6px;flex-wrap:wrap}.is61-a button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:600}
.is61-a button.on{border-color:var(--pri);box-shadow:inset 0 0 0 1px var(--pri)}
.is61-o{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.is61-o label{display:grid;font-size:.8rem;color:var(--mut)}.is61-o input{min-height:42px;border-radius:10px;border:1px solid var(--line);padding:0 8px;background:var(--bg);color:var(--ink)}
.is61-ks{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.is61-k{display:grid;gap:2px;padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}.is61-k small{color:var(--mut);font-size:.76rem}.is61-k b{font-size:1.5rem;line-height:1.15}.is61-k span{font-size:.72rem;color:var(--mut)}
.is61-bs{margin:6px 0 0;font-size:1rem}
.is61-g,.is61-y{margin:0;padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}.is61-g figcaption,.is61-y figcaption{display:flex;justify-content:space-between;gap:8px;margin-bottom:6px}.is61-g figcaption small{color:var(--mut);font-size:.76rem}
.is61-g svg{display:block;width:100%;height:170px;overflow:visible}.is61-g text{font-size:10px;fill:var(--mut)}
.is61-b{fill:var(--pri)}.is61-h{fill:transparent}.is61-c:hover .is61-h{fill:color-mix(in srgb,var(--ink) 6%,transparent)}.is61-ax{stroke:var(--line);stroke-width:1}
.is61-g details{margin-top:6px;font-size:.8rem}.is61-g table{width:100%;border-collapse:collapse}.is61-g td,.is61-g th{padding:3px 6px;border-bottom:1px solid var(--line);text-align:left}
.is61-yr{display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:8px;align-items:center;margin:6px 0;font-size:.84rem}.is61-yr i{display:block;height:10px;border-radius:5px;background:color-mix(in srgb,var(--ink) 8%,transparent);overflow:hidden}
.is61-yr i b{display:block;height:100%;border-radius:5px;background:var(--pri)}.is61-yr em{font-style:normal;color:var(--mut);font-size:.78rem;white-space:nowrap}
`;
  try { const st = document.createElement('style'); st.id = 'v610-editor-css'; st.textContent = css; document.head.appendChild(st); } catch (x) {}
})();
