// Keeps the app on the phone, so it opens without a signal.
'use strict';
if ('serviceWorker' in navigator) navigator.serviceWorker.register('worker.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
let install = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e; document.getElementById('install').hidden = false; });
addEventListener('appinstalled', () => { document.getElementById('install').hidden = true; });
document.getElementById('install').addEventListener('click', async () => { await install?.prompt(); install = null; document.getElementById('install').hidden = true; });
