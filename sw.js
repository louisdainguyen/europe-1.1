/* sw.js: keeps a copy of the game so the installed app opens without a connection.
   Online, the newest files always win, so a new deploy reaches players on their next launch. */
const CACHE = 'europe-v5';
const FILES = [
  "./",
  "fonts/figtree-latin-ext-wght-normal.woff2",
  "fonts/figtree-latin-wght-normal.woff2",
  "fonts/josefin-sans-latin-600-normal.woff2",
  "fonts/josefin-sans-latin-700-normal.woff2",
  "fonts/josefin-sans-latin-ext-600-normal.woff2",
  "fonts/josefin-sans-latin-ext-700-normal.woff2",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "js/audio.js",
  "js/boats.js",
  "js/cities.js",
  "js/core.js",
  "js/game.js",
  "js/interiors.js",
  "js/landmarks.js",
  "js/life.js",
  "js/metro.js",
  "js/metronets.js",
  "js/paris.js",
  "js/parisdata.js",
  "js/parismarks.js",
  "js/parisplay.js",
  "js/parisstory.js",
  "js/petmodel.js",
  "js/pets.js",
  "js/phone.js",
  "js/props.js",
  "js/quests.js",
  "js/rooms.js",
  "js/shops.js",
  "js/sky.js",
  "js/story.js",
  "js/transit.js",
  "js/views.js",
  "js/voices.js",
  "js/world.js",
  "js/xmas.js",
  "lib/three.min.js",
  "manifest.webmanifest"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return res;
  }).catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || Response.error())));
});
