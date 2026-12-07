// V62.5 Google kimlik belgesi doğrulayıcısı (depo kökünden): node tests/v62_5/kimlik.js
// android/.../GoogleKimlik.java (yalnız java.* + org.json) masaüstü Java ile derlenir; test anahtarıyla imzalanmış SAHTE belgelerle sınanır.
// Gerçek Google belgesi, Credential Manager penceresi ve Android cihaz burada YOK (bunlar gerçek telefonda denenmeli).
// org.json Android'de hazır gelir; masaüstü için Maven Central'dan indirilir (tests/v62_5/.lib/, depoda değil).
const cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
const LIB = path.join(__dirname, '.lib'), JAR = path.join(LIB, 'json-20240303.jar');
if (!fs.existsSync(JAR)) { fs.mkdirSync(LIB, {recursive: true}); cp.execFileSync('curl', ['-sSfL', '-o', JAR, 'https://repo1.maven.org/maven2/org/json/json/20240303/json-20240303.jar']); }
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'kimlik625-'));
cp.execFileSync('javac', ['-encoding', 'UTF-8', '-cp', JAR, '-d', OUT, path.join(ROOT, 'android/app/src/main/java/tr/dkab/platform/GoogleKimlik.java'), path.join(__dirname, 'kimlik/KimlikTest.java')], {stdio: 'inherit'});
const JW = path.join(OUT, 'google-jwks.json');
try { cp.execFileSync('curl', ['-sSf', '--max-time', '15', '-o', JW, 'https://www.googleapis.com/oauth2/v3/certs']); } catch (e) { console.log('Google anahtar listesi indirilemedi (K21 atlanır).'); }
const r = cp.spawnSync('java', ['-Dstdout.encoding=UTF-8', '-Dfile.encoding=UTF-8', '-cp', OUT + path.delimiter + JAR, 'tr.dkab.platform.KimlikTest', JW], {encoding: 'utf8'});
const satir = (r.stdout || '').split('\n');
console.log(satir.filter((l) => !l.startsWith('JSON ')).join('\n')); if (r.stderr) console.error(r.stderr.split('\n').filter((l) => !/JAVA_TOOL_OPTIONS/.test(l)).join('\n'));
const j = (satir.find((l) => l.startsWith('JSON ')) || 'JSON []').slice(5);
const SH = path.join(ROOT, 'docs', 'V62.5_ekran'); fs.mkdirSync(SH, {recursive: true});
fs.writeFileSync(path.join(SH, 'kimlik.json'), JSON.stringify({tarih: new Date().toISOString(), not: 'Masaüstü Java (JVM), test anahtarıyla imzalanmış sahte belgeler — gerçek Google belgesi ya da Android cihaz değil', sonuc: JSON.parse(j)}, null, 1));
process.exit(r.status);
