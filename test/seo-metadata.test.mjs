import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const siteRoot = process.env.PORTAL_VALIDATION_SITE;
const googleVerificationFile = 'google98fb6ea68a51164e.html';
const googleVerificationSha256 = '2d9789cf16df60763f35943b7c61bb710be76c96836e5d8092d3930128f79ce9';
const publicHtmlPageCount = 423;

function htmlFiles(root) {
  const files = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const target = path.join(root, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(target));
    else if (entry.isFile() && target.endsWith('.html')) files.push(target);
  }
  return files;
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? null;
}

test('Metadados multilíngues, JSON-LD e sitemap cobrem as páginas públicas', {
  skip: !siteRoot && 'PORTAL_VALIDATION_SITE deve apontar para a renderização verificada pelo Ruby',
}, () => {
  const root = path.resolve(siteRoot);
  const renderedHtmlFiles = htmlFiles(root);
  const verificationPath = path.join(root, googleVerificationFile);
  assert.ok(renderedHtmlFiles.includes(verificationPath), 'A verificação Google deve ser publicada na raiz do site.');
  assert.equal(createHash('sha256').update(fs.readFileSync(verificationPath)).digest('hex'), googleVerificationSha256,
    'O nome e os bytes do arquivo de verificação Google devem permanecer intactos.');
  const files = renderedHtmlFiles.filter(file => file !== verificationPath);
  const pages = new Map();

  assert.ok(files.length > 0, 'A renderização deve conter páginas HTML públicas.');
  assert.equal(files.length, publicHtmlPageCount, 'A verificação Google não deve alterar as páginas HTML públicas.');
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    assert.ok(!html.includes(googleVerificationFile), `A verificação Google não deve entrar na navegação/pesquisa editorial em ${file}`);
    const language = html.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1];
    const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/i)?.[0];
    const canonicalUrl = canonical && attribute(canonical, 'href');
    const description = html.match(/<meta\b[^>]*\bname="description"[^>]*>/i)?.[0];
    const social = ['og:title', 'og:description', 'og:type', 'og:site_name', 'og:locale', 'og:url', 'og:image']
      .every(name => new RegExp(`<meta\\b[^>]*\\bproperty="${name}"`).test(html));
    const twitter = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']
      .every(name => new RegExp(`<meta\\b[^>]*\\bname="${name}"`).test(html));
    const scripts = [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];

    assert.ok(language, `lang ausente em ${file}`);
    assert.ok(canonicalUrl?.startsWith('https://'), `canonical absoluto ausente em ${file}`);
    assert.ok(description && attribute(description, 'content')?.trim(), `description ausente em ${file}`);
    assert.ok(social && twitter, `Open Graph ou Twitter Card incompleto em ${file}`);
    assert.equal(scripts.length, 1, `Esperado um bloco JSON-LD em ${file}`);
    const jsonLd = JSON.parse(scripts[0][1]);
    const graph = jsonLd['@graph'];
    assert.ok(Array.isArray(graph), `@graph ausente em ${file}`);
    const types = graph.flatMap(node => Array.isArray(node['@type']) ? node['@type'] : [node['@type']]);
    assert.ok(types.includes('WebSite') && types.includes('WebPage'), `WebSite/WebPage ausente em ${file}`);
    assert.equal(graph.find(node => node['@type'] === 'WebPage').inLanguage, language);

    const alternates = [...html.matchAll(/<link\b[^>]*\brel="alternate"[^>]*>/gi)].map(match => {
      const tag = match[0];
      return [attribute(tag, 'hreflang'), attribute(tag, 'href')];
    }).filter(([code, href]) => code && href);
    pages.set(canonicalUrl, { file, language, alternates });
  }

  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]
    .replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>'));
  assert.ok(!sitemapUrls.some(url => new URL(url).pathname.endsWith(`/${googleVerificationFile}`)),
    'O arquivo de verificação Google não deve ser indexado pelo sitemap.');
  assert.equal(pages.size, publicHtmlPageCount, 'O portal deve manter suas 423 URLs públicas existentes.');
  assert.equal(sitemapUrls.length, pages.size, 'O sitemap deve incluir cada página HTML indexável uma vez.');
  assert.deepEqual([...sitemapUrls].sort(), [...pages.keys()].sort(), 'O sitemap deve usar os canonicals da renderização.');
  for (const [canonicalUrl, page] of pages) {
    for (const [language, alternateUrl] of page.alternates) {
      if (language === 'x-default') continue;
      const target = pages.get(alternateUrl);
      assert.ok(target, `hreflang aponta para página ausente: ${alternateUrl}`);
      assert.ok(target.alternates.some(([code, href]) => code === page.language && href === canonicalUrl),
        `hreflang sem retorno: ${canonicalUrl} -> ${alternateUrl}`);
    }
  }

  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  assert.match(robots, /^User-agent:\s*\*/im);
  assert.match(robots, /^Allow:\s*\//im);
  const sitemapDirective = robots.match(/^Sitemap:\s*(\S+)/im)?.[1];
  assert.ok(sitemapDirective, 'robots.txt deve anunciar o sitemap.');
  assert.equal(new URL(sitemapDirective).origin, new URL(sitemapUrls[0]).origin);
  assert.ok(new URL(sitemapDirective).pathname.endsWith('/sitemap.xml'));
});
