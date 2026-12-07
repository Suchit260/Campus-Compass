import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [
    tailwind(),
    {
      name: 'navicamp-offline',
      apply: 'build',
      generateBundle(_, bundle) {
        const publicFiles = readdirSync('public').sort();
        const assets = [
          ...publicFiles,
          ...Object.keys(bundle).filter((file) => file !== 'index.html'),
        ].sort();
        const hash = createHash('sha256').update(assets.join('\n'));
        for (const file of ['index.html', ...publicFiles])
          hash.update(
            readFileSync(file === 'index.html' ? file : 'public/' + file),
          );
        const version = hash.digest('hex').slice(0, 12);
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `
const prefix = 'navicamp-aiml:' + self.registration.scope + ':';
const version = prefix + ${JSON.stringify(version)};
const shell = new URL('index.html', self.registration.scope).href;
const assets = ${JSON.stringify(assets)}.map(file => new URL(file, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(
    [shell, ...assets].map(url => new Request(url, { cache: 'reload' }))
  )).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(prefix) && key !== version
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
async function loadNavigation(request) {
  let response;
  try {
    response = await fetch(request);
    if (response.status < 500) return response;
  } catch {
    // The network is unavailable. Try the cached app shell below.
  }
  const cache = await caches.open(version);
  const cached = await cache.match(shell, { ignoreVary: true });
  return cached ?? response ?? Response.error();
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.respondWith(loadNavigation(req));
  } else if (assets.includes(req.url) || req.url === shell) {
    event.respondWith(caches.open(version).then(async cache =>
      await cache.match(req, { ignoreVary: true }) || fetch(req)
    ));
  }
});
`,
        });
      },
    },
  ],
});
