import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const dataDir = join(root, 'public', 'data');
const siteUrl = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
const categoryLabels = {
  boots: 'Giày',
  defense: 'Phòng thủ',
  magic: 'Phép thuật',
  physical: 'Vật lý',
  support: 'Hỗ trợ',
  other: 'Khác',
  'retired wild rift': 'Bị loại bỏ',
};
const tierLabels = {
  basic: 'Cơ bản',
  intermediate: 'Trung cấp',
  upgraded: 'Nâng cấp',
  'auto-upgrade': 'Tự nâng cấp',
};

const esc = (value) =>
  String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const jsonQuote = (value) => JSON.stringify(value ?? '');

async function assetTags() {
  const index = await readFile(join(dist, 'index.html'), 'utf8');
  return [...index.matchAll(/<link[^>]+stylesheet[^>]*>|<script type="module"[^>]*><\/script>/g)]
    .map((match) => match[0])
    .join('');
}

function effectBlocks(text) {
  return String(text || '')
    .split(/(?=(?:Duy nhất|Độc nhất)\s*[–-])/i)
    .filter((part) => part.trim())
    .map((part) => `<p class="effect-line">${esc(part.trim())}</p>`)
    .join('');
}

function recipeTree(item, seen = new Set()) {
  const slug = item.slug || '';
  if (seen.has(slug)) return '';
  const nextSeen = new Set(seen).add(slug);
  const components = item.components || [];
  if (!components.length) return '';
  const children = components
    .map(
      (child) =>
        `<li><a href="/items/${esc(child.slug)}">${esc(child.name_vi || child.name_en)}</a> <span>×${Number(child.quantity || 1)} · ${Number(child.cost || 0).toLocaleString('en-US')} vàng</span>${recipeTree(child, nextSeen)}</li>`,
    )
    .join('');
  return `<ul class="seo-recipe">${children}</ul>`;
}

function page(title, description, canonical, body, jsonLd, tags) {
  const icons =
    '<link rel="icon" href="/favicon.ico" sizes="32x32" type="image/x-icon"/><link rel="icon" href="/icon-32.png" sizes="32x32" type="image/png"/><link rel="shortcut icon" href="/favicon.ico" type="image/x-icon"/><link rel="icon" href="/favicon.svg" type="image/svg+xml"/><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180"/><link rel="apple-touch-icon-precomposed" href="/apple-touch-icon.png"/><link rel="manifest" href="/site.webmanifest"/><meta name="apple-mobile-web-app-title" content="WR Database"/><meta name="theme-color" content="#101211"/>';
  return `<!doctype html><html lang="vi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><meta name="description" content="${esc(description)}"/><meta name="robots" content="index,follow"/><link rel="canonical" href="${esc(canonical)}"/>${icons}<title>${esc(title)}</title><script type="application/ld+json">${jsonLd}</script>${tags}</head><body><div id="root">${body}</div></body></html>`;
}

const header = (title) =>
  `<header class="topbar"><a class="brand-mark" href="/items">WR</a><div><div class="eyebrow">WILD RIFT DATABASE</div><h1>${esc(title)}</h1></div><div class="patch-pill">PATCH 7.3g</div></header>`;

function renderItem(item, tags) {
  const displayName = item.name_vi || item.name_en;
  const categoryName = categoryLabels[item.category] || item.category || 'Trang bị';
  const tierName = tierLabels[item.tier] || item.tier || '';
  const description = `Thông tin ${displayName} trong Wild Rift: chỉ số, nội tại, kích hoạt và công thức ghép.`;
  const stats = String(item.stats_vi || '')
    .split(/\n|,\s*/)
    .filter((line) => line.trim())
    .map((line) => `<li>${esc(line.trim())}</li>`)
    .join('');
  const recipe = recipeTree(item);
  const upgrades = (item.upgrades || [])
    .map(
      (upgrade) =>
        `<li><a href="/items/${esc(upgrade.slug)}">${esc(upgrade.name_vi || upgrade.name_en)}</a></li>`,
    )
    .join('');
  const passive = item.passive_vi
    ? `<section class="detail-section"><h3>Nội tại</h3><div class="effects-list">${effectBlocks(item.passive_vi)}</div></section>`
    : '';
  const active = item.active_vi
    ? `<section class="detail-section"><h3>Kích hoạt</h3><div class="effects-list">${effectBlocks(item.active_vi)}</div></section>`
    : '';
  const build = recipe
    ? `<section class="detail-section"><h3>Công thức ghép</h3><p>Giá ghép: ${Number(item.combine_cost || 0).toLocaleString('en-US')} vàng</p>${recipe}</section>`
    : '';
  const upgradeHtml = upgrades
    ? `<section class="detail-section"><h3>Nâng cấp thành</h3><ul class="seo-links">${upgrades}</ul></section>`
    : '';
  const body = `${header('Chi tiết trang bị')}<main class="content detail-page"><a class="back-link" href="/items">← Tất cả trang bị</a><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/items">Trang bị</a><span>›</span><a href="/items?category=${esc(item.category)}">${esc(categoryName)}</a><span>›</span><span>${esc(displayName)}</span></nav><article class="detail-card"><div class="detail-header"><img src="${esc(item.icon_url)}" alt="${esc(displayName)} icon"/><div><p class="eyebrow">${esc(categoryName)} · ${esc(tierName)}</p><h2>${esc(displayName)}</h2><p class="english-name">${esc(item.name_en)}</p><span class="cost">🪙 ${Number(item.cost || 0).toLocaleString('en-US')}</span></div></div><section class="detail-section"><h3>Chỉ số</h3><ul class="seo-stats">${stats}</ul></section>${passive}${active}${build}${upgradeHtml}</article></main>`;
  const jsonLd = `{"@context":"https://schema.org","@type":"WebPage","name":${jsonQuote(displayName)},"url":${jsonQuote(`${siteUrl}/items/${item.slug}`)},"description":${jsonQuote(description)},"isPartOf":{"@type":"WebSite","name":"Wild Rift Database","url":${jsonQuote(siteUrl)}}}`;
  return page(
    `${displayName} – Chỉ số, nội tại, công thức | Wild Rift`,
    description,
    `${siteUrl}/items/${item.slug}`,
    body,
    jsonLd,
    tags,
  );
}

const index = JSON.parse(await readFile(join(dataDir, 'items-index.json'), 'utf8'));
const items = await Promise.all(
  index.items.map(async (item) => ({
    ...item,
    ...JSON.parse(await readFile(join(dataDir, 'items', `${item.slug}.json`), 'utf8')),
  })),
);
const tags = await assetTags();
const itemDir = join(dist, 'items');
await mkdir(itemDir, { recursive: true });

for (const item of items) {
  const target = join(itemDir, item.slug, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, renderItem(item, tags));
}

const listLinks = items
  .map(
    (item) =>
      `<li><a href="/items/${esc(item.slug)}">${esc(item.name_vi || item.name_en)}</a></li>`,
  )
  .join('');
const listBody = `${header('Tra cứu trang bị')}<main class="content"><section class="hero"><div><p class="eyebrow">ITEM ENCYCLOPEDIA</p><h2>Tra cứu trang bị Wild Rift</h2><p class="hero-copy">Chỉ số, nội tại, kích hoạt và công thức ghép trang bị Tốc Chiến.</p></div></section><section class="detail-section seo-index"><h2>Danh sách trang bị</h2><ul class="seo-links">${listLinks}</ul></section></main>`;
const listLd = `{"@context":"https://schema.org","@type":"ItemList","name":"Trang bị Wild Rift","numberOfItems":${items.length},"itemListElement":[${items.map((item, index) => `{"@type":"ListItem","position":${index + 1},"url":${jsonQuote(`${siteUrl}/items/${item.slug}`)},"name":${jsonQuote(item.name_vi || item.name_en)}}`).join(',')}]}`;
await writeFile(
  join(itemDir, 'index.html'),
  page(
    'Tra cứu trang bị Wild Rift – Chỉ số, nội tại và công thức ghép',
    'Danh sách trang bị Wild Rift với chỉ số, nội tại, kích hoạt và công thức ghép.',
    `${siteUrl}/items`,
    listBody,
    listLd,
    tags,
  ),
);

const urls = [`${siteUrl}/items`, ...items.map((item) => `${siteUrl}/items/${item.slug}`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${esc(url)}</loc></url>`).join('')}</urlset>`;
await writeFile(join(dist, 'sitemap.xml'), sitemap);
await writeFile(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
);
console.log({ generated_items: items.length, output: itemDir, site_url: siteUrl });
