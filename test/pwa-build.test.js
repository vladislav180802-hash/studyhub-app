import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { build } from 'vite';

test('GitHub Pages build uses subfolder paths and serves modules offline despite Vary: Origin', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'studyhub-pwa-'));
  const previous = process.env.VITE_BASE_PATH;
  process.env.VITE_BASE_PATH = '/studyhub-app/';
  try {
    await build({ logLevel: 'silent', build: { outDir, emptyOutDir: true } });
    const html = await readFile(join(outDir, 'index.html'), 'utf8');
    assert.match(html, /href="\/studyhub-app\/manifest\.webmanifest"/);
    const script = html.match(/src="(\/studyhub-app\/assets\/[^" ]+\.js)"/)[1];
    const manifest = JSON.parse(await readFile(join(outDir, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.start_url, './'); assert.equal(manifest.scope, './');
    assert.equal(manifest.display, 'standalone');
    for (const size of [192, 512]) {
      const icon = manifest.icons.find(x => x.sizes === `${size}x${size}`);
      assert.ok(icon);
      const png = await readFile(join(outDir, icon.src));
      assert.equal(png.readUInt32BE(16), size); assert.equal(png.readUInt32BE(20), size);
    }
    const worker = await readFile(join(outDir, 'sw.js'), 'utf8');
    const scope = 'https://example.github.io/studyhub-app/';
    const listeners = {}, stores = new Map();
    const cache = {
      async addAll(items) { for (const item of items) stores.set(new URL(item, scope).href, { url: new URL(item, scope).href }); },
      // Model Vary: Origin: module requests need ignoreVary to match precached responses.
      async match(request, options) { const url = typeof request === 'string' ? request : request.url; if (typeof request !== 'string' && request.originHeader && !options?.ignoreVary) return undefined; return stores.get(url); }
    };
    const caches = { async open() { return cache; }, async keys() { return []; } };
    const self = { registration: { scope }, location: new URL(scope), clients: { claim: async () => {} }, skipWaiting: async () => {}, addEventListener(type, cb) { listeners[type] = cb; } };
    const context = { self, caches, URL, fetch: async () => { throw Error('Network unavailable'); } };
    runInNewContext(worker, context);
    let pending; listeners.install({ waitUntil(p) { pending = p; } }); await pending;
    let response; listeners.fetch({ request: { url: new URL(script, scope).href, method: 'GET', originHeader: scope }, respondWith(p) { response = p; } });
    assert.equal((await response).url, new URL(script, scope).href);
  } finally {
    if (previous === undefined) delete process.env.VITE_BASE_PATH; else process.env.VITE_BASE_PATH = previous;
    await rm(outDir, { recursive: true, force: true });
  }
});
