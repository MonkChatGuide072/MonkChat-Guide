// Old app pages had no update listener. Reopen same-origin tabs once on worker activation.
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim()
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then((tabs) => {
      for (const tab of tabs) {
        if (new URL(tab.url).origin !== self.location.origin) continue
        // Do not wait for navigation inside activation; the new worker must finish activating first.
        void tab.navigate(tab.url).catch(() => {})
      }
    }))
})
