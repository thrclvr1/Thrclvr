/* ===================== V62.6: Editör verisi ↔ kullanıcı verisi ayrımı · içerik havuzu / onaylı / yayımlanmış =====================
   KÖK NEDEN (V62.1–V62.5): “Bu cihazdaki bütün verilerimi sil” (V62.Hizmet.cihazSilOnay) localStorage'ın tamamını (yalnız __* hariç)
   ve V38 IndexedDB'sinin bütün anahtarlarını (ed dahil) siliyordu. Editör onay kayıtları (dk38/kv › ed), yayımlanan içerik yamaları
   (dk2 › patch), yayın kuralı (dk-yayin51) ve editör şifresi (dk-editor-pin38 → ilk şifreye dönüş) de gidiyordu. Uygulama yeniden
   açılınca kuyruk sayıları gömülü içerik havuzundan yeniden hesaplandığı için ilk hâline (215 / 254 / 223 / 0 / 0) dönüyordu.
   V62.6:
     • Kullanıcı verisi silinirken editör verisi korunur: EV.LS anahtarları, dk2'nin içerik yamaları (EV.DK2: patch, added, raw,
       dataVersion, migrationLog) ve IndexedDB › ed. Öğrenci ilerlemesi, ayarlar, ödüller, giriş ve öğretmen kayıtları silinir.
     • Editör verisi yalnız editör oturumunda “Onay ve yayın kayıtlarını sıfırla” ile silinir: önce her yayın ED.unpublish ile
       birebir geri alınır (ders içeriği yayın öncesi hâline döner; gömülü havuza dokunulmaz), sonra onay kayıtları ve yayın kuralı silinir.
     • Üç katman editör ana sayfasında ayrı gösterilir: içerik havuzu (uygulamaya gömülü), editör onaylı (bu cihaz), yayımlanan
       (bu cihazda · uygulama paketiyle herkese). Onay ≠ herkese yayın.
     • Merkezi yayın (sunucusuz): editör “Yayın paketini dışa aktar” ile JSON alır; paket tools/v62_6/yayin626.json olarak
       derlemeye konunca <script id="seed-yayin626"> içinde gömülür ve her cihazda açılışta gömülü havuza uygulanır (EV.uygula). */
(function () {
  if (typeof V38 === 'undefined' || !V38.ED || typeof Store === 'undefined') return;
  const V62 = window.V62 = window.V62 || {};
  const ED = V38.ED, EV = V62.EdVeri = {};
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

  /* ---------- 1. hangi kayıt editörün? ---------- */
  EV.LS = ['dk-editor-pin38', 'dk-editor-pin38-v1-yedek515', 'dk-editor-kilit38', 'dk-editor-gecmis515',   // editör hesabı, kilit, giriş geçmişi
    'dk-yayin51', 'dk-yp51', 'dk-icerik54', 'dk-altinpol61', 'dk-bildirim48-ed', 'dk-rel', 'dk-km',         // editör kararları ve içerik araçları
    'dk-yonetici52', 'dk38-ed', 'dk38-editor-geri-yukleme-oncesi'];
  EV.DK2 = ['patch', 'added', 'raw', 'dataVersion', 'migrationLog'];   // dk2 içinde yalnız editör/yönetim araçlarının yazdığı alanlar
  EV.IDB = ['ed'];
  EV.korunur = (k) => EV.LS.includes(k);
  EV.oncesi = function () {
    try { const d = JSON.parse(localStorage.getItem('dk2') || 'null'); if (!d || typeof d !== 'object') return null; const o = {}; EV.DK2.forEach((k) => { if (d[k] !== undefined) o[k] = d[k]; }); return o; } catch (x) { return null; }
  };
  EV.sonrasi = function (o) {
    try { if (o && ((o.patch && Object.keys(o.patch).length) || (o.added && Object.keys(o.added).length) || (o.raw && o.raw.length))) localStorage.setItem('dk2', JSON.stringify(o)); } catch (x) {}
  };

  /* ---------- 2. merkezi yayın paketi (derlemede gömülü) ---------- */
  EV.merkez = (() => { try { const j = JSON.parse((document.getElementById('seed-yayin626') || {}).textContent || 'null'); return j && j.v === 1 && Array.isArray(j.kayitlar) ? j : {v: 1, kayitlar: []}; } catch (x) { return {v: 1, kayitlar: []}; } })();
  EV.merkezSayi = 0;
  EV.uygula = function () {
    let n = 0;
    (EV.merkez.kayitlar || []).forEach((k) => {
      const c = k && k.c; if (!ED.COLS.includes(c) || typeof COL === 'undefined' || !COL[c]) return;
      const L = SEED[COL[c].f]; const r = Array.isArray(L) && L.find((x) => x.id === k.id); if (!r) return;
      const f = k.fields || {};
      ED.FIELDS[c].forEach((a) => { if (Object.prototype.hasOwnProperty.call(f, a) && f[a] !== null) r[a] = f[a]; });
      if (c === 'outcomeLinks') Object.assign(r, {status: 'onaylandı', matchedBy: 'editor'});
      else { r.status = 'published'; r.dogrulama = Object.assign({}, r.dogrulama || {}, {editorOnayi: 'onaylandi', editorTarihi: k.at || '', merkez626: true}); }
      r.merkez626 = {vid: k.vid || '', at: k.at || ''};
      n++;
    });
    EV.merkezSayi = n;
    if (n) { try { Store._v++; ED.inval(); } catch (x) {} }
    return n;
  };
  EV.uygula();

  /* ---------- 3. sayılar: üç katman ---------- */
  EV.katman = function () {
    const havuz = {}; let toplam = 0;
    ED.COLS.forEach((c) => { havuz[c] = (SEED[COL[c].f] || []).length; toplam += havuz[c]; });
    const I = (V38.mem.ed && V38.mem.ed.items) || {};
    const k = {onay: 0, red: 0, duzeltme: 0, yayin: 0};
    Object.values(I).forEach((it) => { if (it.state === 'onay') k.onay++; if (it.state === 'red') k.red++; if (it.state === 'duzeltme') k.duzeltme++; if (it.published) k.yayin++; });
    return {havuz, toplam, karar: k, merkez: EV.merkezSayi, kayit: Object.keys(I).length, yer: V38.store || ''};
  };
  EV.kartHTML = function () {
    const s = EV.katman(), n = ED.counts();
    return `<section class="ek626" aria-labelledby="ek626-h"><h2 id="ek626-h">Bu sayılar nereden geliyor?</h2>
<dl class="ek626-l">
<div><dt>1 · İçerik havuzu <small>uygulamanın içinde, her cihazda aynı</small></dt><dd><b>${s.toplam}</b> kayıt · konu ${s.havuz.topics} · soru ${s.havuz.questions} · kart ${s.havuz.flashcards} · kazanım eşleşmesi ${s.havuz.outcomeLinks}</dd>
<dd class="ek626-a">Bekleyen sayıları (${n.bekleyen} onay · ${n.kaynak} kaynak · ${n.eslesme} eşleşme) bu havuzdaki taslak/inceleme kayıtlarından her açılışta yeniden hesaplanır; sabit değildir. Bir kayda karar verince kuyruğundan çıkar.</dd></div>
<div><dt>2 · Editör kararları <small>yalnız bu telefonda (${e(s.yer)})</small></dt><dd><b>${s.karar.onay}</b> onaylı · ${s.karar.red} reddedilen · ${s.karar.duzeltme} düzeltme bekleyen</dd>
<dd class="ek626-a">Uygulama kapanıp açılınca korunur. “Bütün verilerimi sil” bunları silmez.</dd></div>
<div><dt>3 · Öğrenciye yayımlanan</dt><dd><b>${s.karar.yayin}</b> bu telefonda · <b>${s.merkez}</b> uygulama paketiyle herkese</dd>
<dd class="ek626-a">“Yayımla” onaylı sürümü <b>yalnız bu telefondaki</b> öğrenci ekranına yazar. Ortak sunucu olmadığı için başka telefonlara ulaşmaz. Herkese ulaşması için yayın paketini dışa aktar; paket yeni uygulama sürümüne eklenince herkese gider.</dd></div>
</dl>
<p class="ek626-uy"><b>Onay, herkese yayın değildir.</b> Onay yalnız editör durumunu değiştirir; öğrenci ekranı “Yayımla” ile, yalnız bu telefonda değişir.</p>
<div class="v38-acts"><button class="v38-b" type="button" onclick="V62.EdVeri.paketAktar()">${V38.svg('dl', 18)} Yayın paketini dışa aktar (JSON)</button><button class="v38-b v38-danger" type="button" onclick="V62.EdVeri.sifirlaAc()">Onay ve yayın kayıtlarını sıfırla</button></div></section>`;
  };
  const h0 = V38.edHomeHTML;
  V38.edHomeHTML = function () {
    const h = h0.apply(this, arguments), k = EV.kartHTML();
    return h.includes('<section class="ed38-info">') ? h.replace('<section class="ed38-info">', k + '<section class="ed38-info">') : h + k;
  };

  /* ---------- 4. yayın paketi ---------- */
  EV.paket = function () {
    const I = (V38.mem.ed && V38.mem.ed.items) || {}, L = [];
    Object.values(I).forEach((it) => {
      if (!it.published || it.state !== 'onay') return;
      const v = ED.ver(it, it.published.vid); if (!v) return;
      L.push({c: it.c, id: it.id, vid: v.vid, at: it.published.at, baslik: it.title, fields: V38.clone(v.fields)});
    });
    return {v: 1, uygulama: (typeof V31 !== 'undefined' ? V31.VER : ''), t: new Date().toISOString(), adet: L.length, kayitlar: L};
  };
  EV.paketAktar = function () {
    if (!V38.edOk()) return;
    const p = EV.paket();
    if (!p.adet) { UI.toast('Yayımlanmış içerik yok; dışa aktarılacak bir şey yok.'); return; }
    V38.download('dkab-yayin-paketi-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(p, null, 1));
    UI.toast(p.adet + ' yayın dışa aktarıldı. Herkese ulaşması için yeni uygulama sürümüne eklenmeli.');
  };

  /* ---------- 5. editör verisini sıfırlama (yalnız editör) ---------- */
  EV.sifirlaAc = function () {
    if (!V38.edOk()) return;
    const s = EV.katman();
    UI.sheet({title: 'Onay ve yayın kayıtları sıfırlansın mı?', body: () => `<p>Bu işlem <b>geri alınamaz</b>. Bu telefondaki:</p>
<ul class="v624-l"><li><b>${s.kayit} editör kaydı</b><small>${s.karar.onay} onay, ${s.karar.red} ret, ${s.karar.duzeltme} düzeltme kararı, sürümler, notlar ve işlem geçmişi</small></li>
<li><b>${s.karar.yayin} yayın</b><small>Her biri önce birebir geri alınır: öğrenci ekranındaki içerik yayımlanmadan önceki hâline döner.</small></li>
<li><b>Yayın kuralı</b><small>Sıkı yayın ayarı geçiş dönemine döner.</small></li></ul>
<p class="small">Silinmeyenler: gömülü içerik havuzu ve ders içerikleri, ${s.merkez} uygulama paketi yayını, editör hesabın ve şifren, öğrenci verileri. Önce <b>Editör kayıtlarını yedekle (JSON)</b> ile yedek alman önerilir.</p>
<p class="small">Onaylamak için kutuya <b>SİL</b> yaz.</p><input id="ek626-c" class="hz62-in" autocomplete="off" aria-label="Onay: SİL yaz">`,
      footer: () => '<button class="p hz62-tehlike" type="button" onclick="V62.EdVeri.sifirla()">Sıfırla</button><button type="button" onclick="UI.close()">Vazgeç</button>'});
  };
  EV.sifirla = async function (onayli) {
    if (!V38.edOk()) return false;
    if (!onayli && ((document.getElementById('ek626-c') || {}).value || '').trim().toLocaleUpperCase('tr-TR') !== 'SİL') { UI.toast('Onay için SİL yaz.'); return false; }
    const I = (V38.mem.ed && V38.mem.ed.items) || {};
    let geri = 0;
    Object.values(I).forEach((it) => { if (it.published) { try { if (ED.unpublish(it.c, it.id, 'Onay ve yayın kayıtları sıfırlandı', true)) geri++; } catch (x) {} } });
    V38.mem.ed = {v: 1, items: {}, log: []};
    try { await V38.put('ed'); } catch (x) {}
    try { localStorage.removeItem('dk-yayin51'); } catch (x) {}
    try { Store.save(); ED.inval(); if (typeof IDX !== 'undefined') IDX = null; } catch (x) {}
    try { V51.EdPin.log('editor-sifirlama', geri + ' yayın geri alındı'); } catch (x) {}
    try { UI.close(); } catch (x) {}
    UI.toast('Onay ve yayın kayıtları sıfırlandı. ' + geri + ' yayın geri alındı.');
    try { V38.edGo({k: '', cid: '', mode: ''}); } catch (x) {}
    return geri;
  };
  try { V51.EdPin.OLAY['editor-sifirlama'] = 'Onay ve yayın kayıtları sıfırlandı'; } catch (x) {}

  /* ---------- 6. “Bütün verilerimi sil” metni ---------- */
  const A4 = V62.Ayar4;
  if (A4 && Array.isArray(A4.SILINIR)) {
    const i = A4.SILINIR.findIndex((x) => /Öğretmen ve editör/.test(x[0]));
    if (i >= 0) A4.SILINIR[i] = ['Öğretmen kayıtları (varsa)', 'Bu cihazdaki öğretmen planları ve notları.'];
    A4.KORUNUR626 = 'Silinmeyenler: ders içerikleri, sureler ve dualar; bu telefon editör olarak kullanıldıysa editör hesabı, onay kararları ve yayımlanan içerik düzeltmeleri (bunlar yalnız editör oturumunda “Onay ve yayın kayıtlarını sıfırla” ile silinir).';
    const vh0 = A4.veriHTML;
    if (vh0) A4.veriHTML = function () { return vh0.apply(this, arguments).replace('<p class="small mut">Ders içerikleri, sureler ve dualar uygulamanın parçasıdır; silinmez.</p>', `<p class="small mut">${A4.KORUNUR626}</p>`); };
    const H = V62.Hizmet;
    if (H && H.cihazSil) {
      const cs0 = H.cihazSil;
      H.cihazSil = function () {
        const r = cs0.apply(this, arguments);
        setTimeout(() => { try { document.querySelectorAll('.v-ov p.small').forEach((p) => { if (p.textContent === 'Uygulama ilk kurulduğu hâle döner. Ders içerikleri silinmez.') p.textContent = 'Uygulama ilk kurulduğu hâle döner. ' + A4.KORUNUR626; }); } catch (x) {} }, 0);
        return r;
      };
    }
  }
})();
