// V62.4 hatırlatma kuralları (depo kökünden): node tests/v62_4/kural.js
// android/.../HatirlatmaKurali.java (Android'e bağlı değil) + tests/v62_4/kural/KuralTest.java masaüstü Java ile derlenir ve çalışır.
// Bu, Android cihaz ya da emülatör testi DEĞİLDİR: AlarmManager, bildirim izni ve bildirimin görünmesi burada sınanmaz.
const cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'kural624-'));
cp.execFileSync('javac', ['-encoding', 'UTF-8', '-d', OUT, path.join(ROOT, 'android/app/src/main/java/tr/dkab/platform/HatirlatmaKurali.java'), path.join(__dirname, 'kural/KuralTest.java')], {stdio: 'inherit'});
const r = cp.spawnSync('java', ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', '-cp', OUT, 'tr.dkab.platform.KuralTest'], {encoding: 'utf8'});
const satir = r.stdout.split('\n');
console.log(satir.filter((l) => !l.startsWith('JSON ')).join('\n'));
const j = (satir.find((l) => l.startsWith('JSON ')) || 'JSON []').slice(5);
const SH = path.join(ROOT, 'docs', 'V62.4_ekran'); fs.mkdirSync(SH, {recursive: true});
fs.writeFileSync(path.join(SH, 'kural.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Masaüstü Java (JVM) — Android cihaz/emülatör değil', sonuc: JSON.parse(j)}, null, 1));
process.exit(r.status);
