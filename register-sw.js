if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      console.log('Service Worker registered:', reg);

      // listen for updates
      reg.addEventListener('updatefound', () => {
        const newSW = reg.installing;
        if (!newSW) return;
        newSW.addEventListener('statechange', () => {
          if (newSW.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // SW updated - notify client
              // we can show a small banner or confirm reload
              if (confirm('Versi baru tersedia. Muat ulang untuk mengupdate?')) {
                newSW.postMessage({ type: 'SKIP_WAITING' });
                // when skipWaiting completes, page will be controlled by new SW after reload
                window.location.reload();
              }
            } else {
              console.log('Aplikasi ready for offline use.');
            }
          }
        });
      });

      // periodic update check (every 1 hour)
      setInterval(() => {
        reg.update().catch(() => {});
      }, 60 * 60 * 1000);
    } catch (err) {
      console.error('SW registration failed:', err);
    }
  });
}
