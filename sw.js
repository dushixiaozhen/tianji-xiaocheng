/* 只为了能“添加到桌面”全屏打开；不缓存，永远取最新版 */
self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{});
