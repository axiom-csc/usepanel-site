// Static build: no dependencies. `node build.mjs` writes the site to ./dist.
import { rmSync, mkdirSync, writeFileSync, cpSync, readFileSync } from 'node:fs';
import { pages, nav, SITE, EARLY } from './src/pages.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const markSrc = () => '/assets/panel-mark.svg';


// Subpages: each h2 section of a prose block sits on its own sheet. Copy is untouched; only wrappers are added.
const sheetify = (html) => {
  const open = '<div class="narrow prose">';
  let out = '', i = 0;
  for (;;) {
    const a = html.indexOf(open, i);
    if (a < 0) { out += html.slice(i); break; }
    out += html.slice(i, a);
    let depth = 1, j = a + open.length;
    const re = /<\/?div\b[^>]*>/g; re.lastIndex = j;
    let m;
    while ((m = re.exec(html))) { depth += m[0][1] === '/' ? -1 : 1; if (!depth) break; }
    const inner = html.slice(a + open.length, m.index);
    const parts = inner.split(/(?=<h2[\s>])/).filter((x) => x.trim());
    out += '<div class="narrow prose sheets">' + parts.map((x) => `<div class="sheet">${x}</div>`).join('') + '</div>';
    i = m.index + m[0].length;
  }
  return out;
};

// Subpage layout: a sticky "On this page" sidebar built from the section headings, and one reading column.
const slug = (t) => t.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withToc = (html) => {
  if (html.includes('class="plans"')) return `<div class="doc-solo">${html}</div>`;      // pricing keeps its own cards
  const items = [];
  html = html.replace(/(<div class="sheet">|<section class="band"[^>]*>\s*(?:<div class="section-head"><div>)?)<h2([^>]*)>([\s\S]*?)<\/h2>/g, (m, pre, attrs, text) => {
    let id = (attrs.match(/id="([^"]+)"/) || [])[1];
    if (!id) { id = slug(text); attrs += ` id="${id}"`; }
    items.push([id, text.replace(/<[^>]+>/g, '')]);
    return `${pre}<h2${attrs}>${text}</h2>`;
  });
  if (items.length < 3) return `<div class="doc-solo">${html}</div>`;
  const toc = `<aside class="doc-side"><nav class="toc" aria-label="On this page"><p class="toc-h">On this page</p><ol>${items.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav></aside>`;
  return `<div class="doc-layout">${toc}<div class="doc-main">${html}</div></div>`;
};

const layout = (p) => {
  const home = p.path === '/';
  const mark = `<img src="${markSrc(home)}" alt="" width="28" height="28">`;
  const title = p.path === '/' ? p.title : `${p.title} - Panel`;
  const url = SITE + (p.path === '/' ? '/' : p.path);
  const links = nav.map(([h, l]) => `<a href="${h}"${p.path === h ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  return `<!doctype html>
<html lang="en" class="${home ? 'home' : 'docs'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Panel"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/assets/og-image.png">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png"><link rel="icon" href="/assets/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#F7F7F5">
<link rel="stylesheet" href="/assets/site.css">
<link rel="preload" href="/assets/fonts/geist-var.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/${home ? 'home' : 'docs'}.css">
<script type="module" src="/assets/site.js"></script>
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><a class="brand" href="/" aria-label="Panel home">${mark}<span>panel</span></a><nav class="nav" aria-label="Main">${links}</nav><div class="header-controls"><a class="btn" href="https://app.usepanel.dev">Open Dashboard →</a></div></header>
<dialog id="quick-jump" aria-labelledby="search-title"><button type="button" class="close" id="close-search">Esc / Close</button><h2 id="search-title">Jump to Panel</h2><label for="search-input">Find a page or console</label><input id="search-input" type="search" placeholder="Search pages…"><nav aria-label="Quick jump results"><a href="/#demo">Live policy demo</a><a href="/how-it-works#assurance">Assurance stack</a><a href="/#chain">Receipt chain</a><a href="/#verify">Verify it yourself</a><a href="/how-it-works">Architecture and data flow</a><a href="/benchmark">Benchmark</a><a href="/limits">What Panel does not do</a><a href="/pricing">Pricing</a><a href="/design-partners">Design partners</a><a href="/security">Security</a><a href="https://app.usepanel.dev">Dashboard</a></nav></dialog>
<main id="main">${home ? p.body : withToc(sheetify(p.body))}</main>
<footer class="ftr"><div class="in">
<div style="max-width:38ch"><p class="mark"><img src="${markSrc(home)}" alt="" width="30" height="30">panel</p><p style="margin:12px 0 0"><a class="tl" href="https://tenthlook.com" aria-label="A Tenthlook product: tenthlook.com">A product of <img src="/brand/tenthlook-dark.svg" alt="tenthlook." width="93" height="16"></a></p><p style="margin:20px 0 0;color:var(--muted)">&copy; 2026 Panel &middot; Tenthlook</p><p>Questions? <a href="mailto:narensara@usepanel.dev">narensara@usepanel.dev</a></p></div>
<div class="cols"><div><h2>Panel</h2><ul><li><a href="/how-it-works">How it works</a></li><li><a href="/verify">Verify</a></li><li><a href="/benchmark">Benchmark</a></li><li><a href="/evals">Evals</a></li><li><a href="/design-partners">Design partners</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/how-it-works#docs">Docs</a></li><li><a href="https://github.com/tenthlook/panel-firewall">GitHub</a></li></ul></div>
<div><h2>Company</h2><ul><li><a href="https://tenthlook.com">Tenthlook</a></li><li><a href="/security">Security</a></li><li><a href="/privacy">Privacy</a></li><li><a href="${EARLY}">Contact</a></li></ul></div></div>
</div></footer>
</body></html>`;
};

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
cpSync('tenthlook', 'dist', { recursive: true });
cpSync('assets', 'dist/assets', { recursive: true });
cpSync('src/site.css', 'dist/assets/site.css');
cpSync('src/home.css', 'dist/assets/home.css');
cpSync('src/docs.css', 'dist/assets/docs.css');

for (const p of pages) {
  const dir = p.path === '/' ? 'dist' : `dist${p.path}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, layout(p));
}
writeFileSync('dist/404.html', layout({ path: '/404', title: 'Page not found', desc: 'That page does not exist.', body: '<div class="narrow page-head"><h1 class="page-h1">Page not found.</h1><p class="lede" style="margin-left:0">That page does not exist. <a href="/">Back to the home page</a>.</p></div>' }));
mkdirSync('dist/.well-known', { recursive: true });
writeFileSync('dist/.well-known/security.txt', `Contact: mailto:security@tenthlook.com\nExpires: 2027-12-14T00:00:00.000Z\nPreferred-Languages: en\nCanonical: ${SITE}/.well-known/security.txt\nPolicy: ${SITE}/security\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/_headers', `/assets/*\n  Cache-Control: public, max-age=0, must-revalidate\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
console.log(`built ${pages.length + 1} pages -> dist/`);
