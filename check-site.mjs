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
  'href="https://parentpeak.de"',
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
console.log('Parentpeak website checks passed.');
