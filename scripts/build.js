import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

await mkdir('public/vendor', { recursive: true });
for (const file of ['chart.umd.min.js', 'chart.umd.min.js.map']) {
  await copyFile('node_modules/chart.js/dist/' + file, 'public/vendor/' + file);
}
await copyFile('node_modules/chart.js/LICENSE.md', 'public/vendor/chart-license.txt');

// Gunakan alamat publik yang telah dikonfirmasi pemilik.
const site = process.env.SITE_URL;
if (site) {
  const url = new URL(site);
  if (url.protocol !== 'https:') throw new Error('SITE_URL harus menggunakan HTTPS.');
  const home = url.origin + '/';
  const html = await readFile('public/index.html', 'utf8');
  await writeFile('public/index.html', html.replace(/<!-- canonical -->|<link rel="canonical"[^>]*>/,
    '<link rel="canonical" href="' + home + '">'));
  await writeFile('public/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + home + 'sitemap.xml\n');
  await writeFile('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + home + '</loc></url></urlset>\n');
}
