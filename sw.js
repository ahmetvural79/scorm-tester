/* sw.js — SCORM Tester servis çalışanı.
 *
 * index.html, yüklenen SCORM paketinin tüm dosyalarını Cache Storage'a
 * `/__scormview__/<yol>` altında yazar; bu servis çalışanı o yoldaki istekleri
 * yakalayıp cache'ten servis eder. Böylece Storyline / herhangi bir SCORM oynatıcısı
 * (index_lms.html, story.html, index.html …) tüm varlıklarını gerçek bir HTTP sunucusu
 * varmış gibi yükleyebilir — backend / storage gerekmez.
 *
 * Önizleme yalnızca güvenli bağlamda çalışır: http://localhost veya https://… —
 * file:// üzerinde servis çalışanları çalışmaz.
 */
const SCOPE_MARK = '/__scormview__/';
const CACHE = 'scorm-tester-view';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (!url.pathname.includes(SCOPE_MARK)) return; // önizleme dışındaki istekler dokunulmaz
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let res = await cache.match(e.request, { ignoreSearch: true });
    if (res) return res;
    // dizin isteği ise sırayla yaygın giriş dosyalarına düş
    if (url.pathname.endsWith('/')) {
      for (const f of ['index_lms.html', 'story.html', 'index.html']) {
        res = await cache.match(new Request(url.href + f), { ignoreSearch: true });
        if (res) return res;
      }
    }
    return new Response('Pakette yok: ' + url.pathname, {
      status: 404,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    });
  })());
});
