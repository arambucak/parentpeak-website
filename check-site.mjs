import { access, readFile } from 'node:fs/promises';

const requiredFiles = [
  'index.html',
  'style.css',
  'script.js',
  'robots.txt',
  'sitemap.xml',
  'assets/app-icon.png',
  'assets/screens/de/01_home.webp',
  'assets/screens/en/01_home.webp',
  'assets/screens/tr/01_home.webp',
  'assets/store/badge-appstore.svg',
  'assets/store/badge-googleplay.png',
  'assets/store/qr_appstore.png',
  'assets/store/qr_googleplay.png',
  'app/index.html',
  'f/index.html',
  'presse/index.html',
  'presse/texte/01-Gastbeitrag-DE.docx',
  'presse/qr/QR-App-Artikel-Text.png',
];

await Promise.all(requiredFiles.map((file) => access(new URL(file, import.meta.url))));

const html = await readFile(new URL('index.html', import.meta.url), 'utf8');
const requiredSnippets = [
  '<html lang="de">',
  '<link rel="canonical" href="https://parentpeak.com/">',
  'assets/screens/de/01_home.webp',
  'https://apps.apple.com/app/parentpeak/id6831707635',
  'https://play.google.com/store/apps/details?id=com.parentpeak.app',
  'id="features"',
  'id="philosophie"',
  'id="sicherheit"',
  'href="https://app.parentpeak.com"',
];

for (const snippet of requiredSnippets) {
  if (!html.includes(snippet)) {
    throw new Error(`Missing required website marker: ${snippet}`);
  }
}

if (/UG \(haftungsbeschränkt\)|komplett kostenlos|DSGVO-konform|Open Source Transparenz|14 Tage|Keine Kreditkarte/i.test(html)) {
  throw new Error('Found an outdated or unsupported public claim.');
}

const script = await readFile(new URL('script.js', import.meta.url), 'utf8');
if (/Beta-Tester|TestFlight|beta tester|Join the beta/i.test(html + script)) {
  throw new Error('Found outdated beta wording; the app is live in the stores.');
}
// Ehrlichkeit: solange Premium nicht startet, nichts "für immer" versprechen.
if (/für immer kostenlos|Basis dauerhaft|free forever|Free, always|pour toujours|para siempre|per sempre|kalıcı olarak ücretsiz|her dem belaş|مجانية دائمًا/i.test(html + script)) {
  throw new Error('Found a "free forever" promise; Premium is planned, keep pricing honest.');
}
const pressPage = await readFile(new URL('presse/index.html', import.meta.url), 'utf8');
if (/komplett kostenlos|DSGVO-konform|für immer kostenlos|free forever|kalıcı olarak ücretsiz|Beta-Tester|TestFlight/i.test(pressPage)) {
  throw new Error('Press page contains an unsupported or outdated claim.');
}
if (/0163|\+49163|tel:/i.test(pressPage)) {
  throw new Error('Press page must not show a private phone number.');
}
for (const snippet of ['parentpeak.com/app?src=koepru', 'partner@parentpeak.de', 'keine Rechtsberatung']) {
  if (!pressPage.includes(snippet)) throw new Error(`Press page misses: ${snippet}`);
}
const qrPage = await readFile(new URL('app/index.html', import.meta.url), 'utf8');
for (const snippet of ['https://api.parentpeak.com/go/scan', 'https://apps.apple.com/app/parentpeak/id6831707635', 'https://play.google.com/store/apps/details?id=com.parentpeak.app', 'noindex']) {
  if (!qrPage.includes(snippet)) throw new Error(`QR page misses: ${snippet}`);
}
const invitePage = await readFile(new URL('f/index.html', import.meta.url), 'utf8');
for (const snippet of ['noindex', 'parentpeak://friend/', 'src=einladung', 'https://apps.apple.com/app/parentpeak/id6831707635', 'https://play.google.com/store/apps/details?id=com.parentpeak.app']) {
  if (!invitePage.includes(snippet)) throw new Error(`Invite page misses: ${snippet}`);
}
if (/für immer kostenlos|free forever|komplett kostenlos|DSGVO-konform|geprüft|sicher/i.test(invitePage)) {
  throw new Error('Invite page contains an unsupported claim.');
}
const aasa = JSON.parse(await readFile(new URL('.well-known/apple-app-site-association', import.meta.url), 'utf8'));
if (!aasa.applinks?.details?.[0]?.appIDs?.includes('3735V8U6N2.com.parentpeak.app')) {
  throw new Error('apple-app-site-association must list 3735V8U6N2.com.parentpeak.app');
}
const assetlinks = JSON.parse(await readFile(new URL('.well-known/assetlinks.json', import.meta.url), 'utf8'));
const androidTarget = assetlinks[0]?.target;
if (androidTarget?.package_name !== 'com.parentpeak.app' || !(androidTarget?.sha256_cert_fingerprints ?? []).every((fp) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fp)) || (androidTarget?.sha256_cert_fingerprints ?? []).length < 2) {
  throw new Error('assetlinks.json must list com.parentpeak.app with a SHA-256 fingerprint');
}
console.log('Parentpeak website checks passed.');
