/* ClimCheck · service worker
   Garde l'appli dans le téléphone pour qu'elle s'ouvre et marche sans réseau (cave, chaufferie, toit).
   À CHAQUE MISE EN LIGNE : augmenter VERSION ici ET appVersion dans js/config.js (même numéro).
   Sinon les téléphones gardent l'ancienne version. Si tu ajoutes un fichier au site, ajoute-le à FILES. */
const VERSION = "4.2.1";
const CACHE = "climcheck-" + VERSION;
const FILES = [
  "./", "index.html", "manifest.webmanifest",
  "css/brand.css", "css/app.css", "css/schema.css", "css/skin.css", "fonts/fonts.css",
  "fonts/fraunces-400-italic-latin-ext.woff2", "fonts/fraunces-400-italic-latin.woff2", "fonts/fraunces-400-latin-ext.woff2",
  "fonts/fraunces-400-latin.woff2", "fonts/fraunces-500-italic-latin-ext.woff2", "fonts/fraunces-500-italic-latin.woff2",
  "fonts/fraunces-500-latin-ext.woff2", "fonts/fraunces-500-latin.woff2", "fonts/ibm-plex-mono-400-latin-ext.woff2",
  "fonts/ibm-plex-mono-400-latin.woff2", "fonts/ibm-plex-mono-500-latin-ext.woff2", "fonts/ibm-plex-mono-500-latin.woff2",
  "fonts/source-serif-4-400-italic-latin-ext.woff2", "fonts/source-serif-4-400-italic-latin.woff2", "fonts/source-serif-4-400-latin-ext.woff2",
  "fonts/source-serif-4-400-latin.woff2", "fonts/source-serif-4-600-latin-ext.woff2", "fonts/source-serif-4-600-latin.woff2",
  "img/photo.jpg",
  "vendor/jszip.min.js",
  "js/config.js", "js/brand.js", "js/checklist.js", "js/lexique.js", "js/donnees.js", "js/schema.js", "js/platform.js", "js/report.js", "js/app.js",
  "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/favicon.svg", "icons/favicon-32.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("climcheck-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // l'IA et le reste passent sans toucher
  if (req.mode === "navigate") { // ouvrir l'appli : la version gardée, même sans réseau
    e.respondWith(caches.match("index.html", { cacheName: CACHE }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(req)));
});
