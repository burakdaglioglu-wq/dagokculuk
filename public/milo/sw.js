// 🔔 MILO bildirim çalışanı (v693): yalnız bildirim gösterir, dosya saklamaz ve isteklere karışmaz. "Bu telefona gelsin" deyince kurulur.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
    let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
    e.waitUntil(self.registration.showNotification(d.title || 'MILO FITT KIDS', { body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, data: d.data || {}, icon: '/milo/ikon-192.png' }));
});
self.addEventListener('notificationclick', (e) => {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
        const c = l.find((x) => new URL(x.url).pathname.startsWith('/milo'));
        if (c) { c.postMessage({ source: 'milo-push' }); return c.focus(); }
        return self.clients.openWindow('/milo/?git=aidat');
    }));
});
