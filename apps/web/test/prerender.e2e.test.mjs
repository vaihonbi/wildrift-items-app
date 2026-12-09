import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';

const dist = new URL('../dist/', import.meta.url).pathname;
const itemsDir = join(dist, 'items');

describe('SEO prerender output', () => {
  test('generates an HTML page for every item', () => {
    const itemDirectories = readdirSync(itemsDir, { withFileTypes: true }).filter((entry) =>
      entry.isDirectory(),
    );
    assert.equal(itemDirectories.length, 177);
    assert.ok(existsSync(join(itemsDir, 'deaths-dance', 'index.html')));
    assert.ok(existsSync(join(itemsDir, 'trinity-force', 'index.html')));
  });

  test('renders crawlable content and metadata for an item', () => {
    const html = readFileSync(join(itemsDir, 'deaths-dance', 'index.html'), 'utf8');
    assert.match(html, /<html lang="vi">/);
    assert.match(html, /<title>Vũ Điệu Tử Thần/);
    assert.match(html, /rel="canonical" href="[^"]+\/items\/deaths-dance"/);
    assert.match(html, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
    assert.match(html, /rel="icon" href="\/favicon\.ico"/);
    assert.match(html, /rel="manifest" href="\/site\.webmanifest"/);
    assert.match(html, /application\/ld\+json/);
    assert.match(html, /Vũ Điệu Tử Thần/);
    assert.match(html, /Thiêu Đốt/);
    assert.match(html, /Công thức ghép/);
  });

  test('generates the item index, sitemap, and robots policy', () => {
    assert.ok(existsSync(join(itemsDir, 'index.html')));
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<url>/g) || []).length, 178);
    assert.match(sitemap, /\/items\/deaths-dance/);
    assert.match(sitemap, /\/items\/trinity-force/);

    const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
    assert.doesNotMatch(robots, /Disallow: \/api\//);
    assert.match(robots, /Sitemap:/);
  });

  test('ships the catalog locally without API item calls', () => {
    const catalog = JSON.parse(readFileSync(join(dist, 'data', 'items-index.json'), 'utf8'));
    const detail = JSON.parse(
      readFileSync(join(dist, 'data', 'items', 'deaths-dance.json'), 'utf8'),
    );
    assert.equal(catalog.items.length, 177);
    assert.equal(detail.icon_url, '/assets/items/deaths-dance.webp');
    assert.match(detail.passive_vi, /Thiêu Đốt/);
    assert.ok(!existsSync(join(dist, 'effect_highlights_preview.json')));
    const assets = readdirSync(join(dist, 'assets')).filter((file) => file.endsWith('.js'));
    const bundle = assets
      .map((file) => readFileSync(join(dist, 'assets', file), 'utf8'))
      .join('\n');
    assert.doesNotMatch(bundle, /\/api\/items/);
  });
});
