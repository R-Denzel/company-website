// After the build: writes robots.txt, sitemap.xml and one small HTML file per page (dist/pages/...),
// so search engines and link previews get each page's own title without running any code.
// jubilee/.htaccess serves the files in dist/pages.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { seoPages } = await vite.ssrLoadModule('/src/content/seo.js');
const { SITE_URL } = await vite.ssrLoadModule('/src/content/site.js');
await vite.close();

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const template = readFileSync('dist/index.html', 'utf8');

const replace = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`index.html has no match for ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + escape(value) + after);
};

const render = ({ path, title, description, isHidden }) => {
  let html = template;
  html = replace(html, /(<title>)[^<]*(<\/title>)/, title);
  html = replace(html, /(<meta name="description" content=")[^"]*(")/, description);
  html = replace(html, /(<meta property="og:title" content=")[^"]*(")/, title);
  html = replace(html, /(<meta property="og:description" content=")[^"]*(")/, description);
  html = replace(html, /(<meta property="og:url" content=")[^"]*(")/, SITE_URL + path);
  html = replace(html, /(<link rel="canonical" href=")[^"]*(")/, SITE_URL + path);
  return isHidden ? html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />') : html;
};

for (const page of seoPages) {
  const file = page.path === '/' ? 'dist/index.html' : `dist/pages${page.path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(page));
}

const listed = seoPages.filter((page) => !page.isHidden);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map(({ path }) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Search files written: ${seoPages.length} pages, ${listed.length} in the sitemap.`);
