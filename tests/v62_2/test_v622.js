// V62.2 testleri (depo kökünden): node tests/v62_2/test_v622.js — ekran görüntüleri docs/V62.2_ekran/.
// Sunucu YOK (adres boş). Uygulama yerel http'den açılır; dış adreslere giden her istek kaydedilir ve engellenir.
// Tarayıcı otomasyonu gerçek telefon değildir; Android yedeği köprüsü burada sınanamaz (topla/geriYukle işlevleri sınanır).
const {chromium} = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AC = require('../v51_3/ac513.js');
const F = 'surumler/din-kulturu-platformu-v62.2.html', F0 = 'surumler/din-kulturu-platformu-v62.1.html';
const SH = path.join(ROOT, 'docs', 'V62.2_ekran'); fs.mkdirSync(SH, {recursive: true});
const S = [], HATA = [], DIS = [];
const ok = (ad, k, a) => { const s = a === undefined ? '' : (typeof a === 'string' ? a : JSON.stringify(a)); S.push({ad, ok: !!k, a: s}); console.log((k ? '✔' : '✘') + ' ' + ad + (s ? '  — ' + s.slice(0, 700) : '')); };
const TID = 'TPC-5-1-01', BOL = '5-2026-U01';
// önceki sürümlerden kalmış örnek takip kayıtları (silinmemeli, dönüştürülmemeli, okunmamalı)
const ESKI = {
  dk2: {added: {}, patch: {'Q-ORNEK': {status: 'approved'}}, raw: [], last: {t: TID},
    prog: {'DKAB-5-1-1': {outcomeId: 'DKAB-5-1-1', mastery: 0.4, correct: 2, wrong: 3, lastReviewed: '2026-11-01', nextReview: '2026-11-02'}},
    cards: {'FC-ORNEK': {box: 2, seen: 4, ok: 3, no: 1, last: 'ok', at: 1}}, wrong: {'Q-DKAB-5-0008': {t: TID, at: '2026-11-01'}},
    mt: {[TID]: {at: '2026-11-01', n: 10, ok: 4, wr: 5, bl: 1, mode: 'ogren'}}, tests: [{at: '2026-11-01', n: 20, ok: 9}], gscore: {'G-1': {best: 7}}, ghist: [{id: 'G-1', score: 7}]},
  'dk-ilerleme39': {z: {[TID]: '2026-11-01T10:00:00Z'}, t: {[TID]: {'Q-DKAB-5-0008': 0}}, prog: {}, son: {5: TID}, sonSinif: 5, fav: {s: [5], k: [TID]}},
  'dk-calis45': {v: 1, hedef: 30, gun: {'2026-11-01': 12}, sg: {'2026-11-01': {5: 12}}},
  'dk-olcum61': {v: 1, g: {'2026-11-01': {a: 2, o: 2, s: 600, se: 600, sa: 0, b: {ders: 3}}}},
  'dk-oyun41': {v: 1, oyunlar: {kutuphane: {[BOL]: {v: 1, giris: true, oda: 0, kesif: {'oda1:su': {b: 'Su', m: 'eski keşif', k: '', o: 'Düzen Salonu'}}, cozum: {}, yildiz: {}, puan: {}, sure: 777, bitti: false, bas: '2026-11-01T10:00:00Z', ilk: {'esk:1': 1}, kz: {'DKAB-5-1-1': {d: 2, y: 1}}}}}, ayar: {}}
};
const TAKIP = ['prog', 'cards', 'wrong', 'mt', 'tests', 'gscore', 'ghist'];

(async () => {
  const h2 = AC(fs.readFileSync(path.join(ROOT, F), 'utf8')), h1 = AC(fs.readFileSync(path.join(ROOT, F0), 'utf8'));
  const seeds = (s) => { const o = {}; for (const m of s.matchAll(/<script type="(?:application\/json|text\/plain)" id="([^"]+)">([\s\S]*?)<\/script>/g)) o[m[1]] = crypto.createHash('sha256').update(m[2]).digest('hex'); return o; };
  const degisen = cp.execSync('git status --porcelain surumler/ apk/', {cwd: ROOT}).toString().split('\n').filter((x) => x.trim() && !/v62\.2/.test(x));
  ok('A1 sürüm V62.2, index.html aynı; bütün veri/müzik/görsel/tema blokları V62.1 ile bayt bayt aynı; eski sürüm dosyaları ve APK’lar değişmedi; açık PIN/e-posta yok',
    /V31\.VER="V62\.2"/.test(h2) && fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === fs.readFileSync(path.join(ROOT, F), 'utf8') && JSON.stringify(seeds(h1)) === JSON.stringify(seeds(h2)) && degisen.length === 0 && !/@gmail\.com/.test(h2) && !h2.includes('030792'),
    {seed: Object.keys(seeds(h2)).length, degisen});

  const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Date': new Date().toUTCString()}); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => st.once('listening', r));
  const KOK = 'http://127.0.0.1:' + st.address().port, URL0 = KOK + '/' + F;
  const b = await chromium.launch();
  const cihaz = async (o) => {
    o = Object.assign({w: 390, h: 844, alan: 'normal', ed: false, ls: {}, eski: false}, o || {});
    const ctx = await b.newContext({viewport: {width: o.w, height: o.h}, isMobile: true, hasTouch: true, colorScheme: 'dark', timezoneId: 'Europe/Istanbul'});
    await ctx.route((u) => !String(u).startsWith(KOK), (r) => { DIS.push(r.request().url().slice(0, 80)); r.abort(); });
    const ls = Object.assign({}, o.eski ? Object.fromEntries(Object.entries(ESKI).map(([k, v]) => [k, JSON.stringify(v)])) : {}, o.ls);
    await ctx.addInitScript(([o, ls]) => {
      if (!localStorage.getItem('__s')) {
        localStorage.setItem('__s', '1');
        const L = Object.assign({'dk-lite': '1', 'dk-deneyim39': JSON.stringify({son: o.alan, hatirla: true}), 'dk-rehber517': JSON.stringify({v: 1, otomatik: false}), 'dk-gorunum54': JSON.stringify({v: 1, altin: 1}), 'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 5}}}), 'dk-giris523': JSON.stringify({v: 1, tur: 'misafir'})}, ls);
        for (const k in L) localStorage.setItem(k, L[k]);
      }
      if (o.ed) { sessionStorage.setItem('dk-editor-oturum38', '1'); const iv = setInterval(() => { if (window.V51 && V51.Yonetici) { V51.Yonetici.tamam = () => true; clearInterval(iv); } }, 5); }
      const iv2 = setInterval(() => { if (window.V61 && V61.Odul) { V61.Odul.kutla = () => {}; if (o.altin) { V61.Erisim.durum = () => ({izin: true, neden: 'test'}); } clearInterval(iv2); } }, 5);
    }, [o, ls]);
    const p = await ctx.newPage(); p.on('pageerror', (er) => HATA.push(er.message));
    await p.goto(URL0); await p.waitForTimeout(2300);
    return {p, ctx};
  };
  const kapat = (p) => p.evaluate(() => { try { while (UI._stack && UI._stack.length) UI.close(); } catch (e) {} document.querySelectorAll('.v-ov, #yk518, #sn53').forEach((x) => x.remove()); });
  const bek = (p, ms) => p.waitForTimeout(ms);
  const disk = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), k);
  const gorunur = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => x.offsetParent !== null || getComputedStyle(x).position === 'fixed' && getComputedStyle(x).display !== 'none').length, sel);
  const ILR = /tamamlandı|öğrenildi|oynandı|Bugün \d+\s?\/\s?\d+|Çalışmam|Çalışma Masam|Sınıf sınıf ilerleme|İlerlemem/;
  const metinTara = (p) => p.evaluate((re) => { const R = new RegExp(re); const o = []; document.querySelectorAll('body *').forEach((e) => { if (e.closest('#uye39,#boot36,script,style')) return; const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(); if (t && R.test(t) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') o.push(t.slice(0, 60)); }); return o; }, ILR.source);

  /* ---------- M/C: üç mod açılır; Çalışmam ve ilerleme panelleri yok ---------- */
  {
    const {p, ctx} = await cihaz({eski: true});
    await kapat(p);
    const mem = await p.evaluate(() => ({prog: Object.keys(Store.ov.prog).length, cards: Object.keys(Store.ov.cards).length, wrong: Store.ov.wrong ? Object.keys(Store.ov.wrong).length : 0, mt: Store.ov.mt ? Object.keys(Store.ov.mt).length : 0, t: Object.keys(V39.ilr().t).length, z: Object.keys(V39.ilr().z).length, fav: V39.ilr().fav, son: V39.ilr().son[5], patch: !!Store.get('questions', 'Q-ORNEK') || !!Store.ov.patch['Q-ORNEK']}));
    ok('D1 Eski takip kayıtları okunmuyor (bellekte boş oturum); favoriler, kaldığın yer ve editör yamaları okunuyor', mem.prog + mem.cards + mem.wrong + mem.mt + mem.t + mem.z === 0 && mem.fav && mem.fav.k[0] === TID && mem.son === TID && mem.patch, mem);
    const r = {};
    r.bnav = await p.evaluate(() => [...document.querySelectorAll('nav.bnav button')].filter((x) => x.offsetParent).map((x) => x.textContent.trim()));
    r.home = await metinTara(p); await p.screenshot({path: path.join(SH, 'e01-ana-sayfa.png')});
    for (const [v, a, ad] of [['grade', {g: 5}, 'e02-sinif'], ['games', null, 'e03-oyunlar'], ['profil46', null, 'e04-profilim'], ['cards', {fc: {type: 'grade', id: 5}}, 'e05-kartlar'], ['topic', {t: TID}, 'e06-konu']]) {
      await p.evaluate(([v, a]) => go(v, a || undefined), [v, a]); await bek(p, 700);
      r[v] = await metinTara(p); await p.screenshot({path: path.join(SH, ad + '.png'), fullPage: v === 'profil46'});
    }
    r.yonlen = [];
    for (const v of ['calis45', 'acalis53', 'pilerleme']) { await p.evaluate((v) => go(v), v); await bek(p, 400); r.yonlen.push(await p.evaluate(() => view)); }
    r.gizli = await gorunur(p, '.pr49-ilr, .gh-ring, .fx-prog, .dv54-h, [onclick*="calis45"], [onclick*="acalis53"], [onclick*="pilerleme"], [onclick*="pekbol"]');
    ok('M1 Elmas açılıyor; alt menü 4 bölüm (Ana sayfa · Derslerim · Oyunlar · Profilim)', r.bnav.join() === 'Ana sayfa,Derslerim,Oyunlar,Profilim', r.bnav);
    ok('C1 Çalışmam / Çalışma Masam / Sınıf sınıf ilerleme rotaları ana sayfaya döner', r.yonlen.every((v) => v === 'home'), r.yonlen);
    const kalan = ['home', 'grade', 'games', 'profil46', 'cards', 'topic'].flatMap((k) => (r[k] || []).map((t) => k + ': ' + t));
    ok('C2 Elmas ekranlarında ilerleme yüzdesi, günlük hedef, “öğrenildi/tamamlandı/oynandı” sayacı ve Çalışmam bağlantısı yok', kalan.length === 0 && r.gizli === 0, {kalan, gizli: r.gizli});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz({alan: 'premium', altin: true, eski: true});
    await kapat(p); await p.evaluate(() => V50.Mod.gec('altin')); await bek(p, 1500); await kapat(p);
    const r = {};
    r.view = await p.evaluate(() => view);
    r.nav = await p.evaluate(() => [...document.querySelectorAll('nav.nv40 button, nav.bn50 button')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()));
    r.dunya = await metinTara(p); await p.screenshot({path: path.join(SH, 'a01-koridor.png'), fullPage: true});
    for (const [v, a, ad] of [['psinif', {pg: 5}, 'a02-sinif-merkezi'], ['pders', {pt: TID}, 'a03-ders'], ['profil46', null, 'a04-profilim']]) {
      await p.evaluate(([v, a]) => go(v, a || undefined), [v, a]); await bek(p, 900);
      r[v] = await metinTara(p); await p.screenshot({path: path.join(SH, ad + '.png'), fullPage: v !== 'pders'});
    }
    r.bn = await p.evaluate(() => [...document.querySelectorAll('nav.bn50 button')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()));
    r.yonlen = [];
    for (const v of ['acalis53', 'calis45', 'pilerleme']) { await p.evaluate((v) => go(v), v); await bek(p, 700); r.yonlen.push(await p.evaluate(() => view)); }
    r.gizli = await gorunur(p, '[onclick*="pekbol"], [onclick*="acalis53"], [onclick*="pilerleme"], .pr49-ilr');
    const kalan = ['dunya', 'psinif', 'pders', 'profil46'].flatMap((k) => (r[k] || []).map((t) => k + ': ' + t));
    ok('M2 Altın açılıyor (koridor); menülerde Çalışmam yok; alt menü Koridor · Sınıfım · Oyunlar · Profilim', r.view === 'pdunya' && !r.nav.some((t) => /Çalışma/.test(t)) && r.bn.join() === 'Koridor,Sınıfım,Oyunlar,Profilim', r);
    ok('C3 Altın: Çalışma Masam, İlerlemem, Tekrar Planım, ünite “N/N tamamlandı” çubukları ve konu ilerlemesi yok; kaldırılan rotalar koridora döner', kalan.length === 0 && r.gizli === 0 && r.yonlen.every((v) => v === 'pdunya'), {kalan, yonlen: r.yonlen});
    await ctx.close();
  }
  {
    const {p, ctx} = await cihaz();
    await kapat(p); await p.evaluate(() => go('ogretmen')); await bek(p, 1200);
    const r = await p.evaluate(() => ({og: !!document.querySelector('.og-top'), mod: V50.Mod.aktif()}));
    await p.screenshot({path: path.join(SH, 'o01-ogretmen.png')});
    ok('M3 Öğretmen Modu açılıyor (panel ve yıllık plan aynı)', r.og && r.mod === 'ogretmen', r);
    await ctx.close();
  }

  /* ---------- T: mini test sonucu ve yanlışları gözden geçirme; takip kaydı yazılmaz ---------- */
  {
    const {p, ctx} = await cihaz({eski: true});
    await kapat(p);
    await p.evaluate((t) => go('topic', {t, tab: 'test'}), TID); await bek(p, 800);
    const giris = await p.evaluate(() => { const e = document.querySelector('.card.mt'); return e ? e.innerText : ''; });
    await p.evaluate((t) => { MT.setMode(t, 'sinav'); }, TID); await bek(p, 200);
    await p.click('.mt-go button.p'); await bek(p, 300);
    const N = await p.evaluate((t) => MT.s[t].order.length, TID);
    // 1. soru yanlış, 2. soru doğru, kalanlar boş
    const cvp = await p.evaluate((t) => { const s = MT.s[t]; return s.order.slice(0, 2).map((id) => Store.get('questions', id).answer); }, TID);
    await p.click(`.mt-opts .opt:nth-child(${((cvp[0] + 1) % 4) + 1})`); await p.click('.mt-nav button.p'); await bek(p, 150);
    await p.click(`.mt-opts .opt:nth-child(${cvp[1] + 1})`); await bek(p, 150);
    await p.click('.mt-fin button'); await bek(p, 400);
    const sonuc = await p.evaluate(() => ({stats: [...document.querySelectorAll('.mt-stats b')].map((b) => +b.textContent), rv: document.querySelectorAll('details.mt-rv').length, no: document.querySelectorAll('details.mt-rv.no').length, ok: document.querySelectorAll('details.mt-rv.ok').length, bos: document.querySelectorAll('details.mt-rv.bos').length, btn: [...document.querySelectorAll('.mt-go button')].map((x) => x.textContent.trim())}));
    await p.click('details.mt-rv.no summary'); await bek(p, 200);
    const ac = await p.evaluate(() => { const d = document.querySelector('details.mt-rv.no'); return d.open && /Senin cevabın/.test(d.innerText) && /Doğru cevap/.test(d.innerText); });
    await p.screenshot({path: path.join(SH, 't01-test-sonucu.png'), fullPage: true});
    await p.click('.mt-go button.p'); await bek(p, 300);
    const tekrar = await p.evaluate((t) => MT.s[t].order.length, TID);
    ok('T1 Test sonucu doğru/yanlış/boş gösteriyor; her soru gözden geçirilebiliyor (senin cevabın + doğru cevap + açıklama); “Yanlışları yeniden çöz” aynı testte çalışıyor',
      sonuc.stats.join() === `1,1,${N - 2}` && sonuc.rv === N && sonuc.no === 1 && sonuc.ok === 1 && sonuc.bos === N - 2 && ac && tekrar === 1, {N, sonuc, ac, tekrar});
    ok('T2 Eski “Son sonuç” ve “Yanlışlarımı çöz” geçmişi gösterilmiyor (merkezi geçmiş yok)', !/Son sonuç|Yanlışlarımı çöz/.test(giris), giris.slice(0, 300));
    const d2 = await disk(p, 'dk2'), il = await disk(p, 'dk-ilerleme39'), ca = await disk(p, 'dk-calis45');
    const ayni = TAKIP.every((k) => JSON.stringify(d2[k]) === JSON.stringify(ESKI.dk2[k]));
    ok('D2 Test çözülünce diskteki takip kayıtları (prog, cards, wrong, mt, tests, gscore, ghist; ilerleme39 t/z; günlük sayaç) DEĞİŞMEDİ ve silinmedi; yamalar duruyor',
      ayni && JSON.stringify(il.t) === JSON.stringify(ESKI['dk-ilerleme39'].t) && JSON.stringify(il.z) === JSON.stringify(ESKI['dk-ilerleme39'].z) && JSON.stringify(ca) === JSON.stringify(ESKI['dk-calis45']) && d2.patch['Q-ORNEK'] && il.son[5] === TID,
      {ayni, t: il.t, ca});
    await ctx.close();
  }

  /* ---------- K: tekrar kartları ---------- */
  {
    const {p, ctx} = await cihaz({eski: true});
    await kapat(p);
    await p.evaluate((t) => go('cards', {fc: {type: 'topic', id: t}}), TID); await bek(p, 700);
    const k = await p.evaluate(() => document.getElementById('fx').dataset.k);
    const r = {};
    await p.click('.fx-card'); await bek(p, 300); r.cevir = await p.evaluate(() => document.querySelector('.fx-in').classList.contains('f'));
    r.n = await p.evaluate((k) => FC.S[k].ids.length, k);
    await p.click('.fx-rate3 .r3, .fx-rate .r3'); await bek(p, 200); r.i1 = await p.evaluate((k) => FC.S[k].i, k);
    await p.click('.fx-rate3 .r0, .fx-rate .r0'); await bek(p, 200); r.i2 = await p.evaluate((k) => FC.S[k].i, k);
    await p.click('.fx-nav button:last-child'); await bek(p, 200); r.i3 = await p.evaluate((k) => FC.S[k].i, k);
    await p.click('.fx-opts summary'); await bek(p, 200);
    const once = await p.evaluate((k) => FC.S[k].ids.join(), k);
    await p.click('.fx-tools button'); await bek(p, 200);
    r.karisti = await p.evaluate(([k, o]) => FC.S[k].shuf && FC.S[k].ids.join() !== o, [k, once]);
    r.btn = await p.evaluate(() => [...document.querySelectorAll('.fx-tools button, .fx-ch')].filter((x) => x.offsetParent).map((x) => x.textContent.trim()));
    await p.screenshot({path: path.join(SH, 'k01-kartlar.png'), fullPage: true});
    r.diskCards = JSON.stringify((await disk(p, 'dk2')).cards) === JSON.stringify(ESKI.dk2.cards);
    ok('K1 Kart çevirme, Biliyorum / Tekrar etmeliyim (sonraki karta geçer), Sonraki ve Karıştır çalışıyor', r.cevir && r.i1 === 1 && r.i2 === 2 && r.i3 === 3 && r.karisti, r);
    ok('K2 Kart istatistiği diske yazılmıyor; “Bugün tekrar”, “İlerlemeyi sıfırla” ve öğrenilen kart yüzdesi yok', r.diskCards && !r.btn.some((t) => /Bugün tekrar|İlerlemeyi sıfırla/.test(t)), r.btn);
    await p.reload(); await bek(p, 2300); await kapat(p);
    await p.evaluate((t) => go('cards', {fc: {type: 'topic', id: t}}), TID); await bek(p, 600);
    const yeni = await p.evaluate(() => { const k = document.getElementById('fx').dataset.k, s = FC.S[k]; return {res: s.res, st: FC.st(s.ids[0])}; });
    ok('K3 Uygulama kapanıp açılınca kart oturumu sıfırlanıyor (kart durumu “yeni”)', yeni.st === 'yeni' && yeni.res.ok === 0, yeni);
    await ctx.close();
  }

  /* ---------- L: Kayıp Bilgeliğin Kütüphanesi ---------- */
  {
    const {p, ctx} = await cihaz({alan: 'premium', altin: true, eski: true});
    await kapat(p); await p.evaluate(() => V50.Mod.gec('altin')); await bek(p, 1200); await kapat(p);
    const KX = 'V41.oyunlar.kutuphane';
    const bas = await p.evaluate(() => { const d = V41.kayit().oyunlar.kutuphane['5-2026-U01']; return {sure: d.sure, ilk: Object.keys(d.ilk).length, kz: Object.keys(d.kz).length, kesif: Object.keys(d.kesif)}; });
    await p.evaluate((b) => go('poyna', {oyn: 'kutuphane', obol: b, odevam: 1}), BOL); await bek(p, 1500);
    const gir = await p.$('.o41-gkart .o41-b.p'); if (gir) { await gir.click(); await bek(p, 1500); }
    // bir nesneyi incele (V41 testlerindeki yöntem)
    await p.waitForFunction((K) => !eval(K)._test.kam().anim && !document.querySelector('.o41-panel'), KX, {timeout: 8000}).catch(() => null);
    const hedef = await p.evaluate((K) => { const T = eval(K)._test, o = T.icerik().odalar[T.durum().oda]; const n = o.nes.find((x) => x.not && !T.durum().kesif[o.id + ':' + x.id]); return n && n.id; }, KX);
    await p.evaluate((id) => { const b = document.querySelector(`.o41-nes[data-n="${id}"]`); if (b) b.click(); }, hedef); await bek(p, 900);
    const panel = await p.evaluate(() => !!document.querySelector('.o41-panel'));
    await p.screenshot({path: path.join(SH, 'l01-kutuphane.png')});
    await p.evaluate(() => { const k = document.querySelector('.o41-panel [data-kapat]'); if (k) k.click(); }); await bek(p, 1200);
    const d = (await disk(p, 'dk-oyun41')).oyunlar.kutuphane[BOL];
    ok('L1 Kütüphane açılıyor; bellekte eski süre/ilk deneme/kazanım sayacı yok (0/boş), eski keşif duruyor', bas.sure === 0 && bas.ilk === 0 && bas.kz === 0 && bas.kesif.length === 1, bas);
    ok('L2 Yeni keşif (açılan alan) cihaza yazılıyor; diskteki süre, ilk deneme ve kazanım sayacı ESKİ değerinde kalıyor (yeni süre/istatistik yazılmıyor)',
      panel && Object.keys(d.kesif).length >= 2 && d.sure === 777 && JSON.stringify(d.ilk) === JSON.stringify({'esk:1': 1}) && JSON.stringify(d.kz) === JSON.stringify(ESKI['dk-oyun41'].oyunlar.kutuphane[BOL].kz),
      {hedef, panel, kesif: Object.keys(d.kesif), sure: d.sure, ilk: d.ilk});
    await p.evaluate(() => go('poyun')); await bek(p, 400); await p.reload(); await bek(p, 2500); await kapat(p);
    const d2 = await p.evaluate(() => { const x = V41.kayit().oyunlar.kutuphane['5-2026-U01']; return {kesif: Object.keys(x.kesif).length, sure: x.sure}; });
    ok('L3 Yeniden açılınca keşifler duruyor (kaldığı yerden), süre yeniden sıfırdan', d2.kesif >= 2 && d2.sure === 0, d2);
    await ctx.close();
  }

  /* ---------- O: ödüller, Altın Yolculuk; kullanım ölçümü yok ---------- */
  {
    const {p, ctx} = await cihaz({eski: true});
    await kapat(p);
    const r = await p.evaluate(async () => {
      const o = {}; o.bugun = V61.Yolculuk.ozet().bugunVar; o.odul = !!localStorage.getItem('dk-odul61');
      go('profil46'); await new Promise((r) => setTimeout(r, 900)); o.kol = !!document.getElementById('kol61');
      document.dispatchEvent(new Event('visibilitychange')); V61.Olcum.sure(); V61.Olcum.bolum('games'); o.gonder = await V61.Olcum.gonder();
      return o;
    });
    const olc = await disk(p, 'dk-olcum61');
    ok('O1 Altın Yolculuk bugünü sayıyor, ödül kaydı (dk-odul61) yazılıyor, koleksiyon açılıyor', r.bugun && r.odul && r.kol, r);
    ok('O2 Kullanım ölçümü (dk-olcum61) yazılmıyor ve gönderilmiyor; eski kayıt silinmedi', JSON.stringify(olc) === JSON.stringify(ESKI['dk-olcum61']) && r.gonder.ok === false, {olc, gonder: r.gonder});
    await ctx.close();
  }

  /* ---------- S: sunucusuz; sunucu arayüzü gizli; editör ---------- */
  {
    const {p, ctx} = await cihaz();
    await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900);
    const r = await p.evaluate(() => ({adres: V62.Hizmet.adres(), metin: document.getElementById('app').innerText, kod: !!document.querySelector('.kol61-kod:not([hidden])') && document.querySelector('.kol61-kod').offsetParent !== null, sil: !!document.querySelector('#hz62p .hz62-tehlike'), gz: !!document.querySelector('#hz62p a[href*="gizlilik"]')}));
    await p.locator('#hz62p').screenshot({path: path.join(SH, 's01-gizlilik.png')});
    ok('S1 Sunucu adresi boş; Profilim’de Sunucu ayarı, Google girişi kurulumu, anonim istatistik, sunucu silme düğmeleri ve kullanıcı kodu yok; cihaz verisi silme ve gizlilik bağlantısı var',
      r.adres === '' && !/Sunucu ayarı|Google girişi kurulumu|Anonim kullanım|Sunucudaki|bulut verilerimi|Kullanıcı kodun/.test(r.metin) && !r.kod && r.sil && r.gz, {adres: r.adres, kod: r.kod, sil: r.sil});
    await ctx.close();
    const ED = await cihaz({ed: true});
    const q = ED.p; await kapat(q); await q.evaluate(() => go('editor')); await bek(q, 900);
    const e = await q.evaluate(async () => {
      const o = {}; o.ist = [...document.querySelectorAll('.ed38-cat')].filter((x) => x.offsetParent && /İstatistik/.test(x.textContent)).length;
      V38.edGo({k: 'ist61', cid: '', mode: ''}); await new Promise((r) => setTimeout(r, 400)); o.k = V38.ES().k;
      V38.edGo({k: 'altin61', cid: '', mode: ''}); await new Promise((r) => setTimeout(r, 700));
      const t = document.getElementById('app').innerText; o.altin = /Genel erişim/.test(t); o.ozel = /Kullanıcıya özel|Erişim ver|Engelle/.test(t); o.sunucu = !!document.querySelector('section.hz62') && document.querySelector('section.hz62').offsetParent !== null;
      return o;
    });
    await q.screenshot({path: path.join(SH, 's02-editor-altin.png'), fullPage: true});
    ok('S2 Editör: İstatistikler ekranı, Sunucu bağlantısı ve kullanıcıya özel erişim gizli; Altın Mod genel ayarları duruyor', e.ist === 0 && e.k === '' && e.altin && !e.ozel && !e.sunucu, e);
    await ED.ctx.close();
  }

  /* ---------- Y: Android yedeği (topla/geri yükle) ve hesap paketi ---------- */
  {
    const A = await cihaz({eski: true});
    await kapat(A.p);
    await A.p.evaluate((t) => { go('topic', {t, tab: 'test'}); }, TID); await bek(A.p, 500);
    const snap = await A.p.evaluate(() => V52.Yedek.topla());
    const j = JSON.parse(snap), d = JSON.parse(j.ls.dk2);
    ok('Y1 Android yedeği paketi diskteki kayıtları aynen taşıyor (dondurulmuş takip kayıtları dahil; dönüştürme yok)', TAKIP.every((k) => JSON.stringify(d[k]) === JSON.stringify(ESKI.dk2[k])) && j.ls['dk-odul61'] && j.ls['dk-profil53'], Object.keys(j.ls).length);
    await A.ctx.close();
    const B = await cihaz({ls: {'dk-profil53': JSON.stringify({v: 1, h: {misafir: {sinif: 7}}})}});
    await B.p.evaluate(async (s) => { await V52.Yedek.geriYukle(JSON.parse(s)); }, snap); await B.p.reload(); await bek(B.p, 2500); await kapat(B.p);
    const r = await B.p.evaluate(() => ({sinif: V53.Hesap.sinif(), prog: Object.keys(Store.ov.prog).length, disk: JSON.parse(localStorage.getItem('dk2')).prog, odul: !!localStorage.getItem('dk-odul61')}));
    ok('Y2 Yedekten geri yükleme: sınıf, ödüller geri geliyor; eski takip kayıtları diskte aynen, uygulama onları okumuyor', r.sinif === 5 && r.prog === 0 && JSON.stringify(r.disk) === JSON.stringify(ESKI.dk2.prog) && r.odul, r);
    // hesap değiştirme: V46 paket uygulanınca diskteki değerler yeni arşiv olur, bellek boş kalır
    const h = await B.p.evaluate(() => { V46.Hesap.uygula({dk2: {prog: {X: {correct: 1}}}}); Store.save(); return {mem: Object.keys(Store.ov.prog).length, disk: JSON.parse(localStorage.getItem('dk2')).prog}; });
    ok('Y3 Hesap değişince (V46/V53 paketi) hesabın kayıtları diskte aynen kalıyor, belleğe takip verisi alınmıyor', h.mem === 0 && JSON.stringify(h.disk) === '{"X":{"correct":1}}', h);
    await B.ctx.close();
  }

  /* ---------- P: cihaz verisini silme ---------- */
  {
    const {p, ctx} = await cihaz({eski: true});
    await kapat(p); await p.evaluate(() => go('profil46')); await bek(p, 900);
    await p.click('#hz62p .hz62-tehlike'); await bek(p, 500);
    const metin = await p.evaluate(() => (document.querySelector('.v-ov') || {}).innerText || '');
    await p.screenshot({path: path.join(SH, 'p01-silme-onayi.png')});
    await p.fill('#hz62-c', 'SİL'); await p.click('.v-ov button.p');
    await p.waitForEvent('load', {timeout: 8000}).catch(() => null); await bek(p, 2500);
    const r = await p.evaluate(() => ({dk2: JSON.parse(localStorage.getItem('dk2') || '{}'), ilr: localStorage.getItem('dk-ilerleme39'), calis: localStorage.getItem('dk-calis45'), olcum: localStorage.getItem('dk-olcum61'), oyun: localStorage.getItem('dk-oyun41'), yedek: JSON.parse(localStorage.getItem('dk-yedek522') || 'null')}));
    ok('P1 “Bu cihazdaki bütün verilerimi sil” onayla bütün kayıtları siliyor (takip kayıtları, ödüller, Kütüphane); yedek işareti “silindi”; uyarı Android yedeği sınırını anlatıyor',
      !TAKIP.some((k) => r.dk2[k] && JSON.stringify(r.dk2[k]) !== '{}' && JSON.stringify(r.dk2[k]) !== '[]') && !r.calis && !r.olcum && (!r.oyun || !/kutuphane/.test(r.oyun)) && r.yedek && r.yedek.silindi === 1 && /Ayarları › Google › Yedekleme/.test(metin),
      {dk2: Object.keys(r.dk2), calis: r.calis, olcum: r.olcum, oyun: r.oyun, yedek: r.yedek});
    await ctx.close();
  }

  /* ---------- R: rehber metinleri ---------- */
  {
    const {p, ctx} = await cihaz();
    const r = await p.evaluate(() => { const R = V51.Rehber, s = JSON.stringify(R.TANITIM) + JSON.stringify(R.BOLUM); return {calis: /Çalışmam/.test(s), ilerleme: /İlerlemen/.test(s), grup: R.GRUP.map((g) => g.k)}; });
    ok('R1 Kullanım rehberinde Çalışmam ve “ilerlemeni takip et” anlatımı yok', !r.calis && !r.ilerleme && !r.grup.includes('calis'), r);
    await ctx.close();
  }

  ok('H1 Bütün senaryolarda sayfa hatası yok', HATA.length === 0, HATA.slice(0, 5));
  const YAZI = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, disVeri = DIS.filter((u) => !YAZI.test(u));
  ok('H2 Sunucu adresi boşken uygulama hiçbir hizmete veri göndermiyor (tek dış istek: Google Fonts yazı tipi dosyası; V62.1’de de vardı, kullanıcı verisi taşımaz)', disVeri.length === 0, {veri: [...new Set(disVeri)], yazitipi: [...new Set(DIS.filter((u) => YAZI.test(u)))].length});
  const z1 = fs.statSync(path.join(ROOT, F0)).size, z2 = fs.statSync(path.join(ROOT, F)).size;
  console.log(`Boyut: V62.1 ${z1} bayt → V62.2 ${z2} bayt (${z2 - z1 >= 0 ? '+' : ''}${z2 - z1})`);
  await b.close(); st.close();
  const g = S.filter((x) => x.ok).length;
  fs.writeFileSync(path.join(SH, 'sonuc.json'), JSON.stringify({gecti: g, toplam: S.length, sonuc: S, boyut: {v621: z1, v622: z2}}, null, 1));
  console.log(`\n${g}/${S.length} kontrol geçti`);
  process.exit(g === S.length ? 0 : 1);
})();
